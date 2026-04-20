const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/DashboardController');
const { ensureAuthenticated } = require('../middleware/authMiddleware');

router.get('/', ensureAuthenticated, DashboardController.index);

module.exports = router;
