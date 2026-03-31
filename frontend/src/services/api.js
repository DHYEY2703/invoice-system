import axios from 'axios';

// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Axios instance with base configuration
 */
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000,
});

/**
 * Request interceptor
 */
api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/**
 * Response interceptor
 */
api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        const message = error.response?.data?.message || error.message || 'An error occurred';
        return Promise.reject(new Error(message));
    }
);

/**
 * Customer API
 */
export const customerAPI = {
    /**
     * Get customer by mobile number
     */
    getByMobile: async (mobileNo) => {
        return await api.get(`/customers/mobile/${mobileNo}`);
    },

    /**
     * Create new customer
     */
    create: async (customerData) => {
        return await api.post('/customers', customerData);
    },

    /**
     * Get all customers
     */
    getAll: async () => {
        return await api.get('/customers');
    },
};

/**
 * Invoice API
 */
export const invoiceAPI = {
    /**
     * Create new invoice
     */
    create: async (invoiceData) => {
        return await api.post('/invoices', invoiceData);
    },

    /**
     * Update invoice
     */
    update: async (id, invoiceData) => {
        return await api.put(`/invoices/${id}`, invoiceData);
    },

    /**
     * Get invoice by ID
     */
    getById: async (id) => {
        return await api.get(`/invoices/${id}`);
    },

    /**
     * Get all invoices
     */
    getAll: async (page = 1, limit = 10) => {
        return await api.get(`/invoices?page=${page}&limit=${limit}`);
    },

    /**
     * Get invoices by customer
     */
    getByCustomer: async (customerId) => {
        return await api.get(`/invoices/customer/${customerId}`);
    },

    /**
     * Soft delete invoice (can be restored)
     */
    softDelete: async (id) => {
        return await api.delete(`/invoices/${id}/soft`);
    },

    /**
     * Hard delete invoice (permanent)
     */
    hardDelete: async (id) => {
        return await api.delete(`/invoices/${id}/hard`);
    },

    /**
     * Restore soft-deleted invoice
     */
    restore: async (id) => {
        return await api.post(`/invoices/${id}/restore`);
    },

    /**
     * Download invoice PDF
     */
    downloadPDF: async (id) => {
        const response = await fetch(`${API_BASE_URL}/invoices/${id}/pdf`);
        if (!response.ok) {
            throw new Error('Failed to download PDF');
        }
        return response.blob();
    },
};

export default api;
