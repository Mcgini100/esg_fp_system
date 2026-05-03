export const StatCard = ({ title, value, subtext, pill, colorClass }) => (
  <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md">
    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">{title}</p>
    <h3 className={`text-2xl font-bold ${colorClass || 'text-slate-900 dark:text-white'}`}>{value}</h3>
    <div className="flex items-center justify-between mt-2">
      <span className="text-xs text-slate-400">{subtext}</span>
      {pill && (
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${pill.className}`}>
          {pill.text}
        </span>
      )}
    </div>
  </div>
);