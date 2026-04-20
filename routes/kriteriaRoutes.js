const express = require('express');
const router = express.Router();
const KriteriaController = require('../controllers/KriteriaController');
const { ensureAuthenticated } = require('../middleware/authMiddleware');

router.get('/', ensureAuthenticated, KriteriaController.index);
router.get('/create', ensureAuthenticated, KriteriaController.showCreate);
router.post('/create', ensureAuthenticated, KriteriaController.create);
router.get('/edit/:id', ensureAuthenticated, KriteriaController.showEdit);
router.put('/edit/:id', ensureAuthenticated, KriteriaController.update);
router.delete('/delete/:id', ensureAuthenticated, KriteriaController.delete);

module.exports = router;
