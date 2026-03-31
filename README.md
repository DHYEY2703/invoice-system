# Invoice Management System

Expert-level invoice management system with Express.js REST API backend using Sequelize ORM and React frontend.

## 🚀 Features

### Backend
- **Express.js REST API** with proper MVC architecture
- **Sequelize ORM** with MySQL database
- **Customer Management** with auto-fetch by mobile number
- **Auto-generated Invoice Numbers** (Format: INV-YYYYMMDD-0001)
- **Transaction-based Invoice Creation** for data integrity
- **Comprehensive Validation** using express-validator
- **Error Handling** with proper HTTP status codes

### Frontend
- **Modern React** with Vite
- **Customer Auto-fetch** - Enter mobile → Auto-populate details
- **Dynamic Invoice Items** - Add/remove rows dynamically
- **Real-time Calculations** - Totals, GST, Grand Total
- **Form Validation** with user-friendly error messages
- **Toast Notifications** for user feedback
- **Responsive Design** with modern CSS

## 📋 Database Schema

```
┌─────────────────┐
│   customers     │
├─────────────────┤
│ id (PK)         │
│ customerName    │
│ customerMobileNo│ (Unique)
│ customerGSTNo   │
│ createdAt       │
│ updatedAt       │
└─────────────────┘
        │
        │ 1:N
        ▼
┌─────────────────┐
│ invoice_headers │
├─────────────────┤
│ id (PK)         │
│ customerId (FK) │
│ invoiceNo       │ (Unique, Auto-generated)
│ grandTotal      │
│ createdAt       │
│ updatedAt       │
└─────────────────┘
        │
        │ 1:N
        ▼
┌─────────────────┐
│ invoice_items   │
├─────────────────┤
│ id (PK)         │
│ invoiceHeaderId │ (FK)
│ product         │
│ rate            │
│ qty             │
│ total           │ (Auto-calculated)
│ gst             │
│ totalWithGST    │ (Auto-calculated)
│ createdAt       │
│ updatedAt       │
└─────────────────┘
```

## 🛠️ Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd invoice-system/backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure database:
   - Create a MySQL database named `invoice_system`
   - Update `.env` file with your MySQL credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=invoice_system
DB_USER=root
DB_PASSWORD=your_password
```

4. Start the server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd invoice-system/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## 📡 API Endpoints

### Customer Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers/mobile/:mobileNo` | Get customer by mobile number |
| POST | `/api/customers` | Create new customer |
| GET | `/api/customers` | Get all customers |

### Invoice Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/invoices` | Create invoice with items |
| GET | `/api/invoices/:id` | Get invoice by ID |
| GET | `/api/invoices` | Get all invoices (paginated) |
| GET | `/api/invoices/customer/:customerId` | Get customer invoices |

## 📝 API Usage Examples

### Create Invoice

```bash
curl -X POST http://localhost:5000/api/invoices \
  -H "Content-Type: application/json" \
  -d '{
    "customer": {
      "customerName": "John Doe",
      "customerMobileNo": "9876543210",
      "customerGSTNo": "22AAAAA0000A1Z5"
    },
    "items": [
      {
        "product": "Laptop",
        "rate": 50000,
        "qty": 2,
        "gst": 18
      },
      {
        "product": "Mouse",
        "rate": 500,
        "qty": 5,
        "gst": 18
      }
    ]
  }'
```

### Get Customer by Mobile

```bash
curl http://localhost:5000/api/customers/mobile/9876543210
```

## 🎯 Key Features Explained

### 1. Customer Auto-fetch
- Enter mobile number in the form
- System automatically searches for existing customer
- If found, details are auto-populated
- If not found, user can enter new customer details

### 2. Invoice Number Auto-generation
- Format: `INV-YYYYMMDD-XXXX`
- Example: `INV-20260131-0001`
- Sequence resets daily
- Thread-safe with database locking

### 3. Transaction-based Invoice Creation
- All operations wrapped in database transaction
- Automatic rollback on error
- Ensures data consistency

### 4. Real-time Calculations
- Item total = Rate × Qty
- GST amount = Total × (GST% / 100)
- Total with GST = Total + GST amount
- Grand Total = Sum of all items' total with GST

## 🧪 Testing

### Test Customer Creation
1. Open the frontend at `http://localhost:5173`
2. Enter a new mobile number (e.g., 9876543210)
3. Fill in customer details
4. Add invoice items
5. Submit the form

### Test Customer Auto-fetch
1. Use the same mobile number from previous test
2. Customer details should auto-populate
3. Modify items and create another invoice

## 🔧 Development Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📂 Project Structure

```
invoice-system/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── InvoiceHeader.js
│   │   ├── InvoiceItem.js
│   │   └── index.js
│   ├── controllers/
│   │   ├── customerController.js
│   │   └── invoiceController.js
│   ├── routes/
│   │   ├── customerRoutes.js
│   │   └── invoiceRoutes.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validators.js
│   ├── server.js
│   ├── package.json
│   └── .env
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── InvoiceForm.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── utils/
    │   │   └── calculations.js
    │   ├── App.jsx
    │   └── index.css
    ├── package.json
    └── .env
```

## 🎨 Technologies Used

### Backend
- Express.js - Web framework
- Sequelize - ORM
- MySQL2 - Database driver
- express-validator - Validation
- CORS - Cross-origin resource sharing
- Morgan - HTTP request logger
- dotenv - Environment configuration

### Frontend
- React - UI library
- Vite - Build tool
- Axios - HTTP client
- React Hot Toast - Notifications
- Modern CSS - Styling

## 🔐 Security Features

- Input validation on both frontend and backend
- SQL injection prevention via Sequelize ORM
- CORS configuration
- Error message sanitization
- Transaction-based operations

## 📄 License

ISC

## 👨‍💻 Author

Built with ❤️ using expert-level practices
