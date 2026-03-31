import express from 'express';
import {
    createInvoice,
    getInvoice,
    getAllInvoices,
    getInvoicesByCustomer,
    updateInvoice,
    softDeleteInvoice,
    hardDeleteInvoice,
    restoreInvoice,
    generateInvoicePDF,
} from '../controllers/invoiceController.js';
import {
    validateInvoice,
    validateInvoiceId,
} from '../middleware/validators.js';


const router = express.Router();

/**
 * @route   POST /api/invoices
 * @desc    Create new invoice with items
 * @access  Public
 */
router.post('/', validateInvoice, createInvoice);

/**
 * @route   GET /api/invoices
 * @desc    Get all invoices (with pagination)
 * @access  Public
 */
router.get('/', getAllInvoices);

/**
 * @route   GET /api/invoices/customer/:customerId
 * @desc    Get all invoices for a customer
 * @access  Public
 */
router.get('/customer/:customerId', getInvoicesByCustomer);

/**
 * @route   PUT /api/invoices/:id
 * @desc    Update invoice
 * @access  Public
 */
router.put('/:id', validateInvoice, updateInvoice);

/**
 * @route   DELETE /api/invoices/:id/soft
 * @desc    Soft delete invoice (can be restored)
 * @access  Public
 */
router.delete('/:id/soft', softDeleteInvoice);

/**
 * @route   DELETE /api/invoices/:id/hard
 * @desc    Hard delete invoice (permanent)
 * @access  Public
 */
router.delete('/:id/hard', hardDeleteInvoice);

/**
 * @route   POST /api/invoices/:id/restore
 * @desc    Restore soft-deleted invoice
 * @access  Public
 */
router.post('/:id/restore', restoreInvoice);

/**
 * @route   GET /api/invoices/:id/pdf
 * @desc    Generate and download invoice PDF
 * @access  Public
 */
router.get('/:id/pdf', generateInvoicePDF);

/**
 * @route   GET /api/invoices/:id
 * @desc    Get invoice by ID
 * @access  Public
 */
router.get('/:id', validateInvoiceId, getInvoice);

export default router;
