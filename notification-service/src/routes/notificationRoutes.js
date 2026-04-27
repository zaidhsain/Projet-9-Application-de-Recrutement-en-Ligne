const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notificationController');

router.post('/application-submitted', ctrl.applicationSubmitted);
router.post('/status-changed',        ctrl.statusChanged);
router.post('/interview-reminder',    ctrl.interviewReminder);

module.exports = router;
