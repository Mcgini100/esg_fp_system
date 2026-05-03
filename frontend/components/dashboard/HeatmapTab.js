'use client';

import { Globe, Info } from 'lucide-react';
import { HeatmapCell } from './HeatmapCell';
import { INDICATORS } from '@/lib/constants';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';

export const HeatmapTab = ({ banks }) => {
  // Calculate category scores for each bank
  const getCategoryScore = (bank, category) => {
    const indices = {
      Environmental: [0, 1, 2, 3],
      Social: [4, 5, 6, 7],
      Governance: [8, 9, 10, 11],
    };
    
    const categoryIndices = indices[category];
    const score = categoryIndices.reduce((sum, idx) => sum + bank.scores[idx], 0);
    return (score / categoryIndices.length) * 100;
  };

  // Calculate overall adoption rate
  const totalIndicators = banks.length * INDICATORS.length;
  const adoptedIndicators = banks.reduce((sum, bank) => 
    sum + bank.scores.filter(s => s === 1).length, 0
  );
  const adoptionRate = ((adoptedIndicators / totalIndicators) * 100).toFixed(1);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 uppercase">Overall Adoption</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{adoptionRate}%</div>
          <div className="text-xs text-slate-500 mt-1">{adoptedIndicators} of {totalIndicators} indicators</div>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 uppercase">Highest Scorer</div>
          <div className="text-lg font-bold mt-1">
            {banks.reduce((max, bank) => bank.esg > max.esg ? bank : max, banks[0])?.name}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            ESG Score: {banks.reduce((max, bank) => bank.esg > max.esg ? bank : max, banks[0])?.esg}/12
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500 uppercase">Lowest Scorer</div>
          <div className="text-lg font-bold mt-1">
            {banks.reduce((min, bank) => bank.esg < min.esg ? bank : min, banks[0])?.name}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            ESG Score: {banks.reduce((min, bank) => bank.esg < min.esg ? bank : min, banks[0])?.esg}/12
          </div>
        </div>
      </div>

      {/* Heatmap Matrix */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Globe size={16} /> ESG Indicator Adoption Matrix
            </h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-emerald-600"></div>
                <span className="text-[10px] font-bold text-slate-500">Adopted</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-red-50 border border-red-200"></div>
                <span className="text-[10px] font-bold text-slate-500">Missing</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header Row */}
              <div className="flex gap-2 mb-4">
                <div className="w-40 flex-shrink-0"></div>
                <div className="flex-1 flex justify-between px-2">
                  {INDICATORS.map(ind => (
                    <div key={ind.id} className="w-8 text-center group relative">
                      <span className="text-[10px] font-black text-slate-400 uppercase cursor-help">
                        {ind.id}
                      </span>
                      <div className="hidden group-hover:block absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-black text-white text-[10px] rounded whitespace-nowrap z-10">
                        {ind.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bank Rows */}
              {banks.map(bank => (
                <div key={bank._id} className="flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-white/5 p-1 rounded-lg transition-colors mb-1">
                  <div className="w-40 flex-shrink-0 text-xs font-bold text-slate-600 dark:text-slate-400 truncate">
                    {bank.name}
                  </div>
                  <div className="flex-1 flex justify-between px-2">
                    {bank.scores.map((s, idx) => (
                      <HeatmapCell 
                        key={idx} 
                        active={s === 1} 
                        label={INDICATORS[idx].id} 
                        tooltip={`${bank.name} — ${INDICATORS[idx].name}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Category Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Environmental', 'Social', 'Governance'].map(category => {
          const categoryIndicators = INDICATORS.filter(i => i.category === category);
          const avgAdoption = banks.reduce((sum, bank) => {
            const score = getCategoryScore(bank, category);
            return sum + score;
          }, 0) / banks.length;
          
          const colors = {
            Environmental: 'emerald',
            Social: 'blue',
            Governance: 'amber',
          };
          
          return (
            <div key={category} className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-sm">{category}</h4>
                <Info size={14} className="text-slate-400" />
              </div>
              <div className={`text-2xl font-bold text-${colors[category]}-600`}>
                {avgAdoption.toFixed(1)}%
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full mt-2 overflow-hidden">
                <div 
                  className={`h-full rounded-full bg-${colors[category]}-500`}
                  style={{ width: `${avgAdoption}%` }}
                />
              </div>
              <div className="text-xs text-slate-500 mt-2">
                {categoryIndicators.length} indicators
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};