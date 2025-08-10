const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const auth = require('../middleware/auth');

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', [
    body('name')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters long')
], async (req, res) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Create new user
        const user = new User({
            name,
            email,
            password
        });

        await user.save();

        // Generate JWT token
        const token = generateToken(user._id);

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: user.toJSON()
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration'
        });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', [
    body('email')
        .isEmail()
        .withMessage('Please provide a valid email'),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
], async (req, res) => {
    try {
        console.log('🔐 Login request received:', { email: req.body.email, hasPassword: !!req.body.password });

        // Check for validation errors
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('❌ Validation errors:', errors.array());
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { email, password } = req.body;
        console.log('🔐 Login attempt for:', email);

        // Find user by email and include password for comparison
        const user = await User.findOne({ email }).select('+password');
        if (!user) {
            console.log('❌ User not found:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        console.log('✅ User found:', user.email);

        // Check if user is active
        if (!user.isActive) {
            console.log('❌ User account inactive:', email);
            return res.status(401).json({
                success: false,
                message: 'Account is disabled. Please contact support.'
            });
        }

        // Verify password
        console.log('🔑 Verifying password...');
        const isPasswordMatch = await user.comparePassword(password);
        console.log('🔐 Password match result:', isPasswordMatch);

        if (!isPasswordMatch) {
            console.log('❌ Password mismatch for:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = generateToken(user._id);

        // Update streak system
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        console.log('🔥 Processing streak logic:');
        console.log('  Current user streak:', user.streak);
        console.log('  Current user highestStreak:', user.highestStreak);
        console.log('  Current user lastLogin:', user.lastLogin);
        console.log('  Today:', today);

        if (user.lastLogin) {
            const lastLoginDate = new Date(user.lastLogin);
            const lastLoginDay = new Date(lastLoginDate.getFullYear(), lastLoginDate.getMonth(), lastLoginDate.getDate());

            const daysDiff = Math.floor((today - lastLoginDay) / (1000 * 60 * 60 * 24));

            console.log('  Last login day:', lastLoginDay);
            console.log('  Days diff:', daysDiff);

            if (daysDiff === 0) {
                // Same day login - no streak change but ensure highestStreak is at least current streak
                user.highestStreak = Math.max(user.highestStreak || 0, user.streak || 0);
                console.log('  ✅ Same day login - keeping streak at:', user.streak);
            } else if (daysDiff === 1) {
                // Consecutive day - increment streak
                user.streak += 1;
                user.highestStreak = Math.max(user.highestStreak || 0, user.streak);
                console.log('  🎯 Consecutive day - incremented streak to:', user.streak);
            } else {
                // Gap in days - reset streak to 1
                user.streak = 1;
                user.highestStreak = Math.max(user.highestStreak || 0, 1);
                console.log('  🔄 Gap in days - reset streak to 1');
            }
        } else {
            // First time login - set streak to 1
            user.streak = 1;
            user.highestStreak = Math.max(user.highestStreak || 0, 1);
            console.log('  🆕 First time login - set streak to 1');
        }

        // Update last login
        user.lastLogin = now;

        try {
            await user.save({ validateBeforeSave: false });
            console.log('  💾 Final streak after save:', user.streak);
            console.log('  💾 Final highestStreak after save:', user.highestStreak);
        } catch (saveError) {
            console.error('❌ Error saving user during login:', saveError);
            // Continue with login even if save fails
        }

        const userJson = user.toJSON();
        console.log('📤 Sending user data to frontend:', {
            streak: userJson.streak,
            highestStreak: userJson.highestStreak,
            lastLogin: userJson.lastLogin
        });

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: userJson
        });

    } catch (error) {
        console.error('❌ Login error:', error);

        // Handle validation errors specifically
        if (error.name === 'ValidationError') {
            console.error('❌ Validation error details:', error.errors);
            return res.status(400).json({
                success: false,
                message: 'User data validation failed',
                error: 'Please contact support if this persists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error during login',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', auth, async (req, res) => {
    try {
        res.json({
            success: true,
            user: req.user.toJSON()
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching profile'
        });
    }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (client-side token removal)
 * @access  Private
 */
router.post('/logout', auth, async (req, res) => {
    try {
        // In a more advanced setup, you could maintain a blacklist of tokens
        // For now, we'll just confirm the logout on the server side

        res.json({
            success: true,
            message: 'Logout successful'
        });
    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during logout'
        });
    }
});

/**
 * @route   PUT /api/auth/update-password
 * @desc    Update user password
 * @access  Private
 */
router.put('/update-password', auth, [
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
    body('newPassword')
        .isLength({ min: 8 })
        .withMessage('New password must be at least 8 characters long')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { currentPassword, newPassword } = req.body;

        // Get user with password field
        const user = await User.findById(req.user._id).select('+password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Verify current password
        const isCurrentPasswordValid = await user.comparePassword(currentPassword);
        if (!isCurrentPasswordValid) {
            return res.status(400).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Update password
        user.password = newPassword;
        await user.save();

        res.json({
            success: true,
            message: 'Password updated successfully'
        });

    } catch (error) {
        console.error('Password update error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating password'
        });
    }
});

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', auth, [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters'),
    body('profile.bio')
        .optional()
        .isLength({ max: 200 })
        .withMessage('Bio cannot exceed 200 characters')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const allowedUpdates = ['name', 'email', 'profile', 'profileImage'];
        const updates = {};

        Object.keys(req.body).forEach(key => {
            if (allowedUpdates.includes(key)) {
                if (key === 'profileImage') {
                    // Handle base64 image data - store it directly (in production, you'd upload to cloud storage)
                    updates['profile.avatar'] = req.body[key];
                } else {
                    updates[key] = req.body[key];
                }
            }
        });

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: user.toJSON()
        });

    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating profile'
        });
    }
});

module.exports = router;
