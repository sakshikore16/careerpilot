import User from '../models/User.js';
import Resume from '../models/Resume.js';
import MockInterview from '../models/MockInterview.js';
import CareerRoadmap from '../models/CareerRoadmap.js';
import { extractResumeText } from '../utils/pdfHelper.js';
import { 
  analyzeResumeProfile, 
  generateMockInterviewQuestions, 
  evaluateMockInterviewAnswers, 
  generateCareerRoadmap 
} from '../utils/geminiHelper.js';

// @desc    Analyze profile + primary uploaded resume for ATS feedback
// @route   POST /api/ai/analyze-resume
// @access  Private
export const analyzeUserResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      return next(new Error('User not found.'));
    }

    const primaryResume = await Resume.findOne({ userId: req.user._id, isPrimary: true });
    const resumeText = primaryResume ? await extractResumeText(primaryResume) : '';

    const profileData = {
      name: user.name,
      bio: user.bio,
      skills: user.skills,
      college: user.college,
      degree: user.degree,
      graduationYear: user.graduationYear,
      resumeName: primaryResume?.name,
      resumeType: primaryResume?.resumeType,
      resumeText: resumeText.slice(0, 8000)
    };

    const analysis = await analyzeResumeProfile(profileData);
    res.status(200).json({
      success: true,
      analysis,
      resumeUsed: primaryResume ? {
        id: primaryResume._id,
        name: primaryResume.name,
        resumeType: primaryResume.resumeType,
        hasText: resumeText.length > 0
      } : null,
      analyzedAt: new Date().toISOString()
    });
  } catch (error) {
    res.status(502);
    return next(new Error(error.message || 'AI analysis failed.'));
  }
};

// @desc    Generate mock interview questions and save session shell
// @route   POST /api/ai/mock-interview/generate
// @access  Private
export const generateMockInterview = async (req, res, next) => {
  const { company, role, difficulty } = req.body;

  try {
    if (!company || !role || !difficulty) {
      res.status(400);
      return next(new Error('Please provide company name, target role, and difficulty.'));
    }

    // Generate questions using AI
    const rawQuestions = await generateMockInterviewQuestions(company, role, difficulty);
    
    // Structure questions array for Mongoose MockInterview question schema
    const structuredQuestions = rawQuestions.map(q => ({
      questionText: q.questionText,
      questionType: q.questionType,
      userAnswer: "",
      feedback: "",
      rating: 0
    }));

    const interview = await MockInterview.create({
      userId: req.user._id,
      company,
      role,
      difficulty,
      questions: structuredQuestions,
      status: 'Generated'
    });

    res.status(201).json({
      success: true,
      interviewId: interview._id,
      questions: rawQuestions
    });
  } catch (error) {
    res.status(502);
    return next(new Error(error.message || 'Failed to generate interview questions.'));
  }
};

// @desc    Submit mock interview responses and generate AI evaluations
// @route   POST /api/ai/mock-interview/submit
// @access  Private
export const submitMockInterviewAnswers = async (req, res, next) => {
  const { interviewId, answers } = req.body; // answers: [{ questionText, questionType, userAnswer }]

  try {
    if (!interviewId || !answers) {
      res.status(400);
      return next(new Error('Please provide interview ID and answers.'));
    }

    const interview = await MockInterview.findById(interviewId);
    if (!interview) {
      res.status(404);
      return next(new Error('Mock interview session not found.'));
    }

    // Check ownership
    if (interview.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this interview.'));
    }

    // Call AI to evaluate answers
    const evaluation = await evaluateMockInterviewAnswers(interview.company, interview.role, answers);

    // Sync evaluations into model
    interview.score = evaluation.score;
    interview.overallFeedback = evaluation.overallFeedback;
    interview.status = 'Completed';

    // Map evaluation questions back to Mongoose subdocuments
    interview.questions.forEach(q => {
      const matchingAnswer = evaluation.questions.find(
        evalQ => evalQ.questionText === q.questionText
      );
      if (matchingAnswer) {
        q.userAnswer = matchingAnswer.userAnswer;
        q.feedback = matchingAnswer.feedback;
        q.rating = matchingAnswer.rating;
      }
    });

    await interview.save();

    res.status(200).json({
      success: true,
      evaluation: interview
    });
  } catch (error) {
    res.status(502);
    return next(new Error(error.message || 'Failed to evaluate interview answers.'));
  }
};

// @desc    Get mock interview history logs for user
// @route   GET /api/ai/mock-interview/history
// @access  Private
export const getMockInterviewHistory = async (req, res, next) => {
  try {
    const history = await MockInterview.find({ 
      userId: req.user._id, 
      status: 'Completed' 
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      history
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate career roadmap and save to database
// @route   POST /api/ai/roadmap/generate
// @access  Private
export const generateUserRoadmap = async (req, res, next) => {
  const { targetRole } = req.body;

  try {
    if (!targetRole) {
      res.status(400);
      return next(new Error('Please specify a target career role.'));
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      return next(new Error('User profile not found.'));
    }

    // Call AI to build roadmap based on current user skills and target role
    const roadmapData = await generateCareerRoadmap(targetRole, user.skills, user.graduationYear);

    // Delete any existing roadmaps for this user to avoid duplicating active maps
    await CareerRoadmap.deleteMany({ userId: req.user._id });

    const roadmap = await CareerRoadmap.create({
      userId: req.user._id,
      targetRole: roadmapData.targetRole,
      currentSkills: user.skills,
      graduationYear: user.graduationYear,
      timeline: roadmapData.timeline,
      recommendedSkills: roadmapData.recommendedSkills,
      recommendedProjects: roadmapData.recommendedProjects,
      recommendedCertifications: roadmapData.recommendedCertifications
    });

    res.status(201).json({
      success: true,
      roadmap
    });
  } catch (error) {
    res.status(502);
    return next(new Error(error.message || 'Failed to generate career roadmap.'));
  }
};

// @desc    Get user's latest generated career roadmap
// @route   GET /api/ai/roadmap/latest
// @access  Private
export const getLatestRoadmap = async (req, res, next) => {
  try {
    const roadmap = await CareerRoadmap.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      roadmap
    });
  } catch (error) {
    next(error);
  }
};
