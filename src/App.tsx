/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import WasteForm from './components/WasteForm';
import DashboardStats from './components/DashboardStats';
import ChatAssistant from './components/ChatAssistant';
import { Package, LayoutDashboard, History, Settings, Bell, Search, Menu } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'logs'>('dashboard');
  const [logs, setLogs] = useState<any[]>([]);

  const fetchLogs = async () => {
    const res = await fetch('/api/logs');
    const data = await res.json();
    setLogs(data);
  };

  useEffect(() => {
    fetchLogs();
  }, [refreshKey]);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex font-sans">
      {/* Sidebar - Desktop */}
      <aside className="w-64 bg-slate-900 text-white border-r border-slate-800 hidden lg:flex flex-col h-full">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-xl">E</div>
            <span className="text-lg font-bold tracking-tight">Eco-Loop MBMC</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">Reverse Logistics System</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<LayoutDashboard className="w-4 h-4" />} 
            label="Dashboard" 
          />
          <NavItem 
            active={activeTab === 'logs'} 
            onClick={() => setActiveTab('logs')} 
            icon={<History className="w-4 h-4" />} 
            label="Inventory Logs" 
          />
          <NavItem icon={<Bell className="w-4 h-4" />} label="Alerts" />
          <NavItem icon={<Settings className="w-4 h-4" />} label="System Config" />
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
               <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin" alt="avatar" />
            </div>
            <div>
              <p className="text-xs font-semibold">Admin Controller</p>
              <p className="text-[10px] text-slate-500">Sector 4, Mira Road</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4 flex-1 text-slate-800">
            <h1 className="text-xl font-bold tracking-tight">Waste Logistics Command Center</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Database Connected
            </div>
            <div className="h-8 w-[1px] bg-slate-200 hidden sm:block"></div>
            <div className="hidden sm:flex items-center gap-2 text-sm font-bold">
              <div className="bg-slate-100 px-3 py-1 rounded text-slate-600 border border-slate-200">MB-PR-2023-99</div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8 overflow-y-auto h-full space-y-8">
          <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column - Forms & Recent Info */}
              <div className="lg:col-span-4 space-y-8">
                <WasteForm onSubmitted={handleRefresh} />
                
                <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg overflow-hidden relative border border-slate-800">
                  <div className="relative z-10">
                    <h4 className="font-bold text-sm mb-1 uppercase tracking-wider text-emerald-400">Municipal Scope</h4>
                    <p className="text-slate-400 text-xs mb-4 leading-relaxed">Monitoring reverse logistics for 4 high-density residential sectors.</p>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">System Nominal</span>
                    </div>
                  </div>
                  <div className="absolute -right-6 -bottom-6 opacity-5">
                    <Package size={120} />
                  </div>
                </div>
              </div>

              {/* Right Column - Stats & History */}
              <div className="lg:col-span-8">
                {activeTab === 'dashboard' ? (
                  <DashboardStats refreshKey={refreshKey} />
                ) : (
                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                      <h3 className="font-bold text-slate-800 text-sm">MBMC Intake Logs</h3>
                      <span className="text-[10px] bg-slate-200 px-2 py-1 rounded text-slate-600 font-bold uppercase tracking-wider">Historical Ledger</span>
                    </div>
                    <table className="w-full text-left">
                      <thead className="bg-slate-50/50 text-[10px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-3">Material Type</th>
                          <th className="px-6 py-3">Classification</th>
                          <th className="px-6 py-3 text-right">Quantity</th>
                          <th className="px-6 py-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-xs">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 font-bold text-slate-700">{log.waste_type}</td>
                            <td className="px-6 py-4 font-medium text-slate-500">{log.classification}</td>
                            <td className="px-6 py-4 text-right font-bold text-slate-900">{log.weight}kg</td>
                            <td className="px-6 py-4 text-right">
                              <span className="text-[10px] px-2 py-0.5 rounded border border-emerald-200 text-emerald-600 font-bold bg-emerald-50">SYNCED</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <ChatAssistant />
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold transition-all duration-200 ${
        active 
          ? 'bg-emerald-500/10 text-emerald-400' 
          : 'text-slate-400 hover:text-white hover:bg-slate-800'
      }`}
    >
      <span className={active ? 'text-emerald-400' : 'text-slate-500'}>{icon}</span>
      {label}
      {active && (
        <motion.div 
          layoutId="active-dot" 
          className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500"
        />
      )}
    </button>
  );
}

