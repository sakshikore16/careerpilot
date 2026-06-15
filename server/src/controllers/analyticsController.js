import Task from '../models/Task.js';
import Application from '../models/Application.js';
import DsaProblem from '../models/DsaProblem.js';
import Resume from '../models/Resume.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import MockInterview from '../models/MockInterview.js';

// @desc    Get aggregated statistics for the dashboard
// @route   GET /api/analytics/dashboard
// @access  Private
export const getDashboardAnalytics = async (req, res, next) => {
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      res.status(404);
      return next(new Error('User not found.'));
    }

    // 1. Task Counts
    const totalTasks = await Task.countDocuments({ userId });
    const todoTasks = await Task.countDocuments({ userId, status: 'Todo' });
    const inProgressTasks = await Task.countDocuments({ userId, status: 'In Progress' });
    const completedTasks = await Task.countDocuments({ userId, status: 'Completed' });
    const pendingTasksCount = todoTasks + inProgressTasks;
    const pendingTasks = await Task.find({ userId, status: { $ne: 'Completed' } }).sort({ deadline: 1 }).limit(3);

    // 2. Application Stage Counts
    const totalApplications = await Application.countDocuments({ userId });
    const applications = await Application.find({ userId });
    const stageCounts = {
      Wishlist: 0,
      Applied: 0,
      OA: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0
    };
    applications.forEach(app => {
      if (stageCounts[app.status] !== undefined) {
        stageCounts[app.status]++;
      }
    });

    // 3. DSA Problems & Streaks
    const dsaProblems = await DsaProblem.find({ userId }).sort({ solvedDate: 1 });
    const totalDsaSolved = dsaProblems.length;
    const dsaDifficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
    dsaProblems.forEach(p => {
      if (dsaDifficultyCounts[p.difficulty] !== undefined) {
        dsaDifficultyCounts[p.difficulty]++;
      }
    });

    // Streak Calculation
    const solvedDates = [
      ...new Set(
        dsaProblems.map(p => new Date(p.solvedDate).toISOString().split('T')[0])
      )
    ].sort();

    let streak = 0;
    if (solvedDates.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      const lastSolvedDate = solvedDates[solvedDates.length - 1];
      if (lastSolvedDate === todayStr || lastSolvedDate === yesterdayStr) {
        streak = 1;
        let checkDate = new Date(lastSolvedDate);

        for (let i = solvedDates.length - 2; i >= 0; i--) {
          checkDate.setDate(checkDate.getDate() - 1);
          const checkDateStr = checkDate.toISOString().split('T')[0];

          if (solvedDates[i] === checkDateStr) {
            streak++;
          } else {
            break;
          }
        }
      }
    }

    // 4. Resume & Projects Counts
    const resumesCount = await Resume.countDocuments({ userId });
    const projectsCount = await Project.countDocuments({ userId });
    const primaryResume = await Resume.findOne({ userId, isPrimary: true });

    // 5. Calculate real-time ATS / Profile Completeness Score
    let atsScore = 50; // base score
    if (user.name) atsScore += 5;
    if (user.bio) atsScore += 10;
    if (user.college) atsScore += 5;
    if (user.degree) atsScore += 5;
    if (user.skills && user.skills.length > 0) {
      atsScore += Math.min(15, user.skills.length * 3);
    }
    if (projectsCount > 0) {
      atsScore += Math.min(10, projectsCount * 5);
    }
    if (resumesCount > 0) {
      atsScore += Math.min(10, resumesCount * 5);
    }

    // 6. Last 7 Days Activity (Charts data)
    const solvedLast7Days = [];
    const completedTasksLast7Days = [];
    const dateLabels = [];
    const allCompletedTasks = await Task.find({ userId, status: 'Completed' });

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      dateLabels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      
      // Count DSA solved on this day
      const dsaCount = dsaProblems.filter(
        p => new Date(p.solvedDate).toISOString().split('T')[0] === dStr
      ).length;
      solvedLast7Days.push(dsaCount);

      // Count tasks completed on this day (using updatedAt)
      const taskCount = allCompletedTasks.filter(
        t => new Date(t.updatedAt).toISOString().split('T')[0] === dStr
      ).length;
      completedTasksLast7Days.push(taskCount);
    }

    // 7. Upcoming Interviews
    const upcomingInterviews = await Application.find({
      userId,
      status: 'Interview',
      interviewDate: { $exists: true, $ne: null }
    }).sort({ interviewDate: 1 }).limit(3);

    // 8. Recent Applications
    const recentApplications = await Application.find({ userId })
      .sort({ createdAt: -1 })
      .limit(3);

    // 9. Recent Activity Timeline
    const activities = [];
    // DSA Solved problems
    dsaProblems.slice(-5).forEach(p => {
      activities.push({
        text: `Solved "${p.problemName}" on ${p.platform}`,
        time: p.solvedDate,
        type: 'dsa'
      });
    });
    // Applications logged
    applications.slice(-5).forEach(a => {
      activities.push({
        text: `Logged application for ${a.role} at ${a.company}`,
        time: a.createdAt,
        type: 'application'
      });
    });
    // Completed tasks
    allCompletedTasks.slice(-5).forEach(t => {
      activities.push({
        text: `Completed task: "${t.title}"`,
        time: t.updatedAt,
        type: 'task'
      });
    });

    // Sort combined activities by date desc
    const sortedActivities = activities
      .sort((a, b) => new Date(b.time) - new Date(a.time))
      .slice(0, 5);

    res.status(200).json({
      success: true,
      stats: {
        streak,
        atsScore,
        totalTasks,
        pendingTasksCount,
        completedTasksCount: completedTasks,
        pendingTasks,
        totalApplications,
        stageCounts,
        totalDsaSolved,
        dsaDifficultyCounts,
        solvedLast7Days,
        completedTasksLast7Days,
        dateLabels,
        upcomingInterviews,
        recentApplications,
        recentActivity: sortedActivities,
        resumesCount,
        primaryResume: primaryResume ? {
          _id: primaryResume._id,
          name: primaryResume.name,
          resumeType: primaryResume.resumeType,
          cloudinaryUrl: primaryResume.cloudinaryUrl,
          updatedAt: primaryResume.updatedAt
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};
