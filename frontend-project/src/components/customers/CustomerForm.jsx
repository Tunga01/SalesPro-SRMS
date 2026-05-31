import React, { useState } from 'react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { customerService } from '../../services/customerService';
import { useToast } from '../../context/ToastContext';

export const CustomerForm = ({ onSuccess }) => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    customerNumber: '',
    firstName: '',
    lastName: '',
    telephone: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error inline
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.customerNumber.trim()) tempErrors.customerNumber = 'Customer code/number is required';
    if (!formData.firstName.trim()) tempErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) tempErrors.lastName = 'Last name is required';
    
    // Telephone validation (Rwanda telephone can be 10 digits starting with 07, but we keep it general and non-empty)
    if (!formData.telephone.trim()) {
      tempErrors.telephone = 'Telephone number is required';
    } else if (formData.telephone.trim().length < 8) {
      tempErrors.telephone = 'Telephone number must be at least 8 digits';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await customerService.createCustomer(formData);
      if (response.success) {
        showToast('Customer registered successfully!', 'success');
        setFormData({
          customerNumber: '',
          firstName: '',
          lastName: '',
          telephone: '',
          address: ''
        });
        if (onSuccess) onSuccess(response.data);
      }
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Failed to register customer.';
      showToast(serverMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        label="Customer Number/Code"
        id="customerNumber"
        name="customerNumber"
        value={formData.customerNumber}
        onChange={handleChange}
        placeholder="e.g. CUST-001"
        error={errors.customerNumber}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First Name"
          id="firstName"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          placeholder="e.g. Jean"
          error={errors.firstName}
        />
        <Input
          label="Last Name"
          id="lastName"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          placeholder="e.g. Mugisha"
          error={errors.lastName}
        />
      </div>
      <Input
        label="Telephone"
        id="telephone"
        name="telephone"
        value={formData.telephone}
        onChange={handleChange}
        placeholder="e.g. +250 788 123 456"
        error={errors.telephone}
      />
      <div className="flex flex-col gap-1.5 w-full">
        <label htmlFor="address" className="text-xs font-semibold text-slate-600 tracking-wide uppercase">
          Physical Address
        </label>
        <textarea
          id="address"
          name="address"
          value={formData.address}
          onChange={handleChange}
          rows={3}
          placeholder="e.g. Huye District, Butare Sector"
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm resize-none"
        />
      </div>
      <Button type="submit" isLoading={loading} className="w-full mt-2">
        Register Customer
      </Button>
    </form>
  );
};

export default CustomerForm;
