import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import InvoiceForm from './components/InvoiceForm';
import InvoiceList from './components/InvoiceList';
import './index.css';

function App() {
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'form'
  const [editInvoice, setEditInvoice] = useState(null);

  /**
   * Handle edit invoice
   */
  const handleEdit = (invoice) => {
    setEditInvoice(invoice);
    setCurrentView('form');
  };

  /**
   * Handle form success
   */
  const handleFormSuccess = () => {
    setEditInvoice(null);
    setCurrentView('list');
  };

  /**
   * Handle create new invoice
   */
  const handleCreateNew = () => {
    setEditInvoice(null);
    setCurrentView('form');
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      {/* Navigation Bar */}
      <div style={{
        background: 'var(--white)',
        padding: 'var(--spacing-md)',
        marginBottom: 'var(--spacing-lg)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
        maxWidth: '1200px',
        margin: '0 auto var(--spacing-lg) auto',
      }}>
        <div style={{
          display: 'flex',
          gap: 'var(--spacing-md)',
          justifyContent: 'center',
        }}>
          <button
            className={`btn ${currentView === 'list' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setCurrentView('list')}
          >
            Invoice List
          </button>
          <button
            className={`btn ${currentView === 'form' ? 'btn-primary' : 'btn-outline'}`}
            onClick={handleCreateNew}
          >
            Create New Invoice
          </button>
        </div>
      </div>

      {/* Main Content */}
      {currentView === 'list' ? (
        <InvoiceList onEdit={handleEdit} />
      ) : (
        <InvoiceForm
          editInvoice={editInvoice}
          onSuccess={handleFormSuccess}
        />
      )}
    </>
  );
}

export default App;
