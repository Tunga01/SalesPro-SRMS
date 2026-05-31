import api from './api';

export const saleService = {
  async getSales(search = '', includeDeleted = false) {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (includeDeleted) params.append('includeDeleted', 'true');
    
    const response = await api.get(`/sales?${params.toString()}`);
    return response.data;
  },

  async createSale(saleData) {
    const response = await api.post('/sales', saleData);
    return response.data;
  },

  async updateSale(invoiceNumber, saleData) {
    const response = await api.put(`/sales/${encodeURIComponent(invoiceNumber)}`, saleData);
    return response.data;
  },

  async deleteSale(invoiceNumber) {
    const response = await api.delete(`/sales/${encodeURIComponent(invoiceNumber)}`);
    return response.data;
  },

  async getAnalytics(range = 'daily') {
    const response = await api.get(`/reports/analytics?range=${encodeURIComponent(range)}`);
    return response.data;
  }
};
