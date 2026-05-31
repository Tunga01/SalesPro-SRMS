import api from './api';

export const customerService = {
  async getCustomers(search = '') {
    const response = await api.get(`/customers${search ? `?search=${encodeURIComponent(search)}` : ''}`);
    return response.data;
  },

  async createCustomer(customerData) {
    const response = await api.post('/customers', customerData);
    return response.data;
  }
};
