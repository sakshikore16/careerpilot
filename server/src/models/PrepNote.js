import mongoose from 'mongoose';

const PrepNoteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: [true, 'Please provide the company name'],
    trim: true
  },
  round: {
    type: String,
    enum: ['OA', 'Technical', 'System Design', 'HR'],
    required: [true, 'Please specify the interview round type']
  },
  questions: {
    type: String,
    required: [true, 'Please log the questions encountered']
  },
  answers: {
    type: String,
    default: ""
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  tags: {
    type: [String],
    default: []
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  }
}, { 
  timestamps: true 
});

// Optimization Indexes
PrepNoteSchema.index({ userId: 1, companyName: 1 });
PrepNoteSchema.index({ userId: 1, tags: 1 });
PrepNoteSchema.index({ userId: 1, companyName: 'text', questions: 'text' });

const PrepNote = mongoose.model('PrepNote', PrepNoteSchema);

export default PrepNote;
