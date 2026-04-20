const db = require('../config/database');

const KriteriaModel = {
  /**
   * Ambil semua kriteria milik user tertentu
   */
  async getAllByUser(userId) {
    const [rows] = await db.query(
      'SELECT * FROM kriteria WHERE user_id = ? ORDER BY id ASC',
      [userId]
    );
    return rows;
  },

  /**
   * Ambil satu kriteria berdasarkan ID
   */
  async findById(id, userId) {
    const [rows] = await db.query(
      'SELECT * FROM kriteria WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0] || null;
  },

  /**
   * Tambah kriteria baru
   */
  async create({ userId, nama_kriteria, bobot, tipe }) {
    const [result] = await db.query(
      'INSERT INTO kriteria (user_id, nama_kriteria, bobot, tipe) VALUES (?, ?, ?, ?)',
      [userId, nama_kriteria, parseFloat(bobot), tipe]
    );
    return result.insertId;
  },

  /**
   * Update kriteria
   */
  async update(id, userId, { nama_kriteria, bobot, tipe }) {
    await db.query(
      'UPDATE kriteria SET nama_kriteria = ?, bobot = ?, tipe = ? WHERE id = ? AND user_id = ?',
      [nama_kriteria, parseFloat(bobot), tipe, id, userId]
    );
  },

  /**
   * Hapus kriteria
   */
  async delete(id, userId) {
    await db.query('DELETE FROM kriteria WHERE id = ? AND user_id = ?', [id, userId]);
  },

  /**
   * Hitung total bobot semua kriteria user
   */
  async getTotalBobot(userId, excludeId = null) {
    let query = 'SELECT SUM(bobot) as total FROM kriteria WHERE user_id = ?';
    const params = [userId];
    if (excludeId) {
      query += ' AND id != ?';
      params.push(excludeId);
    }
    const [rows] = await db.query(query, params);
    return parseFloat(rows[0].total) || 0;
  }
};

module.exports = KriteriaModel;
