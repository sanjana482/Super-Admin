require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/password', require('./routes/password'));

// Serve the React build in production
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.use((req, res, next) =>
  req.method === 'GET' && !req.path.startsWith('/api')
    ? res.sendFile(path.join(dist, 'index.html')) : next());

// Central error handler
app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY')
    return res.status(409).json({ message: 'Email or username already exists' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

app.listen(process.env.PORT || 5000, () => console.log('Server is running'));