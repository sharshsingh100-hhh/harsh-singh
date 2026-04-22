import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initDb() {
  const db = await open({
    filename: "./waste_management.db",
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS waste_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      waste_type TEXT NOT NULL,
      classification TEXT NOT NULL,
      weight REAL DEFAULT 0,
      location TEXT DEFAULT 'Mira Bhayandar',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed some initial data if empty
  const count = await db.get("SELECT COUNT(*) as count FROM waste_logs");
  if (count.count === 0) {
    const categories = ['Cardboard', 'Plastic', 'Metal', 'Thermocol'];
    const classifications = ['Recyclable', 'Reusable'];
    for (let i = 0; i < 20; i++) {
        const type = categories[Math.floor(Math.random() * categories.length)];
        const cls = classifications[Math.floor(Math.random() * classifications.length)];
        const weight = (Math.random() * 5 + 1).toFixed(2);
        const daysAgo = Math.floor(Math.random() * 7);
        await db.run(
            "INSERT INTO waste_logs (waste_type, classification, weight, created_at) VALUES (?, ?, ?, datetime('now', ?))",
            [type, cls, weight, `-${daysAgo} days`]
        );
    }
  }

  return db;
}

async function startServer() {
  const app = express();
  const PORT = 3000;
  const db = await initDb();

  app.use(express.json());

  // API Routes
  app.get("/api/logs", async (req, res) => {
    try {
      const logs = await db.all("SELECT * FROM waste_logs ORDER BY created_at DESC LIMIT 100");
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  app.post("/api/logs", async (req, res) => {
    const { waste_type, classification, weight, location } = req.body;
    if (!waste_type || !classification) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    try {
      await db.run(
        "INSERT INTO waste_logs (waste_type, classification, weight, location) VALUES (?, ?, ?, ?)",
        [waste_type, classification, weight || 0, location || 'Mira Bhayandar']
      );
      res.status(201).json({ message: "Log created successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to create log" });
    }
  });

  app.get("/api/stats", async (req, res) => {
    try {
      const typeStats = await db.all("SELECT waste_type, SUM(weight) as total_weight, COUNT(*) as count FROM waste_logs GROUP BY waste_type");
      const classStats = await db.all("SELECT classification, SUM(weight) as total_weight, COUNT(*) as count FROM waste_logs GROUP BY classification");
      const dailyStats = await db.all(`
        SELECT date(created_at) as date, SUM(weight) as total_weight 
        FROM waste_logs 
        GROUP BY date(created_at) 
        ORDER BY date(created_at) ASC
      `);
      res.json({ typeStats, classStats, dailyStats });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
