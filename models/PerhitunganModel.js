const db = require('../config/database');

const PerhitunganModel = {
  /**
   * Buat sesi perhitungan baru
   */
  async create(userId, judul, keterangan = '') {
    const [result] = await db.query(
      'INSERT INTO perhitungan (user_id, judul, keterangan) VALUES (?, ?, ?)',
      [userId, judul, keterangan]
    );
    return result.insertId;
  },

  /**
   * Ambil semua history perhitungan user
   */
  async getAllByUser(userId) {
    const [rows] = await db.query(
      `SELECT p.*, COUNT(a.id) as jumlah_alternatif
       FROM perhitungan p
       LEFT JOIN alternatif a ON a.perhitungan_id = p.id
       WHERE p.user_id = ?
       GROUP BY p.id
       ORDER BY p.created_at DESC`,
      [userId]
    );
    return rows;
  },

  /**
   * Ambil detail perhitungan beserta alternatif dan nilai
   */
  async getDetail(id, userId) {
    // Header perhitungan
    const [headerRows] = await db.query(
      'SELECT * FROM perhitungan WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    if (!headerRows[0]) return null;
    const header = headerRows[0];

    // Alternatif + ranking
    const [altRows] = await db.query(
      'SELECT * FROM alternatif WHERE perhitungan_id = ? ORDER BY ranking ASC',
      [id]
    );

    // Nilai setiap alternatif + info kriteria
    for (const alt of altRows) {
      const [nilaiRows] = await db.query(
        `SELECT na.nilai, k.nama_kriteria, k.bobot, k.tipe
         FROM nilai_alternatif na
         JOIN kriteria k ON k.id = na.kriteria_id
         WHERE na.alternatif_id = ?
         ORDER BY k.id ASC`,
        [alt.id]
      );
      alt.nilai = nilaiRows;
    }

    return { header, alternatif: altRows };
  },

  /**
   * Simpan alternatif dan nilai ke database
   */
  async saveAlternatif(perhitunganId, alternatifData) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      for (const alt of alternatifData) {
        // Insert alternatif
        const [altResult] = await conn.query(
          'INSERT INTO alternatif (perhitungan_id, nama_alternatif, nilai_preferensi, ranking) VALUES (?, ?, ?, ?)',
          [perhitunganId, alt.nama, alt.nilai_preferensi, alt.ranking]
        );
        const altId = altResult.insertId;

        // Insert nilai per kriteria
        for (const nilaiItem of alt.nilai) {
          await conn.query(
            'INSERT INTO nilai_alternatif (alternatif_id, kriteria_id, nilai) VALUES (?, ?, ?)',
            [altId, nilaiItem.kriteria_id, nilaiItem.nilai]
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  /**
   * Hapus perhitungan beserta data terkait
   */
  async delete(id, userId) {
    await db.query('DELETE FROM perhitungan WHERE id = ? AND user_id = ?', [id, userId]);
  }
};

module.exports = PerhitunganModel;
