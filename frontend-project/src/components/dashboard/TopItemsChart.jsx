import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { formatRWF } from '../../utils/formatters';

export const TopItemsChart = ({ data = [], loading = false }) => {
  if (loading) {
    return (
      <div className="h-80 w-full flex items-center justify-center bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-secondary-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-semibold text-slate-400">Loading Top Sellers...</span>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-80 w-full flex items-center justify-center bg-white rounded-2xl border border-slate-100 shadow-sm">
        <span className="text-sm font-medium text-slate-400">No sales transactions available to compile top items.</span>
      </div>
    );
  }

  const customTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-xl border border-slate-800 shadow-xl text-xs flex flex-col gap-1.5">
          <p className="font-bold text-slate-300">{label}</p>
          <p className="font-medium">
            Quantity Sold: <span className="text-secondary-400 font-bold">{payload[0].value} units</span>
          </p>
          <p className="font-medium">
            Total Value: <span className="text-primary-400 font-bold">{formatRWF(payload[0].payload.revenue)}</span>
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
          <h3 className="text-sm font-bold text-slate-800 tracking-tight">Top-Selling Products</h3>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Ranked by volume sold in units</span>
        </div>
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            barSize={32}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="name" 
              stroke="#94a3b8" 
              fontSize={10} 
              tickLine={false} 
              dy={10}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={10} 
              tickLine={false} 
              dx={-10}
            />
            <Tooltip content={customTooltip} cursor={{ fill: '#f8fafc', radius: 8 }} />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle" 
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', fontWeight: '500' }}
            />
            <Bar
              name="Units Sold"
              dataKey="quantity"
              fill="#6366f1"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TopItemsChart;
