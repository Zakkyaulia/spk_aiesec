const express = require('express');
const router = express.Router();
const ProfilController = require('../controllers/ProfilController');
const { ensureAuthenticated } = require('../middleware/authMiddleware');

router.get('/', ensureAuthenticated, ProfilController.index);
router.post('/update', ensureAuthenticated, ProfilController.updateProfil);
router.post('/password', ensureAuthenticated, ProfilController.updatePassword);

module.exports = router;
