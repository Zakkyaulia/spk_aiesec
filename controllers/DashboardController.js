const KriteriaModel = require('../models/KriteriaModel');
const PerhitunganModel = require('../models/PerhitunganModel');

const DashboardController = {
  async index(req, res) {
    try {
      const userId = req.session.user.id;
      const kriteria = await KriteriaModel.getAllByUser(userId);
      const history = await PerhitunganModel.getAllByUser(userId);
      const totalBobot = kriteria.reduce((sum, k) => sum + parseFloat(k.bobot), 0);
      const bobotValid = kriteria.length > 0 && Math.abs(totalBobot - 1.0) < 0.001;

      res.render('dashboard/index', {
        title: 'Dashboard - SPK WPM',
        kriteria,
        history,
        totalBobot: totalBobot.toFixed(4),
        bobotValid,
        active: 'dashboard'
      });
    } catch (err) {
      console.error(err);
      res.render('dashboard/index', {
        title: 'Dashboard - SPK WPM',
        kriteria: [], history: [], totalBobot: 0, bobotValid: false, active: 'dashboard'
      });
    }
  }
};

module.exports = DashboardController;
