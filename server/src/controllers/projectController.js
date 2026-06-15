import Project from '../models/Project.js';
import { uploadProjectImage, deleteProjectImage } from '../config/cloudinary.js';

// @desc    Get all user projects
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      projects
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new project log
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res, next) => {
  try {
    const { name, description, techStack, githubLink, liveDemo, status, startDate, endDate } = req.body;

    if (!name || !description) {
      res.status(400);
      return next(new Error('Please provide a project name and description.'));
    }

    // Process uploaded screenshots if available
    const screenshots = [];
    const screenshotPublicIds = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadResult = await uploadProjectImage(file);
        screenshots.push(uploadResult.url);
        screenshotPublicIds.push(uploadResult.publicId);
      }
    }

    // Parse techStack if sent as JSON string or string comma separated
    let parsedTechStack = [];
    if (techStack) {
      if (Array.isArray(techStack)) {
        parsedTechStack = techStack;
      } else {
        try {
          parsedTechStack = JSON.parse(techStack);
        } catch (e) {
          parsedTechStack = techStack.split(',').map(s => s.trim());
        }
      }
    }

    const project = await Project.create({
      userId: req.user._id,
      name,
      description,
      techStack: parsedTechStack,
      githubLink: githubLink || "",
      liveDemo: liveDemo || "",
      status: status || 'Completed',
      screenshots,
      screenshotPublicIds,
      startDate,
      endDate
    });

    res.status(201).json({
      success: true,
      project
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a project log
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res, next) => {
  const { id } = req.params;

  try {
    let project = await Project.findById(id);

    if (!project) {
      res.status(404);
      return next(new Error('Project not found.'));
    }

    // Guard: ensure user owns the project
    if (project.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this project.'));
    }

    // Extract details
    const { name, description, techStack, githubLink, liveDemo, status, startDate, endDate, deleteScreenshotIds } = req.body;

    // 1. Process deletions of specific screenshots if requested
    if (deleteScreenshotIds) {
      let idsToDelete = [];
      try {
        idsToDelete = Array.isArray(deleteScreenshotIds) 
          ? deleteScreenshotIds 
          : JSON.parse(deleteScreenshotIds);
      } catch (e) {
        idsToDelete = deleteScreenshotIds.split(',').map(s => s.trim());
      }

      for (const publicId of idsToDelete) {
        const index = project.screenshotPublicIds.indexOf(publicId);
        if (index > -1) {
          await deleteProjectImage(publicId);
          project.screenshots.splice(index, 1);
          project.screenshotPublicIds.splice(index, 1);
        }
      }
    }

    // 2. Process new uploaded screenshots if available
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadResult = await uploadProjectImage(file);
        project.screenshots.push(uploadResult.url);
        project.screenshotPublicIds.push(uploadResult.publicId);
      }
    }

    // 3. Update fields
    project.name = name || project.name;
    project.description = description || project.description;
    project.githubLink = githubLink !== undefined ? githubLink : project.githubLink;
    project.liveDemo = liveDemo !== undefined ? liveDemo : project.liveDemo;
    project.status = status || project.status;
    project.startDate = startDate || project.startDate;
    project.endDate = endDate || project.endDate;

    if (techStack) {
      if (Array.isArray(techStack)) {
        project.techStack = techStack;
      } else {
        try {
          project.techStack = JSON.parse(techStack);
        } catch (e) {
          project.techStack = techStack.split(',').map(s => s.trim());
        }
      }
    }

    const updatedProject = await project.save();

    res.status(200).json({
      success: true,
      project: updatedProject
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a project log
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res, next) => {
  const { id } = req.params;

  try {
    const project = await Project.findById(id);

    if (!project) {
      res.status(404);
      return next(new Error('Project not found.'));
    }

    // Guard: ensure user owns the project
    if (project.userId.toString() !== req.user._id.toString()) {
      res.status(401);
      return next(new Error('Not authorized to access this project.'));
    }

    // Delete all associated screenshots
    for (const publicId of project.screenshotPublicIds) {
      await deleteProjectImage(publicId);
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Project deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};
