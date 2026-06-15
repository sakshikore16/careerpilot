import mongoose from 'mongoose';

const ResumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide a resume name'],
    trim: true
  },
  resumeType: {
    type: String,
    enum: ['General', 'Front-End', 'Backend', 'Full-Stack'],
    default: 'General'
  },
  cloudinaryUrl: {
    type: String,
    required: [true, 'Cloudinary URL is required']
  },
  cloudinaryPublicId: {
    type: String,
    required: [true, 'Cloudinary Public ID is required']
  },
  isPrimary: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true 
});

ResumeSchema.index({ userId: 1 });

const Resume = mongoose.model('Resume', ResumeSchema);

export default Resume;
