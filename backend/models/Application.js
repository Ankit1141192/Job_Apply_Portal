import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: false,
    trim: true
  },
  source: {
    type: String,
    required: false,
    trim: true
  },
  jobUrl: {
    type: String,
    trim: true
  },
  hrEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  applicantEmail: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  position: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  resumeName: {
    type: String
  },
  status: {
    type: String,
    default: 'Applied'
  },
  appliedDate: {
    type: Date,
    default: Date.now
  }
});

const Application = mongoose.model('Application', applicationSchema);

export default Application;
