# Invoice System API Documentation

This document provides comprehensive details about all API endpoints, including request formats and response structures.

## Base URL
```
http://localhost:5000
```

---

## Table of Contents
1. [Health Check](#health-check)
2. [Customer Endpoints](#customer-endpoints)
3. [Invoice Endpoints](#invoice-endpoints)

---

## Health Check

### Check API Status
**Endpoint:** `GET /health`

**Description:** Verify that the API server is running.

**Request:**
```http
GET /health
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice System API is running",
  "timestamp": "2026-01-31T05:53:24.000Z"
}
```

---

## Customer Endpoints

### 1. Get Customer by Mobile Number
**Endpoint:** `GET /api/customers/mobile/:mobileNo`

**Description:** Retrieve customer details using their mobile number.

**Request:**
```http
GET /api/customers/mobile/9876543210
```

**Response (Success - Customer Found):**
```json
{
  "success": true,
  "message": "Customer found",
  "exists": true,
  "data": {
    "id": 1,
    "customerName": "John Doe",
    "customerMobileNo": "9876543210",
    "customerGSTNo": "29ABCDE1234F1Z5",
    "createdAt": "2026-01-31T05:00:00.000Z",
    "updatedAt": "2026-01-31T05:00:00.000Z"
  }
}
```

**Response (Customer Not Found):**
```json
{
  "success": false,
  "message": "Customer not found",
  "exists": false
}
```

**Validation:**
- Mobile number must be 10 digits
- Only numeric characters allowed

---

### 2. Get All Customers
**Endpoint:** `GET /api/customers`

**Description:** Retrieve a list of all customers, ordered by creation date (newest first).

**Request:**
```http
GET /api/customers
```

**Response:**
```json
{
  "success": true,
  "message": "Customers retrieved successfully",
  "count": 2,
  "data": [
    {
      "id": 2,
      "customerName": "Jane Smith",
      "customerMobileNo": "9123456789",
      "customerGSTNo": null,
      "createdAt": "2026-01-31T06:00:00.000Z",
      "updatedAt": "2026-01-31T06:00:00.000Z"
    },
    {
      "id": 1,
      "customerName": "John Doe",
      "customerMobileNo": "9876543210",
      "customerGSTNo": "29ABCDE1234F1Z5",
      "createdAt": "2026-01-31T05:00:00.000Z",
      "updatedAt": "2026-01-31T05:00:00.000Z"
    }
  ]
}
```

---

### 3. Create New Customer
**Endpoint:** `POST /api/customers`

**Description:** Create a new customer record.

**Request:**
```http
POST /api/customers
Content-Type: application/json

{
  "customerName": "Alice Johnson",
  "customerMobileNo": "9988776655",
  "customerGSTNo": "29XYZAB5678C1D2"
}
```

**Request Body Parameters:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customerName | string | Yes | Customer's full name |
| customerMobileNo | string | Yes | 10-digit mobile number |
| customerGSTNo | string | No | GST registration number |

**Response (Success):**
```json
{
  "success": true,
  "message": "Customer created successfully",
  "data": {
    "id": 3,
    "customerName": "Alice Johnson",
    "customerMobileNo": "9988776655",
    "customerGSTNo": "29XYZAB5678C1D2",
    "createdAt": "2026-01-31T07:00:00.000Z",
    "updatedAt": "2026-01-31T07:00:00.000Z"
  }
}
```

**Response (Customer Already Exists):**
```json
{
  "success": false,
  "message": "Customer with this mobile number already exists",
  "data": {
    "id": 1,
    "customerName": "John Doe",
    "customerMobileNo": "9988776655",
    "customerGSTNo": "29ABCDE1234F1Z5",
    "createdAt": "2026-01-31T05:00:00.000Z",
    "updatedAt": "2026-01-31T05:00:00.000Z"
  }
}
```

**Validation:**
- `customerName`: Required, minimum 2 characters
- `customerMobileNo`: Required, exactly 10 digits
- `customerGSTNo`: Optional, if provided must be valid GST format

---

## Invoice Endpoints

### 1. Create New Invoice
**Endpoint:** `POST /api/invoices`

**Description:** Create a new invoice with items. Automatically finds or creates customer and generates invoice number.

**Request:**
```http
POST /api/invoices
Content-Type: application/json

{
  "customer": {
    "customerName": "John Doe",
    "customerMobileNo": "9876543210",
    "customerGSTNo": "29ABCDE1234F1Z5"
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
}
```

**Request Body Parameters:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customer | object | Yes | Customer information |
| customer.customerName | string | Yes | Customer's full name |
| customer.customerMobileNo | string | Yes | 10-digit mobile number |
| customer.customerGSTNo | string | No | GST registration number |
| items | array | Yes | Array of invoice items (min 1 item) |
| items[].product | string | Yes | Product/service name |
| items[].rate | number | Yes | Rate per unit (positive) |
| items[].qty | number | Yes | Quantity (positive) |
| items[].gst | number | Yes | GST percentage (0-100) |

**Response:**
```json
{
  "success": true,
  "message": "Invoice created successfully",
  "data": {
    "id": 1,
    "customerId": 1,
    "invoiceNo": "INV-2026-0001",
    "grandTotal": 120950.00,
    "deletedAt": null,
    "createdAt": "2026-01-31T08:00:00.000Z",
    "updatedAt": "2026-01-31T08:00:00.000Z",
    "customer": {
      "id": 1,
      "customerName": "John Doe",
      "customerMobileNo": "9876543210",
      "customerGSTNo": "29ABCDE1234F1Z5",
      "createdAt": "2026-01-31T05:00:00.000Z",
      "updatedAt": "2026-01-31T05:00:00.000Z"
    },
    "items": [
      {
        "id": 1,
        "invoiceHeaderId": 1,
        "product": "Laptop",
        "rate": 50000.00,
        "qty": 2.00,
        "gst": 18.00,
        "total": 100000.00,
        "totalWithGST": 118000.00,
        "deletedAt": null,
        "createdAt": "2026-01-31T08:00:00.000Z",
        "updatedAt": "2026-01-31T08:00:00.000Z"
      },
      {
        "id": 2,
        "invoiceHeaderId": 1,
        "product": "Mouse",
        "rate": 500.00,
        "qty": 5.00,
        "gst": 18.00,
        "total": 2500.00,
        "totalWithGST": 2950.00,
        "deletedAt": null,
        "createdAt": "2026-01-31T08:00:00.000Z",
        "updatedAt": "2026-01-31T08:00:00.000Z"
      }
    ]
  }
}
```

**Notes:**
- Invoice number is auto-generated in format `INV-YYYY-NNNN`
- If customer exists (by mobile), it will be updated; otherwise, created
- Item totals are auto-calculated: `total = rate × qty`, `totalWithGST = total + (total × gst/100)`
- Grand total is sum of all `totalWithGST` values
- Transaction-based: all operations rollback on error

---

### 2. Get All Invoices
**Endpoint:** `GET /api/invoices`

**Description:** Retrieve all invoices with pagination support.

**Request:**
```http
GET /api/invoices?page=1&limit=10
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 10 | Items per page |

**Response:**
```json
{
  "success": true,
  "message": "Invoices retrieved successfully",
  "data": [
    {
      "id": 2,
      "customerId": 2,
      "invoiceNo": "INV-2026-0002",
      "grandTotal": 59000.00,
      "deletedAt": null,
      "createdAt": "2026-01-31T09:00:00.000Z",
      "updatedAt": "2026-01-31T09:00:00.000Z",
      "customer": {
        "id": 2,
        "customerName": "Jane Smith",
        "customerMobileNo": "9123456789"
      }
    },
    {
      "id": 1,
      "customerId": 1,
      "invoiceNo": "INV-2026-0001",
      "grandTotal": 120950.00,
      "deletedAt": null,
      "createdAt": "2026-01-31T08:00:00.000Z",
      "updatedAt": "2026-01-31T08:00:00.000Z",
      "customer": {
        "id": 1,
        "customerName": "John Doe",
        "customerMobileNo": "9876543210"
      }
    }
  ],
  "pagination": {
    "total": 2,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

---

### 3. Get Invoice by ID
**Endpoint:** `GET /api/invoices/:id`

**Description:** Retrieve a specific invoice with all details including customer and items.

**Request:**
```http
GET /api/invoices/1
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice retrieved successfully",
  "data": {
    "id": 1,
    "customerId": 1,
    "invoiceNo": "INV-2026-0001",
    "grandTotal": 120950.00,
    "deletedAt": null,
    "createdAt": "2026-01-31T08:00:00.000Z",
    "updatedAt": "2026-01-31T08:00:00.000Z",
    "customer": {
      "id": 1,
      "customerName": "John Doe",
      "customerMobileNo": "9876543210",
      "customerGSTNo": "29ABCDE1234F1Z5",
      "createdAt": "2026-01-31T05:00:00.000Z",
      "updatedAt": "2026-01-31T05:00:00.000Z"
    },
    "items": [
      {
        "id": 1,
        "invoiceHeaderId": 1,
        "product": "Laptop",
        "rate": 50000.00,
        "qty": 2.00,
        "gst": 18.00,
        "total": 100000.00,
        "totalWithGST": 118000.00,
        "deletedAt": null,
        "createdAt": "2026-01-31T08:00:00.000Z",
        "updatedAt": "2026-01-31T08:00:00.000Z"
      },
      {
        "id": 2,
        "invoiceHeaderId": 1,
        "product": "Mouse",
        "rate": 500.00,
        "qty": 5.00,
        "gst": 18.00,
        "total": 2500.00,
        "totalWithGST": 2950.00,
        "deletedAt": null,
        "createdAt": "2026-01-31T08:00:00.000Z",
        "updatedAt": "2026-01-31T08:00:00.000Z"
      }
    ]
  }
}
```

**Response (Not Found):**
```json
{
  "success": false,
  "message": "Invoice not found"
}
```

---

### 4. Get Invoices by Customer
**Endpoint:** `GET /api/invoices/customer/:customerId`

**Description:** Retrieve all invoices for a specific customer.

**Request:**
```http
GET /api/invoices/customer/1
```

**Response:**
```json
{
  "success": true,
  "message": "Customer invoices retrieved successfully",
  "count": 2,
  "data": [
    {
      "id": 3,
      "customerId": 1,
      "invoiceNo": "INV-2026-0003",
      "grandTotal": 50000.00,
      "deletedAt": null,
      "createdAt": "2026-01-31T10:00:00.000Z",
      "updatedAt": "2026-01-31T10:00:00.000Z",
      "customer": {
        "id": 1,
        "customerName": "John Doe",
        "customerMobileNo": "9876543210",
        "customerGSTNo": "29ABCDE1234F1Z5",
        "createdAt": "2026-01-31T05:00:00.000Z",
        "updatedAt": "2026-01-31T05:00:00.000Z"
      },
      "items": [...]
    },
    {
      "id": 1,
      "customerId": 1,
      "invoiceNo": "INV-2026-0001",
      "grandTotal": 120950.00,
      "deletedAt": null,
      "createdAt": "2026-01-31T08:00:00.000Z",
      "updatedAt": "2026-01-31T08:00:00.000Z",
      "customer": {
        "id": 1,
        "customerName": "John Doe",
        "customerMobileNo": "9876543210",
        "customerGSTNo": "29ABCDE1234F1Z5",
        "createdAt": "2026-01-31T05:00:00.000Z",
        "updatedAt": "2026-01-31T05:00:00.000Z"
      },
      "items": [...]
    }
  ]
}
```

---

### 5. Update Invoice
**Endpoint:** `PUT /api/invoices/:id`

**Description:** Update an existing invoice. Replaces all items with new ones.

**Request:**
```http
PUT /api/invoices/1
Content-Type: application/json

{
  "customer": {
    "customerName": "John Doe Updated",
    "customerMobileNo": "9876543210",
    "customerGSTNo": "29ABCDE1234F1Z5"
  },
  "items": [
    {
      "product": "Laptop",
      "rate": 55000,
      "qty": 1,
      "gst": 18
    },
    {
      "product": "Keyboard",
      "rate": 1500,
      "qty": 1,
      "gst": 18
    }
  ]
}
```

**Request Body:** Same structure as Create Invoice

**Response:**
```json
{
  "success": true,
  "message": "Invoice updated successfully",
  "data": {
    "id": 1,
    "customerId": 1,
    "invoiceNo": "INV-2026-0001",
    "grandTotal": 66670.00,
    "deletedAt": null,
    "createdAt": "2026-01-31T08:00:00.000Z",
    "updatedAt": "2026-01-31T11:00:00.000Z",
    "customer": {
      "id": 1,
      "customerName": "John Doe Updated",
      "customerMobileNo": "9876543210",
      "customerGSTNo": "29ABCDE1234F1Z5",
      "createdAt": "2026-01-31T05:00:00.000Z",
      "updatedAt": "2026-01-31T11:00:00.000Z"
    },
    "items": [
      {
        "id": 3,
        "invoiceHeaderId": 1,
        "product": "Laptop",
        "rate": 55000.00,
        "qty": 1.00,
        "gst": 18.00,
        "total": 55000.00,
        "totalWithGST": 64900.00,
        "deletedAt": null,
        "createdAt": "2026-01-31T11:00:00.000Z",
        "updatedAt": "2026-01-31T11:00:00.000Z"
      },
      {
        "id": 4,
        "invoiceHeaderId": 1,
        "product": "Keyboard",
        "rate": 1500.00,
        "qty": 1.00,
        "gst": 18.00,
        "total": 1500.00,
        "totalWithGST": 1770.00,
        "deletedAt": null,
        "createdAt": "2026-01-31T11:00:00.000Z",
        "updatedAt": "2026-01-31T11:00:00.000Z"
      }
    ]
  }
}
```

**Notes:**
- Invoice number cannot be changed
- Old items are permanently deleted and replaced with new items
- Customer information is updated
- Transaction-based operation

---

### 6. Soft Delete Invoice
**Endpoint:** `DELETE /api/invoices/:id/soft`

**Description:** Soft delete an invoice (marks as deleted but can be restored).

**Request:**
```http
DELETE /api/invoices/1/soft
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice soft deleted successfully (can be restored)",
  "data": {
    "id": 1,
    "invoiceNo": "INV-2026-0001",
    "deletedAt": "2026-01-31T12:00:00.000Z"
  }
}
```

**Response (Not Found):**
```json
{
  "success": false,
  "message": "Invoice not found"
}
```

**Notes:**
- Soft-deleted invoices are hidden from normal queries
- Can be restored using the restore endpoint
- Associated items are also soft-deleted (cascade)

---

### 7. Hard Delete Invoice
**Endpoint:** `DELETE /api/invoices/:id/hard`

**Description:** Permanently delete an invoice from the database.

**Request:**
```http
DELETE /api/invoices/1/hard
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice permanently deleted",
  "data": {
    "id": 1,
    "invoiceNo": "INV-2026-0001"
  }
}
```

**Response (Not Found):**
```json
{
  "success": false,
  "message": "Invoice not found"
}
```

**Notes:**
- This operation is irreversible
- All associated items are also permanently deleted (cascade)
- Can delete both active and soft-deleted invoices

---

### 8. Restore Soft-Deleted Invoice
**Endpoint:** `POST /api/invoices/:id/restore`

**Description:** Restore a soft-deleted invoice.

**Request:**
```http
POST /api/invoices/1/restore
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice restored successfully",
  "data": {
    "id": 1,
    "customerId": 1,
    "invoiceNo": "INV-2026-0001",
    "grandTotal": 120950.00,
    "deletedAt": null,
    "createdAt": "2026-01-31T08:00:00.000Z",
    "updatedAt": "2026-01-31T12:30:00.000Z"
  }
}
```

**Response (Not Found):**
```json
{
  "success": false,
  "message": "Invoice not found"
}
```

**Response (Not Deleted):**
```json
{
  "success": false,
  "message": "Invoice is not deleted"
}
```

**Notes:**
- Only works on soft-deleted invoices
- Associated items are also restored (cascade)

---

### 9. Generate Invoice PDF
**Endpoint:** `GET /api/invoices/:id/pdf`

**Description:** Generate and download a PDF version of the invoice.

**Request:**
```http
GET /api/invoices/1/pdf
```

**Response:**
- **Content-Type:** `application/pdf`
- **Content-Disposition:** `attachment; filename=invoice-INV-2026-0001.pdf`
- **Body:** Binary PDF data

**Response (Not Found):**
```json
{
  "success": false,
  "message": "Invoice not found"
}
```

**Notes:**
- Returns a formatted PDF document
- Automatically downloads in browser
- Includes company details, customer info, itemized list, and totals

---

## Error Responses

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "customerMobileNo",
      "message": "Mobile number must be exactly 10 digits"
    },
    {
      "field": "items",
      "message": "At least one item is required"
    }
  ]
}
```

### Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "error": "Error details (only in development mode)"
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Route not found"
}
```

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |

---

## Data Models

### Customer Model
```javascript
{
  id: Integer (Primary Key, Auto-increment),
  customerName: String (Required),
  customerMobileNo: String (Required, Unique, 10 digits),
  customerGSTNo: String (Optional),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Invoice Header Model
```javascript
{
  id: Integer (Primary Key, Auto-increment),
  customerId: Integer (Foreign Key → Customer),
  invoiceNo: String (Unique, Auto-generated),
  grandTotal: Decimal(10,2),
  deletedAt: DateTime (Nullable, for soft delete),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

### Invoice Item Model
```javascript
{
  id: Integer (Primary Key, Auto-increment),
  invoiceHeaderId: Integer (Foreign Key → InvoiceHeader),
  product: String (Required),
  rate: Decimal(10,2) (Required, Positive),
  qty: Decimal(10,2) (Required, Positive),
  gst: Decimal(5,2) (Required, 0-100),
  total: Decimal(10,2) (Auto-calculated: rate × qty),
  totalWithGST: Decimal(10,2) (Auto-calculated: total + GST),
  deletedAt: DateTime (Nullable, for soft delete),
  createdAt: DateTime,
  updatedAt: DateTime
}
```

---

## Business Logic

### Invoice Number Generation
- Format: `INV-YYYY-NNNN`
- Year is current year
- Number is sequential, padded to 4 digits
- Example: `INV-2026-0001`, `INV-2026-0002`, etc.

### GST Calculation
```
total = rate × qty
gstAmount = total × (gst / 100)
totalWithGST = total + gstAmount
```

### Grand Total Calculation
```
grandTotal = Sum of all items' totalWithGST
```

### Customer Auto-Create/Update
When creating or updating an invoice:
1. Search for customer by mobile number
2. If found: Update customer name and GST (if provided)
3. If not found: Create new customer record
4. Use customer ID for invoice

---

## Notes

- All monetary values are stored with 2 decimal precision
- All timestamps are in ISO 8601 format
- Soft delete uses `deletedAt` timestamp (paranoid mode)
- All create/update operations are transaction-based for data integrity
- Pagination defaults: page=1, limit=10
- All responses include `success` boolean flag
