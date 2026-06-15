import Task from '../models/Task.js';

// @desc    Get all tasks with filtering, sorting, and searching
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res, next) => {
  const { q, status, priority, category, sortBy } = req.query;
  const filter = { userId: req.user._id };

  try {
    // 1. Text Search Filter
    if (q) {
      // Use text index search, fallback to regex if text index is not ready
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    // 2. Exact Match Filters
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    // 3. Sorting Resolution
    let sortOptions = { deadline: 1 }; // Default deadline ascending
    if (sortBy) {
      const [field, order] = sortBy.split(':');
      sortOptions = { [field]: order === 'desc' ? -1 : 1 };
    }

    const tasks = await Task.find(filter).sort(sortOptions);

    res.status(200).json({
      success: true,
      tasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res, next) => {
  const { title, description, priority, deadline, category, tags } = req.body;

  try {
    if (!title || !deadline) {
      res.status(400);
      return next(new Error('Please provide a task title and deadline.'));
    }

    const task = await Task.create({
      userId: req.user._id,
      title,
      description,
      priority,
      deadline,
      category,
      tags
    });

    res.status(201).json({
      success: true,
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res, next) => {
  const { id } = req.params;

  try {
    let task = await Task.findById(id);

    if (!task) {
      res.status(404);
      return next(new Error('Task not found.'));
    }

    // Guard: ensure user owns the task
    if (task.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this task.'));
    }

    task = await Task.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      task
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res, next) => {
  const { id } = req.params;

  try {
    const task = await Task.findById(id);

    if (!task) {
      res.status(404);
      return next(new Error('Task not found.'));
    }

    // Guard: ensure user owns the task
    if (task.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this task.'));
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
