'use client';

import React from 'react';

export const TabsTrigger = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
      active
        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700'
        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
    }`}
  >
    {icon}
    {label}
  </button>
);

export const TabsContent = ({ value, activeTab, children }) => {
  if (value !== activeTab) return null;
  return <div className="animate-in fade-in duration-500">{children}</div>;
};