const express = require('express');
const router = express.Router();
const auth  = require('../middleware/auth');
const ctrl  = require('../controllers/jobController');

router.get('/search',                  ctrl.searchJobs);
router.get('/stats',                   ctrl.getStats);
router.get('/employer/:employerId',    ctrl.getEmployerJobs);
router.get('/',                        ctrl.getAllJobs);
router.get('/:id',                     ctrl.getJobById);
router.post('/',              auth,    ctrl.createJob);
router.put('/:id',            auth,    ctrl.updateJob);
router.delete('/:id',         auth,    ctrl.deleteJob);
router.patch('/:id/increment-applications', ctrl.incrementApplicationCount);

module.exports = router;
