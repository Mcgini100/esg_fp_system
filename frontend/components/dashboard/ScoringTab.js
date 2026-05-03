'use client';

import { useState } from 'react';
import { Layers, TrendingUp, Award, Target } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ESGLineChart } from '@/components/charts/ESGLineChart';
import { TREND_DATA } from '@/lib/constants';

export const ScoringTab = ({ banks }) => {
  const [selectedBank, setSelectedBank] = useState(null);
  
  const categories = [
    { name: 'Environmental', color: 'emerald', weight: 0.054, maxScore: 4 },
    { name: 'Social', color: 'blue', weight: 0.101, maxScore: 4 },
    { name: 'Governance', color: 'amber', weight: 0.051, maxScore: 4 },
  ];

  const getCategoryScore = (bank, category) => {
    const indices = {
      Environmental: [0, 1, 2, 3],
      Social: [4, 5, 6, 7],
      Governance: [8, 9, 10, 11],
    };
    const categoryIndices = indices[category];
    return bank.scores.filter((_, idx) => categoryIndices.includes(idx)).reduce((a, b) => a + b, 0);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Layers size={16} /> ESG Score Distribution
              </h3>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {banks.map(bank => (
                  <div 
                    key={bank._id}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-3 rounded-lg transition-colors"
                    onClick={() => setSelectedBank(bank)}
                  >
                    <div className="flex justify-between mb-2">
                      <span className="font-bold text-sm">{bank.name}</span>
                      <span className="text-sm font-semibold text-emerald-600">{bank.esg.toFixed(2)}/12</span>
                    </div>
                    <div className="flex gap-1">
                      {categories.map((cat, idx) => {
                        const score = getCategoryScore(bank, cat.name);
                        const percentage = (score / cat.maxScore) * 100;
                        return (
                          <div key={idx} className="flex-1">
                            <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full bg-${cat.color}-500`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-center mt-1 text-slate-500">
                              {cat.name.slice(0, 3)}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <TrendingUp size={16} /> Historical ESG Trends
              </h3>
            </CardHeader>
            <CardBody>
              <ESGLineChart data={TREND_DATA} height={300} />
            </CardBody>
          </Card>
        </div>

        <div>
          {selectedBank ? (
            <Card>
              <CardHeader>
                <h3 className="text-sm font-bold">Detailed Score: {selectedBank.name}</h3>
              </CardHeader>
              <CardBody>
                <div className="space-y-4">
                  {categories.map((cat, idx) => {
                    const score = getCategoryScore(selectedBank, cat.name);
                    const percentage = (score / cat.maxScore) * 100;
                    return (
                      <div key={idx}>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs font-medium">{cat.name}</span>
                          <span className="text-xs font-bold">{score}/{cat.maxScore}</span>
                        </div>
                        <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full bg-${cat.color}-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">
                          Weight: {cat.weight} | Impact: +{(cat.weight * score * 100).toFixed(2)}% ROA
                        </div>
                      </div>
                    );
                  })}
                  
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-lg">
                      <div className="text-xs text-slate-500 mb-1">Overall ESG Impact on ROA</div>
                      <div className="text-2xl font-bold text-emerald-600">
                        +{((selectedBank.esg / 12) * 2.5).toFixed(2)}%
                      </div>
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardBody className="text-center py-12">
                <Award size={48} className="mx-auto text-slate-400 mb-3" />
                <p className="text-sm text-slate-500">Select a bank to view detailed ESG scoring</p>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};