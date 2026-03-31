import { Customer } from '../models/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * Get customer by mobile number
 * @route GET /api/customers/mobile/:mobileNo
 */
export const getCustomerByMobile = asyncHandler(async (req, res) => {
    const { mobileNo } = req.params;

    const customer = await Customer.findByMobile(mobileNo);

    if (!customer) {
        return res.status(404).json({
            success: false,
            message: 'Customer not found',
            exists: false,
        });
    }

    res.json({
        success: true,
        message: 'Customer found',
        exists: true,
        data: customer,
    });
});

/**
 * Create new customer
 * @route POST /api/customers
 */
export const createCustomer = asyncHandler(async (req, res) => {
    const { customerName, customerMobileNo, customerGSTNo } = req.body;

    // Check if customer already exists
    const existingCustomer = await Customer.findByMobile(customerMobileNo);

    if (existingCustomer) {
        return res.status(409).json({
            success: false,
            message: 'Customer with this mobile number already exists',
            data: existingCustomer,
        });
    }

    // Create new customer
    const customer = await Customer.create({
        customerName,
        customerMobileNo,
        customerGSTNo: customerGSTNo || null,
    });

    res.status(201).json({
        success: true,
        message: 'Customer created successfully',
        data: customer,
    });
});

/**
 * Get all customers
 * @route GET /api/customers
 */
export const getAllCustomers = asyncHandler(async (req, res) => {
    const customers = await Customer.findAll({
        order: [['createdAt', 'DESC']],
    });

    res.json({
        success: true,
        message: 'Customers retrieved successfully',
        count: customers.length,
        data: customers,
    });
});

export default {
    getCustomerByMobile,
    createCustomer,
    getAllCustomers,
};
