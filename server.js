const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/telegram-clothing-store', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
  // Initialize default admin after MongoDB is connected
  const { initializeAdmin } = require('./backend/controllers/authController');
  initializeAdmin();
})
.catch((err) => console.error('❌ MongoDB connection error:', err));

// Health check endpoint (for Docker health checks)
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// API Routes
const productRoutes = require('./backend/routes/productRoutes');
const authRoutes = require('./backend/routes/authRoutes');
const cartRoutes = require('./backend/routes/cartRoutes');

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);

// Serve admin panel static files (only in production or if build exists)
const adminBuildPath = path.join(__dirname, 'admin-panel/build');
const fs = require('fs');

if (fs.existsSync(adminBuildPath)) {
  app.use(express.static(adminBuildPath));
  
  // Serve admin panel for all non-API routes
  app.get('*', (req, res) => {
    // Don't serve admin panel for API routes
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.join(adminBuildPath, 'index.html'));
  });
} else {
  // If admin panel is not built, show a message
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.send(`
      <html>
        <head><title>Admin Panel</title></head>
        <body style="font-family: Arial; padding: 40px; text-align: center;">
          <h1>Admin Panel Not Built</h1>
          <p>Please run <code>cd admin-panel && npm run build</code> to build the admin panel.</p>
          <p>Or run <code>cd admin-panel && npm start</code> for development mode.</p>
        </body>
      </html>
    `);
  });
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

