const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');

const AuthController = {
  // ===== REGISTER =====
  showRegister(req, res) {
    res.render('auth/register', { title: 'Register - SPK WPM', errors: [], old: {} });
  },

  async handleRegister(req, res) {
    const { nama, email, password, confirm_password } = req.body;
    const errors = [];
    const old = { nama, email };

    // Validasi
    if (!nama || nama.trim() === '') errors.push('Nama lengkap wajib diisi.');
    if (!email || email.trim() === '') {
      errors.push('Email wajib diisi.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Format email tidak valid.');
    }
    if (!password) {
      errors.push('Password wajib diisi.');
    } else if (password.length < 6) {
      errors.push('Password minimal 6 karakter.');
    }
    if (password !== confirm_password) errors.push('Konfirmasi password tidak cocok.');

    if (errors.length > 0) {
      return res.render('auth/register', { title: 'Register - SPK WPM', errors, old });
    }

    try {
      // Cek email sudah ada
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        errors.push('Email sudah terdaftar. Gunakan email lain.');
        return res.render('auth/register', { title: 'Register - SPK WPM', errors, old });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Simpan user
      await UserModel.create({ nama: nama.trim(), email: email.toLowerCase(), password: hashedPassword });

      req.flash('success_msg', 'Registrasi berhasil! Silakan login.');
      res.redirect('/login');
    } catch (err) {
      console.error('Register error:', err);
      errors.push('Terjadi kesalahan server. Coba lagi.');
      res.render('auth/register', { title: 'Register - SPK WPM', errors, old });
    }
  },

  // ===== LOGIN =====
  showLogin(req, res) {
    res.render('auth/login', { title: 'Login - SPK WPM', errors: [], old: {} });
  },

  async handleLogin(req, res) {
    const { email, password } = req.body;
    const errors = [];
    const old = { email };

    // Validasi
    if (!email || email.trim() === '') errors.push('Email wajib diisi.');
    if (!password) errors.push('Password wajib diisi.');

    if (errors.length > 0) {
      return res.render('auth/login', { title: 'Login - SPK WPM', errors, old });
    }

    try {
      const user = await UserModel.findByEmail(email.toLowerCase());
      if (!user) {
        errors.push('Email atau password salah.');
        return res.render('auth/login', { title: 'Login - SPK WPM', errors, old });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        errors.push('Email atau password salah.');
        return res.render('auth/login', { title: 'Login - SPK WPM', errors, old });
      }

      // Simpan session
      req.session.user = {
        id: user.id,
        nama: user.nama,
        email: user.email
      };

      req.flash('success_msg', `Selamat datang, ${user.nama}!`);
      res.redirect('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      errors.push('Terjadi kesalahan server. Coba lagi.');
      res.render('auth/login', { title: 'Login - SPK WPM', errors, old });
    }
  },

  // ===== LOGOUT =====
  handleLogout(req, res) {
    req.session.destroy((err) => {
      if (err) console.error('Logout error:', err);
      res.redirect('/login');
    });
  }
};

module.exports = AuthController;
