import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { MetricCard } from '../components/dashboard/MetricCard';
import { RevenueChart } from '../components/dashboard/RevenueChart';
import { TopItemsChart } from '../components/dashboard/TopItemsChart';
import { saleService } from '../services/saleService';
import { formatRWF } from '../utils/formatters';
import { Banknote, Users, Receipt, RefreshCcw } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const Dashboard = () => {
  const { showToast } = useToast();
  const [range, setRange] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    summary: {
      totalRevenue: 0,
      activeSalesCount: 0,
      totalActiveCustomers: 0
    },
    revenueTrend: [],
    topItems: []
  });

  const fetchDashboardData = async (selectedRange) => {
    setLoading(true);
    try {
      const response = await saleService.getAnalytics(selectedRange);
      if (response.success) {
        setData(response.data);
      }
    } catch (error) {
      showToast('Failed to load dashboard metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(range);
  }, [range]);

  const handleRefresh = () => {
    fetchDashboardData(range);
    showToast('Dashboard metrics refreshed!', 'info');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main dashboard viewport */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <Header title="Analytics Dashboard" />

        {/* Dashboard contents */}
        <main className="flex-grow p-8 flex flex-col gap-8 max-w-7xl w-full mx-auto">
          
          {/* Header Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                Overview & Insights
              </h1>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2">
                SalesPro Ltd Performance Metrics
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Range Toggle */}
              <div className="bg-slate-100 p-1.5 rounded-xl border border-slate-200 flex items-center gap-1 shadow-sm">
                {['daily', 'weekly', 'monthly'].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      range === r
                        ? 'bg-white text-primary-500 shadow-sm border border-slate-200'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl transition-all shadow-sm cursor-pointer hover:rotate-180 duration-500"
                title="Refresh Metrics"
              >
                <RefreshCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Metric Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title="Total Aggregate Revenue"
              value={formatRWF(data.summary.totalRevenue)}
              icon={<Banknote className="w-6 h-6" />}
              description="Sum of non-deleted invoices"
              trendColor="primary"
            />
            <MetricCard
              title="Active Customers Count"
              value={`${data.summary.totalActiveCustomers} buyers`}
              icon={<Users className="w-6 h-6" />}
              description="Total buyers registered in Huye"
              trendColor="success"
            />
            <MetricCard
              title="Active Invoices Processed"
              value={`${data.summary.activeSalesCount} sales`}
              icon={<Receipt className="w-6 h-6" />}
              description="Excludes cancelled/soft-deleted items"
              trendColor="danger"
            />
          </div>

          {/* Visual Charts Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <RevenueChart data={data.revenueTrend} loading={loading} />
            <TopItemsChart data={data.topItems} loading={loading} />
          </div>

        </main>
      </div>
    </div>
  );
};

export default Dashboard;
