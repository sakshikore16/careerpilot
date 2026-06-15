import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dsaRoutes from './routes/dsaRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import prepNoteRoutes from './routes/prepNoteRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import searchRoutes from './routes/searchRoutes.js';

// Load environmental configurations
dotenv.config();

const app = express();

// Standard Middlewares
app.use(cors({
  origin: '*', // Allow all origins for local development
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Server check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Server is running healthily.' });
});

// Mount application routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dsa', dsaRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/prepnotes', prepNoteRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/search', searchRoutes);

// Serve uploads statically for local fallback uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

export default app;
