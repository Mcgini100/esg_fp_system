'use client';

import { useState, useMemo, useEffect } from 'react';
import { AlertTriangle, Zap, Calculator, TrendingUp, Shield, DollarSign, Users, ChevronRight, Bell, Eye, FileText, X } from 'lucide-react';
import { RiskAlert } from './RiskAlert';
import { RiskAnalysisModal } from './RiskAnalysisModal';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { COEFFICIENTS } from '@/lib/constants';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const RiskTab = ({ banks, alerts }) => {
  const [simulator, setSimulator] = useState({ env: 3.8, soc: 4.0, gov: 3.8 });
  const [simResult, setSimResult] = useState(null);
  const [simulating, setSimulating] = useState(false);
  const [selectedBank, setSelectedBank] = useState(null);
  const [riskSummary, setRiskSummary] = useState(null);
  const [selectedRiskView, setSelectedRiskView] = useState(null);

  const simContribution = useMemo(() => {
    return (COEFFICIENTS.env * simulator.env + COEFFICIENTS.soc * simulator.soc + COEFFICIENTS.gov * simulator.gov).toFixed(3);
  }, [simulator]);

  // Define fetchRiskSummary BEFORE using it in useEffect
  const fetchRiskSummary = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/risk-engine/summary`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRiskSummary(response.data.data);
    } catch (error) {
      console.error('Error fetching risk summary:', error);
    }
  };

  useEffect(() => {
    fetchRiskSummary();
  }, []);

  const runSimulation = async () => {
    setSimulating(true);
    try {
      const response = await axios.post(`${API_URL}/simulation`, {
        ...simulator,
        assets: 500,
        gain: 1.0,
        beta: 0.101,
      });
      setSimResult(response.data.data);
    } catch (error) {
      console.error('Simulation error:', error);
    } finally {
      setSimulating(false);
    }
  };

  const highRiskBanks = banks.filter(b => b.status === 'high');
  const watchBanks = banks.filter(b => b.status === 'watch');
  const lowRiskBanks = banks.filter(b => b.status === 'low');

  // Handle risk card click
  const handleRiskCardClick = (type) => {
    setSelectedRiskView(type);
  };

  // Get risk details based on type
  const getRiskDetails = (type) => {
    if (type === 'high') {
      return {
        title: 'High Risk Banks Analysis',
        banks: highRiskBanks,
        description: 'These banks require immediate attention due to elevated risk levels.',
        recommendations: [
          'Schedule emergency risk committee meeting',
          'Conduct detailed portfolio review',
          'Implement enhanced monitoring protocols',
          'Develop remediation action plan within 7 days'
        ],
        color: 'red'
      };
    } else if (type === 'watch') {
      return {
        title: 'Watch List Banks Analysis',
        banks: watchBanks,
        description: 'These banks need close monitoring as they show early warning signs.',
        recommendations: [
          'Increase monitoring frequency to weekly',
          'Review credit assessment processes',
          'Schedule quarterly risk reviews',
          'Enhance early warning indicators'
        ],
        color: 'amber'
      };
    } else if (type === 'low') {
      return {
        title: 'Low Risk Banks Analysis',
        banks: lowRiskBanks,
        description: 'These banks demonstrate strong risk management practices.',
        recommendations: [
          'Maintain current risk management practices',
          'Share best practices with other banks',
          'Conduct regular portfolio reviews',
          'Document successful strategies'
        ],
        color: 'emerald'
      };
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Risk Summary Cards - All Clickable */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* High Risk Card */}
        <div 
          onClick={() => handleRiskCardClick('high')}
          className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-md transition-all hover:border-red-300 dark:hover:border-red-700 group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">High Risk</span>
            <AlertTriangle size={20} className="text-red-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-red-600">{highRiskBanks.length}</div>
          <div className="text-xs text-slate-500 mt-1">Banks requiring immediate attention</div>
          <div className="mt-2 text-[10px] text-red-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Eye size={10} /> Click to view details
          </div>
        </div>
        
        {/* Watch List Card */}
        <div 
          onClick={() => handleRiskCardClick('watch')}
          className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-md transition-all hover:border-amber-300 dark:hover:border-amber-700 group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Watch List</span>
            <AlertTriangle size={20} className="text-amber-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-amber-600">{watchBanks.length}</div>
          <div className="text-xs text-slate-500 mt-1">Banks under monitoring</div>
          <div className="mt-2 text-[10px] text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Eye size={10} /> Click to view details
          </div>
        </div>
        
        {/* Low Risk Card */}
        <div 
          onClick={() => handleRiskCardClick('low')}
          className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-md transition-all hover:border-emerald-300 dark:hover:border-emerald-700 group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Low Risk</span>
            <Shield size={20} className="text-emerald-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">{lowRiskBanks.length}</div>
          <div className="text-xs text-slate-500 mt-1">Banks with good risk profile</div>
          <div className="mt-2 text-[10px] text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Eye size={10} /> Click to view details
          </div>
        </div>
        
        {/* Active Alerts Card */}
        <div 
          onClick={() => handleRiskCardClick('alerts')}
          className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer hover:shadow-md transition-all hover:border-blue-300 dark:hover:border-blue-700 group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Active Alerts</span>
            <Bell size={20} className="text-blue-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl font-bold text-blue-600">{alerts?.length || 0}</div>
          <div className="text-xs text-slate-500 mt-1">Requiring action</div>
          <div className="mt-2 text-[10px] text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <Eye size={10} /> Click to view details
          </div>
        </div>
      </div>

      {/* Risk Details Modal */}
      {selectedRiskView && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className={`sticky top-0 p-6 border-b ${
              selectedRiskView === 'high' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
              selectedRiskView === 'watch' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800' :
              selectedRiskView === 'low' ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' :
              'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
            }`}>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">
                  {selectedRiskView === 'high' && '⚠️ High Risk Banks'}
                  {selectedRiskView === 'watch' && '👁️ Watch List Banks'}
                  {selectedRiskView === 'low' && '✅ Low Risk Banks'}
                  {selectedRiskView === 'alerts' && '🔔 Active Alerts'}
                </h2>
                <button
                  onClick={() => setSelectedRiskView(null)}
                  className="p-2 hover:bg-black/10 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {selectedRiskView === 'alerts' ? (
                // Alerts View
                <div className="space-y-4">
                  {alerts && alerts.length > 0 ? (
                    alerts.map(alert => (
                      <RiskAlert
                        key={alert._id}
                        type={alert.type}
                        title={alert.title}
                        description={alert.description}
                        time={new Date(alert.createdAt).toLocaleString()}
                        bank={alert.bank}
                      />
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Bell size={48} className="mx-auto text-slate-400 mb-3" />
                      <p className="text-slate-500">No active alerts</p>
                    </div>
                  )}
                </div>
              ) : (
                // Bank Risk View
                <>
                  <div className="space-y-4">
                    {getRiskDetails(selectedRiskView)?.banks.map(bank => (
                      <button
                        key={bank._id}
                        onClick={() => {
                          setSelectedRiskView(null);
                          setSelectedBank({ _id: bank._id, name: bank.name });
                        }}
                        className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-300 hover:shadow-md transition-all text-left"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold">{bank.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              bank.status === 'high' ? 'bg-red-100 text-red-700' :
                              bank.status === 'watch' ? 'bg-amber-100 text-amber-700' :
                              'bg-green-100 text-green-700'
                            }`}>
                              {bank.status === 'high' ? 'High Risk' : bank.status === 'watch' ? 'Watch List' : 'Low Risk'}
                            </span>
                          </div>
                          <ChevronRight size={16} className="text-slate-400" />
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span>ESG: {bank.esg}/12</span>
                          <span>NPL: {bank.npl}%</span>
                          <span>ROA: {bank.roa}%</span>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Recommendations */}
                  <div className={`p-4 rounded-xl ${
                    selectedRiskView === 'high' ? 'bg-red-50 dark:bg-red-900/20' :
                    selectedRiskView === 'watch' ? 'bg-amber-50 dark:bg-amber-900/20' :
                    'bg-emerald-50 dark:bg-emerald-900/20'
                  }`}>
                    <h3 className="font-bold mb-2 flex items-center gap-2">
                      <FileText size={16} />
                      Recommendations
                    </h3>
                    <ul className="space-y-2">
                      {getRiskDetails(selectedRiskView)?.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <span className="text-emerald-500 mt-1">•</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rest of the RiskTab content (Risk List and Simulator) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk List */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <AlertTriangle size={16} /> Banks by Risk Level
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-3">
                {riskSummary?.risks?.map(risk => (
                  <button
                    key={risk.bankId}
                    onClick={() => setSelectedBank({ _id: risk.bankId, name: risk.bankName })}
                    className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-300 hover:shadow-md transition-all text-left"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{risk.bankName}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          risk.riskLevel === 'High' ? 'bg-red-100 text-red-700' :
                          risk.riskLevel === 'Medium' ? 'bg-amber-100 text-amber-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {risk.riskLevel} Risk
                        </span>
                      </div>
                      <ChevronRight size={16} className="text-slate-400" />
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>Risk Score: {risk.riskScore}</span>
                      <span>NPL: {risk.npl}%</span>
                      <span>ESG: {risk.esg}/12</span>
                      <span>Primary: {risk.primaryRisk}</span>
                    </div>
                  </button>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Simulation Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm sticky top-24 h-fit">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
            <Zap size={16} /> ESG-to-ROA Simulator
          </h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Environmental Score</label>
                <span className="text-xs font-bold text-emerald-500">{simulator.env.toFixed(1)}</span>
              </div>
              <input 
                type="range" min="0" max="4" step="0.1" 
                value={simulator.env} 
                onChange={(e) => setSimulator({...simulator, env: parseFloat(e.target.value)})}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer accent-emerald-500"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Social Score</label>
                <span className="text-xs font-bold text-blue-500">{simulator.soc.toFixed(1)}</span>
              </div>
              <input 
                type="range" min="0" max="4" step="0.1" 
                value={simulator.soc} 
                onChange={(e) => setSimulator({...simulator, soc: parseFloat(e.target.value)})}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer accent-blue-500"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Governance Score</label>
                <span className="text-xs font-bold text-amber-500">{simulator.gov.toFixed(1)}</span>
              </div>
              <input 
                type="range" min="0" max="4" step="0.1" 
                value={simulator.gov} 
                onChange={(e) => setSimulator({...simulator, gov: parseFloat(e.target.value)})}
                className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer accent-amber-500"
              />
            </div>

            <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-950 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Predicted ROA Boost</span>
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">+{simContribution}%</span>
              </div>
              <div className="text-[9px] text-slate-400 font-mono">
                0.054×{simulator.env} + 0.101×{simulator.soc} + 0.051×{simulator.gov}
              </div>
              <button
                onClick={runSimulation}
                disabled={simulating}
                className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all disabled:opacity-50"
              >
                {simulating ? 'Running...' : 'Run Advanced Simulation'}
              </button>
              {simResult && (
                <div className="mt-3 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-xs">
                  <p className="font-bold text-green-700 dark:text-green-400">
                    Additional Profit: USD {simResult.profit}M
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Risk Analysis Modal */}
      {selectedBank && (
        <RiskAnalysisModal
          bank={selectedBank}
          onClose={() => setSelectedBank(null)}
        />
      )}
    </div>
  );
}