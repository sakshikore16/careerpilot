import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a task title'],
    trim: true
  },
  description: {
    type: String,
    default: ""
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  deadline: {
    type: Date,
    required: [true, 'Please specify a deadline date']
  },
  category: {
    type: String,
    enum: ['DSA', 'Academics', 'Job Hunt', 'Personal'],
    default: 'Personal'
  },
  tags: {
    type: [String],
    default: []
  },
  status: {
    type: String,
    enum: ['Todo', 'In Progress', 'Completed'],
    default: 'Todo'
  }
}, { 
  timestamps: true 
});

// Optimization Indexes
TaskSchema.index({ userId: 1, deadline: 1 });
TaskSchema.index({ userId: 1, status: 1 });
TaskSchema.index({ userId: 1, title: 'text', description: 'text' });

const Task = mongoose.model('Task', TaskSchema);

export default Task;
