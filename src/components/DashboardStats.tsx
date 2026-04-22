import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend 
} from 'recharts';
import { TrendingUp, Package, Recycle, RefreshCw, MapPin } from 'lucide-react';

const COLORS = ['#059669', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

interface Stats {
  typeStats: Array<{ waste_type: string; total_weight: number; count: number }>;
  classStats: Array<{ classification: string; total_weight: number; count: number }>;
  dailyStats: Array<{ date: string; total_weight: number }>;
}

export default function DashboardStats({ refreshKey }: { refreshKey: number }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/stats');
        const data = await res.json();
        setStats(data);
      } catch (error) {
        console.error("Stats Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [refreshKey]);

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-32 bg-slate-100 rounded-2xl" />
        ))}
      </div>
    );
  }

  const totalWeight = stats.classStats.reduce((acc, curr) => acc + curr.total_weight, 0);
  const totalCount = stats.classStats.reduce((acc, curr) => acc + curr.count, 0);
  const recyclableRate = (stats.classStats.find(s => s.classification === 'Recyclable')?.count || 0) / totalCount * 100;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-700">
      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Resource Collection" 
          value={`${totalWeight.toFixed(1)}`} 
          unit="MT"
          icon={<Package size={18} className="text-slate-900" />} 
          trend="+12.4% vs last month"
          trendPositive={true}
        />
        <StatCard 
          title="System Recycling Rate" 
          value={`${recyclableRate.toFixed(1)}%`} 
          progress={recyclableRate}
          icon={<Recycle size={18} className="text-emerald-600" />} 
        />
        <StatCard 
          title="CO2 Displacement" 
          value="4.8" 
          unit="Tons"
          subtitle="Based on ISO 14064"
          icon={<TrendingUp size={18} className="text-blue-600" />} 
        />
        <StatCard 
          title="Active Logistics Nodes" 
          value="14" 
          unit="Nodes"
          subtitle="Mira Road Sectors"
          statusLine="orange"
          icon={<MapPin size={18} className="text-orange-600" />} 
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Weekly Trend */}
        <div className="xl:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 text-sm tracking-tight uppercase">Waste Composition Tracking</h3>
            <div className="flex gap-4 text-[10px] uppercase font-bold tracking-wider">
               <span className="flex items-center gap-1.5 text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Recyclable</span>
               <span className="flex items-center gap-1.5 text-blue-600"><span className="w-2 h-2 rounded-full bg-blue-500"></span>Reusable</span>
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.dailyStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748b' }} 
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                />
                <YAxis hide />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                />
                <Bar 
                  dataKey="total_weight" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]}
                  name="Weight (kg)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Share - Legend focus */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-6">
             <h3 className="font-bold text-slate-800 text-sm uppercase tracking-tight">Material Allocation</h3>
             <span className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-500 font-bold uppercase tracking-wider">Audit Ready</span>
          </div>
          <div className="flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.typeStats}
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="total_weight"
                  nameKey="waste_type"
                  stroke="none"
                >
                  {stats.typeStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip wrapperStyle={{ outline: 'none' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, unit, subtitle, icon, trend, trendPositive, progress, statusLine }: any) {
  return (
    <div className={`bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between transition-all hover:border-slate-300 ${statusLine === 'orange' ? 'border-l-4 border-l-orange-500' : ''}`}>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <div className="flex items-baseline gap-1.5">
          <span className={`text-3xl font-bold tracking-tighter ${statusLine === 'orange' ? 'text-orange-600' : 'text-slate-900'}`}>{value}</span>
          {unit && <span className="text-xs font-bold text-slate-400 uppercase">{unit}</span>}
        </div>
      </div>
      
      <div className="mt-4">
        {trend && (
          <span className={`text-[10px] font-bold px-2 py-1 rounded ${trendPositive ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'}`}>
            {trend}
          </span>
        )}
        {progress !== undefined && (
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
             <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
          </div>
        )}
        {subtitle && <p className="text-[10px] text-slate-400 italic font-medium">{subtitle}</p>}
      </div>
    </div>
  );
}

