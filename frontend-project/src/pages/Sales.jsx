import React, { useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { SaleTable } from '../components/sales/SaleTable';
import { SaleForm } from '../components/sales/SaleForm';
import { Modal } from '../components/common/Modal';
import { Receipt } from 'lucide-react';

export const Sales = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleOpenCreateModal = () => {
    setEditingSale(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (sale) => {
    setEditingSale(sale);
    setIsModalOpen(true);
  };

  const handleSaleSuccess = () => {
    setIsModalOpen(false);
    setEditingSale(null);
    setRefreshTrigger(prev => prev + 1); // Refresh table
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans font-sans">
      <Sidebar />
      
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <Header title="Sales Record Ledger" />
        
        <main className="flex-grow p-8 flex flex-col gap-6 max-w-7xl w-full mx-auto animate-fadeIn">
          {/* Action Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                Sales Ledger
              </h1>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2">
                SalesPro Ltd Billing History & Soft Deletion Audits
              </p>
            </div>
            
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center justify-center gap-2 px-5 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-bold text-xs shadow-lg shadow-primary-500/25 transition-all active:scale-[0.98] cursor-pointer"
            >
              <Receipt className="w-4.5 h-4.5" />
              <span>Record New Sale</span>
            </button>
          </div>

          {/* Ledger Grid Table */}
          <SaleTable 
            refreshTrigger={refreshTrigger}
            onEditClick={handleOpenEditModal}
            onDeleteSuccess={() => setRefreshTrigger(prev => prev + 1)}
          />

          {/* Form Modal (Create and Edit contexts) */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title={editingSale ? `Edit Invoice: ${editingSale.invoiceNumber}` : 'Record New Sales Transaction'}
            size="lg"
          >
            <SaleForm 
              initialData={editingSale} 
              onSuccess={handleSaleSuccess} 
            />
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default Sales;
