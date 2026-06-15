import PrepNote from '../models/PrepNote.js';

// @desc    Get all interview prep notes with filters
// @route   GET /api/prepnotes
// @access  Private
export const getPrepNotes = async (req, res, next) => {
  const { q, round, difficulty, tag } = req.query;
  const filter = { userId: req.user._id };

  try {
    // 1. Text Search Filter (company name, questions or answers matching query)
    if (q) {
      filter.$or = [
        { companyName: { $regex: q, $options: 'i' } },
        { questions: { $regex: q, $options: 'i' } },
        { answers: { $regex: q, $options: 'i' } }
      ];
    }

    // 2. Exact Match Filters
    if (round) filter.round = round;
    if (difficulty) filter.difficulty = difficulty;
    
    // 3. Tag Filter
    if (tag) filter.tags = tag;

    const prepNotes = await PrepNote.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      prepNotes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new interview prep note log
// @route   POST /api/prepnotes
// @access  Private
export const createPrepNote = async (req, res, next) => {
  const { companyName, round, questions, answers, difficulty, tags, rating } = req.body;

  try {
    if (!companyName || !round || !questions) {
      res.status(400);
      return next(new Error('Please fill in required fields (Company, Round, and Questions).'));
    }

    const prepNote = await PrepNote.create({
      userId: req.user._id,
      companyName,
      round,
      questions,
      answers: answers || "",
      difficulty: difficulty || 'Medium',
      tags: tags || [],
      rating: rating || 3
    });

    res.status(201).json({
      success: true,
      prepNote
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a prep note log
// @route   PUT /api/prepnotes/:id
// @access  Private
export const updatePrepNote = async (req, res, next) => {
  const { id } = req.params;

  try {
    let prepNote = await PrepNote.findById(id);

    if (!prepNote) {
      res.status(404);
      return next(new Error('Interview note log not found.'));
    }

    // Guard: ensure user owns the prep note
    if (prepNote.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this note.'));
    }

    prepNote = await PrepNote.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      prepNote
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a prep note log
// @route   DELETE /api/prepnotes/:id
// @access  Private
export const deletePrepNote = async (req, res, next) => {
  const { id } = req.params;

  try {
    const prepNote = await PrepNote.findById(id);

    if (!prepNote) {
      res.status(404);
      return next(new Error('Interview note log not found.'));
    }

    // Guard: ensure user owns the prep note
    if (prepNote.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this note.'));
    }

    await prepNote.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Interview note deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
