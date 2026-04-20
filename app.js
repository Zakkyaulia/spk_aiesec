require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method override (untuk PUT/DELETE dari form HTML)
app.use(methodOverride(function (req, res) {
  if (req.body && typeof req.body === 'object' && '_method' in req.body) {
    const method = req.body['_method'];
    delete req.body['_method'];
    return method;
  }
}));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'spk_secret_key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// Flash messages
app.use(flash());

// Global vars middleware
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const kriteriaRoutes = require('./routes/kriteriaRoutes');
const perhitunganRoutes = require('./routes/perhitunganRoutes');
const historyRoutes = require('./routes/historyRoutes');
const profilRoutes = require('./routes/profilRoutes');

app.use('/', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/kriteria', kriteriaRoutes);
app.use('/perhitungan', perhitunganRoutes);
app.use('/history', historyRoutes);
app.use('/profil', profilRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Halaman Tidak Ditemukan' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { title: 'Error', message: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server berjalan di http://localhost:${PORT}`);
});

module.exports = app;
