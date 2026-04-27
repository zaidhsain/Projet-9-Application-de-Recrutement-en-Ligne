const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title:            { type: String, required: true, trim: true },
  description:      { type: String, required: true },
  company:          { type: String, required: true },
  location:         { type: String, required: true },
  contractType:     {
    type: String,
    enum: ['CDI', 'CDD', 'Stage', 'Freelance', 'Alternance'],
    required: true,
  },
  salary:           { type: String, default: 'À négocier' },
  requirements:     [String],
  skills:           [String],
  employerId:       { type: String, required: true },
  employerName:     { type: String, default: '' },
  status:           { type: String, enum: ['active', 'closed'], default: 'active' },
  applicationCount: { type: Number, default: 0 },
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', location: 'text', company: 'text' });

module.exports = mongoose.model('Job', jobSchema);
