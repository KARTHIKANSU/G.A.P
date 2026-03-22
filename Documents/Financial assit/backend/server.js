require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const auth = require('./middleware/auth');

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'FinAudit AI Backend is running 🚀', time: new Date().toISOString() });
});

// Routes (public)
app.use('/api/auth', require('./routes/auth'));

// Routes (protected — require JWT)
app.use('/api/dashboard',    auth, require('./routes/dashboard'));
app.use('/api/transactions', auth, require('./routes/transactions'));
app.use('/api/chat',         auth, require('./routes/chat'));
app.use('/api/tax',          auth, require('./routes/tax'));
app.use('/api/settings',     auth, require('./routes/settings'));
app.use('/api/credits',      auth, require('./routes/credits'));
app.use('/api/payment',      auth, require('./routes/payment'));

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found.` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 FinAudit AI Backend running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health\n`);
});
