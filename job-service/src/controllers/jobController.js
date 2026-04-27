const Job = require('../models/Job');

exports.createJob = async (req, res) => {
  try {
    const job = new Job({
      ...req.body,
      employerId:   req.user.id,
      employerName: req.user.name || '',
    });
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllJobs = async (req, res) => {
  try {
    const { page = 1, limit = 12, status = 'active' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [jobs, total] = await Promise.all([
      Job.find({ status }).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Job.countDocuments({ status }),
    ]);
    res.json({ jobs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.searchJobs = async (req, res) => {
  try {
    const { query, location, contractType, page = 1, limit = 12 } = req.query;
    const filter = { status: 'active' };
    if (query)        filter.$text = { $search: query };
    if (location)     filter.location = new RegExp(location, 'i');
    if (contractType) filter.contractType = contractType;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [jobs, total] = await Promise.all([
      Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Job.countDocuments(filter),
    ]);
    res.json({ jobs, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getEmployerJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employerId: req.params.employerId }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [total, active, closed, byType] = await Promise.all([
      Job.countDocuments(),
      Job.countDocuments({ status: 'active' }),
      Job.countDocuments({ status: 'closed' }),
      Job.aggregate([{ $group: { _id: '$contractType', count: { $sum: 1 } } }]),
    ]);
    res.json({ total, active, closed, byType });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.incrementApplicationCount = async (req, res) => {
  try {
    await Job.findByIdAndUpdate(req.params.id, { $inc: { applicationCount: 1 } });
    res.json({ message: 'Updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
