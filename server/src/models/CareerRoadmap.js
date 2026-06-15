import mongoose from 'mongoose';

const RoadmapPhaseSchema = new mongoose.Schema({
  phaseTitle: { type: String, required: true },
  duration: { type: String, required: true }, // e.g. "Month 1" / "Weeks 1-4"
  description: { type: String, required: true },
  resources: [{ 
    resourceName: { type: String },
    url: { type: String }
  }]
});

const CareerRoadmapSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  targetRole: { type: String, required: true },
  currentSkills: [{ type: String }],
  graduationYear: { type: Number, required: true },
  timeline: [RoadmapPhaseSchema],
  recommendedSkills: [{ type: String }],
  recommendedProjects: [{ type: String }],
  recommendedCertifications: [{ type: String }]
}, { 
  timestamps: true 
});

CareerRoadmapSchema.index({ userId: 1, createdAt: -1 });

const CareerRoadmap = mongoose.model('CareerRoadmap', CareerRoadmapSchema);

export default CareerRoadmap;
