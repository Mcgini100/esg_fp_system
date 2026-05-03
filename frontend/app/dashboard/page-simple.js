'use client';

import { useState } from 'react';
import { Activity, AlertTriangle, Globe, DollarSign, ShieldCheck, Bell } from 'lucide-react';
import { OverviewTab } from '@/components/dashboard/OverviewTab';
import { useBanks } from '@/hooks/useBanks';
import { useAlerts } from '@/hooks/useAlerts';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const { banks, loading: banksLoading } = useBanks();
  const { alerts, loading: alertsLoading } = useAlerts();

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Activity size={14} /> },
    { id: 'risk', label: 'Risk Engine', icon: <AlertTriangle size={14} /> },
    { id: 'heatmap', label: 'Heatmap', icon: <Globe size={14} /> },
    { id: 'valuation', label: 'Valuation', icon: <DollarSign size={14} /> },
  ];

  if (banksLoading || alertsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-500">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <header className="bg-[#0A2342] text-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-50 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <ShieldCheck className="text-emerald-400" size={20} />
            <h1 className="text-lg font-bold tracking-tight">ESG-FP Real-Time Monitoring</h1>
            <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 animate-pulse">
              LIVE
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium">
            Zimbabwe Commercial Banks · N={banks.length} · Fixed Effects Model · v3.0 Powered
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Global Sector Avg</span>
            <span className="text-sm font-bold text-emerald-400">
              {(banks.reduce((acc, b) => acc + b.esg, 0) / banks.length).toFixed(2)} / 12.0
            </span>
          </div>
          <button className="bg-slate-700/50 hover:bg-slate-700 p-2 rounded-lg transition-colors relative">
            <Bell size={18} />
          </button>
          <button className="bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-lg shadow-amber-500/20">
            Export Report
          </button>
        </div>
      </header>

      <nav className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar sticky top-[68px] z-40">
        <div className="flex px-4 py-1.5 gap-1 min-w-max">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-[#0A2342] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
        {activeTab === 'overview' && <OverviewTab banks={banks} alerts={alerts} />}
        {activeTab === 'risk' && (
          <div className="p-8 text-center">
            <AlertTriangle size={48} className="mx-auto mb-4 text-amber-500" />
            <h3 className="text-lg font-bold">Risk Engine</h3>
            <p className="text-slate-500 mt-2">Coming soon...</p>
          </div>
        )}
        {activeTab === 'heatmap' && (
          <div className="p-8 text-center">
            <Globe size={48} className="mx-auto mb-4 text-emerald-500" />
            <h3 className="text-lg font-bold">ESG Heatmap</h3>
            <p className="text-slate-500 mt-2">Coming soon...</p>
          </div>
        )}
        {activeTab === 'valuation' && (
          <div className="p-8 text-center">
            <DollarSign size={48} className="mx-auto mb-4 text-emerald-500" />
            <h3 className="text-lg font-bold">Impact Valuation</h3>
            <p className="text-slate-500 mt-2">Coming soon...</p>
          </div>
        )}
      </main>

      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-auto">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            <span>System Operational</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span>Synced: </span>
          <span className="text-slate-600 dark:text-slate-300">{new Date().toLocaleString()}</span>
        </div>
      </footer>
    </div>
  );
}
