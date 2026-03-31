import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

/**
 * InvoiceHeader Model
 * Stores invoice header information with auto-generated invoice number
 */
class InvoiceHeader extends Model {
    /**
     * Generate next invoice number for today
     * Format: INV-YYYYMMDD-XXXX
     */
    static async generateInvoiceNumber() {
        const today = new Date();
        const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
        const prefix = `INV-${dateStr}-`;

        // Find the last invoice number for today
        const lastInvoice = await this.findOne({
            where: {
                invoiceNo: {
                    [sequelize.Sequelize.Op.like]: `${prefix}%`,
                },
            },
            order: [['invoiceNo', 'DESC']],
        });

        let sequence = 1;
        if (lastInvoice) {
            const lastSequence = parseInt(lastInvoice.invoiceNo.split('-')[2]);
            sequence = lastSequence + 1;
        }

        return `${prefix}${sequence.toString().padStart(4, '0')}`;
    }

    /**
     * Calculate grand total from invoice items
     */
    async calculateGrandTotal() {
        const items = await this.getInvoiceItems();
        const total = items.reduce((sum, item) => sum + parseFloat(item.totalWithGST || 0), 0);
        return parseFloat(total.toFixed(2));
    }

    /**
     * Update grand total based on items
     */
    async updateGrandTotal() {
        const total = await this.calculateGrandTotal();
        await this.update({ grandTotal: total });
        return total;
    }
}

InvoiceHeader.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            comment: 'Primary key for invoice header',
        },
        customerId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'customers',
                key: 'id',
            },
            onUpdate: 'CASCADE',
            onDelete: 'RESTRICT',
            comment: 'Foreign key to customer',
        },
        invoiceNo: {
            type: DataTypes.STRING(30),
            allowNull: false,
            unique: {
                msg: 'Invoice number already exists',
            },
            validate: {
                notEmpty: {
                    msg: 'Invoice number is required',
                },
            },
            comment: 'Unique invoice number (auto-generated)',
        },
        grandTotal: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0.00,
            validate: {
                min: {
                    args: [0],
                    msg: 'Grand total cannot be negative',
                },
            },
            comment: 'Total invoice amount including GST',
        },
    },
    {
        sequelize,
        modelName: 'InvoiceHeader',
        tableName: 'invoice_headers',
        timestamps: true,
        paranoid: true, // Enable soft delete
        indexes: [
            {
                unique: true,
                fields: ['invoiceNo'],
            },
            {
                fields: ['customerId'],
            },
        ],
    }
);

export default InvoiceHeader;
