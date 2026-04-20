const db = require('../config/database');

const UserModel = {
  /**
   * Cari user berdasarkan email
   */
  async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  /**
   * Cari user berdasarkan ID
   */
  async findById(id) {
    const [rows] = await db.query('SELECT id, nama, email, created_at FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  },

  /**
   * Buat user baru
   */
  async create({ nama, email, password }) {
    const [result] = await db.query(
      'INSERT INTO users (nama, email, password) VALUES (?, ?, ?)',
      [nama, email, password]
    );
    return result.insertId;
  },

  /**
   * Update profil user
   */
  async updateProfile(id, { nama, email }) {
    await db.query(
      'UPDATE users SET nama = ?, email = ? WHERE id = ?',
      [nama, email, id]
    );
  },

  /**
   * Ganti password user
   */
  async updatePassword(id, hashedPassword) {
    await db.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
  },

  /**
   * Cek apakah email sudah digunakan (untuk update profil)
   */
  async emailExistsForOtherUser(email, userId) {
    const [rows] = await db.query(
      'SELECT id FROM users WHERE email = ? AND id != ?',
      [email, userId]
    );
    return rows.length > 0;
  }
};

module.exports = UserModel;
