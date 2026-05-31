import React, { useState } from 'react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';

export const ProductForm = ({ onSuccess }) => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    productCode: '',
    productName: '',
    quantityInStock: '',
    unitPrice: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear errors inline
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!formData.productCode.trim()) tempErrors.productCode = 'Product code is required';
    if (!formData.productName.trim()) tempErrors.productName = 'Product name is required';
    
    if (formData.quantityInStock === '') {
      tempErrors.quantityInStock = 'Initial stock quantity is required';
    } else if (parseInt(formData.quantityInStock) < 0) {
      tempErrors.quantityInStock = 'Quantity cannot be negative';
    }

    if (formData.unitPrice === '') {
      tempErrors.unitPrice = 'Unit price is required';
    } else if (parseFloat(formData.unitPrice) < 0) {
      tempErrors.unitPrice = 'Unit price cannot be negative';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        ...formData,
        quantityInStock: parseInt(formData.quantityInStock),
        unitPrice: parseFloat(formData.unitPrice)
      };
      const response = await productService.createProduct(payload);
      if (response.success) {
        showToast('Product registered successfully!', 'success');
        setFormData({
          productCode: '',
          productName: '',
          quantityInStock: '',
          unitPrice: ''
        });
        if (onSuccess) onSuccess(response.data);
      }
    } catch (error) {
      const serverMessage = error.response?.data?.message || 'Failed to add product.';
      showToast(serverMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        label="Product Code"
        id="productCode"
        name="productCode"
        value={formData.productCode}
        onChange={handleChange}
        placeholder="e.g. PROD-001"
        error={errors.productCode}
      />
      <Input
        label="Product Name"
        id="productName"
        name="productName"
        value={formData.productName}
        onChange={handleChange}
        placeholder="e.g. Rice 25kg (Biryani)"
        error={errors.productName}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Initial Quantity In Stock"
          id="quantityInStock"
          name="quantityInStock"
          type="number"
          min="0"
          value={formData.quantityInStock}
          onChange={handleChange}
          placeholder="e.g. 50"
          error={errors.quantityInStock}
        />
        <Input
          label="Unit Price (FRW)"
          id="unitPrice"
          name="unitPrice"
          type="number"
          min="0"
          step="0.01"
          value={formData.unitPrice}
          onChange={handleChange}
          placeholder="e.g. 32000"
          error={errors.unitPrice}
        />
      </div>
      <Button type="submit" isLoading={loading} className="w-full mt-2">
        Register Product
      </Button>
    </form>
  );
};

export default ProductForm;
