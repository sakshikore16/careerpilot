import mongoose from 'mongoose';

const ApplicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: String,
    required: [true, 'Please provide the company name'],
    trim: true
  },
  role: {
    type: String,
    required: [true, 'Please provide the job role'],
    trim: true
  },
  packageLPA: {
    type: Number,
    required: [true, 'Please specify the CTC package in LPA']
  },
  location: {
    type: String,
    required: [true, 'Please specify the job location'],
    trim: true
  },
  applicationDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Wishlist', 'Applied', 'Online Assessment', 'Interview', 'HR Round', 'Offer', 'Rejected'],
    default: 'Applied'
  },
  interviewDate: {
    type: Date
  },
  notes: {
    type: String,
    default: ""
  }
}, { 
  timestamps: true 
});

// Optimization Indexes
ApplicationSchema.index({ userId: 1, status: 1 });
ApplicationSchema.index({ userId: 1, applicationDate: -1 });
ApplicationSchema.index({ userId: 1, company: 'text', role: 'text' });

const Application = mongoose.model('Application', ApplicationSchema);

export default Application;
