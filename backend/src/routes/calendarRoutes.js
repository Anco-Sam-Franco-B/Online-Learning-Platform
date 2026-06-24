const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendarController');
const authenticate = require('../middleware/auth');

router.post('/', authenticate, calendarController.create);
router.get('/', authenticate, calendarController.list);
router.get('/:id', authenticate, calendarController.getById);
router.put('/:id', authenticate, calendarController.update);
router.delete('/:id', authenticate, calendarController.delete);

module.exports = router;
