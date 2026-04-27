const axios = require('axios');

const USER_URL  = process.env.USER_SERVICE_URL         || 'http://user-service:3001';
const JOB_URL   = process.env.JOB_SERVICE_URL          || 'http://job-service:3002';
const APP_URL   = process.env.APPLICATION_SERVICE_URL  || 'http://application-service:3003';

const safeFetch = async (url) => {
  try {
    const { data } = await axios.get(url, { timeout: 5000 });
    return data;
  } catch {
    return null;
  }
};

exports.getFullReport = async (req, res) => {
  try {
    const [users, jobs, applications] = await Promise.all([
      safeFetch(`${USER_URL}/api/users/stats`),
      safeFetch(`${JOB_URL}/api/jobs/stats`),
      safeFetch(`${APP_URL}/api/applications/stats`),
    ]);
    res.json({
      users,
      jobs,
      applications,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJobsReport = async (req, res) => {
  try {
    const data = await safeFetch(`${JOB_URL}/api/jobs/stats`);
    if (!data) return res.status(503).json({ message: 'Job service unavailable' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getApplicationsReport = async (req, res) => {
  try {
    const data = await safeFetch(`${APP_URL}/api/applications/stats`);
    if (!data) return res.status(503).json({ message: 'Application service unavailable' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUsersReport = async (req, res) => {
  try {
    const data = await safeFetch(`${USER_URL}/api/users/stats`);
    if (!data) return res.status(503).json({ message: 'User service unavailable' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
