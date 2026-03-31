import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/database.js';

/**
 * Customer Model
 * Stores customer information with unique mobile number constraint
 */
class Customer extends Model {
    /**
     * Helper method to find customer by mobile number
     */
    static async findByMobile(mobileNo) {
        return await this.findOne({
            where: { customerMobileNo: mobileNo }
        });
    }

    /**
     * Helper method to create or update customer
     */
    static async upsertByMobile(customerData) {
        const existing = await this.findByMobile(customerData.customerMobileNo);

        if (existing) {
            await existing.update(customerData);
            return existing;
        }

        return await this.create(customerData);
    }
}

Customer.init(
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            comment: 'Primary key for customer',
        },
        customerName: {
            type: DataTypes.STRING(100),
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Customer name is required',
                },
                len: {
                    args: [2, 100],
                    msg: 'Customer name must be between 2 and 100 characters',
                },
            },
            comment: 'Customer full name',
        },
        customerMobileNo: {
            type: DataTypes.STRING(15),
            allowNull: false,
            unique: {
                msg: 'Mobile number already exists',
            },
            validate: {
                notEmpty: {
                    msg: 'Mobile number is required',
                },
                is: {
                    args: /^[0-9]{10,15}$/,
                    msg: 'Mobile number must be 10-15 digits',
                },
            },
            comment: 'Customer mobile number (unique)',
        },
        customerGSTNo: {
            type: DataTypes.STRING(15),
            allowNull: true,
            validate: {
                is: {
                    args: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                    msg: 'Invalid GST number format',
                },
            },
            comment: 'Customer GST number (optional, format: 22AAAAA0000A1Z5)',
        },
    },
    {
        sequelize,
        modelName: 'Customer',
        tableName: 'customers',
        timestamps: true,
        paranoid: true, // Enable soft delete
        indexes: [
            {
                unique: true,
                fields: ['customerMobileNo'],
            },
        ],
    }
);

export default Customer;
