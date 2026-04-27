const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/applicationController');

router.get('/stats',           ctrl.getStats);
router.get('/my',         auth, ctrl.getCandidateApplications);
router.get('/job/:jobId', auth, ctrl.getJobApplications);
router.get('/:id',        auth, ctrl.getApplication);
router.post('/',          auth, ctrl.applyForJob);
router.put('/:id/status', auth, ctrl.updateStatus);

module.exports = router;
