import React from 'react';

export const MetricCard = ({
  title,
  value,
  icon,
  description,
  trendColor = 'primary', // success, danger, primary
}) => {
  const borderColors = {
    primary: 'border-l-primary-500',
    success: 'border-l-success-DEFAULT',
    danger: 'border-l-danger-DEFAULT'
  };

  const bgIcons = {
    primary: 'bg-primary-50 text-primary-600 border border-primary-100',
    success: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    danger: 'bg-rose-50 text-rose-600 border border-rose-100'
  };

  return (
    <div className={`bg-white p-6 rounded-2xl border-l-4 shadow-sm border border-slate-100 transition-all hover:-translate-y-1 hover:shadow-md ${borderColors[trendColor] || borderColors.primary}`}>
      <div className="flex items-center justify-between gap-4">
        {/* Meta text */}
        <div className="flex-1 min-w-0">
          <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
            {title}
          </span>
          <span className="block text-2xl font-bold text-slate-800 tracking-tight mt-2.5 truncate">
            {value}
          </span>
        </div>

        {/* Visual Badge icon */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${bgIcons[trendColor] || bgIcons.primary}`}>
          {icon}
        </div>
      </div>
      
      {description && (
        <div className="mt-4 pt-3 border-t border-slate-50 flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-500">{description}</span>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
