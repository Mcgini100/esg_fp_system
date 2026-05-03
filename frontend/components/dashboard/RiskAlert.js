'use client';

import { useState } from 'react';
import { XCircle, AlertTriangle, Info, ChevronRight, Calendar, AlertCircle, TrendingUp, Shield, DollarSign } from 'lucide-react';

export const RiskAlert = ({ type, title, description, time, bank, onClick }) => {
  const [expanded, setExpanded] = useState(false);

  const styles = {
    critical: "border-red-500 bg-red-50 text-red-900 dark:bg-red-900/10 dark:text-red-400",
    warning: "border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-900/10 dark:text-amber-400",
    info: "border-blue-500 bg-blue-50 text-blue-900 dark:bg-blue-900/10 dark:text-blue-400"
  };

  const icons = {
    critical: <XCircle size={18} />,
    warning: <AlertTriangle size={18} />,
    info: <Info size={18} />
  };

  // Get detailed explanation based on alert title
  const getAlertDetails = () => {
    if (title.includes('Governance Indicator Failure')) {
      return {
        triggerReason: 'Missing ESG reporting requirement (G2 - Sustainability Reporting) for FY2024. The bank failed to disclose their sustainability practices and governance framework.',
        impact: 'Governance score reduction of 1 point. Potential regulatory action from RBZ. Negative impact on investor confidence and access to green financing.',
        metrics: {
          'ESG Score Impact': '-1.2 points',
          'ROA Impact': '-0.051%',
          'Compliance Status': 'Non-Compliant',
          'Deadline': 'FY2024 Reporting'
        },
        recommendations: [
          'Immediately publish FY2024 sustainability report following GRI standards',
          'Establish dedicated ESG reporting team',
          'Implement automated data collection for ESG metrics',
          'Schedule quarterly ESG committee meetings',
          'Engage external auditors for ESG assurance'
        ],
        responsibleDept: 'ESG Compliance Department',
        timeline: '30 days for initial report, 90 days for full compliance'
      };
    } else if (title.includes('NPL Volatility')) {
      return {
        triggerReason: 'Significant increase in Non-Performing Loans from 6.8% to 9.1% within a single reporting period. This exceeds the RBZ threshold of 5% and indicates deteriorating credit quality.',
        impact: 'Increased provisioning requirements (additional $2.5M). Reduced profitability. Potential regulatory scrutiny. Higher cost of risk.',
        metrics: {
          'NPL Increase': '+2.3%',
          'Current NPL': '9.1%',
          'Industry Average': '5.2%',
          'Provisioning Required': '$2.5M'
        },
        recommendations: [
          'Launch immediate NPL recovery task force',
          'Restructure problematic loans with flexible repayment terms',
          'Enhance credit assessment for new loans',
          'Implement early warning system for potential defaults',
          'Strengthen collection department resources',
          'Review and tighten lending policies'
        ],
        responsibleDept: 'Credit Risk Department',
        timeline: 'Immediate action required, review monthly for 6 months'
      };
    } else if (title.includes('Environmental Score Gap')) {
      return {
        triggerReason: 'Bank scored only 3/4 on Environmental indicators. Missing Green Lending Disclosure (E3) - no reporting on green loan portfolio composition and environmental impact.',
        impact: 'ESG score below sector average (11.29 vs 11.54). Missed opportunity for green financing. Potential exclusion from sustainable investment funds.',
        metrics: {
          'Current Score': '3/4',
          'Target Score': '4/4',
          'Missing Indicator': 'E3 - Green Lending Disclosure',
          'Sector Average': '3.8/4'
        },
        recommendations: [
          'Develop green lending disclosure framework',
          'Track and report green loan portfolio metrics',
          'Set green financing targets (e.g., 15% of portfolio by 2026)',
          'Train relationship managers on green products',
          'Publish annual green finance report',
          'Consider joining UN Principles for Responsible Banking'
        ],
        responsibleDept: 'ESG Compliance & Risk Management',
        timeline: '60 days for disclosure framework, 6 months for first report'
      };
    }
    return {
      triggerReason: 'Automated monitoring system detected an anomaly requiring attention.',
      impact: 'Further investigation needed to determine impact.',
      metrics: {},
      recommendations: ['Review the alert details', 'Investigate root cause', 'Document findings'],
      responsibleDept: 'Risk Management',
      timeline: 'Immediate review required'
    };
  };

  const handleClick = () => {
    setExpanded(!expanded);
    if (onClick) onClick();
  };

  const details = getAlertDetails();

  return (
    <div className="mb-3">
      <div 
        onClick={handleClick}
        className={`flex gap-4 p-4 rounded-r-lg border-l-4 cursor-pointer transition-all hover:shadow-md ${styles[type]} ${expanded ? 'rounded-b-none' : ''}`}
      >
        <div className="mt-1">{icons[type]}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-bold leading-none">{title}</h4>
            <div className="flex items-center gap-2">
              <span className="text-[10px] opacity-70 font-medium">{time}</span>
              <ChevronRight size={16} className={`transform transition-transform ${expanded ? 'rotate-90' : ''}`} />
            </div>
          </div>
          <p className="text-xs opacity-80 leading-relaxed mb-2">{description}</p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-1.5 py-0.5 bg-black/5 dark:bg-white/5 rounded border border-black/10 dark:border-white/10 font-bold uppercase tracking-tight">
              {bank}
            </span>
            <span className="text-[10px] text-slate-500">
              Click for details →
            </span>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="bg-white dark:bg-slate-800 border border-t-0 border-slate-200 dark:border-slate-700 rounded-b-lg p-4 space-y-4">
          {/* Why Triggered */}
          <div className="border-l-4 border-red-500 pl-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle size={16} className="text-red-500" />
              <h5 className="font-bold text-sm">Why This Alert Was Triggered</h5>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">{details.triggerReason}</p>
          </div>

          {/* Impact */}
          <div className="border-l-4 border-amber-500 pl-3">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp size={16} className="text-amber-500" />
              <h5 className="font-bold text-sm">Impact on Bank</h5>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">{details.impact}</p>
          </div>

          {/* Key Metrics */}
          {Object.keys(details.metrics).length > 0 && (
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
              <h5 className="font-bold text-sm mb-2 flex items-center gap-2">
                <DollarSign size={14} />
                Key Metrics
              </h5>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(details.metrics).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">{key}:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          <div className="border-l-4 border-emerald-500 pl-3">
            <div className="flex items-center gap-2 mb-2">
              <Shield size={16} className="text-emerald-500" />
              <h5 className="font-bold text-sm">Recommended Actions</h5>
            </div>
            <ul className="space-y-2">
              {details.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <span className="text-emerald-500 mt-1">•</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>

          {/* Responsible Department & Timeline */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Responsible Department</span>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{details.responsibleDept}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-bold">Resolution Timeline</span>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{details.timeline}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium transition-all">
              Acknowledge Alert
            </button>
            <button className="px-3 py-1.5 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-xs font-medium transition-all">
              Assign to Team
            </button>
            <button className="px-3 py-1.5 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-xs font-medium transition-all">
              View Full Report
            </button>
          </div>
        </div>
      )}
    </div>
  );
};