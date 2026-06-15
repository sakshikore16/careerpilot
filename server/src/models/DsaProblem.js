import mongoose from 'mongoose';

const DsaProblemSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemName: {
    type: String,
    required: [true, 'Please provide the problem name'],
    trim: true
  },
  platform: {
    type: String,
    enum: ['LeetCode', 'HackerRank', 'GeeksforGeeks', 'Codeforces', 'Custom'],
    required: [true, 'Please specify the coding platform']
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: [true, 'Please specify the problem difficulty']
  },
  topic: {
    type: String,
    required: [true, 'Please specify the problem topic (e.g. Arrays, DP)'],
    trim: true
  },
  solvedDate: {
    type: Date,
    default: Date.now
  },
  revisionDate: {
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
DsaProblemSchema.index({ userId: 1, solvedDate: -1 });
DsaProblemSchema.index({ userId: 1, topic: 1 });
DsaProblemSchema.index({ userId: 1, difficulty: 1 });

const DsaProblem = mongoose.model('DsaProblem', DsaProblemSchema);

export default DsaProblem;
