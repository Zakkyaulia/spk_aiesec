const PerhitunganModel = require('../models/PerhitunganModel');

const HistoryController = {
  /**
   * Tampilkan semua history perhitungan
   */
  async index(req, res) {
    try {
      const history = await PerhitunganModel.getAllByUser(req.session.user.id);
      res.render('history/index', {
        title: 'History Perhitungan - SPK WPM',
        history,
        active: 'history'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat history perhitungan.');
      res.redirect('/dashboard');
    }
  },

  /**
   * Tampilkan detail history
   */
  async show(req, res) {
    try {
      const detail = await PerhitunganModel.getDetail(req.params.id, req.session.user.id);
      if (!detail) {
        req.flash('error_msg', 'Data tidak ditemukan.');
        return res.redirect('/history');
      }
      res.render('perhitungan/hasil', {
        title: `Detail - ${detail.header.judul}`,
        detail,
        active: 'history'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat detail perhitungan.');
      res.redirect('/history');
    }
  },

  /**
   * Hapus history
   */
  async delete(req, res) {
    try {
      await PerhitunganModel.delete(req.params.id, req.session.user.id);
      req.flash('success_msg', 'History berhasil dihapus!');
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal menghapus history.');
    }
    res.redirect('/history');
  }
};

module.exports = HistoryController;
