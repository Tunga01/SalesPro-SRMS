import api from './api';

export const productService = {
  async getProducts(search = '') {
    const response = await api.get(`/products${search ? `?search=${encodeURIComponent(search)}` : ''}`);
    return response.data;
  },

  async createProduct(productData) {
    const response = await api.post('/products', productData);
    return response.data;
  }
};
