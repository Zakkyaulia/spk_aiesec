const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');
const { ensureGuest } = require('../middleware/authMiddleware');

// Root redirect
router.get('/', (req, res) => {
  if (req.session && req.session.user) return res.redirect('/dashboard');
  res.redirect('/login');
});

// Login
router.get('/login', ensureGuest, AuthController.showLogin);
router.post('/login', ensureGuest, AuthController.handleLogin);

// Register
router.get('/register', ensureGuest, AuthController.showRegister);
router.post('/register', ensureGuest, AuthController.handleRegister);

// Logout
router.get('/logout', AuthController.handleLogout);

module.exports = router;
