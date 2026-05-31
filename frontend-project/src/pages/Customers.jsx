import React, { useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { CustomerTable } from '../components/customers/CustomerTable';
import { CustomerForm } from '../components/customers/CustomerForm';
import { Modal } from '../components/common/Modal';

export const Customers = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleCustomerCreated = () => {
    setIsModalOpen(false);
    setRefreshTrigger(prev => prev + 1); // Trigger table update
  };

  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      <Sidebar />
      
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        <Header title="Customers Database" />
        
        <main className="flex-grow p-8 flex flex-col gap-6 max-w-7xl w-full mx-auto animate-fadeIn">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
              Manage Customers
            </h1>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2">
              SalesPro Ltd Customer Directory & Contacts
            </p>
          </div>

          {/* Searchable Listing Table */}
          <CustomerTable 
            refreshTrigger={refreshTrigger} 
            onAddClick={() => setIsModalOpen(true)} 
          />

          {/* Customer Creation Modal */}
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            title="Register New Customer Account"
            size="md"
          >
            <CustomerForm onSuccess={handleCustomerCreated} />
          </Modal>
        </main>
      </div>
    </div>
  );
};

export default Customers;
