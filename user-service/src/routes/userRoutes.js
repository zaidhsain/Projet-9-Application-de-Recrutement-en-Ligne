const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/userController');

router.post('/register', ctrl.register);
router.post('/login',    ctrl.login);
router.get('/stats',     ctrl.getStats);
router.get('/:id',  auth, ctrl.getProfile);
router.put('/:id',  auth, ctrl.updateProfile);

module.exports = router;
