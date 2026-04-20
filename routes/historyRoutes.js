const express = require('express');
const router = express.Router();
const HistoryController = require('../controllers/HistoryController');
const { ensureAuthenticated } = require('../middleware/authMiddleware');

router.get('/', ensureAuthenticated, HistoryController.index);
router.get('/:id', ensureAuthenticated, HistoryController.show);
router.delete('/delete/:id', ensureAuthenticated, HistoryController.delete);

module.exports = router;
