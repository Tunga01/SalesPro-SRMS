import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { formatRWF, formatPeriod } from '../../utils/formatters';

export const RevenueChart = ({ data = [], loading = false }) => {
  if (loading) {
    return (
      <div className="h-80 w-full flex items-center justify-center bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-primary-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-semibold text-slate-400">Loading Revenue Trends...</span>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-80 w-full flex items-center justify-center bg-white rounded-2xl border border-slate-100 shadow-sm">
        <span className="text-sm font-medium text-slate-400">No sales transactions recorded in this period.</span>
      </div>
    );
  }

  // Format period strings for chart presentation
  const chartData = data.map(item => ({
    ...item,
    formattedPeriod: formatPeriod(item.period)
  }));

  const customTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-800 shadow-xl text-xs flex flex-col gap-1.5">
          <p className="font-bold text-slate-300">{label}</p>
          <p className="font-medium">
            Revenue: <span className="text-primary-400 font-bold">{formatRWF(payload[0].value)}</span>
          </p>
          <p className="font-medium">
            Transactions: <span className="text-indigo-400 font-bold">{payload[0].payload.transactions}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-50 pb-4 mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Revenue Trend</h3>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Track cash, mobile, and bank sales flows</span>
        </div>
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="formattedPeriod" 
              stroke="#94a3b8" 
              fontSize={10} 
              tickLine={false} 
              dy={10}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={10} 
              tickLine={false} 
              tickFormatter={(val) => formatRWF(val).split(' ')[0]} // Short currency label (e.g. 50,000)
              dx={-10}
            />
            <Tooltip content={customTooltip} cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }} />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle" 
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', fontWeight: '500' }}
            />
            <Line
              name="Aggregate Revenue"
              type="monotone"
              dataKey="revenue"
              stroke="#2563eb"
              strokeWidth={3}
              activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              dot={{ r: 4, stroke: '#2563eb', strokeWidth: 2, fill: '#fff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RevenueChart;
