'use client';

import { useState, useMemo } from 'react';
import { DollarSign, TrendingUp, Calculator, Download } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { COEFFICIENTS } from '@/lib/constants';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const ValuationTab = ({ banks }) => {
  const [valAssets, setValAssets] = useState(500);
  const [valGain, setValGain] = useState(1.0);
  const [valBeta, setValBeta] = useState(0.101);
  const [valuationResult, setValuationResult] = useState(null);

  const valProfit = useMemo(() => {
    return ((valBeta * valGain) / 100 * valAssets).toFixed(2);
  }, [valBeta, valGain, valAssets]);

  const runValuation = async () => {
    try {
      const response = await axios.post(`${API_URL}/simulation`, {
        env: 3.8,
        soc: 4.0,
        gov: 3.8,
        assets: valAssets,
        gain: valGain,
        beta: valBeta,
      });
      setValuationResult(response.data.data);
    } catch (error) {
      console.error('Valuation error:', error);
    }
  };

  // Calculate profit attribution for each bank
  const bankProfits = banks.map(bank => {
    const env = bank.scores.slice(0, 4).reduce((a, b) => a + b, 0);
    const soc = bank.scores.slice(4, 8).reduce((a, b) => a + b, 0);
    const gov = bank.scores.slice(8, 12).reduce((a, b) => a + b, 0);
    const esgRoa = (COEFFICIENTS.env * env + COEFFICIENTS.soc * soc + COEFFICIENTS.gov * gov).toFixed(3);
    const profit = (esgRoa / 100 * bank.assets).toFixed(1);
    return {
      name: bank.name.split(' ')[0],
      profit: parseFloat(profit),
      fullName: bank.name,
      assets: bank.assets,
    };
  }).sort((a, b) => b.profit - a.profit);

  const totalESGProfit = bankProfits.reduce((sum, b) => sum + b.profit, 0);
  const avgProfit = totalESGProfit / banks.length;

  const handleExport = () => {
    const csvData = bankProfits.map(b => ({
      Bank: b.fullName,
      'Attributable Profit (USD M)': b.profit,
      'Assets (USD M)': b.assets,
    }));
    
    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(obj => Object.values(obj).join(','));
    const csv = [headers, ...rows].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'esg-profit-attribution.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calculator Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
            <Calculator size={16} /> ROI Calculator
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Total Assets (USD M)
              </label>
              <input 
                type="number" 
                value={valAssets} 
                onChange={(e) => setValAssets(parseFloat(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded p-2 text-sm font-bold outline-none focus:border-blue-500"
              />
            </div>
            
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                ESG Score Gain (0–4)
              </label>
              <div className="flex items-center gap-3">
                <input 
                  type="range" min="0.1" max="4" step="0.1"
                  value={valGain}
                  onChange={(e) => setValGain(parseFloat(e.target.value))}
                  className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer accent-blue-500"
                />
                <span className="text-xs font-bold w-12 text-right">{valGain.toFixed(1)} pt</span>
              </div>
            </div>
            
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                Improvement Target
              </label>
              <select 
                value={valBeta}
                onChange={(e) => setValBeta(parseFloat(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded p-2 text-xs font-bold outline-none cursor-pointer"
              >
                <option value="0.101">Social Impact (β₂ = +0.101)</option>
                <option value="0.054">Environmental Impact (β₁ = +0.054)</option>
                <option value="0.051">Governance Impact (β₃ = +0.051)</option>
              </select>
            </div>
            
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl">
                <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                  Estimated Additional Profit
                </p>
                <h4 className="text-3xl font-black text-emerald-700 dark:text-emerald-300">
                  USD {valProfit}M
                </h4>
                <button
                  onClick={runValuation}
                  className="mt-4 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all"
                >
                  Validate with API
                </button>
                {valuationResult && (
                  <p className="text-[10px] text-emerald-600/70 font-medium mt-2">
                    API Verified: USD {valuationResult.profit}M
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Profit Chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <DollarSign size={16} /> ESG-Driven Profit Attribution
                </h3>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1 text-[10px] font-bold text-blue-500 hover:text-blue-700"
                >
                  <Download size={12} /> Export
                </button>
              </div>
            </CardHeader>
            <CardBody>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bankProfits}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="name" 
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      fontSize={12}
                      label={{ value: 'Profit (USD M)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      formatter={(value) => [`$${value}M`, 'Attributable Profit']}
                      labelFormatter={(label) => bankProfits.find(b => b.name === label)?.fullName}
                    />
                    <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]}>
                      {bankProfits.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.profit > avgProfit ? '#10b981' : '#f59e0b'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/30 rounded-lg">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Total ESG-Driven Profit:</span>
                  <span className="font-bold text-emerald-600">USD {totalESGProfit.toFixed(1)}M</span>
                </div>
                <div className="flex justify-between items-center text-xs mt-1">
                  <span className="text-slate-500">Average per Bank:</span>
                  <span className="font-bold text-blue-600">USD {avgProfit.toFixed(1)}M</span>
                </div>
                <div className="flex justify-between items-center text-xs mt-1">
                  <span className="text-slate-500">Highest Contributor:</span>
                  <span className="font-bold text-emerald-600">
                    {bankProfits[0]?.fullName} (USD {bankProfits[0]?.profit}M)
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Profit Table */}
      <Card>
        <CardHeader>
          <h3 className="text-sm font-bold">Detailed Profit Attribution by Institution</h3>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold text-slate-500 uppercase border-b">
                  <th className="px-4 py-3">Bank</th>
                  <th className="px-4 py-3 text-right">ESG ROA Contribution</th>
                  <th className="px-4 py-3 text-right">Assets (USD M)</th>
                  <th className="px-4 py-3 text-right">Attributable Profit</th>
                  <th className="px-4 py-3 text-right">% of Portfolio</th>
                 </tr>
              </thead>
              <tbody>
                {bankProfits.map(bank => {
                  const percentage = (bank.profit / totalESGProfit * 100).toFixed(1);
                  return (
                    <tr key={bank.fullName} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="px-4 py-3 font-bold text-sm">{bank.fullName}</td>
                      <td className="px-4 py-3 text-right text-emerald-600 font-semibold">
                        +{(bank.profit / bank.assets * 100).toFixed(2)}%
                      </td>
                      <td className="px-4 py-3 text-right">${(bank.assets / 1000).toFixed(1)}B</td>
                      <td className="px-4 py-3 text-right font-bold">USD {bank.profit}M</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="text-xs">{percentage}%</span>
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};