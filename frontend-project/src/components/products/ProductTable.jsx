import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { productService } from '../../services/productService';
import { formatRWF, formatDate } from '../../utils/formatters';

export const ProductTable = ({ refreshTrigger, onAddClick }) => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(search, 300);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await productService.getProducts(debouncedSearch);
        if (response.success) {
          setProducts(response.data);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [debouncedSearch, refreshTrigger]);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
      {/* Table Action Bar */}
      <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search code or product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-slate-700 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary-500/10 focus:border-primary-500 text-sm transition-all"
          />
        </div>

        <button
          onClick={onAddClick}
          className="flex items-center gap-2 px-4.5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-semibold text-xs transition-all shadow-md shadow-primary-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Product</span>
        </button>
      </div>

      {/* Table grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-100">
              <th className="py-4.5 px-6">Product Code</th>
              <th className="py-4.5 px-6">Product Name</th>
              <th className="py-4.5 px-6">Quantity In Stock</th>
              <th className="py-4.5 px-6">Unit Price</th>
              <th className="py-4.5 px-6">Registered Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
            {loading ? (
              <tr>
                <td colSpan="5" className="py-12 text-center text-slate-400 font-medium">
                  <div className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-primary-500" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Loading products list...</span>
                  </div>
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-12 text-center text-slate-400 font-medium">
                  No products registered.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.productCode} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-6 font-semibold text-slate-800">{p.productCode}</td>
                  <td className="py-4 px-6 font-medium">{p.productName}</td>
                  <td className="py-4 px-6 font-semibold">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      p.quantityInStock === 0 
                        ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                        : p.quantityInStock < 10 
                          ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    }`}>
                      {p.quantityInStock} units
                    </span>
                  </td>
                  <td className="py-4 px-6 font-bold text-slate-800">{formatRWF(p.unitPrice)}</td>
                  <td className="py-4 px-6 text-slate-400 text-xs font-semibold">{formatDate(p.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;
