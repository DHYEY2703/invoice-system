import { useState, useEffect } from 'react';
import { customerAPI, invoiceAPI } from '../services/api';
import {
    calculateItemTotal,
    calculateTotalWithGST,
    calculateGrandTotal,
    formatCurrency,
    isValidMobile,
    isValidGST
} from '../utils/calculations';
import toast from 'react-hot-toast';

const InvoiceForm = ({ editInvoice, onSuccess }) => {
    // Edit mode flag
    const isEditMode = !!editInvoice;

    // Customer state
    const [customerMobile, setCustomerMobile] = useState(editInvoice?.customer?.customerMobileNo || '');
    const [customer, setCustomer] = useState({
        customerName: editInvoice?.customer?.customerName || '',
        customerMobileNo: editInvoice?.customer?.customerMobileNo || '',
        customerGSTNo: editInvoice?.customer?.customerGSTNo || '',
    });
    const [customerExists, setCustomerExists] = useState(!!editInvoice);
    const [searchingCustomer, setSearchingCustomer] = useState(false);

    // Invoice items state
    const [items, setItems] = useState(
        editInvoice?.items?.map(item => ({
            product: item.product,
            rate: item.rate,
            qty: item.qty,
            gst: item.gst,
        })) || [{ product: '', rate: '', qty: '', gst: '18' }]
    );

    // Form state
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    /**
     * Search customer by mobile number
     */
    const searchCustomer = async (mobile) => {
        if (!mobile || mobile.length < 10) {
            setCustomerExists(false);
            setCustomer({
                customerName: '',
                customerMobileNo: mobile,
                customerGSTNo: '',
            });
            return;
        }

        if (!isValidMobile(mobile)) {
            setErrors({ ...errors, customerMobile: 'Invalid mobile number format' });
            return;
        }

        setSearchingCustomer(true);
        setErrors({ ...errors, customerMobile: '' });

        try {
            const response = await customerAPI.getByMobile(mobile);

            if (response.exists && response.data) {
                setCustomer({
                    customerName: response.data.customerName,
                    customerMobileNo: response.data.customerMobileNo,
                    customerGSTNo: response.data.customerGSTNo || '',
                });
                setCustomerExists(true);
                toast.success('Customer found!');
            } else {
                setCustomer({
                    customerName: '',
                    customerMobileNo: mobile,
                    customerGSTNo: '',
                });
                setCustomerExists(false);
                toast('New customer - please fill details', { icon: 'ℹ️' });
            }
        } catch (error) {
            setCustomer({
                customerName: '',
                customerMobileNo: mobile,
                customerGSTNo: '',
            });
            setCustomerExists(false);
        } finally {
            setSearchingCustomer(false);
        }
    };

    /**
     * Handle mobile number change with debounce
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            if (customerMobile) {
                searchCustomer(customerMobile);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [customerMobile]);

    /**
     * Handle customer field changes
     */
    const handleCustomerChange = (field, value) => {
        setCustomer({ ...customer, [field]: value });
        setErrors({ ...errors, [field]: '' });
    };

    /**
     * Add new item row
     */
    const addItem = () => {
        setItems([...items, { product: '', rate: '', qty: '', gst: '18' }]);
    };

    /**
     * Remove item row
     */
    const removeItem = (index) => {
        if (items.length > 1) {
            const newItems = items.filter((_, i) => i !== index);
            setItems(newItems);
        }
    };

    /**
     * Handle item field changes
     */
    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
        setErrors({ ...errors, [`item_${index}_${field}`]: '' });
    };

    /**
     * Validate form
     */
    const validateForm = () => {
        const newErrors = {};

        // Validate customer
        if (!customer.customerName.trim()) {
            newErrors.customerName = 'Customer name is required';
        }
        if (!customer.customerMobileNo || !isValidMobile(customer.customerMobileNo)) {
            newErrors.customerMobileNo = 'Valid mobile number is required';
        }
        if (customer.customerGSTNo && !isValidGST(customer.customerGSTNo)) {
            newErrors.customerGSTNo = 'Invalid GST number format';
        }

        // Validate items
        items.forEach((item, index) => {
            if (!item.product.trim()) {
                newErrors[`item_${index}_product`] = 'Product name is required';
            }
            if (!item.rate || parseFloat(item.rate) <= 0) {
                newErrors[`item_${index}_rate`] = 'Valid rate is required';
            }
            if (!item.qty || parseFloat(item.qty) <= 0) {
                newErrors[`item_${index}_qty`] = 'Valid quantity is required';
            }
            if (!item.gst || parseFloat(item.gst) < 0 || parseFloat(item.gst) > 100) {
                newErrors[`item_${index}_gst`] = 'Valid GST percentage is required';
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    /**
   * Handle form submission
   */
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix validation errors');
            return;
        }

        setSubmitting(true);

        try {
            const invoiceData = {
                customer: {
                    customerName: customer.customerName,
                    customerMobileNo: customer.customerMobileNo,
                    customerGSTNo: customer.customerGSTNo || null,
                },
                items: items.map(item => ({
                    product: item.product,
                    rate: parseFloat(item.rate),
                    qty: parseFloat(item.qty),
                    gst: parseFloat(item.gst),
                })),
            };

            let response;
            if (isEditMode) {
                response = await invoiceAPI.update(editInvoice.id, invoiceData);
                toast.success(`Invoice ${response.data.invoiceNo} updated successfully!`);
            } else {
                response = await invoiceAPI.create(invoiceData);
                toast.success(`Invoice ${response.data.invoiceNo} created successfully!`);
            }

            // Reset form if creating new invoice
            if (!isEditMode) {
                setCustomerMobile('');
                setCustomer({
                    customerName: '',
                    customerMobileNo: '',
                    customerGSTNo: '',
                });
                setCustomerExists(false);
                setItems([{ product: '', rate: '', qty: '', gst: '18' }]);
                setErrors({});
            }

            // Call success callback
            if (onSuccess) {
                onSuccess();
            }

        } catch (error) {
            toast.error(error.message || `Failed to ${isEditMode ? 'update' : 'create'} invoice`);
        } finally {
            setSubmitting(false);
        }
    };

    /**
     * Calculate grand total
     */
    const grandTotal = calculateGrandTotal(items);

    return (
        <div className="container">
            <div className="card">
                <h1 style={{ marginBottom: '2rem', color: 'var(--dark)' }}>
                    {isEditMode ? 'Edit Invoice' : 'Create Invoice'}
                    {isEditMode && editInvoice && (
                        <span style={{ fontSize: '1rem', color: 'var(--gray)', marginLeft: '1rem' }}>
                            ({editInvoice.invoiceNo})
                        </span>
                    )}
                </h1>

                <form onSubmit={handleSubmit}>
                    {/* Customer Section */}
                    <div style={{
                        background: 'var(--light-gray)',
                        padding: 'var(--spacing-lg)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--spacing-xl)'
                    }}>
                        <h2 style={{ marginBottom: 'var(--spacing-lg)', color: 'var(--dark)' }}>
                            Customer Information
                        </h2>

                        <div className="grid grid-2">
                            <div className="form-group">
                                <label className="form-label">
                                    Mobile Number *
                                </label>
                                <input
                                    type="text"
                                    className={`form-input ${errors.customerMobileNo ? 'error' : ''}`}
                                    value={customerMobile}
                                    onChange={(e) => setCustomerMobile(e.target.value)}
                                    placeholder="Enter 10-15 digit mobile number"
                                    maxLength="15"
                                />
                                {searchingCustomer && (
                                    <div style={{ marginTop: 'var(--spacing-xs)', color: 'var(--gray)' }}>
                                        Searching...
                                    </div>
                                )}
                                {errors.customerMobileNo && (
                                    <div className="form-error">{errors.customerMobileNo}</div>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    Customer Name *
                                </label>
                                <input
                                    type="text"
                                    className={`form-input ${errors.customerName ? 'error' : ''}`}
                                    value={customer.customerName}
                                    onChange={(e) => handleCustomerChange('customerName', e.target.value)}
                                    placeholder="Enter customer name"
                                    disabled={searchingCustomer}
                                />
                                {errors.customerName && (
                                    <div className="form-error">{errors.customerName}</div>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">
                                    GST Number (Optional)
                                </label>
                                <input
                                    type="text"
                                    className={`form-input ${errors.customerGSTNo ? 'error' : ''}`}
                                    value={customer.customerGSTNo}
                                    onChange={(e) => handleCustomerChange('customerGSTNo', e.target.value.toUpperCase())}
                                    placeholder="22AAAAA0000A1Z5"
                                    maxLength="15"
                                    disabled={searchingCustomer}
                                />
                                {errors.customerGSTNo && (
                                    <div className="form-error">{errors.customerGSTNo}</div>
                                )}
                            </div>

                            {customerExists && (
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    marginTop: 'var(--spacing-lg)'
                                }}>
                                    <span className="badge badge-success">
                                        ✓ Existing Customer
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Invoice Items Section */}
                    <div style={{ marginBottom: 'var(--spacing-xl)' }}>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 'var(--spacing-lg)'
                        }}>
                            <h2 style={{ color: 'var(--dark)' }}>Invoice Items</h2>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={addItem}
                            >
                                + Add Item
                            </button>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '30%' }}>Product</th>
                                        <th style={{ width: '15%' }}>Rate</th>
                                        <th style={{ width: '15%' }}>Qty</th>
                                        <th style={{ width: '10%' }}>GST %</th>
                                        <th style={{ width: '15%' }}>Total</th>
                                        <th style={{ width: '15%' }}>Total + GST</th>
                                        <th style={{ width: '10%' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item, index) => {
                                        const total = calculateItemTotal(item.rate, item.qty);
                                        const totalWithGST = calculateTotalWithGST(item.rate, item.qty, item.gst);

                                        return (
                                            <tr key={index}>
                                                <td>
                                                    <input
                                                        type="text"
                                                        className={`form-input ${errors[`item_${index}_product`] ? 'error' : ''}`}
                                                        value={item.product}
                                                        onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                                                        placeholder="Product name"
                                                    />
                                                    {errors[`item_${index}_product`] && (
                                                        <div className="form-error">{errors[`item_${index}_product`]}</div>
                                                    )}
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className={`form-input ${errors[`item_${index}_rate`] ? 'error' : ''}`}
                                                        value={item.rate}
                                                        onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                                                        placeholder="0.00"
                                                        step="0.01"
                                                        min="0"
                                                    />
                                                    {errors[`item_${index}_rate`] && (
                                                        <div className="form-error">{errors[`item_${index}_rate`]}</div>
                                                    )}
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className={`form-input ${errors[`item_${index}_qty`] ? 'error' : ''}`}
                                                        value={item.qty}
                                                        onChange={(e) => handleItemChange(index, 'qty', e.target.value)}
                                                        placeholder="0"
                                                        step="0.01"
                                                        min="0"
                                                    />
                                                    {errors[`item_${index}_qty`] && (
                                                        <div className="form-error">{errors[`item_${index}_qty`]}</div>
                                                    )}
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        className={`form-input ${errors[`item_${index}_gst`] ? 'error' : ''}`}
                                                        value={item.gst}
                                                        onChange={(e) => handleItemChange(index, 'gst', e.target.value)}
                                                        placeholder="18"
                                                        step="0.01"
                                                        min="0"
                                                        max="100"
                                                    />
                                                    {errors[`item_${index}_gst`] && (
                                                        <div className="form-error">{errors[`item_${index}_gst`]}</div>
                                                    )}
                                                </td>
                                                <td>
                                                    <strong>{formatCurrency(total)}</strong>
                                                </td>
                                                <td>
                                                    <strong style={{ color: 'var(--primary)' }}>
                                                        {formatCurrency(totalWithGST)}
                                                    </strong>
                                                </td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn btn-danger"
                                                        onClick={() => removeItem(index)}
                                                        disabled={items.length === 1}
                                                        style={{ padding: '0.5rem 1rem' }}
                                                    >
                                                        ×
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Grand Total */}
                    <div style={{
                        background: 'var(--primary)',
                        color: 'var(--white)',
                        padding: 'var(--spacing-lg)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: 'var(--spacing-xl)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <h2 style={{ margin: 0, color: 'var(--white)' }}>Grand Total:</h2>
                        <h1 style={{ margin: 0, color: 'var(--white)' }}>
                            {formatCurrency(grandTotal)}
                        </h1>
                    </div>

                    {/* Submit Button */}
                    <div style={{ textAlign: 'center' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={submitting}
                            style={{
                                padding: '1rem 3rem',
                                fontSize: '1.125rem'
                            }}
                        >
                            {submitting ? (
                                <>
                                    <div className="spinner"></div>
                                    {isEditMode ? 'Updating Invoice...' : 'Creating Invoice...'}
                                </>
                            ) : (
                                isEditMode ? 'Update Invoice' : 'Create Invoice'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InvoiceForm;
