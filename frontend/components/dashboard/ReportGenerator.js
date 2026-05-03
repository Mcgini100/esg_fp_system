'use client';

import { useState } from 'react';
import { FileText, Download, FileJson, FileSpreadsheet, Calendar, Settings, X } from 'lucide-react';
import axios from 'axios';
import { useBanks } from '@/hooks/useBanks';
import { Info } from 'lucide-react';
import { ReportExplanation } from './ReportExplanation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const ReportGenerator = ({ onClose }) => {
  const [reportType, setReportType] = useState('esg-performance');
  const [format, setFormat] = useState('json');
  const [dateRange, setDateRange] = useState('current');
  const [framework, setFramework] = useState('RBZ-ESG-2024');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const { banks } = useBanks();
  const [showExplanation, setShowExplanation] = useState(false);

  const reportTypes = [
    { id: 'esg-performance', name: 'ESG Performance Report', icon: <FileText size={16} />, description: 'Comprehensive ESG metrics, trends, and bank performance analysis' },
    { id: 'risk-assessment', name: 'Risk Assessment Report', icon: <Settings size={16} />, description: 'Risk scores, levels, and mitigation recommendations' },
    { id: 'compliance', name: 'Compliance Report', icon: <FileSpreadsheet size={16} />, description: 'Regulatory framework compliance status and gaps' },
  ];

  const formats = [
    { id: 'json', name: 'JSON', icon: <FileJson size={14} />, description: 'Machine-readable format for API integration' },
    { id: 'csv', name: 'CSV', icon: <FileText size={14} />, description: 'Standard comma-separated values' },
    { id: 'xlsx', name: 'Excel (XLSX)', icon: <FileSpreadsheet size={14} />, description: 'Formatted spreadsheet with colors' },
  ];

  const dateRanges = [
    { id: 'current', name: 'Current Period' },
    { id: 'quarterly', name: 'Quarterly' },
    { id: 'yearly', name: 'Year to Date' },
  ];

  const frameworks = [
    { id: 'RBZ-ESG-2024', name: 'RBZ ESG Framework 2024' },
    { id: 'GRI-STD', name: 'GRI Standards' },
    { id: 'IFRS-S1', name: 'IFRS S1 Sustainability' },
  ];

  const getToken = () => {
    return localStorage.getItem('token');
  };

  const handleGenerateReport = async () => {
    setGenerating(true);
    setProgress(0);
    
    try {
      // Simulate progress
      const interval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 200);
      
      let endpoint = '';
      let payload = { format, dateRange };
      
      switch (reportType) {
        case 'esg-performance':
          endpoint = '/reports/esg-performance';
          payload = { format, dateRange, includeCharts: true };
          break;
        case 'risk-assessment':
          endpoint = '/reports/risk-assessment';
          payload = { format };
          break;
        case 'compliance':
          endpoint = '/reports/compliance';
          payload = { framework, format };
          break;
      }
      
      const response = await axios.post(`${API_URL}${endpoint}`, payload, {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        responseType: (format === 'csv' || format === 'xlsx') ? 'blob' : 'json',
      });
      
      clearInterval(interval);
      setProgress(100);
      
      if (format === 'csv' || format === 'xlsx') {
        // Download file
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const extension = format === 'xlsx' ? 'xlsx' : 'csv';
        link.setAttribute('download', `${reportType}-report-${timestamp}.${extension}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        setTimeout(() => {
          setGenerating(false);
          onClose();
        }, 1000);
      } else {
        // JSON format - show preview
        console.log('Report data:', response.data);
        alert(`Report generated successfully!\n\nYou can view the data in the browser console.\n\nSummary:\n- Total Banks: ${response.data.data.summary?.totalBanks || 'N/A'}\n- Generated: ${new Date().toLocaleString()}`);
        
        setTimeout(() => {
          setGenerating(false);
          onClose();
        }, 1500);
      }
      
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please try again.\n\nError: ' + (error.response?.data?.error || error.message));
      setGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="text-emerald-500" size={24} />
              <h2 className="text-xl font-bold">Generate Report</h2>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Report Type Selection */}
          <div>
            <label className="block text-sm font-bold mb-3">Report Type</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {reportTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setReportType(type.id)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    reportType === type.id
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {type.icon}
                    <span className="font-semibold text-sm">{type.name}</span>
                  </div>
                  <p className="text-xs text-slate-500">{type.description}</p>
                </button>
              ))}
            </div>
          </div>
          
          {/* Format Selection */}
          <div>
            <label className="block text-sm font-bold mb-3">Format</label>
            <div className="flex gap-3">
              {formats.map(f => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className={`flex-1 p-3 rounded-xl border-2 transition-all text-center ${
                    format === f.id
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2 mb-1">
                    {f.icon}
                    <span className="font-semibold text-sm">{f.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-500">{f.description}</p>
                </button>
              ))}
            </div>
          </div>
          
          {/* Date Range (for ESG report) */}
          {reportType === 'esg-performance' && (
            <div>
              <label className="block text-sm font-bold mb-3">Date Range</label>
              <div className="flex gap-3">
                {dateRanges.map(range => (
                  <button
                    key={range.id}
                    onClick={() => setDateRange(range.id)}
                    className={`flex-1 p-2 rounded-lg border transition-all text-center text-sm ${
                      dateRange === range.id
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 font-semibold'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <Calendar size={12} />
                      {range.name}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Framework Selection (for compliance report) */}
          {reportType === 'compliance' && (
            <div>
              <label className="block text-sm font-bold mb-3">Regulatory Framework</label>
              <select
                value={framework}
                onChange={(e) => setFramework(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {frameworks.map(f => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
          )}
          
          {/* Report Summary */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
            <h4 className="text-sm font-bold mb-2">Report Summary</h4>
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <p>• {reportTypes.find(t => t.id === reportType)?.name}</p>
              <p>• Format: {format.toUpperCase()}</p>
              {reportType === 'esg-performance' && <p>• Date Range: {dateRanges.find(r => r.id === dateRange)?.name}</p>}
              {reportType === 'compliance' && <p>• Framework: {frameworks.find(f => f.id === framework)?.name}</p>}
              <p>• Banks Included: {banks?.length || 0}</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          {generating && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Generating report...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleGenerateReport}
              disabled={generating}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Download size={18} />
              {generating ? 'Generating...' : 'Generate Report'}
            </button>
            <button
              onClick={onClose}
              disabled={generating}
              className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};