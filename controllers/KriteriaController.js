const KriteriaModel = require('../models/KriteriaModel');

const KriteriaController = {
  /**
   * Tampilkan daftar kriteria
   */
  async index(req, res) {
    try {
      const kriteria = await KriteriaModel.getAllByUser(req.session.user.id);
      const totalBobot = kriteria.reduce((sum, k) => sum + parseFloat(k.bobot), 0);
      const bobotValid = Math.abs(totalBobot - 1.0) < 0.001;

      res.render('kriteria/index', {
        title: 'Kelola Kriteria - SPK WPM',
        kriteria,
        totalBobot: totalBobot.toFixed(4),
        bobotValid,
        active: 'kriteria'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat data kriteria.');
      res.redirect('/dashboard');
    }
  },

  /**
   * Tampilkan form tambah kriteria
   */
  showCreate(req, res) {
    res.render('kriteria/create', {
      title: 'Tambah Kriteria - SPK WPM',
      errors: [],
      old: {},
      active: 'kriteria'
    });
  },

  /**
   * Proses tambah kriteria
   */
  async create(req, res) {
    const { nama_kriteria, bobot, tipe } = req.body;
    const errors = [];
    const old = { nama_kriteria, bobot, tipe };

    // Validasi
    if (!nama_kriteria || nama_kriteria.trim() === '') errors.push('Nama kriteria wajib diisi.');
    if (!bobot || isNaN(parseFloat(bobot))) {
      errors.push('Bobot wajib diisi dan harus berupa angka.');
    } else if (parseFloat(bobot) <= 0 || parseFloat(bobot) > 1) {
      errors.push('Bobot harus antara 0 dan 1.');
    }
    if (!tipe || !['benefit', 'cost'].includes(tipe)) errors.push('Tipe kriteria tidak valid.');

    if (errors.length > 0) {
      return res.render('kriteria/create', {
        title: 'Tambah Kriteria - SPK WPM',
        errors, old, active: 'kriteria'
      });
    }

    try {
      // Cek apakah total bobot akan melebihi 1
      const currentTotal = await KriteriaModel.getTotalBobot(req.session.user.id);
      const newTotal = currentTotal + parseFloat(bobot);
      if (newTotal > 1.0001) {
        errors.push(`Total bobot akan menjadi ${newTotal.toFixed(4)}, melebihi 1. Sesuaikan bobot kriteria lain terlebih dahulu.`);
        return res.render('kriteria/create', {
          title: 'Tambah Kriteria - SPK WPM',
          errors, old, active: 'kriteria'
        });
      }

      await KriteriaModel.create({
        userId: req.session.user.id,
        nama_kriteria: nama_kriteria.trim(),
        bobot: parseFloat(bobot),
        tipe
      });

      req.flash('success_msg', 'Kriteria berhasil ditambahkan!');
      res.redirect('/kriteria');
    } catch (err) {
      console.error(err);
      errors.push('Terjadi kesalahan saat menyimpan kriteria.');
      res.render('kriteria/create', {
        title: 'Tambah Kriteria - SPK WPM',
        errors, old, active: 'kriteria'
      });
    }
  },

  /**
   * Tampilkan form edit
   */
  async showEdit(req, res) {
    try {
      const kriteria = await KriteriaModel.findById(req.params.id, req.session.user.id);
      if (!kriteria) {
        req.flash('error_msg', 'Kriteria tidak ditemukan.');
        return res.redirect('/kriteria');
      }
      res.render('kriteria/edit', {
        title: 'Edit Kriteria - SPK WPM',
        kriteria,
        errors: [],
        active: 'kriteria'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat data kriteria.');
      res.redirect('/kriteria');
    }
  },

  /**
   * Proses update kriteria
   */
  async update(req, res) {
    const { nama_kriteria, bobot, tipe } = req.body;
    const errors = [];
    const kriteriaId = req.params.id;

    if (!nama_kriteria || nama_kriteria.trim() === '') errors.push('Nama kriteria wajib diisi.');
    if (!bobot || isNaN(parseFloat(bobot))) {
      errors.push('Bobot wajib diisi dan harus berupa angka.');
    } else if (parseFloat(bobot) <= 0 || parseFloat(bobot) > 1) {
      errors.push('Bobot harus antara 0 dan 1.');
    }
    if (!tipe || !['benefit', 'cost'].includes(tipe)) errors.push('Tipe kriteria tidak valid.');

    if (errors.length > 0) {
      const kriteria = { id: kriteriaId, nama_kriteria, bobot, tipe };
      return res.render('kriteria/edit', {
        title: 'Edit Kriteria - SPK WPM',
        kriteria, errors, active: 'kriteria'
      });
    }

    try {
      // Cek total bobot tanpa kriteria yang sedang diedit
      const otherTotal = await KriteriaModel.getTotalBobot(req.session.user.id, kriteriaId);
      const newTotal = otherTotal + parseFloat(bobot);
      if (newTotal > 1.0001) {
        errors.push(`Total bobot akan menjadi ${newTotal.toFixed(4)}, melebihi 1.`);
        const kriteria = { id: kriteriaId, nama_kriteria, bobot, tipe };
        return res.render('kriteria/edit', {
          title: 'Edit Kriteria - SPK WPM',
          kriteria, errors, active: 'kriteria'
        });
      }

      await KriteriaModel.update(kriteriaId, req.session.user.id, {
        nama_kriteria: nama_kriteria.trim(),
        bobot: parseFloat(bobot),
        tipe
      });

      req.flash('success_msg', 'Kriteria berhasil diperbarui!');
      res.redirect('/kriteria');
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memperbarui kriteria.');
      res.redirect('/kriteria');
    }
  },

  /**
   * Hapus kriteria
   */
  async delete(req, res) {
    try {
      await KriteriaModel.delete(req.params.id, req.session.user.id);
      req.flash('success_msg', 'Kriteria berhasil dihapus!');
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal menghapus kriteria.');
    }
    res.redirect('/kriteria');
  }
};

module.exports = KriteriaController;
