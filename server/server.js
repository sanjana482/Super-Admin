const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const passwordRoutes = require('./routes/password');

const app = express();

// Railway HTTPS proxy ke liye (secure cookies aur rate-limit sahi chalne ke liye)
app.set('trust proxy', 1);

// Middleware
app.use(express.json());
app.use(cookieParser());

// Local development ke liye CORS (production me frontend aur backend ek hi domain par honge)
if (process.env.NODE_ENV !== 'production') {
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true
    })
  );
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/password', passwordRoutes);

// Health check (check karne ke liye ki server live hai)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Production me React (Vite) build serve karein
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));

  // React Router ke saare pages (/login, /dashboard, etc.) handle karne ke liye
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});