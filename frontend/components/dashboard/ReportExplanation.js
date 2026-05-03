'use client';

import { X, FileText, Database, Brain, TrendingUp, Shield, FileSpreadsheet, Clock, BarChart, LineChart, PieChart, Info } from 'lucide-react';

export const ReportExplanation = ({ onClose }) => {
  const reportProcess = [
    {
      step: 1,
      title: 'Data Extraction',
      icon: <Database size={20} />,
      description: 'Data is extracted from multiple sources including Bank ERP systems, Central NPL Database, and Real-time ESG feeds.',
      details: [
        'Bank financial data (ROA, ROE, NPL, Assets) from ERP systems',
        'ESG indicator scores from live monitoring feeds (2026 module)',
        'Risk assessment metrics from risk engine algorithms',
        'Historical trend data (2018-2024) for comparative analysis',
        'Regulatory compliance data from RBZ and international frameworks'
      ]
    },
    {
      step: 2,
      title: 'Data Processing & Analysis',
      icon: <Brain size={20} />,
      description: 'Raw data is processed using advanced analytics and machine learning algorithms to generate insights.',
      details: [
        'ESG contribution calculation using fixed effects model (β₁=0.054, β₂=0.101, β₃=0.051)',
        'Risk scoring with weighted algorithms (NPL 40%, ESG 30%, ROA 30%)',
        'Trend analysis with 95% confidence intervals and regression models',
        'Comparative benchmarking against sector averages and regional peers',
        'Anomaly detection for real-time risk identification'
      ]
    },
    {
      step: 3,
      title: 'Report Generation',
      icon: <FileText size={20} />,
      description: 'Reports are generated in your chosen format with comprehensive insights and visualizations.',
      details: [
        'JSON: Machine-readable format for API integration and further analysis',
        'CSV: Excel-compatible format with structured data for pivot tables',
        'PDF: Professional formatted reports with charts and executive summaries',
        'Includes executive summary, detailed analysis, and actionable recommendations',
        'Automatic recommendations based on risk levels and performance gaps'
      ]
    },
    {
      step: 4,
      title: 'Quality Assurance & Validation',
      icon: <Shield size={20} />,
      description: 'Reports undergo automated quality checks and validation before delivery.',
      details: [
        'Data completeness validation across all banks',
        'Statistical consistency checks for calculated metrics',
        'Regulatory compliance verification against RBZ requirements',
        'Historical trend validation for accuracy',
        'Peer review and cross-validation for critical reports'
      ]
    },
    {
      step: 5,
      title: 'Distribution & Notifications',
      icon: <Clock size={20} />,
      description: 'Reports are delivered through multiple channels with real-time notifications.',
      details: [
        'Available for immediate download in the dashboard',
        'Email notifications with report summary and download link',
        'Push notifications for critical findings requiring attention',
        'Integration with department-specific communication channels',
        'Archive storage for audit and historical tracking'
      ]
    }
  ];

  const reportTypes = [
    {
      type: 'ESG Performance Report',
      icon: <BarChart size={20} />,
      description: 'Comprehensive analysis of Environmental, Social, and Governance metrics',
      contents: [
        'Overall ESG scores and rankings',
        'Category breakdown (Environmental, Social, Governance)',
        'Trend analysis over 5 years',
        'Benchmarking against sector averages',
        'ESG contribution to financial performance'
      ]
    },
    {
      type: 'Risk Assessment Report',
      icon: <Shield size={20} />,
      description: 'Detailed risk analysis with mitigation strategies',
      contents: [
        'Overall risk scores and classifications',
        'Credit, operational, market, and regulatory risk analysis',
        'NPL trends and early warning indicators',
        'Risk mitigation recommendations with priorities',
        'Recovery timelines and KPIs'
      ]
    },
    {
      type: 'Compliance Report',
      icon: <FileSpreadsheet size={20} />,
      description: 'Regulatory compliance status and gap analysis',
      contents: [
        'RBZ ESG Framework 2024 compliance status',
        'GRI Standards adoption metrics',
        'IFRS S1 readiness assessment',
        'Gap analysis with remediation timelines',
        'Compliance scorecards per institution'
      ]
    }
  ];

  const dataSources = [
    {
      source: 'Bank ERP Systems',
      type: 'Real-time API',
      frequency: 'Daily sync',
      description: 'Financial data including ROA, ROE, NPL, and asset information'
    },
    {
      source: 'Central NPL Database',
      type: 'Database Connection',
      frequency: 'Real-time',
      description: 'Non-performing loan transactions and credit risk metrics'
    },
    {
      source: 'ESG Live Feed',
      type: 'WebSocket',
      frequency: 'Real-time (2026 module)',
      description: 'Live ESG indicator monitoring and event detection'
    },
    {
      source: 'Historical Data Warehouse',
      type: 'Data Lake',
      frequency: 'Static (2018-2024)',
      description: '5-year historical data for trend analysis and benchmarking'
    }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-slate-900 p-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Info className="text-emerald-500" size={24} />
              <h2 className="text-xl font-bold">How Reports Are Generated</h2>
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
        <div className="p-6 space-y-8">
          {/* Overview */}
          <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-4">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <TrendingUp size={18} className="text-emerald-500" />
              Report Generation Overview
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              The ESG-FP Monitoring System generates comprehensive reports by integrating real-time data from multiple sources,
              applying advanced analytics models, and presenting insights in your preferred format. Each report is customized
              based on your department&apos;s permissions and requirements.
            </p>
          </div>

          {/* Process Steps */}
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Clock size={18} className="text-blue-500" />
              Report Generation Process
            </h3>
            <div className="space-y-4">
              {reportProcess.map((step) => (
                <div key={step.step} className="flex gap-4 p-4 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                      {step.icon}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center font-bold">
                        {step.step}
                      </span>
                      <h3 className="font-bold">{step.title}</h3>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                      {step.description}
                    </p>
                    <ul className="space-y-1">
                      {step.details.map((detail, idx) => (
                        <li key={idx} className="text-xs text-slate-500 flex items-start gap-2">
                          <span className="text-emerald-500 mt-1">•</span>
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Report Types */}
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <FileSpreadsheet size={18} className="text-purple-500" />
              Available Report Types
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reportTypes.map((type, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2 mb-2">
                    {type.icon}
                    <div className="font-semibold text-sm">{type.type}</div>
                  </div>
                  <p className="text-xs text-slate-500 mb-3">{type.description}</p>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Contents:</div>
                  <ul className="space-y-1">
                    {type.contents.map((content, i) => (
                      <li key={i} className="text-[10px] text-slate-500 flex items-start gap-1">
                        <span className="text-emerald-500">✓</span>
                        {content}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Data Sources */}
          <div>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Database size={18} className="text-amber-500" />
              Data Sources & Integration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dataSources.map((source, idx) => (
                <div key={idx} className="p-3 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{source.source}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full">
                      {source.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-1">{source.description}</p>
                  <span className="text-[10px] text-slate-400">Sync: {source.frequency}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Methodology */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <h3 className="font-bold mb-2 flex items-center gap-2">
              <Brain size={18} className="text-blue-500" />
              Methodology & Calculations
            </h3>
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <p><strong className="text-slate-700 dark:text-slate-300">ESG Scoring:</strong> Calculated using fixed effects model with coefficients: Environmental (0.054), Social (0.101), and Governance (0.051). Each indicator scored 0-4 based on disclosure and performance.</p>
              <p><strong className="text-slate-700 dark:text-slate-300">Risk Scoring:</strong> Weighted algorithm considering NPL ratios (40%), ESG scores (30%), and ROA performance (30%). Risk levels: High (&gt;60), Medium (30-60), Low (&lt;30).</p>
              <p><strong className="text-slate-700 dark:text-slate-300">Compliance Assessment:</strong> Based on RBZ ESG Framework 2024, GRI Standards, and IFRS S1 requirements. Evaluated for mandatory vs. voluntary compliance.</p>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center text-xs text-slate-400 pt-4 border-t border-slate-200 dark:border-slate-700">
            <p>Reports are generated in real-time using the latest available data. For historical reports, data is sourced from the data warehouse.</p>
            <p className="mt-1">© 2026 ESG-FP Monitoring System - All Rights Reserved</p>
          </div>
        </div>
      </div>
    </div>
  );
};