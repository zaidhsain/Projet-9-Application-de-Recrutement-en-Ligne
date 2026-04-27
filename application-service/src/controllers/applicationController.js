const axios = require('axios');
const Application = require('../models/Application');

const NOTIF_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3004';
const JOB_URL   = process.env.JOB_SERVICE_URL          || 'http://job-service:3002';

exports.applyForJob = async (req, res) => {
  try {
    const { jobId, coverLetter, jobTitle, company } = req.body;
    if (!jobId) return res.status(400).json({ message: 'jobId is required' });

    const existing = await Application.findOne({ jobId, candidateId: req.user.id });
    if (existing) return res.status(400).json({ message: 'You have already applied to this job' });

    const application = new Application({
      jobId,
      jobTitle:       jobTitle || '',
      company:        company  || '',
      candidateId:    req.user.id,
      candidateName:  req.user.name  || '',
      candidateEmail: req.user.email || '',
      coverLetter:    coverLetter    || '',
    });
    await application.save();

    // Fire-and-forget: increment counter + send email
    axios.patch(`${JOB_URL}/api/jobs/${jobId}/increment-applications`).catch(() => {});
    axios.post(`${NOTIF_URL}/api/notifications/application-submitted`, {
      to:            application.candidateEmail,
      candidateName: application.candidateName,
      jobTitle:      application.jobTitle,
      company:       application.company,
    }).catch(() => {});

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ message: 'Application not found' });
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCandidateApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidateId: req.user.id }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, notes, interviewDate } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status, notes, interviewDate },
      { new: true }
    );
    if (!application) return res.status(404).json({ message: 'Application not found' });

    axios.post(`${NOTIF_URL}/api/notifications/status-changed`, {
      to:            application.candidateEmail,
      candidateName: application.candidateName,
      jobTitle:      application.jobTitle,
      company:       application.company,
      status,
      interviewDate,
    }).catch(() => {});

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [total, pending, reviewing, accepted, rejected] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'reviewing' }),
      Application.countDocuments({ status: 'accepted' }),
      Application.countDocuments({ status: 'rejected' }),
    ]);
    res.json({ total, pending, reviewing, accepted, rejected });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
