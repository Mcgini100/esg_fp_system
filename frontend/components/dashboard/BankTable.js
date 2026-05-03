'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, Search } from 'lucide-react';

export const BankTable = ({ banks, onBankSelect }) => {
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const sortedBanks = [...banks].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    
    if (typeof aVal === 'string') {
      aVal = aVal.toLowerCase();
      bVal = bVal.toLowerCase();
    }
    
    if (sortDirection === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });

  const filteredBanks = sortedBanks.filter(bank =>
    bank.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const SortIcon = ({ field }) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={16} />
          <input
            type="text"
            placeholder="Search banks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="text-xs text-slate-500">
          Showing {filteredBanks.length} of {banks.length} banks
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-800">
              <th 
                className="px-5 py-3 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-1">
                  Bank <SortIcon field="name" />
                </div>
              </th>
              <th 
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                onClick={() => handleSort('esg')}
              >
                <div className="flex items-center justify-center gap-1">
                  ESG /12 <SortIcon field="esg" />
                </div>
              </th>
              <th className="px-3 py-3">Score Progress</th>
              <th 
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                onClick={() => handleSort('roa')}
              >
                <div className="flex items-center justify-center gap-1">
                  ROA <SortIcon field="roa" />
                </div>
              </th>
              <th 
                className="px-3 py-3 text-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                onClick={() => handleSort('npl')}
              >
                <div className="flex items-center justify-center gap-1">
                  NPL % <SortIcon field="npl" />
                </div>
              </th>
              <th className="px-5 py-3 text-right">Status</th>
              <th className="px-5 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-xs">
            {filteredBanks.map(bank => (
              <tr 
                key={bank._id} 
                className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                onClick={() => onBankSelect && onBankSelect(bank)}
              >
                <td className="px-5 py-3 font-bold text-slate-900 dark:text-slate-100">{bank.name}</td>
                <td className="px-3 py-3 text-center font-semibold text-emerald-600 dark:text-emerald-400">
                  {bank.esg.toFixed(2)}
                </td>
                <td className="px-3 py-3 min-w-[140px]">
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${bank.esg >= 11.5 ? 'bg-emerald-500' : bank.esg >= 11 ? 'bg-amber-500' : 'bg-red-500'}`} 
                        style={{ width: `${(bank.esg/12*100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold opacity-60 w-8">{Math.round(bank.esg/12*100)}%</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-center font-medium">{bank.roa.toFixed(2)}%</td>
                <td className={`px-3 py-3 text-center font-bold ${bank.npl > 8 ? 'text-red-500' : bank.npl > 5 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {bank.npl.toFixed(1)}%
                </td>
                <td className="px-5 py-3 text-right">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    bank.status === 'low' ? 'bg-emerald-100 text-emerald-700' : 
                    bank.status === 'watch' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {bank.status}
                  </span>
                </td>
                <td className="px-5 py-3 text-center">
                  <button 
                    className="text-blue-500 hover:text-blue-700 text-xs font-medium"
                    onClick={(e) => {
                      e.stopPropagation();
                      onBankSelect && onBankSelect(bank);
                    }}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};