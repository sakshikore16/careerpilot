import mongoose from 'mongoose';

const MockInterviewQuestionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  questionType: { type: String, enum: ['Technical', 'Behavioral', 'HR'], required: true },
  userAnswer: { type: String, default: "" },
  feedback: { type: String, default: "" },
  rating: { type: Number, min: 0, max: 5, default: 0 } // AI rating out of 5 for this question
});

const MockInterviewSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  company: { type: String, required: true },
  role: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  questions: [MockInterviewQuestionSchema],
  overallFeedback: { type: String, default: "" },
  score: { type: Number, min: 0, max: 100, default: 0 },
  status: { type: String, enum: ['Generated', 'Completed'], default: 'Generated' }
}, { 
  timestamps: true 
});

MockInterviewSchema.index({ userId: 1, createdAt: -1 });

const MockInterview = mongoose.model('MockInterview', MockInterviewSchema);

export default MockInterview;
