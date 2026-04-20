const express = require('express');
const router = express.Router();
const PerhitunganController = require('../controllers/PerhitunganController');
const { ensureAuthenticated } = require('../middleware/authMiddleware');

router.get('/', ensureAuthenticated, PerhitunganController.showForm);
router.post('/proses', ensureAuthenticated, PerhitunganController.proses);
router.get('/hasil/:id', ensureAuthenticated, PerhitunganController.showHasil);

module.exports = router;
