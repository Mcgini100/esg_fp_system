'use client';

import { useState, useEffect } from 'react';
import { X, AlertTriangle, TrendingUp, Shield, DollarSign, BookOpen, CheckCircle, Clock, Users, Info } from 'lucide-react';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const RiskAnalysisModal = ({ bank, onClose }) => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRisk, setSelectedRisk] = useState(null);

  useEffect(() => {
    fetchRiskAnalysis();
  }, []);

  const fetchRiskAnalysis = async () => {
    try {
      const response = await axios.get(`${API_URL}/risk-engine/analyze/${bank._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setAnalysis(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching risk analysis:', error);
      // Set demo data for testing
      setAnalysis({
        bankName: bank.name,
        overallRiskScore: 65,
        riskLevel: 'High',
        categories: {
          creditRisk: {
            level: 'high',
            metric: 8.5,
            explanation: 'NPL ratio exceeds 8%, indicating significant credit quality deterioration.',
            impact: 'High NPL ratios reduce profitability and may lead to regulatory intervention.',
            mitigationStrategies: [
              'Launch immediate NPL recovery initiative with dedicated task force',
              'Restructure problematic loans and enhance collection efforts',
              'Implement stricter credit assessment criteria for new loans'
            ],
            priority: 'Critical',
            estimatedRecoveryTime: '3-6 months'
          },
          esgRisk: {
            level: 'high',
            metric: 10.2,
            explanation: 'ESG score below 11 indicates gaps in ESG practices.',
            impact: 'Poor ESG performance can lead to regulatory fines and reputational damage.',
            mitigationStrategies: [
              'Establish ESG committee with board oversight',
              'Develop ESG policy framework and reporting mechanisms',
              'Implement green financing products'
            ],
            priority: 'High',
            estimatedRecoveryTime: '6-12 months'
          }
        },
        recommendations: [
          {
            priority: 'Critical',
            action: 'NPL Reduction Program',
            details: 'Launch immediate NPL recovery initiative with dedicated task force',
            kpi: 'Reduce NPL to below 5% within 6 months',
            owner: 'Credit Risk Department'
          }
        ]
      });
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch(level?.toLowerCase()) {
      case 'high':
      case 'critical':
        return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'medium':
        return 'text-amber-600 bg-amber-50 dark:bg-amber-900/20';
      case 'low':
        return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      default:
        return 'text-slate-600 bg-slate-50 dark:bg-slate-800';
    }
  };

  const getRiskIcon = (key) => {
    switch(key) {
      case 'creditRisk': return <DollarSign size={20} className="text-blue-500" />;
      case 'esgRisk': return <Shield size={20} className="text-emerald-500" />;
      case 'profitabilityRisk': return <TrendingUp size={20} className="text-amber-500" />;
      case 'governanceRisk': return <Users size={20} className="text-purple-500" />;
      default: return <Info size={20} className="text-slate-500" />;
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto"></div>
          <p className="mt-4 text-slate-500">Analyzing risks...</p>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">{analysis.bankName} - Risk Analysis</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getRiskColor(analysis.riskLevel)}`}>
                  {analysis.riskLevel} Risk
                </span>
                <span className="text-sm text-slate-500">Risk Score: {analysis.overallRiskScore}/100</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Risk Categories */}
          <div>
            <h3 className="font-bold mb-3">Risk Categories</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(analysis.categories).map(([key, risk]) => (
                <button
                  key={key}
                  onClick={() => setSelectedRisk(selectedRisk === key ? null : key)}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    selectedRisk === key 
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getRiskIcon(key)}
                      <h3 className="font-semibold capitalize">{key.replace('Risk', '')} Risk</h3>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${getRiskColor(risk.priority || risk.level)}`}>
                      {risk.priority || (risk.level === 'high' ? 'High' : risk.level === 'medium' ? 'Medium' : 'Low')}
                    </span>
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                    {risk.metric ? `Metric: ${risk.metric.toFixed(2)} | ` : ''}Level: {risk.level}
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{risk.explanation}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Risk Details */}
          {selectedRisk && analysis.categories[selectedRisk] && (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 animate-in fade-in duration-300">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={20} className="text-emerald-500" />
                <h3 className="font-bold text-lg">Detailed Analysis & Mitigation</h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-2">Explanation</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {analysis.categories[selectedRisk].explanation}
                  </p>
                </div>
                
                {analysis.categories[selectedRisk].impact && (
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Impact on Bank</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {analysis.categories[selectedRisk].impact}
                    </p>
                  </div>
                )}
                
                <div>
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <CheckCircle size={16} className="text-emerald-500" />
                    Mitigation Strategies
                  </h4>
                  <ul className="space-y-2">
                    {analysis.categories[selectedRisk].mitigationStrategies?.map((strategy, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <span className="text-emerald-500 mt-1">•</span>
                        {strategy}
                      </li>
                    ))}
                  </ul>
                </div>
                
                {analysis.categories[selectedRisk].estimatedRecoveryTime && (
                  <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                    <Clock size={16} className="text-emerald-500" />
                    <span className="text-sm">Estimated recovery time: {analysis.categories[selectedRisk].estimatedRecoveryTime}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Overall Recommendations */}
          {analysis.recommendations && analysis.recommendations.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <AlertTriangle size={18} className="text-blue-500" />
                Overall Recommendations
              </h3>
              <div className="space-y-3">
                {analysis.recommendations.map((rec, idx) => (
                  <div key={idx} className="border-l-4 border-blue-500 pl-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">{rec.action}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getRiskColor(rec.priority)}`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">{rec.details}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
                      {rec.kpi && <span>KPI: {rec.kpi}</span>}
                      {rec.owner && <span>Owner: {rec.owner}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};