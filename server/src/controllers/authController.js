import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
export const signupUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    if (!name || !email || !password) {
      res.status(400);
      return next(new Error('Please fill in all required fields.'));
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      return next(new Error('User already exists with this email.'));
    }

    const user = await User.create({
      name,
      email,
      password
    });

    if (user) {
      res.status(201).json({
        success: true,
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        }
      });
    } else {
      res.status(400);
      return next(new Error('Invalid user details.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      return next(new Error('Please provide email and password.'));
    }

    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.status(200).json({
        success: true,
        token: generateToken(user._id),
        user: {
          id: user._id,
          name: user.name,
          email: user.email
        }
      });
    } else {
      res.status(401);
      return next(new Error('Invalid email or password.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user) {
      res.status(200).json({
        success: true,
        user
      });
    } else {
      res.status(404);
      return next(new Error('User profile not found.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
      user.college = req.body.college !== undefined ? req.body.college : user.college;
      user.degree = req.body.degree !== undefined ? req.body.degree : user.degree;
      user.graduationYear = req.body.graduationYear !== undefined ? req.body.graduationYear : user.graduationYear;
      user.skills = req.body.skills !== undefined ? req.body.skills : user.skills;
      
      if (req.body.socialLinks) {
        user.socialLinks = {
          github: req.body.socialLinks.github !== undefined ? req.body.socialLinks.github : user.socialLinks.github,
          linkedin: req.body.socialLinks.linkedin !== undefined ? req.body.socialLinks.linkedin : user.socialLinks.linkedin,
          portfolio: req.body.socialLinks.portfolio !== undefined ? req.body.socialLinks.portfolio : user.socialLinks.portfolio
        };
      }

      // Handle profile photo path update directly (Cloudinary upload logic will plug in later)
      if (req.body.profilePhotoUrl !== undefined) {
        user.profilePhotoUrl = req.body.profilePhotoUrl;
      }

      const updatedUser = await user.save();

      res.status(200).json({
        success: true,
        user: updatedUser
      });
    } else {
      res.status(404);
      return next(new Error('User profile not found.'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user password
// @route   PUT /api/auth/password
// @access  Private
export const updateUserPassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword || !newPassword) {
      res.status(400);
      return next(new Error('Please provide current and new passwords.'));
    }

    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      res.status(404);
      return next(new Error('User not found.'));
    }

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      res.status(401);
      return next(new Error('Incorrect current password.'));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Log out user
// @route   POST /api/auth/logout
// @access  Public
export const logoutUser = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User logged out successfully.'
  });
};

// @desc    Forgot password request
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;
  
  try {
    if (!email) {
      res.status(400);
      return next(new Error('Please provide email address.'));
    }

    // Structure only
    res.status(202).json({
      success: true,
      message: 'Password reset link sent to your registered email address.'
    });
  } catch (error) {
    next(error);
  }
};
