const express = require('express');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/user');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Finzo Wealth Manager Backend',
    timestamp: new Date().toISOString()
  });
});

// Protected User Routes
app.use('/api/user', userRoutes);

// Start Server
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`🚀 Finzo Express Backend Server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`=================================================`);
});
