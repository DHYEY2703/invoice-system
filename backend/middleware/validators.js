import { body, param, validationResult } from 'express-validator';

/**
 * Validation middleware wrapper
 * Checks validation results and returns errors if any
 */
export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'Request validation failed',
            errors: errors.array(),
        });
    }
    next();
};

/**
 * Customer validation rules
 */
export const validateCustomer = [
    body('customerName')
        .trim()
        .notEmpty()
        .withMessage('Customer name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Customer name must be between 2 and 100 characters'),

    body('customerMobileNo')
        .trim()
        .notEmpty()
        .withMessage('Mobile number is required')
        .matches(/^[0-9]{10,15}$/)
        .withMessage('Mobile number must be 10-15 digits'),

    body('customerGSTNo')
        .optional({ checkFalsy: true })
        .trim()
        .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
        .withMessage('Invalid GST number format (e.g., 22AAAAA0000A1Z5)'),

    validate,
];

/**
 * Mobile number parameter validation
 */
export const validateMobileParam = [
    param('mobileNo')
        .trim()
        .notEmpty()
        .withMessage('Mobile number is required')
        .matches(/^[0-9]{10,15}$/)
        .withMessage('Mobile number must be 10-15 digits'),

    validate,
];

/**
 * Invoice validation rules
 */
export const validateInvoice = [
    body('customer')
        .notEmpty()
        .withMessage('Customer information is required')
        .isObject()
        .withMessage('Customer must be an object'),

    body('customer.customerName')
        .trim()
        .notEmpty()
        .withMessage('Customer name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Customer name must be between 2 and 100 characters'),

    body('customer.customerMobileNo')
        .trim()
        .notEmpty()
        .withMessage('Mobile number is required')
        .matches(/^[0-9]{10,15}$/)
        .withMessage('Mobile number must be 10-15 digits'),

    body('customer.customerGSTNo')
        .optional({ checkFalsy: true })
        .trim()
        .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
        .withMessage('Invalid GST number format'),

    body('items')
        .isArray({ min: 1 })
        .withMessage('At least one invoice item is required'),

    body('items.*.product')
        .trim()
        .notEmpty()
        .withMessage('Product name is required')
        .isLength({ min: 2, max: 200 })
        .withMessage('Product name must be between 2 and 200 characters'),

    body('items.*.rate')
        .isFloat({ min: 0 })
        .withMessage('Rate must be a positive number'),

    body('items.*.qty')
        .isFloat({ min: 0.01 })
        .withMessage('Quantity must be greater than 0'),

    body('items.*.gst')
        .isFloat({ min: 0, max: 100 })
        .withMessage('GST must be between 0 and 100'),

    validate,
];

/**
 * Invoice ID parameter validation
 */
export const validateInvoiceId = [
    param('id')
        .isInt({ min: 1 })
        .withMessage('Invalid invoice ID'),

    validate,
];

export default {
    validate,
    validateCustomer,
    validateMobileParam,
    validateInvoice,
    validateInvoiceId,
};
