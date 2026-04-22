import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface WasteClassification {
  type: string;
  classification: "Recyclable" | "Reusable";
  reason: string;
  confidence: number;
}

export async function chatWithAssistant(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: `You are the EcoCycle MBMC Assistant. Your mission is to help users in Mira Bhayandar manage ecommerce waste effectively.
        About the Website:
        - Waste Submission: Users can describe waste, and you (AI) classify it.
        - Dashboard: Shows real-time analytics for MBMC regions.
        - Waste Logs: A ledger of all submitted items.
        - Goal: Reducing environmental burden in urban regions like Mira Bhayandar.
        Be helpful, professional, and environmentally conscious. Keep responses concise.`
      }
    });

    return response.text || "I'm sorry, I couldn't process that request.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "I'm having trouble connecting right now. Please try again later.";
  }
}

export async function classifyWaste(description: string): Promise<WasteClassification> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Classify the following waste item from an ecommerce package: "${description}". 
      Possible types: Cardboard, Plastic, Metal, Thermocol, Paper, Glass, Other.
      Possible classifications: Recyclable, Reusable.
      Provide the result in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING },
            classification: { 
              type: Type.STRING, 
              enum: ["Recyclable", "Reusable"] 
            },
            reason: { type: Type.STRING },
            confidence: { type: Type.NUMBER }
          },
          required: ["type", "classification", "reason", "confidence"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as WasteClassification;
  } catch (error) {
    console.error("AI Classification Error:", error);
    return {
      type: "Other",
      classification: "Recyclable",
      reason: "Could not determine automatically. Defaulting to recyclable.",
      confidence: 0
    };
  }
}

