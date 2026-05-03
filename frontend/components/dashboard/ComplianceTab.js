'use client';

import { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, AlertCircle, FileText } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';

export const ComplianceTab = ({ banks }) => {
  const [selectedFramework, setSelectedFramework] = useState('RBZ-ESG-2024');

  const frameworks = [
    {
      id: 'RBZ-ESG-2024',
      name: 'RBZ ESG Framework 2024',
      description: 'Central Bank mandatory ESG reporting requirements',
      requirements: [
        { id: 'R1', name: 'Carbon emissions disclosure', mandatory: true, category: 'Environmental' },
        { id: 'R2', name: 'Green lending portfolio', mandatory: true, category: 'Environmental' },
        { id: 'R3', name: 'Financial inclusion report', mandatory: true, category: 'Social' },
        { id: 'R4', name: 'Gender diversity metrics', mandatory: true, category: 'Social' },
        { id: 'R5', name: 'Board independence ratio', mandatory: true, category: 'Governance' },
        { id: 'R6', name: 'Anti-corruption policy', mandatory: true, category: 'Governance' },
      ],
    },
    {
      id: 'GRI-STD',
      name: 'GRI Standards',
      description: 'Global Reporting Initiative sustainability standards',
      requirements: [
        { id: 'GRI-302', name: 'Energy consumption', mandatory: false, category: 'Environmental' },
        { id: 'GRI-305', name: 'Emissions', mandatory: true, category: 'Environmental' },
        { id: 'GRI-405', name: 'Diversity & equal opportunity', mandatory: true, category: 'Social' },
        { id: 'GRI-413', name: 'Local communities', mandatory: false, category: 'Social' },
        { id: 'GRI-205', name: 'Anti-corruption', mandatory: true, category: 'Governance' },
      ],
    },
    {
      id: 'IFRS-S1',
      name: 'IFRS S1 (Sustainability)',
      description: 'International sustainability disclosure standards',
      requirements: [
        { id: 'S1-1', name: 'Governance disclosure', mandatory: true, category: 'Governance' },
        { id: 'S1-2', name: 'Strategy disclosure', mandatory: true, category: 'Strategy' },
        { id: 'S1-3', name: 'Risk management', mandatory: true, category: 'Risk' },
        { id: 'S1-4', name: 'Metrics & targets', mandatory: true, category: 'Performance' },
      ],
    },
  ];

  const getComplianceStatus = (bank, requirement) => {
    // Simplified compliance logic based on ESG scores
    if (requirement.mandatory) {
      if (bank.esg >= 11) return 'compliant';
      if (bank.esg >= 9) return 'partial';
      return 'non-compliant';
    }
    return bank.esg >= 10 ? 'compliant' : 'partial';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle2 size={16} className="text-emerald-500" />;
      case 'partial':
        return <AlertCircle size={16} className="text-amber-500" />;
      case 'non-compliant':
        return <XCircle size={16} className="text-red-500" />;
      default:
        return null;
    }
  };

  const currentFramework = frameworks.find(f => f.id === selectedFramework);
  
  // Calculate compliance statistics
  const compliantBanks = banks.filter(b => b.esg >= 11).length;
  const partialBanks = banks.filter(b => b.esg >= 9 && b.esg < 11).length;
  const nonCompliantBanks = banks.filter(b => b.esg < 9).length;
  const complianceRate = ((compliantBanks / banks.length) * 100).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <ShieldCheck size={16} /> Regulatory Compliance Dashboard
                </h3>
                <select
                  value={selectedFramework}
                  onChange={(e) => setSelectedFramework(e.target.value)}
                  className="text-xs border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-900"
                >
                  {frameworks.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
            </CardHeader>
            <CardBody>
              <div className="mb-4">
                <p className="text-sm font-medium">{currentFramework.name}</p>
                <p className="text-xs text-slate-500 mt-1">{currentFramework.description}</p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="pb-2 text-xs font-bold text-slate-500">Requirement</th>
                      <th className="pb-2 text-xs font-bold text-slate-500 text-center">Category</th>
                      <th className="pb-2 text-xs font-bold text-slate-500 text-center">Mandatory</th>
                      {banks.slice(0, 5).map(bank => (
                        <th key={bank._id} className="pb-2 text-xs font-bold text-slate-500 text-center">
                          {bank.name.split(' ')[0]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentFramework.requirements.map(req => (
                      <tr key={req.id} className="border-b border-slate-50 dark:border-slate-800">
                        <td className="py-3 text-sm">
                          <div className="font-medium">{req.name}</div>
                          <div className="text-[10px] text-slate-500">{req.id}</div>
                        </td>
                        <td className="py-3 text-center text-xs text-slate-500">{req.category}</td>
                        <td className="py-3 text-center">
                          {req.mandatory ? 
                            <span className="text-xs text-red-500 font-medium">Required</span> : 
                            <span className="text-xs text-slate-400">Optional</span>
                          }
                        </td>
                        {banks.slice(0, 5).map(bank => {
                          const status = getComplianceStatus(bank, req);
                          return (
                            <td key={bank._id} className="py-3 text-center">
                              <div className="flex justify-center">
                                {getStatusIcon(status)}
                              </div>
                              <div className="text-[10px] mt-1 text-slate-500">
                                {status === 'compliant' ? '✓' : status === 'partial' ? 'Δ' : '✗'}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {banks.length > 5 && (
                <div className="mt-3 text-center text-xs text-slate-500">
                  Showing 5 of {banks.length} banks
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold">Compliance Summary</h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg">
                  <div className="text-3xl font-bold text-emerald-600">{complianceRate}%</div>
                  <div className="text-xs text-slate-500 mt-1">Overall Compliance Rate</div>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 bg-emerald-50 dark:bg-emerald-900/10 rounded-lg">
                    <div className="text-lg font-bold text-emerald-600">{compliantBanks}</div>
                    <div className="text-[10px] text-slate-500">Compliant</div>
                  </div>
                  <div className="p-2 bg-amber-50 dark:bg-amber-900/10 rounded-lg">
                    <div className="text-lg font-bold text-amber-600">{partialBanks}</div>
                    <div className="text-[10px] text-slate-500">Partial</div>
                  </div>
                  <div className="p-2 bg-red-50 dark:bg-red-900/10 rounded-lg">
                    <div className="text-lg font-bold text-red-600">{nonCompliantBanks}</div>
                    <div className="text-[10px] text-slate-500">Non-Compliant</div>
                  </div>
                </div>
                
                <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                  <div className="text-xs font-bold text-slate-500 mb-2">Key Findings</div>
                  <ul className="space-y-2 text-xs">
                    <li className="flex items-start gap-2">
                      <AlertCircle size={12} className="text-amber-500 mt-0.5" />
                      <span>Social indicators have the highest non-compliance rate</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={12} className="text-emerald-500 mt-0.5" />
                      <span>Environmental reporting shows {Math.round((banks.filter(b => b.esg >= 10).length / banks.length) * 100)}% compliance</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <FileText size={12} className="text-blue-500 mt-0.5" />
                      <span>3 banks need to improve governance frameworks</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};