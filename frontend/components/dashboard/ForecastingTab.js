'use client';

import { useState } from 'react';
import { TrendingUp, Calculator, Target, Calendar } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const ForecastingTab = ({ banks }) => {
  const [forecastParams, setForecastParams] = useState({
    env: 3.8,
    soc: 4.0,
    gov: 3.8,
    years: 3,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Generate forecast data based on current trends
  const generateForecastData = () => {
    const data = [];
    const baseYear = 2024;
    
    for (let i = 0; i <= forecastParams.years; i++) {
      const year = baseYear + i;
      const improvement = i * 0.05; // 5% improvement per year
      
      data.push({
        year,
        env: Math.min(4, forecastParams.env + improvement),
        soc: Math.min(4, forecastParams.soc + improvement),
        gov: Math.min(4, forecastParams.gov + improvement),
        roa: 2.06 + (improvement * 0.5), // ROA improvement correlation
      });
    }
    
    return data;
  };

  const forecastData = generateForecastData();

  const handleRunForecast = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/simulation`, {
        env: forecastParams.env,
        soc: forecastParams.soc,
        gov: forecastParams.gov,
        assets: 1000,
        gain: 1,
        beta: 0.101,
      });
      setResult(response.data.data);
    } catch (error) {
      console.error('Forecast error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate improvement recommendations
  const recommendations = [];
  if (forecastParams.env < 3.5) {
    recommendations.push({
      category: 'Environmental',
      impact: '+0.5% ROA',
      action: 'Increase green finance initiatives and carbon reporting',
    });
  }
  if (forecastParams.soc < 3.5) {
    recommendations.push({
      category: 'Social',
      impact: '+1.2% ROA',
      action: 'Enhance financial inclusion and CSR programs',
    });
  }
  if (forecastParams.gov < 3.5) {
    recommendations.push({
      category: 'Governance',
      impact: '+0.8% ROA',
      action: 'Improve board independence and ESG reporting',
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <TrendingUp size={16} /> ESG Forecast ({forecastParams.years} Years)
              </h3>
            </CardHeader>
            <CardBody>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="year" fontSize={12} />
                    <YAxis yAxisId="left" domain={[0, 4]} fontSize={12} label={{ value: 'ESG Score', angle: -90, position: 'insideLeft' }} />
                    <YAxis yAxisId="right" orientation="right" domain={[1.5, 3]} fontSize={12} label={{ value: 'ROA (%)', angle: 90, position: 'insideRight' }} />
                    <Tooltip />
                    <Line yAxisId="left" type="monotone" dataKey="env" stroke="#10b981" strokeWidth={2} name="Environmental" />
                    <Line yAxisId="left" type="monotone" dataKey="soc" stroke="#3b82f6" strokeWidth={2} name="Social" />
                    <Line yAxisId="left" type="monotone" dataKey="gov" stroke="#f59e0b" strokeWidth={2} name="Governance" />
                    <Line yAxisId="right" type="monotone" dataKey="roa" stroke="#ef4444" strokeWidth={2} name="ROA" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          {recommendations.length > 0 && (
            <Card>
              <CardHeader>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Target size={16} /> Improvement Recommendations
                </h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-3">
                  {recommendations.map((rec, idx) => {
                    const colors = {
                      Environmental: 'emerald',
                      Social: 'blue',
                      Governance: 'amber',
                    };
                    return (
                      <div key={idx} className={`p-3 bg-${colors[rec.category]}-50 dark:bg-${colors[rec.category]}-900/10 rounded-lg`}>
                        <div className={`font-bold text-${colors[rec.category]}-700 dark:text-${colors[rec.category]}-400`}>
                          {rec.category} Priority
                        </div>
                        <div className="text-xs mt-1">{rec.action}</div>
                        <div className="text-[10px] text-slate-500 mt-1">Potential impact: {rec.impact}</div>
                      </div>
                    );
                  })}
                </div>
              </CardBody>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Calculator size={16} /> Forecast Parameters
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Environmental Score (0-4)
                  </label>
                  <input 
                    type="range" min="0" max="4" step="0.1"
                    value={forecastParams.env}
                    onChange={(e) => setForecastParams({...forecastParams, env: parseFloat(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <div className="text-right text-xs mt-1">{forecastParams.env.toFixed(1)}</div>
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Social Score (0-4)
                  </label>
                  <input 
                    type="range" min="0" max="4" step="0.1"
                    value={forecastParams.soc}
                    onChange={(e) => setForecastParams({...forecastParams, soc: parseFloat(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <div className="text-right text-xs mt-1">{forecastParams.soc.toFixed(1)}</div>
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Governance Score (0-4)
                  </label>
                  <input 
                    type="range" min="0" max="4" step="0.1"
                    value={forecastParams.gov}
                    onChange={(e) => setForecastParams({...forecastParams, gov: parseFloat(e.target.value)})}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
                  />
                  <div className="text-right text-xs mt-1">{forecastParams.gov.toFixed(1)}</div>
                </div>
                
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Forecast Horizon
                  </label>
                  <select
                    value={forecastParams.years}
                    onChange={(e) => setForecastParams({...forecastParams, years: parseInt(e.target.value)})}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded p-2 text-sm"
                  >
                    <option value={1}>1 Year</option>
                    <option value={2}>2 Years</option>
                    <option value={3}>3 Years</option>
                    <option value={5}>5 Years</option>
                  </select>
                </div>
                
                <Button
                  onClick={handleRunForecast}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? 'Running Forecast...' : 'Run Forecast'}
                </Button>
                
                {result && (
                  <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg">
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      Projected ROA Impact
                    </div>
                    <div className="text-2xl font-bold text-emerald-600">
                      +{result.contribution}%
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      Estimated additional profit: USD {result.profit}M
                    </div>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};