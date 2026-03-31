import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

/**
 * InvoiceItem Model
 * Stores individual line items for each invoice
 */
class InvoiceItem extends Model {
    /**
     * Calculate item total before GST
     */
    calculateTotal() {
        return parseFloat((this.rate * this.qty).toFixed(2));
    }

    /**
     * Calculate GST amount
     */
    calculateGSTAmount() {
        const total = this.calculateTotal();
        return parseFloat((total * (this.gst / 100)).toFixed(2));
    }

    /**
     * Calculate total with GST
     */
    calculateTotalWithGST() {
        const total = this.calculateTotal();
        const gstAmount = this.calculateGSTAmount();
        return parseFloat((total + gstAmount).toFixed(2));
    }

    /**
     * Update calculated fields
     */
    updateCalculations() {
        this.total = this.calculateTotal();
        this.totalWithGST = this.calculateTotalWithGST();
    }
}

InvoiceItem.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            comment: 'Primary key for invoice item',
        },
        invoiceHeaderId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'invoice_headers',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
            comment: 'Foreign key to invoice header',
        },
        product: {
            type: DataTypes.STRING(200),
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Product name is required',
                },
                len: {
                    args: [2, 200],
                    msg: 'Product name must be between 2 and 200 characters',
                },
            },
            comment: 'Product/service name',
        },
        rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: {
                    args: [0],
                    msg: 'Rate cannot be negative',
                },
            },
            comment: 'Unit price/rate',
        },
        qty: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: {
                    args: [0.01],
                    msg: 'Quantity must be greater than 0',
                },
            },
            comment: 'Quantity',
        },
        total: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00,
            comment: 'Total before GST (rate × qty)',
        },
        gst: {
            type: DataTypes.DECIMAL(5, 2),
            allowNull: false,
            defaultValue: 18.00,
            validate: {
                min: {
                    args: [0],
                    msg: 'GST percentage cannot be negative',
                },
                max: {
                    args: [100],
                    msg: 'GST percentage cannot exceed 100',
                },
            },
            comment: 'GST percentage (e.g., 18.00 for 18%)',
        },
        totalWithGST: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00,
            comment: 'Total including GST',
        },
    },
    {
        sequelize,
        modelName: 'InvoiceItem',
        tableName: 'invoice_items',
        timestamps: true,
        paranoid: true, // Enable soft delete
        indexes: [
            {
                fields: ['invoiceHeaderId'],
            },
        ],
        hooks: {
            beforeValidate: (item) => {
                // Auto-calculate totals before validation
                item.updateCalculations();
            },
            beforeCreate: (item) => {
                // Ensure calculations are up to date
                item.updateCalculations();
            },
            beforeUpdate: (item) => {
                // Recalculate if rate, qty, or gst changed
                if (item.changed('rate') || item.changed('qty') || item.changed('gst')) {
                    item.updateCalculations();
                }
            },
        },
    }
);

export default InvoiceItem;
