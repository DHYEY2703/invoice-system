import express from 'express';
import {
    getCustomerByMobile,
    createCustomer,
    getAllCustomers,
} from '../controllers/customerController.js';
import {
    validateCustomer,
    validateMobileParam,
} from '../middleware/validators.js';

const router = express.Router();

/**
 * @route   GET /api/customers/mobile/:mobileNo
 * @desc    Get customer by mobile number
 * @access  Public
 */
router.get('/mobile/:mobileNo', validateMobileParam, getCustomerByMobile);

/**
 * @route   GET /api/customers
 * @desc    Get all customers
 * @access  Public
 */
router.get('/', getAllCustomers);

/**
 * @route   POST /api/customers
 * @desc    Create new customer
 * @access  Public
 */
router.post('/', validateCustomer, createCustomer);

export default router;
