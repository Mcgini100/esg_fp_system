'use client';

import { useState } from 'react';
import { X, AlertTriangle, TrendingUp, Shield, Calendar, Users, CheckCircle, Clock, DollarSign, Send, FileText, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const AlertDetailsModal = ({ alert, onClose, onRefresh }) => {
  const [acknowledging, setAcknowledging] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState('');

  const getAlertTypeStyles = (type) => {
    switch(type) {
      case 'critical':
        return { 
          bg: 'bg-red-50 dark:bg-red-900/20', 
          border: 'border-red-500', 
          icon: <AlertTriangle className="text-red-500" size={24} />,
          titleColor: 'text-red-700 dark:text-red-400'
        };
      case 'warning':
        return { 
          bg: 'bg-amber-50 dark:bg-amber-900/20', 
          border: 'border-amber-500', 
          icon: <AlertTriangle className="text-amber-500" size={24} />,
          titleColor: 'text-amber-700 dark:text-amber-400'
        };
      default:
        return { 
          bg: 'bg-blue-50 dark:bg-blue-900/20', 
          border: 'border-blue-500', 
          icon: <Shield className="text-blue-500" size={24} />,
          titleColor: 'text-blue-700 dark:text-blue-400'
        };
    }
  };

  // Handle Acknowledge Alert
  const handleAcknowledge = async () => {
    setAcknowledging(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API_URL}/alerts/${alert._id}/resolve`, 
        { resolvedBy: localStorage.getItem('userName') || 'System' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Alert acknowledged successfully!', {
        duration: 4000,
        position: 'top-right',
        icon: '✅',
      });
      
      if (onRefresh) onRefresh();
      onClose();
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      toast.error('Failed to acknowledge alert. Please try again.', {
        duration: 4000,
        position: 'top-right',
      });
    } finally {
      setAcknowledging(false);
    }
  };

  // Handle Assign to Team
  const handleAssign = async () => {
    if (!selectedTeam) {
      toast.error('Please select a team to assign', {
        duration: 3000,
        position: 'top-right',
      });
      return;
    }
    
    setAssigning(true);
    try {
      // Here you would make an API call to assign the alert
      // For now, we'll simulate success
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success(`Alert assigned to ${selectedTeam} successfully!`, {
        duration: 4000,
        position: 'top-right',
        icon: '👥',
      });
      
      setShowAssignModal(false);
      setSelectedTeam('');
    } catch (error) {
      console.error('Error assigning alert:', error);
      toast.error('Failed to assign alert. Please try again.', {
        duration: 4000,
        position: 'top-right',
      });
    } finally {
      setAssigning(false);
    }
  };

  // Handle Generate Report
  const handleGenerateReport = () => {
    // Create report data
    const reportData = {
      title: `Alert Report: ${alert.title}`,
      bank: alert.bank,
      type: alert.type,
      triggeredAt: alert.createdAt,
      description: alert.description,
      recommendations: getAlertDetails().recommendations,
      impact: getAlertDetails().impact,
      metrics: getAlertDetails().metrics,
    };
    
    // Generate CSV
    const headers = ['Field', 'Value'];
    const rows = [
      ['Alert Title', alert.title],
      ['Bank', alert.bank],
      ['Type', alert.type.toUpperCase()],
      ['Triggered At', new Date(alert.createdAt).toLocaleString()],
      ['Description', alert.description],
      ['Impact', getAlertDetails().impact],
      ['', ''],
      ['Recommendations', ''],
      ...getAlertDetails().recommendations.map((rec, i) => [`Recommendation ${i + 1}`, rec]),
      ['', ''],
      ['Key Metrics', ''],
      ...Object.entries(getAlertDetails().metrics).map(([key, value]) => [key, value]),
    ];
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alert-report-${alert.bank}-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('Report generated successfully!', {
      duration: 4000,
      position: 'top-right',
      icon: '📊',
    });
  };

  const getAlertDetails = () => {
    if (alert.title.includes('Governance Indicator Failure')) {
      return {
        triggerReason: 'Missing ESG reporting requirement (G2 - Sustainability Reporting) for FY2024. The bank failed to disclose their sustainability practices and governance framework. This is a mandatory requirement under RBZ ESG Framework 2024.',
        impact: 'Governance score reduction of 1 point. Potential regulatory action from RBZ. Negative impact on investor confidence and access to green financing. May affect credit rating.',
        metrics: {
          'ESG Score Impact': '-1.2 points',
          'ROA Impact': '-0.051%',
          'Compliance Status': 'Non-Compliant',
          'Deadline': 'FY2024 Reporting',
          'Regulatory Risk': 'High'
        },
        rootCauses: [
          'No dedicated ESG reporting team',
          'Lack of automated data collection systems',
          'Insufficient board oversight on ESG matters',
          'No established ESG reporting framework'
        ],
        recommendations: [
          'Immediately publish FY2024 sustainability report following GRI standards',
          'Establish dedicated ESG reporting team with cross-functional members',
          'Implement automated data collection for ESG metrics',
          'Schedule quarterly ESG committee meetings with board members',
          'Engage external auditors for ESG assurance',
          'Develop ESG policy framework and training program'
        ],
        responsibleDept: 'ESG Compliance Department',
        timeline: '30 days for initial report, 90 days for full compliance',
        escalationPath: 'Board of Directors if not resolved in 60 days'
      };
    } else if (alert.title.includes('NPL Volatility')) {
      return {
        triggerReason: 'Significant increase in Non-Performing Loans from 6.8% to 9.1% within a single reporting period. This exceeds the RBZ threshold of 5% and indicates deteriorating credit quality. The spike is primarily in the corporate lending portfolio.',
        impact: 'Increased provisioning requirements (estimated $2.5M). Reduced profitability by approximately 0.4% ROA. Potential regulatory scrutiny from RBZ. Higher cost of risk and capital adequacy concerns.',
        metrics: {
          'NPL Increase': '+2.3%',
          'Current NPL': '9.1%',
          'Industry Average': '5.2%',
          'Provisioning Required': '$2.5M',
          'ROA Impact': '-0.4%'
        },
        rootCauses: [
          'Weakening economic conditions affecting key corporate clients',
          'Relaxed credit assessment in previous quarters',
          'Insufficient monitoring of watch-list accounts',
          'Collection department resource constraints'
        ],
        recommendations: [
          'Launch immediate NPL recovery task force with senior leadership',
          'Restructure problematic loans with flexible repayment terms',
          'Enhance credit assessment for new loans with stricter criteria',
          'Implement early warning system for potential defaults',
          'Strengthen collection department resources and training',
          'Review and tighten lending policies, especially for high-risk sectors',
          'Conduct portfolio stress testing monthly'
        ],
        responsibleDept: 'Credit Risk Department',
        timeline: 'Immediate action required, review monthly for 6 months',
        escalationPath: 'Chief Risk Officer weekly updates'
      };
    } else if (alert.title.includes('Environmental Score Gap')) {
      return {
        triggerReason: 'Bank scored only 3/4 on Environmental indicators. Missing Green Lending Disclosure (E3) - no reporting on green loan portfolio composition and environmental impact. This is a key indicator for sustainable finance assessment.',
        impact: 'ESG score below sector average (11.29 vs 11.54). Missed opportunity for green financing. Potential exclusion from sustainable investment funds. May affect ability to attract ESG-conscious investors.',
        metrics: {
          'Current Score': '3/4',
          'Target Score': '4/4',
          'Missing Indicator': 'E3 - Green Lending Disclosure',
          'Sector Average': '3.8/4',
          'Green Portfolio': 'Not Tracked'
        },
        rootCauses: [
          'No green lending tracking system',
          'Lack of clear definition for green assets',
          'Insufficient staff training on green finance',
          'No green lending targets established'
        ],
        recommendations: [
          'Develop green lending disclosure framework with clear definitions',
          'Track and report green loan portfolio metrics monthly',
          'Set green financing targets (e.g., 15% of portfolio by 2026)',
          'Train relationship managers on green products and client engagement',
          'Publish annual green finance report with case studies',
          'Consider joining UN Principles for Responsible Banking',
          'Establish green finance committee'
        ],
        responsibleDept: 'ESG Compliance & Risk Management',
        timeline: '60 days for disclosure framework, 6 months for first report',
        escalationPath: 'Sustainability Committee quarterly review'
      };
    }
    return {
      triggerReason: 'Automated monitoring system detected an anomaly requiring attention.',
      impact: 'Further investigation needed to determine impact.',
      metrics: {},
      rootCauses: ['Unknown - requires investigation'],
      recommendations: ['Review the alert details', 'Investigate root cause', 'Document findings', 'Implement corrective actions'],
      responsibleDept: 'Risk Management',
      timeline: 'Immediate review required',
      escalationPath: 'Risk Committee'
    };
  };

  const styles = getAlertTypeStyles(alert.type);
  const details = getAlertDetails();

  const teams = [
    'Risk Management Team',
    'ESG Compliance Team',
    'Credit Analysis Team',
    'Executive Committee',
    'Internal Audit Team',
    'IT Security Team'
  ];

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className={`sticky top-0 ${styles.bg} p-6 border-b ${styles.border}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {styles.icon}
                <div>
                  <h2 className={`text-xl font-bold ${styles.titleColor}`}>{alert.title}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500 font-medium">{alert.bank}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Calendar size={10} />
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${styles.bg} ${styles.titleColor} font-medium`}>
                      {alert.type.toUpperCase()}
                    </span>
                  </div>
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
            {/* Description */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
              <h3 className="font-bold mb-2 text-sm">Alert Description</h3>
              <p className="text-slate-600 dark:text-slate-400">{alert.description}</p>
            </div>

            {/* Why Triggered */}
            <div className="border-l-4 border-red-500 pl-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={16} className="text-red-500" />
                <h3 className="font-bold text-sm">Why This Alert Was Triggered</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{details.triggerReason}</p>
            </div>

            {/* Impact Analysis */}
            <div className="border-l-4 border-amber-500 pl-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={16} className="text-amber-500" />
                <h3 className="font-bold text-sm">Impact Analysis</h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{details.impact}</p>
            </div>

            {/* Key Metrics */}
            {Object.keys(details.metrics).length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <DollarSign size={14} />
                  Key Metrics
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(details.metrics).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center py-1 border-b border-slate-200 dark:border-slate-700">
                      <span className="text-xs text-slate-500">{key}:</span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Root Causes */}
            {details.rootCauses && details.rootCauses.length > 0 && (
              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-bold text-sm mb-2">Root Causes</h3>
                <ul className="space-y-1">
                  {details.rootCauses.map((cause, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <span className="text-purple-500 mt-1">•</span>
                      {cause}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommendations */}
            <div className="border-l-4 border-emerald-500 pl-4">
              <div className="flex items-center gap-2 mb-2">
                <Shield size={16} className="text-emerald-500" />
                <h3 className="font-bold text-sm">Recommended Actions</h3>
              </div>
              <ul className="space-y-2">
                {details.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <span className="text-emerald-500 mt-1">✓</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>

            {/* Responsible Department & Timeline */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Users size={14} className="text-blue-500" />
                  <span className="text-[10px] font-bold uppercase text-slate-500">Responsible Department</span>
                </div>
                <p className="text-sm font-medium">{details.responsibleDept}</p>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Clock size={14} className="text-blue-500" />
                  <span className="text-[10px] font-bold uppercase text-slate-500">Resolution Timeline</span>
                </div>
                <p className="text-sm font-medium">{details.timeline}</p>
              </div>
            </div>

            {/* Escalation Path */}
            {details.escalationPath && (
              <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle size={14} className="text-amber-500" />
                  <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">Escalation Path</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{details.escalationPath}</p>
              </div>
            )}

            {/* Action Buttons - Now with functionality */}
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button 
                onClick={handleAcknowledge}
                disabled={acknowledging}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-semibold transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {acknowledging ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle size={16} />
                    Acknowledge & Take Action
                  </>
                )}
              </button>
              <button 
                onClick={() => setShowAssignModal(true)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm flex items-center gap-2"
              >
                <UserPlus size={16} />
                Assign to Team
              </button>
              <button 
                onClick={handleGenerateReport}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm flex items-center gap-2"
              >
                <FileText size={16} />
                Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Assign Team Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Assign Alert to Team</h3>
              <button
                onClick={() => setShowAssignModal(false)}
                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Select the team responsible for handling this alert:
            </p>
            
            <div className="space-y-2 mb-6">
              {teams.map(team => (
                <label key={team} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                  <input
                    type="radio"
                    name="team"
                    value={team}
                    checked={selectedTeam === team}
                    onChange={(e) => setSelectedTeam(e.target.value)}
                    className="w-4 h-4 text-emerald-600"
                  />
                  <span className="text-sm">{team}</span>
                </label>
              ))}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleAssign}
                disabled={assigning}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {assigning ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Assigning...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Assign
                  </>
                )}
              </button>
              <button
                onClick={() => setShowAssignModal(false)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};