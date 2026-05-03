export const HeatmapCell = ({ active, label, tooltip }) => (
  <div 
    className={`w-8 h-8 rounded flex items-center justify-center text-[10px] font-bold cursor-help transition-all ${
      active 
        ? 'bg-emerald-600 text-white shadow-sm' 
        : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30'
    }`}
    title={tooltip}
  >
    {active ? '✓' : '✗'}
  </div>
);