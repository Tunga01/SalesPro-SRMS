import React, { useState, useEffect } from 'react';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';
import { customerService } from '../../services/customerService';
import { productService } from '../../services/productService';
import { saleService } from '../../services/saleService';
import { useToast } from '../../context/ToastContext';
import { formatRWF } from '../../utils/formatters';

export const SaleForm = ({ initialData = null, onSuccess }) => {
  const { showToast } = useToast();
  const isEditMode = !!initialData;

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    invoiceNumber: '',
    customerNumber: '',
    productCode: '',
    salesDate: new Date().toISOString().substring(0, 16), // datetime-local format
    quantitySold: '',
    paymentMethod: '',
    totalAmountPaid: 0
  });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [errors, setErrors] = useState({});

  // Load Customers and Products for dropdowns
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([
          customerService.getCustomers(),
          productService.getProducts()
        ]);
        if (custRes.success) setCustomers(custRes.data);
        if (prodRes.success) setProducts(prodRes.data);
      } catch (error) {
        showToast('Error loading dropdown lists.', 'error');
      } finally {
        setLoadingOptions(false);
      }
    };
    loadOptions();
  }, [showToast]);

  // Sync initialData if editing
  useEffect(() => {
    if (initialData && products.length > 0) {
      const prod = products.find(p => p.productCode === initialData.productCode);
      setSelectedProduct(prod || null);

      setFormData({
        invoiceNumber: initialData.invoiceNumber,
        customerNumber: initialData.customerNumber,
        productCode: initialData.productCode,
        salesDate: new Date(initialData.salesDate).toISOString().substring(0, 16),
        quantitySold: initialData.quantitySold.toString(),
        paymentMethod: initialData.paymentMethod,
        totalAmountPaid: initialData.totalAmountPaid
      });
    } else if (!isEditMode) {
      // Auto-generate invoice number if in create mode
      const randomId = Math.floor(100000 + Math.random() * 900000);
      setFormData(prev => ({
        ...prev,
        invoiceNumber: `INV-${new Date().getFullYear()}-${randomId}`
      }));
    }
  }, [initialData, products, isEditMode]);

  // Handle product selection and dynamic UI stock/price state
  const handleProductChange = (e) => {
    const code = e.target.value;
    const prod = products.find(p => p.productCode === code);
    setSelectedProduct(prod || null);

    setFormData((prev) => {
      const nextQty = prev.quantitySold ? parseInt(prev.quantitySold) : 0;
      const nextTotal = prod ? nextQty * parseFloat(prod.unitPrice) : 0;
      return {
        ...prev,
        productCode: code,
        totalAmountPaid: nextTotal
      };
    });

    if (errors.productCode) {
      setErrors((prev) => ({ ...prev, productCode: '' }));
    }
  };

  // Handle quantity input and recalculate total price instantly
  const handleQuantityChange = (e) => {
    const qty = e.target.value;
    setFormData((prev) => {
      const nextQty = qty ? parseInt(qty) : 0;
      const nextTotal = selectedProduct ? nextQty * parseFloat(selectedProduct.unitPrice) : 0;
      return {
        ...prev,
        quantitySold: qty,
        totalAmountPaid: nextTotal
      };
    });

    if (errors.quantitySold) {
      setErrors((prev) => ({ ...prev, quantitySold: '' }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.invoiceNumber.trim()) tempErrors.invoiceNumber = 'Invoice number is required';
    if (!formData.customerNumber) tempErrors.customerNumber = 'Customer selection is required';
    if (!formData.productCode) tempErrors.productCode = 'Product selection is required';
    
    const qty = parseInt(formData.quantitySold);
    if (!formData.quantitySold) {
      tempErrors.quantitySold = 'Quantity sold is required';
    } else if (isNaN(qty) || qty <= 0) {
      tempErrors.quantitySold = 'Quantity sold must be greater than 0';
    } else if (selectedProduct) {
      // Check inventory levels
      const maxAvailable = isEditMode 
        ? selectedProduct.quantityInStock + initialData.quantitySold 
        : selectedProduct.quantityInStock;

      if (qty > maxAvailable) {
        tempErrors.quantitySold = `Insufficient stock. Only ${maxAvailable} units available.`;
      }
    }

    if (!formData.paymentMethod) tempErrors.paymentMethod = 'Payment method is required';

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        quantitySold: parseInt(formData.quantitySold),
        totalAmountPaid: parseFloat(formData.totalAmountPaid),
        salesDate: new Date(formData.salesDate).toISOString()
      };

      let response;
      if (isEditMode) {
        response = await saleService.updateSale(formData.invoiceNumber, payload);
        showToast('Sale record updated successfully!', 'success');
      } else {
        response = await saleService.createSale(payload);
        showToast('Sale registered successfully!', 'success');
      }

      if (response.success && onSuccess) {
        onSuccess(response.data);
      }
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Failed to register sale.';
      showToast(serverMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const customerOpts = customers.map((c) => ({
    value: c.customerNumber,
    label: `${c.firstName} ${c.lastName} (${c.customerNumber})`
  }));

  const productOpts = products.map((p) => ({
    value: p.productCode,
    label: `${p.productName} (${p.productCode})`
  }));

  const paymentOpts = [
    { value: 'Cash', label: 'Cash' },
    { value: 'Mobile Money', label: 'Mobile Money' },
    { value: 'Bank Transfer', label: 'Bank Transfer' }
  ];

  if (loadingOptions) {
    return (
      <div className="flex items-center justify-center py-6">
        <svg className="animate-spin h-6 w-6 text-primary-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm text-slate-400 ml-2">Loading customer and product records...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Invoice Number"
          id="invoiceNumber"
          name="invoiceNumber"
          value={formData.invoiceNumber}
          onChange={handleChange}
          disabled={isEditMode}
          error={errors.invoiceNumber}
        />
        
        <Input
          label="Sales Date & Time"
          id="salesDate"
          name="salesDate"
          type="datetime-local"
          value={formData.salesDate}
          onChange={handleChange}
          error={errors.salesDate}
        />
      </div>

      <Select
        label="Select Customer"
        id="customerNumber"
        name="customerNumber"
        value={formData.customerNumber}
        onChange={handleChange}
        options={customerOpts}
        placeholder="Choose Customer..."
        error={errors.customerNumber}
      />

      <Select
        label="Select Product"
        id="productCode"
        name="productCode"
        value={formData.productCode}
        onChange={handleProductChange}
        options={productOpts}
        placeholder="Choose Product..."
        error={errors.productCode}
      />

      {/* Dynamic UX Display Panel */}
      {selectedProduct && (
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between animate-fadeIn">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Unit Price</span>
            <span className="text-sm font-bold text-slate-800">{formatRWF(selectedProduct.unitPrice)}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block text-right">Available Stock</span>
            <span className={`text-sm font-bold ${
              selectedProduct.quantityInStock === 0 
                ? 'text-danger-DEFAULT' 
                : selectedProduct.quantityInStock < 10 
                  ? 'text-amber-500' 
                  : 'text-emerald-600'
            }`}>
              {selectedProduct.quantityInStock} units
            </span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Quantity Sold"
          id="quantitySold"
          name="quantitySold"
          type="number"
          min="1"
          value={formData.quantitySold}
          onChange={handleQuantityChange}
          placeholder="e.g. 5"
          disabled={!formData.productCode}
          error={errors.quantitySold}
        />

        <Select
          label="Payment Method"
          id="paymentMethod"
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={handleChange}
          options={paymentOpts}
          placeholder="Choose Method..."
          error={errors.paymentMethod}
        />
      </div>

      {/* Instant pricing viewer */}
      <div className="mt-2 bg-primary-50 p-5 rounded-2xl border border-primary-100 flex items-center justify-between shadow-sm shadow-primary-500/5">
        <div>
          <span className="text-[10px] text-primary-600 font-bold uppercase tracking-widest block">Total Amount Paid</span>
          <span className="text-xs text-slate-400 font-medium">Automatic multiplication calculation</span>
        </div>
        <span className="text-xl font-black text-primary-600">
          {formatRWF(formData.totalAmountPaid)}
        </span>
      </div>

      <Button type="submit" isLoading={submitting} className="w-full mt-2">
        {isEditMode ? 'Save Sale Changes' : 'Process Sales Record'}
      </Button>
    </form>
  );
};

export default SaleForm;
