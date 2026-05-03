'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Briefcase, TrendingUp, Calculator, Bell } from 'lucide-react';
import { StatCard } from './StatCard';
import { RiskAlert } from './RiskAlert';
import { AlertDetailsModal } from './AlertDetailsModal';
import { TREND_DATA } from '@/lib/constants';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const OverviewTab = ({ banks, alerts: initialAlerts }) => {
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [alerts, setAlerts] = useState(initialAlerts || []);

  // Fetch alerts function for refresh
  const fetchAlerts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/alerts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setAlerts(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  // Refresh alerts when initialAlerts changes
  useEffect(() => {
    if (initialAlerts) {
      setAlerts(initialAlerts);
    }
  }, [initialAlerts]);

  const sectorAvg = useMemo(() => {
    if (!banks.length) return 0;
    return (banks.reduce((acc, b) => acc + b.esg, 0) / banks.length).toFixed(2);
  }, [banks]);

  const meanRoa = useMemo(() => {
    if (!banks.length) return 0;
    return (banks.reduce((acc, b) => acc + b.roa, 0) / banks.length).toFixed(2);
  }, [banks]);

  const activeRiskFlags = useMemo(() => {
    if (!alerts) return 0;
    return alerts.filter(a => a.type === 'critical' || a.type === 'warning').length;
  }, [alerts]);

  const compliantBanks = useMemo(() => {
    if (!banks.length) return 0;
    return banks.filter(b => b.esg >= 11).length;
  }, [banks]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Sector ESG Avg" 
          value={`${sectorAvg}/12`} 
          subtext="96% max adoption" 
          pill={{ text: "Stabilizing", className: "bg-emerald-100 text-emerald-700" }} 
        />
        <StatCard 
          title="Mean ROA (Sector)" 
          value={`${meanRoa}%`} 
          subtext="R² = 95.3% within" 
          pill={{ text: "β₂ Strongest", className: "bg-blue-100 text-blue-700" }} 
        />
        <StatCard 
          title="Active Risk Flags" 
          value={activeRiskFlags} 
          subtext={`${alerts?.filter(a => a.type === 'critical').length || 0} critical, ${alerts?.filter(a => a.type === 'warning').length || 0} warning`} 
          colorClass="text-red-500" 
          pill={{ text: "Alert", className: "bg-red-100 text-red-700" }} 
        />
        <StatCard 
          title="RBZ Compliant" 
          value={`${compliantBanks}/${banks.length}`} 
          subtext="9 frameworks checked" 
          pill={{ text: `${banks.length - compliantBanks} Pending`, className: "bg-amber-100 text-amber-700" }} 
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bank Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Briefcase size={16} /> Live Bank Dashboard
            </h3>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">Q1 2025 Current</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
                  <th className="px-5 py-3">Bank</th>
                  <th className="px-3 py-3 text-center">ESG /12</th>
                  <th className="px-3 py-3">Score Progress</th>
                  <th className="px-3 py-3 text-center">ROA</th>
                  <th className="px-3 py-3 text-center">NPL %</th>
                  <th className="px-5 py-3 text-right">Status</th>
                 </tr>
              </thead>
              <tbody className="text-xs">
                {banks.map(bank => (
                  <tr key={bank._id} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-3 font-bold text-slate-900 dark:text-slate-100">{bank.name}</td>
                    <td className="px-3 py-3 text-center font-semibold text-emerald-600 dark:text-emerald-400">{bank.esg.toFixed(2)}</td>
                    <td className="px-3 py-3 min-w-[140px]">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${bank.esg >= 11.5 ? 'bg-emerald-500' : bank.esg >= 11 ? 'bg-amber-500' : 'bg-red-500'}`} 
                            style={{ width: `${(bank.esg/12*100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold opacity-60 w-8">{Math.round(bank.esg/12*100)}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-medium">{bank.roa.toFixed(2)}%</td>
                    <td className={`px-3 py-3 text-center font-bold ${bank.npl > 8 ? 'text-red-500' : bank.npl > 5 ? 'text-amber-500' : 'text-emerald-500'}`}>
                      {bank.npl.toFixed(1)}%
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        bank.status === 'low' ? 'bg-emerald-100 text-emerald-700' : 
                        bank.status === 'watch' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {bank.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ESG Trends */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
              <TrendingUp size={16} /> ESG Sector Trends
            </h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TREND_DATA}>
                  <defs>
                    <linearGradient id="colorEnv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="year" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="env" stroke="#10b981" fillOpacity={1} fill="url(#colorEnv)" />
                  <Area type="monotone" dataKey="soc" stroke="#3b82f6" fill="transparent" />
                  <Area type="monotone" dataKey="gov" stroke="#f59e0b" fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className="text-[10px] font-medium text-slate-500">ENV</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500"></div><span className="text-[10px] font-medium text-slate-500">SOC</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500"></div><span className="text-[10px] font-medium text-slate-500">GOV</span></div>
            </div>
          </div>

          <div className="bg-[#0A2342] text-white rounded-xl p-5 shadow-lg border border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-500/20 rounded-lg"><Calculator className="text-amber-500" size={18} /></div>
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Model Coefficient</h4>
                <p className="text-sm font-bold text-amber-500">β₂ Social = +0.1013***</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed italic">
              &quot;Zimbabwe&apos;s Social impact coefficient is the highest in Africa studies, reflecting the critical link between Financial Inclusion and commercial bank ROA.&quot;
            </p>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="space-y-3">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Bell size={18} /> Recent Alerts
        </h3>
        {alerts && alerts.length > 0 ? (
          alerts.slice(0, 5).map(alert => (
            <RiskAlert
              key={alert._id}
              type={alert.type}
              title={alert.title}
              description={alert.description}
              time={new Date(alert.createdAt).toLocaleString()}
              bank={alert.bank}
              onClick={() => setSelectedAlert(alert)}
            />
          ))
        ) : (
          <div className="text-center py-8 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
            <Bell size={48} className="mx-auto text-slate-400 mb-3" />
            <p className="text-sm text-slate-500">No active alerts</p>
            <p className="text-xs text-slate-400 mt-1">All systems are operating normally</p>
          </div>
        )}
      </div>

      {/* Alert Details Modal */}
      {selectedAlert && (
        <AlertDetailsModal
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onRefresh={fetchAlerts}
        />
      )}
    </div>
  );
};