const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');

const ProfilController = {
  /**
   * Tampilkan halaman profil
   */
  async index(req, res) {
    try {
      const user = await UserModel.findById(req.session.user.id);
      res.render('profil/index', {
        title: 'Profil Saya - SPK WPM',
        user,
        errors: [],
        pw_errors: [],
        active: 'profil'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat profil.');
      res.redirect('/dashboard');
    }
  },

  /**
   * Update profil user
   */
  async updateProfil(req, res) {
    const { nama, email } = req.body;
    const errors = [];
    const userId = req.session.user.id;

    if (!nama || nama.trim() === '') errors.push('Nama lengkap wajib diisi.');
    if (!email || email.trim() === '') {
      errors.push('Email wajib diisi.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Format email tidak valid.');
    }

    if (errors.length > 0) {
      const user = await UserModel.findById(userId);
      return res.render('profil/index', {
        title: 'Profil Saya - SPK WPM',
        user: { ...user, nama, email },
        errors, pw_errors: [], active: 'profil'
      });
    }

    try {
      // Cek email duplikat
      const emailTaken = await UserModel.emailExistsForOtherUser(email.toLowerCase(), userId);
      if (emailTaken) {
        const user = await UserModel.findById(userId);
        errors.push('Email sudah digunakan oleh akun lain.');
        return res.render('profil/index', {
          title: 'Profil Saya - SPK WPM',
          user: { ...user, nama, email },
          errors, pw_errors: [], active: 'profil'
        });
      }

      await UserModel.updateProfile(userId, { nama: nama.trim(), email: email.toLowerCase() });

      // Update session
      req.session.user.nama = nama.trim();
      req.session.user.email = email.toLowerCase();

      req.flash('success_msg', 'Profil berhasil diperbarui!');
      res.redirect('/profil');
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memperbarui profil.');
      res.redirect('/profil');
    }
  },

  /**
   * Ganti password
   */
  async updatePassword(req, res) {
    const { current_password, new_password, confirm_new_password } = req.body;
    const pw_errors = [];
    const userId = req.session.user.id;

    if (!current_password) pw_errors.push('Password lama wajib diisi.');
    if (!new_password) {
      pw_errors.push('Password baru wajib diisi.');
    } else if (new_password.length < 6) {
      pw_errors.push('Password baru minimal 6 karakter.');
    }
    if (new_password !== confirm_new_password) pw_errors.push('Konfirmasi password baru tidak cocok.');

    if (pw_errors.length > 0) {
      const user = await UserModel.findById(userId);
      return res.render('profil/index', {
        title: 'Profil Saya - SPK WPM',
        user, errors: [], pw_errors, active: 'profil'
      });
    }

    try {
      // Cek password lama
      const userFull = await UserModel.findByEmail(req.session.user.email);
      const isMatch = await bcrypt.compare(current_password, userFull.password);
      if (!isMatch) {
        const user = await UserModel.findById(userId);
        pw_errors.push('Password lama tidak sesuai.');
        return res.render('profil/index', {
          title: 'Profil Saya - SPK WPM',
          user, errors: [], pw_errors, active: 'profil'
        });
      }

      const hashed = await bcrypt.hash(new_password, 10);
      await UserModel.updatePassword(userId, hashed);

      req.flash('success_msg', 'Password berhasil diubah!');
      res.redirect('/profil');
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal mengubah password.');
      res.redirect('/profil');
    }
  }
};

module.exports = ProfilController;
