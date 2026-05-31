import React, { useState, useEffect } from 'react';
import { Search, Edit, Trash2, ShieldAlert } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { saleService } from '../../services/saleService';
import { formatRWF, formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const SaleTable = ({ refreshTrigger, onEditClick, onDeleteSuccess }) => {
  const { showToast } = useToast();
  const { user } = useAuth();
  
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [showDeleted, setShowDeleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  
  const debouncedSearch = useDebounce(search, 300);

  const isAdminOrManager = user?.role === 'Admin' || user?.role === 'Manager';

  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      try {
        const response = await saleService.getSales(debouncedSearch, showDeleted);
        if (response.success) {
          setSales(response.data);
        }
      } catch (error) {
        console.error('Error fetching sales:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, [debouncedSearch, showDeleted, refreshTrigger]);

  const handleDeleteClick = (invoiceNumber) => {
    setDeletingId(invoiceNumber);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;

    try {
      const response = await saleService.deleteSale(deletingId);
      if (response.success) {
        showToast('Sale record soft-deleted (inventory stock restored).', 'success');
        setDeletingId(null);
        if (onDeleteSuccess) onDeleteSuccess();
      }
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to delete sale.', 'error');
    }
  };

  const getPaymentBadge = (method) => {
    switch (method) {
      case 'Mobile Money':
        return 'bg-amber-50 text-amber-600 border border-amber-100';
      case 'Bank Transfer':
        return 'bg-blue-50 text-blue-600 border border-blue-100';
      case 'Cash':
      default:
        return 'bg-emerald-50 text-emerald-600 border border-emerald-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
      {/* Table Top bar */}
      <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search invoice, customer, product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm transition-all"
          />
        </div>

        {/* Dynamic filters (Show deleted flag - for Admin and Managers) */}
        {isAdminOrManager && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="showDeleted"
              checked={showDeleted}
              onChange={(e) => setShowDeleted(e.target.checked)}
              className="rounded border-slate-300 text-primary-600 focus:ring-primary-500/20 w-4.5 h-4.5 cursor-pointer"
            />
            <label htmlFor="showDeleted" className="text-xs font-semibold text-slate-600 cursor-pointer select-none">
              Include Deleted Sales (Audit Trail)
            </label>
          </div>
        )}
      </div>

      {/* Table grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse font-sans">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-100">
              <th className="py-4.5 px-6">Invoice No.</th>
              <th className="py-4.5 px-6">Customer</th>
              <th className="py-4.5 px-6">Product Item</th>
              <th className="py-4.5 px-6">Qty Sold</th>
              <th className="py-4.5 px-6">Payment</th>
              <th className="py-4.5 px-6">Total Paid</th>
              <th className="py-4.5 px-6">Sales Date</th>
              <th className="py-4.5 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
            {loading ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-slate-400 font-medium">
                  <div className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-primary-500" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Loading sales records...</span>
                  </div>
                </td>
              </tr>
            ) : sales.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-slate-400 font-medium">
                  No sales transactions found.
                </td>
              </tr>
            ) : (
              sales.map((sale) => (
                <tr 
                  key={sale.invoiceNumber} 
                  className={`hover:bg-slate-50/50 transition-colors ${sale.isDeleted ? 'bg-rose-50/20 text-slate-400 line-through opacity-70' : ''}`}
                >
                  <td className="py-4 px-6 font-semibold text-slate-800">{sale.invoiceNumber}</td>
                  <td className="py-4 px-6 font-medium">
                    {`${sale.firstName} ${sale.lastName}`}
                    <span className="block text-[10px] text-slate-400 font-semibold">{sale.telephone}</span>
                  </td>
                  <td className="py-4 px-6 font-medium">
                    {sale.productName}
                    <span className="block text-[10px] text-slate-400 font-semibold">{sale.productCode}</span>
                  </td>
                  <td className="py-4 px-6 font-semibold text-slate-800">{sale.quantitySold} units</td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-0.5 rounded-lg text-xs font-semibold ${getPaymentBadge(sale.paymentMethod)}`}>
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-bold text-slate-800">{formatRWF(sale.totalAmountPaid)}</td>
                  <td className="py-4 px-6 text-slate-400 text-xs font-semibold">{formatDate(sale.salesDate)}</td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {!sale.isDeleted ? (
                        <>
                          <button
                            onClick={() => onEditClick(sale)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-slate-50 transition-colors cursor-pointer"
                            title="Edit Record"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(sale.invoiceNumber)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-danger-DEFAULT hover:bg-slate-50 transition-colors cursor-pointer"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] font-bold uppercase tracking-wide text-rose-500 bg-rose-50 border border-rose-100 rounded px-1.5 py-0.5">
                          Soft Deleted
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Dialog */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={() => setDeletingId(null)} />
          <div className="bg-white rounded-2xl p-6 border border-slate-100 max-w-sm w-full relative z-10 shadow-2xl animate-scaleUp">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <h4 className="font-bold text-slate-800 text-base">Soft Delete Sale?</h4>
            </div>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              Are you sure you want to delete invoice <span className="font-semibold text-slate-800">{deletingId}</span>? 
              This will toggle the soft-delete flag, preserving audit trails, and automatically restore stock in the inventory.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4.5 py-2.5 rounded-xl bg-danger-DEFAULT hover:bg-danger-dark text-white font-semibold text-xs transition-colors shadow-lg shadow-danger-DEFAULT/15 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaleTable;
