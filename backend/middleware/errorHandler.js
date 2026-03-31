/**
 * Global error handling middleware
 * Handles all types of errors and formats them consistently
 */

import { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } from 'sequelize';

/**
 * Error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // Sequelize Validation Error
    if (err instanceof ValidationError) {
        const errors = err.errors.map(e => ({
            field: e.path,
            message: e.message,
            value: e.value,
        }));

        return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'One or more fields have validation errors',
            errors,
        });
    }

    // Sequelize Unique Constraint Error
    if (err instanceof UniqueConstraintError) {
        const field = err.errors[0]?.path || 'unknown';
        return res.status(409).json({
            success: false,
            error: 'Duplicate Entry',
            message: `${field} already exists`,
            field,
        });
    }

    // Sequelize Foreign Key Constraint Error
    if (err instanceof ForeignKeyConstraintError) {
        return res.status(400).json({
            success: false,
            error: 'Invalid Reference',
            message: 'Referenced record does not exist',
        });
    }

    // Express Validator Errors
    if (err.array && typeof err.array === 'function') {
        return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'Request validation failed',
            errors: err.array(),
        });
    }

    // Custom Application Errors
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.name || 'Application Error',
            message: err.message,
        });
    }

    // Default Server Error
    return res.status(500).json({
        success: false,
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development'
            ? err.message
            : 'An unexpected error occurred',
    });
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not Found',
        message: `Route ${req.method} ${req.url} not found`,
    });
};

/**
 * Async handler wrapper to catch errors in async route handlers
 */
export const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

export default errorHandler;
