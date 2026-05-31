import React, { useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { ProductTable } from '../components/products/ProductTable';
import { ProductForm } from '../components/products/ProductForm';
import { Modal } from '../components/common/Modal';

export const Products = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleProductCreated = () => {
    setIsModalOpen(false);
    setRefreshTrigger(prev => prev + 1); // Trigger table update
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      <Sidebar />
      
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <Header title="Products Inventory" />
        
        <main className="flex-grow p-8 flex flex-col gap-6 max-w-7xl w-full mx-auto animate-fadeIn">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
              Inventory Catalog
            </h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2">
              SalesPro Ltd Available Stock & Product Codes
            </p>
          </div>

          {/* Searchable Listing Table */}
          <ProductTable 
            refreshTrigger={refreshTrigger} 
            onAddClick={() => setIsModalOpen(true)} 
          />

          {/* Product Registration Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Register New Inventory Product"
            size="md"
          >
            <ProductForm onSuccess={handleProductCreated} />
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default Products;
