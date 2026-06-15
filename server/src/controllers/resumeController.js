import Resume from '../models/Resume.js';
import { uploadResumeFile, deleteResumeFile } from '../config/cloudinary.js';

// @desc    Get all resumes metadata
// @route   GET /api/resumes
// @access  Private
export const getResumes = async (req, res, next) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      resumes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload a new resume PDF version
// @route   POST /api/resumes/upload
// @access  Private
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      return next(new Error('Please upload a PDF file.'));
    }

    const { name, resumeType } = req.body;
    if (!name) {
      res.status(400);
      return next(new Error('Please specify a resume name.'));
    }

    // Call Cloudinary / Local fallback upload helper
    const uploadResult = await uploadResumeFile(req.file);

    // Check if user has any existing resumes
    const existingResumesCount = await Resume.countDocuments({ userId: req.user._id });
    
    // Set as primary if it's the first resume upload
    const isPrimary = existingResumesCount === 0;

    const resume = await Resume.create({
      userId: req.user._id,
      name,
      resumeType: resumeType || 'General',
      cloudinaryUrl: uploadResult.url,
      cloudinaryPublicId: uploadResult.publicId,
      isPrimary
    });

    res.status(201).json({
      success: true,
      resume
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a resume version
// @route   DELETE /api/resumes/:id
// @access  Private
export const deleteResume = async (req, res, next) => {
  const { id } = req.params;

  try {
    const resume = await Resume.findById(id);

    if (!resume) {
      res.status(404);
      return next(new Error('Resume not found.'));
    }

    // Guard: ensure user owns the resume
    if (resume.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this resume.'));
    }

    // Delete from Cloudinary or local storage
    await deleteResumeFile(resume.cloudinaryPublicId);

    const wasPrimary = resume.isPrimary;

    // Delete from DB
    await resume.deleteOne();

    // If the deleted resume was primary, set another remaining one as primary
    if (wasPrimary) {
      const remainingResume = await Resume.findOne({ userId: req.user._id });
      if (remainingResume) {
        remainingResume.isPrimary = true;
        await remainingResume.save();
      }
    }

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Set a primary resume version
// @route   PUT /api/resumes/:id/primary
// @access  Private
export const setPrimaryResume = async (req, res, next) => {
  const { id } = req.params;

  try {
    const resume = await Resume.findById(id);

    if (!resume) {
      res.status(404);
      return next(new Error('Resume not found.'));
    }

    // Guard: ensure user owns the resume
    if (resume.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this resume.'));
    }

    // Clear existing primaries
    await Resume.updateMany(
      { userId: req.user._id },
      { $set: { isPrimary: false } }
    );

    // Set this one as primary
    resume.isPrimary = true;
    await resume.save();

    res.status(200).json({
      success: true,
      message: 'Primary resume configured successfully.'
    });
  } catch (error) {
    next(error);
  }
};
