import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please provide the project name'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide the project description']
  },
  techStack: {
    type: [String],
    default: []
  },
  githubLink: {
    type: String,
    default: ""
  },
  liveDemo: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ['In Progress', 'Completed'],
    default: 'Completed'
  },
  screenshots: {
    type: [String],
    default: []
  },
  screenshotPublicIds: {
    type: [String],
    default: []
  },
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  }
}, { 
  timestamps: true 
});

ProjectSchema.index({ userId: 1 });

const Project = mongoose.model('Project', ProjectSchema);

export default Project;
