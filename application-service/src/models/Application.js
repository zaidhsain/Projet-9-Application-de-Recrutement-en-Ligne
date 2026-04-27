const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  jobId:          { type: String, required: true },
  jobTitle:       { type: String, default: '' },
  company:        { type: String, default: '' },
  candidateId:    { type: String, required: true },
  candidateName:  { type: String, default: '' },
  candidateEmail: { type: String, default: '' },
  coverLetter:    { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'accepted', 'rejected'],
    default: 'pending',
  },
  notes:         { type: String, default: '' },
  interviewDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
