import { useState, useEffect } from 'react';
import { invoiceAPI } from '../services/api';
import { formatCurrency } from '../utils/calculations';
import toast from 'react-hot-toast';

const InvoiceList = ({ onEdit }) => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
    });
    const [deleteDialog, setDeleteDialog] = useState({
        open: false,
        invoiceId: null,
        invoiceNo: '',
        type: 'soft', // 'soft' or 'hard'
    });

    /**
     * Fetch invoices
     */
    const fetchInvoices = async (page = 1) => {
        setLoading(true);
        try {
            const response = await invoiceAPI.getAll(page, pagination.limit);
            setInvoices(response.data);
            setPagination(response.pagination);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch invoices');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices(pagination.page);
    }, []);

    /**
     * Handle page change
     */
    const handlePageChange = (newPage) => {
        setPagination({ ...pagination, page: newPage });
        fetchInvoices(newPage);
    };

    /**
     * Open delete dialog
     */
    const openDeleteDialog = (invoice, type) => {
        setDeleteDialog({
            open: true,
            invoiceId: invoice.id,
            invoiceNo: invoice.invoiceNo,
            type,
        });
    };

    /**
     * Close delete dialog
     */
    const closeDeleteDialog = () => {
        setDeleteDialog({
            open: false,
            invoiceId: null,
            invoiceNo: '',
            type: 'soft',
        });
    };

    /**
     * Handle delete confirmation
     */
    const handleDelete = async () => {
        try {
            if (deleteDialog.type === 'soft') {
                await invoiceAPI.softDelete(deleteDialog.invoiceId);
                toast.success('Invoice soft deleted (can be restored)');
            } else {
                await invoiceAPI.hardDelete(deleteDialog.invoiceId);
                toast.success('Invoice permanently deleted');
            }
            closeDeleteDialog();
            fetchInvoices(pagination.page);
        } catch (error) {
            toast.error(error.message || 'Failed to delete invoice');
        }
    };

    /**
   * Handle edit
   */
    const handleEdit = async (invoiceId) => {
        try {
            const response = await invoiceAPI.getById(invoiceId);
            onEdit(response.data);
        } catch (error) {
            toast.error(error.message || 'Failed to fetch invoice details');
        }
    };

    /**
     * Handle PDF download
     */
    const handleDownloadPDF = async (invoice) => {
        try {
            toast.loading('Generating PDF...');
            const blob = await invoiceAPI.downloadPDF(invoice.id);

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice-${invoice.invoiceNo}.pdf`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            toast.dismiss();
            toast.success('PDF downloaded successfully');
        } catch (error) {
            toast.dismiss();
            toast.error(error.message || 'Failed to download PDF');
        }
    };

    if (loading) {
        return (
            <div className="container">
                <div className="card">
                    <div style={{ textAlign: 'center', padding: '3rem' }}>
                        <div className="spinner" style={{ margin: '0 auto' }}></div>
                        <p style={{ marginTop: '1rem', color: 'var(--gray)' }}>Loading invoices...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="card">
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '2rem'
                }}>
                    <h1 style={{ margin: 0, color: 'var(--dark)' }}>Invoice List</h1>
                    <div style={{ color: 'var(--gray)' }}>
                        Total: {pagination.total} invoices
                    </div>
                </div>

                {invoices.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        color: 'var(--gray)'
                    }}>
                        <p>No invoices found</p>
                    </div>
                ) : (
                    <>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Invoice No</th>
                                        <th>Customer Name</th>
                                        <th>Mobile</th>
                                        <th>Grand Total</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoices.map((invoice) => (
                                        <tr key={invoice.id}>
                                            <td>
                                                <strong style={{ color: 'var(--primary)' }}>
                                                    {invoice.invoiceNo}
                                                </strong>
                                            </td>
                                            <td>{invoice.customer?.customerName}</td>
                                            <td>{invoice.customer?.customerMobileNo}</td>
                                            <td>
                                                <strong>{formatCurrency(invoice.grandTotal)}</strong>
                                            </td>
                                            <td>
                                                {new Date(invoice.createdAt).toLocaleDateString('en-IN')}
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                                    <button
                                                        className="btn btn-primary"
                                                        onClick={() => handleEdit(invoice.id)}
                                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn btn-success"
                                                        onClick={() => handleDownloadPDF(invoice)}
                                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                                    >
                                                        📄 PDF
                                                    </button>
                                                    <button
                                                        className="btn btn-secondary"
                                                        onClick={() => openDeleteDialog(invoice, 'soft')}
                                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                                    >
                                                        Soft Delete
                                                    </button>
                                                    <button
                                                        className="btn btn-danger"
                                                        onClick={() => openDeleteDialog(invoice, 'hard')}
                                                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                                    >
                                                        Hard Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div style={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: '1rem',
                                marginTop: '2rem'
                            }}>
                                <button
                                    className="btn btn-outline"
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={pagination.page === 1}
                                >
                                    Previous
                                </button>
                                <span style={{ color: 'var(--gray)' }}>
                                    Page {pagination.page} of {pagination.totalPages}
                                </span>
                                <button
                                    className="btn btn-outline"
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={pagination.page === pagination.totalPages}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            {deleteDialog.open && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                }}>
                    <div style={{
                        background: 'var(--white)',
                        borderRadius: 'var(--radius-lg)',
                        padding: 'var(--spacing-xl)',
                        maxWidth: '500px',
                        width: '90%',
                    }}>
                        <h2 style={{ marginBottom: 'var(--spacing-lg)', color: 'var(--dark)' }}>
                            {deleteDialog.type === 'soft' ? 'Soft Delete Invoice' : 'Permanently Delete Invoice'}
                        </h2>
                        <p style={{ marginBottom: 'var(--spacing-lg)', color: 'var(--gray)' }}>
                            {deleteDialog.type === 'soft' ? (
                                <>
                                    Are you sure you want to soft delete invoice <strong>{deleteDialog.invoiceNo}</strong>?
                                    <br />
                                    <span style={{ color: 'var(--secondary)' }}>
                                        This invoice can be restored later.
                                    </span>
                                </>
                            ) : (
                                <>
                                    Are you sure you want to <strong style={{ color: 'var(--danger)' }}>permanently delete</strong> invoice <strong>{deleteDialog.invoiceNo}</strong>?
                                    <br />
                                    <span style={{ color: 'var(--danger)' }}>
                                        This action cannot be undone!
                                    </span>
                                </>
                            )}
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button
                                className="btn btn-outline"
                                onClick={closeDeleteDialog}
                            >
                                Cancel
                            </button>
                            <button
                                className={`btn ${deleteDialog.type === 'soft' ? 'btn-secondary' : 'btn-danger'}`}
                                onClick={handleDelete}
                            >
                                {deleteDialog.type === 'soft' ? 'Soft Delete' : 'Permanently Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoiceList;
