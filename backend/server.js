import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { testConnection, syncDatabase } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import customerRoutes from './routes/customerRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Middleware Configuration
 */

// CORS - Allow cross-origin requests
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
}));

// Body parser - Parse JSON requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Morgan - HTTP request logger
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

/**
 * API Routes
 */

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Invoice System API is running',
        timestamp: new Date().toISOString(),
    });
});

// API routes
app.use('/api/customers', customerRoutes);
app.use('/api/invoices', invoiceRoutes);

// 404 handler - Must be after all routes
app.use(notFoundHandler);

// Error handler - Must be last
app.use(errorHandler);

/**
 * Database Connection and Server Startup
 */
const startServer = async () => {
    try {
        // Test database connection
        const connected = await testConnection();

        if (!connected) {
            console.error('❌ Failed to connect to database. Exiting...');
            process.exit(1);
        }

        // Sync database models
        // Use { alter: true } in development to update schema
        // Use { force: false } in production to prevent data loss
        await syncDatabase({
            alter: process.env.NODE_ENV === 'development',
            force: false,
        });

        // Start Express server
        app.listen(PORT, () => {
            console.log('='.repeat(50));
            console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode`);
            console.log(`📡 API available at: http://localhost:${PORT}`);
            console.log(`🏥 Health check: http://localhost:${PORT}/health`);
            console.log('='.repeat(50));
        });

    } catch (error) {
        console.error('❌ Server startup failed:', error);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Promise Rejection:', err);
    process.exit(1);
});

// Start the server
startServer();

export default app;
