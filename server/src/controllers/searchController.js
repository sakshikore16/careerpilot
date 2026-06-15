import Task from '../models/Task.js';
import Application from '../models/Application.js';
import DsaProblem from '../models/DsaProblem.js';
import Project from '../models/Project.js';
import PrepNote from '../models/PrepNote.js';

// @desc    Perform multi-collection search for unified results
// @route   GET /api/search
// @access  Private
export const globalSearch = async (req, res, next) => {
  const userId = req.user._id;
  const { q } = req.query;

  try {
    if (!q || q.trim().length < 2) {
      return res.status(200).json({
        success: true,
        results: []
      });
    }

    const regex = { $regex: q.trim(), $options: 'i' };

    // Run parallel queries across all five main user modules
    const [tasks, applications, dsaProblems, projects, prepNotes] = await Promise.all([
      Task.find({ 
        userId, 
        $or: [{ title: regex }, { description: regex }, { category: regex }] 
      }).limit(5),
      
      Application.find({ 
        userId, 
        $or: [{ company: regex }, { role: regex }] 
      }).limit(5),
      
      DsaProblem.find({ 
        userId, 
        $or: [{ problemName: regex }, { topic: regex }, { platform: regex }] 
      }).limit(5),
      
      Project.find({ 
        userId, 
        $or: [{ name: regex }, { description: regex }, { techStack: regex }] 
      }).limit(5),
      
      PrepNote.find({ 
        userId, 
        $or: [{ companyName: regex }, { questions: regex }, { answers: regex }, { tags: regex }] 
      }).limit(5)
    ]);

    // Format & map to a unified schema
    const formattedResults = [];

    tasks.forEach(t => {
      formattedResults.push({
        id: t._id,
        type: 'Task',
        title: t.title,
        subtitle: `Category: ${t.category} | Priority: ${t.priority}`,
        link: '/dashboard/tasks'
      });
    });

    applications.forEach(a => {
      formattedResults.push({
        id: a._id,
        type: 'Application',
        title: `${a.role} at ${a.company}`,
        subtitle: `Status: ${a.status} | Package: ${a.ctc || 'N/A'}`,
        link: '/dashboard/tracker'
      });
    });

    dsaProblems.forEach(d => {
      formattedResults.push({
        id: d._id,
        type: 'DSA Problem',
        title: d.problemName,
        subtitle: `Topic: ${d.topic} | Platform: ${d.platform} | Diff: ${d.difficulty}`,
        link: '/dashboard/dsa'
      });
    });

    projects.forEach(p => {
      formattedResults.push({
        id: p._id,
        type: 'Project',
        title: p.name,
        subtitle: `Stack: ${p.techStack.slice(0, 3).join(', ') || 'N/A'}`,
        link: '/dashboard/projects'
      });
    });

    prepNotes.forEach(pn => {
      formattedResults.push({
        id: pn._id,
        type: 'Interview Prep',
        title: pn.questions?.slice(0, 80) || pn.companyName,
        subtitle: `Company: ${pn.companyName} | Round: ${pn.round}`,
        link: '/dashboard/prep'
      });
    });

    res.status(200).json({
      success: true,
      results: formattedResults
    });
  } catch (error) {
    next(error);
  }
};
