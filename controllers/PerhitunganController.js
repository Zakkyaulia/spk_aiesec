const KriteriaModel = require('../models/KriteriaModel');
const PerhitunganModel = require('../models/PerhitunganModel');

/**
 * ============================================================
 * LOGIKA WEIGHTED PRODUCT METHOD (WPM)
 * ============================================================
 * 
 * Langkah-langkah:
 * 1. Normalisasi bobot: Wj = wj / Σwj  (sudah ternormalisasi jika total = 1)
 * 2. Hitung Vektor S (nilai WPM):
 *    Si = Π (xij ^ Wj)  untuk benefit
 *    Si = Π (xij ^ -Wj) untuk cost
 * 3. Hitung Vektor V (nilai preferensi):
 *    Vi = Si / Σ Si
 * 4. Ranking berdasarkan Vi terbesar
 */
function hitungWeightedProduct(alternatif, kriteria) {
  // --- Normalisasi bobot ---
  const totalBobot = kriteria.reduce((sum, k) => sum + parseFloat(k.bobot), 0);
  const bobotNormal = kriteria.map(k => ({
    ...k,
    bobot_normal: parseFloat(k.bobot) / totalBobot
  }));

  // --- Hitung Vektor S untuk setiap alternatif ---
  const hasilS = alternatif.map(alt => {
    let S = 1;
    bobotNormal.forEach((k, idx) => {
      const xij = parseFloat(alt.nilai[idx]);
      if (xij <= 0) throw new Error(`Nilai alternatif "${alt.nama}" pada kriteria "${k.nama_kriteria}" harus > 0.`);

      const eksponen = k.tipe === 'benefit' ? k.bobot_normal : -k.bobot_normal;
      S *= Math.pow(xij, eksponen);
    });
    return { ...alt, S };
  });

  // --- Hitung total S ---
  const totalS = hasilS.reduce((sum, a) => sum + a.S, 0);

  // --- Hitung Vektor V (preferensi) ---
  const hasilV = hasilS.map(alt => ({
    ...alt,
    V: alt.S / totalS
  }));

  // --- Ranking (urutkan berdasarkan V terbesar) ---
  hasilV.sort((a, b) => b.V - a.V);
  hasilV.forEach((alt, idx) => {
    alt.ranking = idx + 1;
  });

  return { bobotNormal, hasilV, totalS };
}

const PerhitunganController = {
  /**
   * Tampilkan form perhitungan
   */
  async showForm(req, res) {
    try {
      const kriteria = await KriteriaModel.getAllByUser(req.session.user.id);
      const totalBobot = kriteria.reduce((sum, k) => sum + parseFloat(k.bobot), 0);
      const bobotValid = kriteria.length > 0 && Math.abs(totalBobot - 1.0) < 0.001;

      res.render('perhitungan/form', {
        title: 'Perhitungan SPK WPM',
        kriteria,
        bobotValid,
        totalBobot: totalBobot.toFixed(4),
        errors: [],
        active: 'perhitungan'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat form perhitungan.');
      res.redirect('/dashboard');
    }
  },

  /**
   * Proses perhitungan WPM
   */
  async proses(req, res) {
    try {
      const userId = req.session.user.id;
      const kriteria = await KriteriaModel.getAllByUser(userId);
      const totalBobot = kriteria.reduce((sum, k) => sum + parseFloat(k.bobot), 0);
      const bobotValid = kriteria.length > 0 && Math.abs(totalBobot - 1.0) < 0.001;

      const errors = [];

      if (!bobotValid) {
        errors.push('Total bobot kriteria harus = 1 sebelum melakukan perhitungan.');
        return res.render('perhitungan/form', {
          title: 'Perhitungan SPK WPM',
          kriteria, bobotValid, totalBobot: totalBobot.toFixed(4), errors, active: 'perhitungan'
        });
      }

      const { judul, keterangan, jumlah_alternatif } = req.body;
      const numAlt = parseInt(jumlah_alternatif);

      if (!judul || judul.trim() === '') errors.push('Judul perhitungan wajib diisi.');
      if (!numAlt || numAlt < 2) errors.push('Jumlah alternatif minimal 2.');
      if (numAlt > 50) errors.push('Jumlah alternatif maksimal 50.');

      if (errors.length > 0) {
        return res.render('perhitungan/form', {
          title: 'Perhitungan SPK WPM',
          kriteria, bobotValid, totalBobot: totalBobot.toFixed(4), errors, active: 'perhitungan'
        });
      }

      // Ambil data alternatif dari body
      const alternatif = [];
      for (let i = 0; i < numAlt; i++) {
        const namaKey = `nama_alt_${i}`;
        const nama = req.body[namaKey];
        if (!nama || nama.trim() === '') {
          errors.push(`Nama alternatif ke-${i + 1} wajib diisi.`);
          continue;
        }
        const nilaiArr = kriteria.map((k, j) => {
          const nilaiKey = `nilai_${i}_${j}`;
          return parseFloat(req.body[nilaiKey]) || 0;
        });
        alternatif.push({ nama: nama.trim(), nilai: nilaiArr });
      }

      if (errors.length > 0) {
        return res.render('perhitungan/form', {
          title: 'Perhitungan SPK WPM',
          kriteria, bobotValid, totalBobot: totalBobot.toFixed(4), errors, active: 'perhitungan'
        });
      }

      // Validasi nilai > 0
      for (const alt of alternatif) {
        for (let j = 0; j < kriteria.length; j++) {
          if (!alt.nilai[j] || alt.nilai[j] <= 0) {
            errors.push(`Nilai alternatif "${alt.nama}" pada kriteria "${kriteria[j].nama_kriteria}" harus > 0.`);
          }
        }
      }

      if (errors.length > 0) {
        return res.render('perhitungan/form', {
          title: 'Perhitungan SPK WPM',
          kriteria, bobotValid, totalBobot: totalBobot.toFixed(4), errors, active: 'perhitungan'
        });
      }

      // Hitung WPM
      const { bobotNormal, hasilV } = hitungWeightedProduct(alternatif, kriteria);

      // Simpan ke database
      const perhitunganId = await PerhitunganModel.create(userId, judul.trim(), keterangan || '');

      const dataToSave = hasilV.map(alt => ({
        nama: alt.nama,
        nilai_preferensi: alt.V,
        ranking: alt.ranking,
        nilai: kriteria.map((k, idx) => ({
          kriteria_id: k.id,
          nilai: alt.nilai[idx]
        }))
      }));

      await PerhitunganModel.saveAlternatif(perhitunganId, dataToSave);

      req.flash('success_msg', 'Perhitungan WPM berhasil disimpan!');
      res.redirect(`/perhitungan/hasil/${perhitunganId}`);
    } catch (err) {
      console.error(err);
      req.flash('error_msg', `Terjadi kesalahan: ${err.message}`);
      res.redirect('/perhitungan');
    }
  },

  /**
   * Tampilkan hasil perhitungan
   */
  async showHasil(req, res) {
    try {
      const detail = await PerhitunganModel.getDetail(req.params.id, req.session.user.id);
      if (!detail) {
        req.flash('error_msg', 'Data perhitungan tidak ditemukan.');
        return res.redirect('/history');
      }

      res.render('perhitungan/hasil', {
        title: 'Hasil Perhitungan WPM',
        detail,
        active: 'perhitungan'
      });
    } catch (err) {
      console.error(err);
      req.flash('error_msg', 'Gagal memuat hasil perhitungan.');
      res.redirect('/history');
    }
  }
};

module.exports = PerhitunganController;
