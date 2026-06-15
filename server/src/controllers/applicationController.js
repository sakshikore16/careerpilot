import Application from '../models/Application.js';

// @desc    Get all job applications with filtering, sorting, and searching
// @route   GET /api/applications
// @access  Private
export const getApplications = async (req, res, next) => {
  const { q, status, sortBy } = req.query;
  const filter = { userId: req.user._id };

  try {
    // 1. Text Search Filter
    if (q) {
      filter.$or = [
        { company: { $regex: q, $options: 'i' } },
        { role: { $regex: q, $options: 'i' } },
        { location: { $regex: q, $options: 'i' } }
      ];
    }

    // 2. Exact Match Status Filter
    if (status) filter.status = status;

    // 3. Sorting Resolution
    let sortOptions = { applicationDate: -1 }; // Default application date descending
    if (sortBy) {
      const [field, order] = sortBy.split(':');
      sortOptions = { [field]: order === 'desc' ? -1 : 1 };
    }

    const applications = await Application.find(filter).sort(sortOptions);

    res.status(200).json({
      success: true,
      applications
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new job application log
// @route   POST /api/applications
// @access  Private
export const createApplication = async (req, res, next) => {
  const { company, role, packageLPA, location, applicationDate, status, interviewDate, notes } = req.body;

  try {
    if (!company || !role || packageLPA === undefined || !location) {
      res.status(400);
      return next(new Error('Please fill in all required fields (Company, Role, Package, Location).'));
    }

    const application = await Application.create({
      userId: req.user._id,
      company,
      role,
      packageLPA: Number(packageLPA),
      location,
      applicationDate,
      status,
      interviewDate,
      notes
    });

    res.status(201).json({
      success: true,
      application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job application details
// @route   PUT /api/applications/:id
// @access  Private
export const updateApplication = async (req, res, next) => {
  const { id } = req.params;

  try {
    let application = await Application.findById(id);

    if (!application) {
      res.status(404);
      return next(new Error('Job application log not found.'));
    }

    // Guard: ensure user owns the application
    if (application.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this application.'));
    }

    application = await Application.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      application
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job application log
// @route   DELETE /api/applications/:id
// @access  Private
export const deleteApplication = async (req, res, next) => {
  const { id } = req.params;

  try {
    const application = await Application.findById(id);

    if (!application) {
      res.status(404);
      return next(new Error('Job application log not found.'));
    }

    // Guard: ensure user owns the application
    if (application.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this application.'));
    }

    await application.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Job application log deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
