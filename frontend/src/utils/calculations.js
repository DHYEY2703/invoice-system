/**
 * Calculate item total (rate × qty)
 */
export const calculateItemTotal = (rate, qty) => {
    const total = parseFloat(rate || 0) * parseFloat(qty || 0);
    return parseFloat(total.toFixed(2));
};

/**
 * Calculate GST amount
 */
export const calculateGSTAmount = (total, gstPercent) => {
    const gstAmount = parseFloat(total || 0) * (parseFloat(gstPercent || 0) / 100);
    return parseFloat(gstAmount.toFixed(2));
};

/**
 * Calculate total with GST
 */
export const calculateTotalWithGST = (rate, qty, gstPercent) => {
    const total = calculateItemTotal(rate, qty);
    const gstAmount = calculateGSTAmount(total, gstPercent);
    return parseFloat((total + gstAmount).toFixed(2));
};

/**
 * Calculate grand total from items
 */
export const calculateGrandTotal = (items) => {
    const total = items.reduce((sum, item) => {
        const itemTotal = calculateTotalWithGST(item.rate, item.qty, item.gst);
        return sum + itemTotal;
    }, 0);
    return parseFloat(total.toFixed(2));
};

/**
 * Format currency
 */
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
    }).format(amount || 0);
};

/**
 * Validate mobile number
 */
export const isValidMobile = (mobile) => {
    return /^[0-9]{10,15}$/.test(mobile);
};

/**
 * Validate GST number
 */
export const isValidGST = (gst) => {
    if (!gst) return true; // GST is optional
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(gst);
};

export default {
    calculateItemTotal,
    calculateGSTAmount,
    calculateTotalWithGST,
    calculateGrandTotal,
    formatCurrency,
    isValidMobile,
    isValidGST,
};
