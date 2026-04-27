const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/analyticsController');

router.get('/',              ctrl.getFullReport);
router.get('/jobs',          ctrl.getJobsReport);
router.get('/applications',  ctrl.getApplicationsReport);
router.get('/users',         ctrl.getUsersReport);

module.exports = router;
