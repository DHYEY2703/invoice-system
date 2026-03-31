import { Customer, InvoiceHeader, InvoiceItem, sequelize } from '../models/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * Create invoice with items (Transaction-based)
 * @route POST /api/invoices
 */
export const createInvoice = asyncHandler(async (req, res) => {
    const { customer: customerData, items } = req.body;

    // Start transaction
    const transaction = await sequelize.transaction();

    try {
        // Step 1: Find or create customer
        let customer = await Customer.findByMobile(customerData.customerMobileNo);

        if (!customer) {
            // Create new customer
            customer = await Customer.create({
                customerName: customerData.customerName,
                customerMobileNo: customerData.customerMobileNo,
                customerGSTNo: customerData.customerGSTNo || null,
            }, { transaction });
        } else {
            // Update existing customer if data changed
            await customer.update({
                customerName: customerData.customerName,
                customerGSTNo: customerData.customerGSTNo || customer.customerGSTNo,
            }, { transaction });
        }

        // Step 2: Generate invoice number
        const invoiceNo = await InvoiceHeader.generateInvoiceNumber();

        // Step 3: Create invoice header
        const invoiceHeader = await InvoiceHeader.create({
            customerId: customer.id,
            invoiceNo,
            grandTotal: 0, // Will be calculated from items
        }, { transaction });

        // Step 4: Create invoice items
        const createdItems = [];
        for (const item of items) {
            const invoiceItem = await InvoiceItem.create({
                invoiceHeaderId: invoiceHeader.id,
                product: item.product,
                rate: parseFloat(item.rate),
                qty: parseFloat(item.qty),
                gst: parseFloat(item.gst),
                // total and totalWithGST will be auto-calculated by hooks
            }, { transaction });

            createdItems.push(invoiceItem);
        }

        // Step 5: Calculate and update grand total
        const grandTotal = createdItems.reduce(
            (sum, item) => sum + parseFloat(item.totalWithGST),
            0
        );

        await invoiceHeader.update({
            grandTotal: parseFloat(grandTotal.toFixed(2)),
        }, { transaction });

        // Commit transaction
        await transaction.commit();

        // Fetch complete invoice with associations
        const completeInvoice = await InvoiceHeader.findByPk(invoiceHeader.id, {
            include: [
                {
                    model: Customer,
                    as: 'customer',
                },
                {
                    model: InvoiceItem,
                    as: 'items',
                },
            ],
        });

        res.status(201).json({
            success: true,
            message: 'Invoice created successfully',
            data: completeInvoice,
        });

    } catch (error) {
        // Rollback transaction on error
        await transaction.rollback();
        throw error;
    }
});

/**
 * Get invoice by ID
 * @route GET /api/invoices/:id
 */
export const getInvoice = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const invoice = await InvoiceHeader.findByPk(id, {
        include: [
            {
                model: Customer,
                as: 'customer',
            },
            {
                model: InvoiceItem,
                as: 'items',
            },
        ],
    });

    if (!invoice) {
        return res.status(404).json({
            success: false,
            message: 'Invoice not found',
        });
    }

    res.json({
        success: true,
        message: 'Invoice retrieved successfully',
        data: invoice,
    });
});

/**
 * Get all invoices with pagination
 * @route GET /api/invoices
 */
export const getAllInvoices = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const { count, rows: invoices } = await InvoiceHeader.findAndCountAll({
        include: [
            {
                model: Customer,
                as: 'customer',
                attributes: ['id', 'customerName', 'customerMobileNo'],
            },
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset,
    });

    res.json({
        success: true,
        message: 'Invoices retrieved successfully',
        data: invoices,
        pagination: {
            total: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
        },
    });
});

/**
 * Get invoices by customer
 * @route GET /api/invoices/customer/:customerId
 */
export const getInvoicesByCustomer = asyncHandler(async (req, res) => {
    const { customerId } = req.params;

    const invoices = await InvoiceHeader.findAll({
        where: { customerId },
        include: [
            {
                model: Customer,
                as: 'customer',
            },
            {
                model: InvoiceItem,
                as: 'items',
            },
        ],
        order: [['createdAt', 'DESC']],
    });

    res.json({
        success: true,
        message: 'Customer invoices retrieved successfully',
        count: invoices.length,
        data: invoices,
    });
});

/**
 * Update invoice with items (Transaction-based)
 * @route PUT /api/invoices/:id
 */
export const updateInvoice = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { customer: customerData, items } = req.body;

    // Start transaction
    const transaction = await sequelize.transaction();

    try {
        // Find existing invoice
        const invoice = await InvoiceHeader.findByPk(id, {
            include: [
                {
                    model: InvoiceItem,
                    as: 'items',
                },
            ],
        });

        if (!invoice) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Invoice not found',
            });
        }

        // Update customer if data changed
        const customer = await Customer.findByPk(invoice.customerId);
        if (customer) {
            await customer.update({
                customerName: customerData.customerName,
                customerGSTNo: customerData.customerGSTNo || customer.customerGSTNo,
            }, { transaction });
        }

        // Delete old items
        await InvoiceItem.destroy({
            where: { invoiceHeaderId: id },
            force: true, // Hard delete old items
            transaction,
        });

        // Create new items
        const createdItems = [];
        for (const item of items) {
            const invoiceItem = await InvoiceItem.create({
                invoiceHeaderId: id,
                product: item.product,
                rate: parseFloat(item.rate),
                qty: parseFloat(item.qty),
                gst: parseFloat(item.gst),
            }, { transaction });

            createdItems.push(invoiceItem);
        }

        // Calculate and update grand total
        const grandTotal = createdItems.reduce(
            (sum, item) => sum + parseFloat(item.totalWithGST),
            0
        );

        await invoice.update({
            grandTotal: parseFloat(grandTotal.toFixed(2)),
        }, { transaction });

        // Commit transaction
        await transaction.commit();

        // Fetch updated invoice
        const updatedInvoice = await InvoiceHeader.findByPk(id, {
            include: [
                {
                    model: Customer,
                    as: 'customer',
                },
                {
                    model: InvoiceItem,
                    as: 'items',
                },
            ],
        });

        res.json({
            success: true,
            message: 'Invoice updated successfully',
            data: updatedInvoice,
        });

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
});

/**
 * Soft delete invoice (marks as deleted, can be restored)
 * @route DELETE /api/invoices/:id/soft
 */
export const softDeleteInvoice = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const invoice = await InvoiceHeader.findByPk(id);

    if (!invoice) {
        return res.status(404).json({
            success: false,
            message: 'Invoice not found',
        });
    }

    // Soft delete (sets deletedAt timestamp)
    await invoice.destroy();

    res.json({
        success: true,
        message: 'Invoice soft deleted successfully (can be restored)',
        data: {
            id: invoice.id,
            invoiceNo: invoice.invoiceNo,
            deletedAt: new Date(),
        },
    });
});

/**
 * Hard delete invoice (permanently removes from database)
 * @route DELETE /api/invoices/:id/hard
 */
export const hardDeleteInvoice = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const invoice = await InvoiceHeader.findByPk(id, {
        paranoid: false, // Include soft-deleted records
    });

    if (!invoice) {
        return res.status(404).json({
            success: false,
            message: 'Invoice not found',
        });
    }

    const invoiceNo = invoice.invoiceNo;

    // Hard delete (permanently removes)
    await invoice.destroy({ force: true });

    res.json({
        success: true,
        message: 'Invoice permanently deleted',
        data: {
            id: parseInt(id),
            invoiceNo,
        },
    });
});

/**
 * Restore soft-deleted invoice
 * @route POST /api/invoices/:id/restore
 */
export const restoreInvoice = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const invoice = await InvoiceHeader.findByPk(id, {
        paranoid: false, // Include soft-deleted records
    });

    if (!invoice) {
        return res.status(404).json({
            success: false,
            message: 'Invoice not found',
        });
    }

    if (!invoice.deletedAt) {
        return res.status(400).json({
            success: false,
            message: 'Invoice is not deleted',
        });
    }

    // Restore invoice
    await invoice.restore();

    res.json({
        success: true,
        message: 'Invoice restored successfully',
        data: invoice,
    });
});

/**
 * Generate PDF for invoice
 * @route GET /api/invoices/:id/pdf
 */
export const generateInvoicePDF = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const invoice = await InvoiceHeader.findByPk(id, {
        include: [
            {
                model: Customer,
                as: 'customer',
            },
            {
                model: InvoiceItem,
                as: 'items',
            },
        ],
    });

    if (!invoice) {
        return res.status(404).json({
            success: false,
            message: 'Invoice not found',
        });
    }

    // Import PDF service
    const { generateInvoicePDF: createPDF } = await import('../services/pdfService.js');

    // Create PDF document
    const doc = createPDF(invoice);

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
        'Content-Disposition',
        `attachment; filename=invoice-${invoice.invoiceNo}.pdf`
    );

    // Pipe PDF to response
    doc.pipe(res);
    doc.end();
});

export default {
    createInvoice,
    getInvoice,
    getAllInvoices,
    getInvoicesByCustomer,
    updateInvoice,
    softDeleteInvoice,
    hardDeleteInvoice,
    restoreInvoice,
    generateInvoicePDF,
};
