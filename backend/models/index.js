import sequelize from '../config/database.js';
import Customer from './Customer.js';
import InvoiceHeader from './InvoiceHeader.js';
import InvoiceItem from './InvoiceItem.js';

/**
 * Define model associations
 * This establishes the relationships between models
 */

// Customer has many InvoiceHeaders
Customer.hasMany(InvoiceHeader, {
    foreignKey: 'customerId',
    as: 'invoices',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
});

// InvoiceHeader belongs to Customer
InvoiceHeader.belongsTo(Customer, {
    foreignKey: 'customerId',
    as: 'customer',
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
});

// InvoiceHeader has many InvoiceItems
InvoiceHeader.hasMany(InvoiceItem, {
    foreignKey: 'invoiceHeaderId',
    as: 'items',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

// InvoiceItem belongs to InvoiceHeader
InvoiceItem.belongsTo(InvoiceHeader, {
    foreignKey: 'invoiceHeaderId',
    as: 'invoice',
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
});

/**
 * Export all models and sequelize instance
 */
export {
    sequelize,
    Customer,
    InvoiceHeader,
    InvoiceItem,
};

export default {
    sequelize,
    Customer,
    InvoiceHeader,
    InvoiceItem,
};
