import DsaProblem from '../models/DsaProblem.js';

// @desc    Get all solved DSA problems with searching and filtering
// @route   GET /api/dsa
// @access  Private
export const getDsaProblems = async (req, res, next) => {
  const { q, difficulty, topic, platform } = req.query;
  const filter = { userId: req.user._id };

  try {
    if (q) {
      filter.problemName = { $regex: q, $options: 'i' };
    }
    if (difficulty) filter.difficulty = difficulty;
    if (topic) filter.topic = topic;
    if (platform) filter.platform = platform;

    // Default solved date descending
    const problems = await DsaProblem.find(filter).sort({ solvedDate: -1 });

    res.status(200).json({
      success: true,
      problems
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log a newly solved DSA problem
// @route   POST /api/dsa
// @access  Private
export const createDsaProblem = async (req, res, next) => {
  const { problemName, platform, difficulty, topic, solvedDate, revisionDate, notes } = req.body;

  try {
    if (!problemName || !platform || !difficulty || !topic) {
      res.status(400);
      return next(new Error('Please provide problem name, platform, difficulty, and topic.'));
    }

    const problem = await DsaProblem.create({
      userId: req.user._id,
      problemName,
      platform,
      difficulty,
      topic,
      solvedDate: solvedDate || Date.now(),
      revisionDate,
      notes
    });

    res.status(201).json({
      success: true,
      problem
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a solved DSA problem log
// @route   PUT /api/dsa/:id
// @access  Private
export const updateDsaProblem = async (req, res, next) => {
  const { id } = req.params;

  try {
    let problem = await DsaProblem.findById(id);

    if (!problem) {
      res.status(404);
      return next(new Error('DSA problem log not found.'));
    }

    // Guard: ensure user owns the log
    if (problem.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this problem log.'));
    }

    problem = await DsaProblem.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      problem
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a solved DSA problem log
// @route   DELETE /api/dsa/:id
// @access  Private
export const deleteDsaProblem = async (req, res, next) => {
  const { id } = req.params;

  try {
    const problem = await DsaProblem.findById(id);

    if (!problem) {
      res.status(404);
      return next(new Error('DSA problem log not found.'));
    }

    // Guard: ensure user owns the log
    if (problem.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this problem log.'));
    }

    await problem.deleteOne();

    res.status(200).json({
      success: true,
      message: 'DSA problem log deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get aggregated statistics and streak metrics for DSA tracker
// @route   GET /api/dsa/stats
// @access  Private
export const getDsaStats = async (req, res, next) => {
  const userId = req.user._id;

  try {
    const problems = await DsaProblem.find({ userId }).sort({ solvedDate: 1 });

    // 1. Difficulty Breakdown
    const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0 };
    // 2. Topic-wise Breakdown
    const topicCounts = {};
    // 3. Platform Breakdown
    const platformCounts = {};

    problems.forEach(p => {
      if (difficultyCounts[p.difficulty] !== undefined) {
        difficultyCounts[p.difficulty]++;
      }
      topicCounts[p.topic] = (topicCounts[p.topic] || 0) + 1;
      platformCounts[p.platform] = (platformCounts[p.platform] || 0) + 1;
    });

    // 4. Streak Calculation
    // Extract unique dates solved (in local time zone date strings YYYY-MM-DD)
    const solvedDates = [
      ...new Set(
        problems.map(p => new Date(p.solvedDate).toISOString().split('T')[0])
      )
    ].sort(); // Sorted ascending

    let streak = 0;
    if (solvedDates.length > 0) {
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      // Streak is active only if user solved a problem today or yesterday
      const lastSolvedDate = solvedDates[solvedDates.length - 1];
      
      if (lastSolvedDate === todayStr || lastSolvedDate === yesterdayStr) {
        streak = 1;
        let checkDate = new Date(lastSolvedDate);

        // Traverse backward and check consecutive days
        for (let i = solvedDates.length - 2; i >= 0; i--) {
          checkDate.setDate(checkDate.getDate() - 1);
          const checkDateStr = checkDate.toISOString().split('T')[0];

          if (solvedDates[i] === checkDateStr) {
            streak++;
          } else {
            break; // Streak broken
          }
        }
      }
    }

    // 5. solvedLast7Days calculation
    const solvedLast7Days = [];
    const dateLabels = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStr = d.toISOString().split('T')[0];
      dateLabels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      
      // Count problems solved on this date
      const count = problems.filter(
        p => new Date(p.solvedDate).toISOString().split('T')[0] === dStr
      ).length;
      solvedLast7Days.push(count);
    }

    res.status(200).json({
      success: true,
      stats: {
        totalSolved: problems.length,
        difficultyCounts,
        topicCounts,
        platformCounts,
        streak,
        solvedLast7Days,
        dateLabels
      }
    });
  } catch (error) {
    next(error);
  }
};
