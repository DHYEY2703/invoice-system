import PDFDocument from 'pdfkit';

/**
 * Generate invoice PDF
 * @param {Object} invoice - Invoice data with customer and items
 * @returns {PDFDocument} PDF document stream
 */
export const generateInvoicePDF = (invoice) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    // Colors
    const primaryColor = '#2563eb';
    const darkColor = '#1e293b';
    const grayColor = '#64748b';
    const lightGray = '#f1f5f9';

    // Helper function to format currency
    const formatCurrency = (amount) => {
        return `₹${parseFloat(amount).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    // Helper function to format date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    // Header
    doc
        .fontSize(28)
        .fillColor(primaryColor)
        .text('INVOICE', 50, 50, { align: 'center' })
        .moveDown(0.5);

    // Invoice Number and Date
    doc
        .fontSize(12)
        .fillColor(darkColor)
        .text(`Invoice No: ${invoice.invoiceNo}`, 50, 100)
        .text(`Date: ${formatDate(invoice.createdAt)}`, 50, 115);

    // Horizontal line
    doc
        .strokeColor(lightGray)
        .lineWidth(1)
        .moveTo(50, 140)
        .lineTo(545, 140)
        .stroke();

    // Customer Information Section
    doc
        .fontSize(14)
        .fillColor(primaryColor)
        .text('Bill To:', 50, 160)
        .fontSize(12)
        .fillColor(darkColor)
        .text(invoice.customer.customerName, 50, 180)
        .fontSize(10)
        .fillColor(grayColor)
        .text(`Mobile: ${invoice.customer.customerMobileNo}`, 50, 195);

    if (invoice.customer.customerGSTNo) {
        doc.text(`GST No: ${invoice.customer.customerGSTNo}`, 50, 210);
    }

    // Items Table Header
    const tableTop = 250;
    const tableHeaders = {
        product: { x: 50, width: 200, label: 'Product' },
        rate: { x: 260, width: 70, label: 'Rate' },
        qty: { x: 340, width: 50, label: 'Qty' },
        gst: { x: 400, width: 50, label: 'GST %' },
        total: { x: 460, width: 85, label: 'Total' },
    };

    // Table header background
    doc
        .rect(50, tableTop - 10, 495, 25)
        .fillColor(lightGray)
        .fill();

    // Table headers
    doc.fontSize(10).fillColor(darkColor).font('Helvetica-Bold');

    Object.entries(tableHeaders).forEach(([key, config]) => {
        doc.text(config.label, config.x, tableTop, {
            width: config.width,
            align: key === 'product' ? 'left' : 'right',
        });
    });

    doc.font('Helvetica');

    // Table rows
    let yPosition = tableTop + 30;
    const rowHeight = 25;

    invoice.items.forEach((item, index) => {
        // Alternate row background
        if (index % 2 === 0) {
            doc
                .rect(50, yPosition - 5, 495, rowHeight)
                .fillColor('#fafafa')
                .fill();
        }

        doc.fontSize(9).fillColor(darkColor);

        // Product name
        doc.text(item.product, tableHeaders.product.x, yPosition, {
            width: tableHeaders.product.width,
            align: 'left',
        });

        // Rate
        doc.text(formatCurrency(item.rate), tableHeaders.rate.x, yPosition, {
            width: tableHeaders.rate.width,
            align: 'right',
        });

        // Quantity
        doc.text(item.qty.toString(), tableHeaders.qty.x, yPosition, {
            width: tableHeaders.qty.width,
            align: 'right',
        });

        // GST %
        doc.text(`${item.gst}%`, tableHeaders.gst.x, yPosition, {
            width: tableHeaders.gst.width,
            align: 'right',
        });

        // Total with GST
        doc.text(formatCurrency(item.totalWithGST), tableHeaders.total.x, yPosition, {
            width: tableHeaders.total.width,
            align: 'right',
        });

        yPosition += rowHeight;
    });

    // Bottom line
    yPosition += 10;
    doc
        .strokeColor(lightGray)
        .lineWidth(1)
        .moveTo(50, yPosition)
        .lineTo(545, yPosition)
        .stroke();

    // Grand Total
    yPosition += 20;
    doc
        .fontSize(14)
        .fillColor(darkColor)
        .font('Helvetica-Bold')
        .text('Grand Total:', 350, yPosition)
        .fontSize(16)
        .fillColor(primaryColor)
        .text(formatCurrency(invoice.grandTotal), 460, yPosition, {
            width: 85,
            align: 'right',
        });

    // Footer
    const footerY = 750;
    doc
        .fontSize(8)
        .fillColor(grayColor)
        .font('Helvetica')
        .text('Thank you for your business!', 50, footerY, {
            align: 'center',
            width: 495,
        })
        .text(
            `Generated on ${new Date().toLocaleString('en-IN')}`,
            50,
            footerY + 15,
            {
                align: 'center',
                width: 495,
            }
        );

    return doc;
};

export default { generateInvoicePDF };
