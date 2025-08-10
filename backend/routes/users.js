const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

/**
 * @route   GET /api/users/profile
 * @desc    Get user profile
 * @access  Private
 */
router.get('/profile', auth, async (req, res) => {
    try {
        res.json({
            success: true,
            user: req.user.toJSON()
        });
    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching user profile'
        });
    }
});

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', auth, async (req, res) => {
    try {
        console.log('📝 Profile update request:', {
            userId: req.user._id,
            body: { ...req.body, avatar: req.body.avatar ? `${req.body.avatar.substring(0, 50)}...` : null }
        });

        const { name, bio, avatar } = req.body;

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        console.log('👤 Found user:', user.email);

        // Update profile fields if provided
        if (name !== undefined) {
            console.log('📝 Updating name:', name);
            user.name = name;
        }
        if (bio !== undefined) {
            console.log('📝 Updating bio:', bio);
            user.profile.bio = bio;
        }
        if (avatar !== undefined) {
            console.log('📝 Updating avatar:', avatar ? 'Data provided' : 'null');
            user.profile.avatar = avatar;
        }

        console.log('💾 Saving user...');
        try {
            await user.save({ validateBeforeSave: false });
            console.log('✅ User saved successfully');
        } catch (saveError) {
            console.error('❌ Error saving user during profile update:', saveError);
            // Try saving without validation if the first save fails
            await user.save({ validateBeforeSave: false });
            console.log('✅ User saved successfully (without validation)');
        }

        res.json({
            success: true,
            message: 'Profile updated successfully',
            user: user.toJSON()
        });
    } catch (error) {
        console.error('❌ Update profile error:', error);

        // Handle validation errors specifically
        if (error.name === 'ValidationError') {
            const validationErrors = {};
            Object.keys(error.errors).forEach(key => {
                validationErrors[key] = error.errors[key].message;
            });

            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error while updating profile',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
});

/**
 * @route   PUT /api/users/learning-progress
 * @desc    Update user learning progress
 * @access  Private
 */
router.put('/learning-progress', auth, async (req, res) => {
    try {
        const { language, progress, quizScore } = req.body;

        const user = await User.findById(req.user._id);

        // Update quiz statistics
        if (quizScore !== undefined) {
            user.learning.totalQuizzes += 1;
            if (quizScore > 0) {
                user.learning.correctAnswers += quizScore;
            }
        }

        // Update language progress
        if (language && progress !== undefined) {
            const existingLanguage = user.learning.languages.find(l => l.language === language);
            if (existingLanguage) {
                existingLanguage.progress = Math.max(existingLanguage.progress, progress);
            } else {
                user.learning.languages.push({
                    language,
                    level: 'Beginner',
                    progress
                });
            }
        }

        // Update experience points
        if (quizScore) {
            user.learning.experience += quizScore * 10; // 10 XP per correct answer
        }

        await user.save();

        res.json({
            success: true,
            message: 'Learning progress updated successfully',
            user: user.toJSON()
        });

    } catch (error) {
        console.error('Update learning progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating learning progress'
        });
    }
});

/**
 * @route   PUT /api/users/completion
 * @desc    Update user completion status for a mode and level
 * @access  Private
 */
router.put('/completion', auth, async (req, res) => {
    try {
        const { mode, level, language = 'Spanish', score = 5.0 } = req.body; // Default values for testing

        console.log(`Completion request received:`, {
            userId: req.user._id,
            mode,
            level,
            language,
            score,
            timestamp: new Date().toISOString()
        });

        if (!mode || !level) {
            return res.status(400).json({
                success: false,
                message: 'Mode and level are required'
            });
        }

        if (!['quiz', 'speaking', 'speech'].includes(mode)) {
            return res.status(400).json({
                success: false,
                message: 'Mode must be either "quiz", "speaking", or "speech"'
            });
        }

        if (!['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
            return res.status(400).json({
                success: false,
                message: 'Level must be Beginner, Intermediate, or Advanced'
            });
        }

        const user = await User.findById(req.user._id);
        console.log('User found, checking/creating language entry...');

        // Check if language exists in user's languages array, if not create it
        let languageEntry = user.languages.find(l => l.language === language);
        if (!languageEntry) {
            console.log(`Creating new language entry for ${language}`);
            user.languages.push({
                language: language,
                level: 'Beginner',
                completion: {
                    beginner: { quiz: false, speech: false, completed: false },
                    intermediate: { quiz: false, speech: false, completed: false },
                    advanced: { quiz: false, speech: false, completed: false }
                }
            });
            languageEntry = user.languages[user.languages.length - 1];
        }

        console.log('Updating completion...');
        await user.updateCompletion(language, level, mode, score);
        await user.save();

        console.log('Completion updated successfully');

        // Get eligible levels for the language
        const eligibleLevels = user.getEligibleLevels(language);

        const response = {
            success: true,
            message: 'Completion status updated successfully',
            completionStatus: user.languages.find(l => l.language === language)?.completion,
            eligibleLevels: eligibleLevels
        };

        console.log('Sending completion response:', response);

        res.json(response);

    } catch (error) {
        console.error('Update completion error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating completion status'
        });
    }
});

/**
 * @route   GET /api/users/eligible-levels
 * @desc    Get user's eligible levels
 * @access  Private
 */
router.get('/eligible-levels', auth, async (req, res) => {
    try {
        const { language = 'Spanish' } = req.query; // Default to Spanish for testing
        const user = await User.findById(req.user._id);
        const eligibleLevels = user.getEligibleLevels(language);

        res.json({
            success: true,
            eligibleLevels
        });

    } catch (error) {
        console.error('Get eligible levels error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching eligible levels'
        });
    }
});

/**
 * @route   GET /api/users/completion-status
 * @desc    Get user's completion status
 * @access  Private
 */
router.get('/completion-status', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        res.json({
            success: true,
            languages: user.languages.map(lang => ({
                language: lang.language,
                level: lang.level,
                completion: lang.completion,
                eligibleLevels: user.getEligibleLevels(lang.language)
            }))
        });

    } catch (error) {
        console.error('Get completion status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching completion status'
        });
    }
});

/**
 * @route   GET /api/users/achievements
 * @desc    Get user's achievements and progress
 * @access  Private
 */
router.get('/achievements', auth, async (req, res) => {
    try {
        console.log(`Achievements request for user: ${req.user._id}`);

        const user = await User.findById(req.user._id);

        // Calculate achievements
        const achievements = calculateUserAchievements(user);

        // Get language progress
        const languageProgress = user.languages.map(lang => ({
            language: lang.language,
            level: lang.level,
            completion: lang.completion,
            progress: calculateLanguageProgress(lang)
        }));

        const responseData = {
            success: true,
            achievements,
            languageProgress,
            totalLanguages: user.languages.length
        };

        console.log('Sending achievements response:', {
            totalLanguages: responseData.totalLanguages,
            languageProgressCount: languageProgress.length,
            achievementsCount: achievements.length,
            languageProgress: languageProgress
        });

        res.json(responseData);

    } catch (error) {
        console.error('Get achievements error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching achievements'
        });
    }
});

// Helper function to calculate user achievements
function calculateUserAchievements(user) {
    const achievements = [];
    const languages = user.languages;

    // Getting Started - start/attempt one language
    if (languages.length > 0) {
        achievements.push({
            id: 'getting_started',
            name: 'Getting Started',
            description: 'Started learning your first language',
            icon: '🌱',
            achieved: true
        });
    }

    // Bilingual - Clear intermediate in at least two languages
    const intermediateCompleted = languages.filter(l => l.completion.intermediate.completed).length;
    achievements.push({
        id: 'bilingual',
        name: 'Bilingual',
        description: 'Complete intermediate level in at least 2 languages',
        icon: '🗣️',
        achieved: intermediateCompleted >= 2,
        progress: `${Math.min(intermediateCompleted, 2)}/2`
    });

    // Jack of All Trades - Clear beginner in all 5 languages
    const allLanguages = ['Spanish', 'French', 'German', 'English', 'Russian'];
    const beginnerCompletedAllLanguages = allLanguages.every(lang =>
        languages.some(l => l.language === lang && l.completion.beginner.completed)
    );
    const beginnerCompleted = languages.filter(l => l.completion.beginner.completed).length;
    achievements.push({
        id: 'jack_of_all_trades',
        name: 'Jack of All Trades',
        description: 'Complete beginner level in all 5 languages',
        icon: '🎯',
        achieved: beginnerCompletedAllLanguages,
        progress: `${beginnerCompleted}/5`
    });

    // Master of One - At least one language master
    const masterLanguages = languages.filter(l => l.level === 'Master').length;
    achievements.push({
        id: 'master_of_one',
        name: 'Master of One',
        description: 'Achieve master level in at least one language',
        icon: '🏆',
        achieved: masterLanguages >= 1,
        progress: `${Math.min(masterLanguages, 1)}/1`
    });

    // Polyglot - Master all 5 languages
    const masterAllLanguages = allLanguages.every(lang =>
        languages.some(l => l.language === lang && l.level === 'Master')
    );
    achievements.push({
        id: 'polyglot',
        name: 'Polyglot',
        description: 'Achieve master level in all 5 languages',
        icon: '🌟',
        achieved: masterAllLanguages,
        progress: `${masterLanguages}/5`
    });

    // Streak Master - 7 day streak
    achievements.push({
        id: 'streak_master',
        name: 'Streak Master',
        description: 'Maintain a 7-day learning streak',
        icon: '🔥',
        achieved: user.highestStreak >= 7,
        progress: `${Math.min(user.highestStreak, 7)}/7`
    });

    return achievements;
}

// Helper function to calculate language progress (out of 6: 3 quiz + 3 speech)
function calculateLanguageProgress(language) {
    let quizCompleted = 0;
    let speechCompleted = 0;

    // Count completed modules
    if (language.completion.beginner.quiz) quizCompleted++;
    if (language.completion.intermediate.quiz) quizCompleted++;
    if (language.completion.advanced.quiz) quizCompleted++;

    if (language.completion.beginner.speech) speechCompleted++;
    if (language.completion.intermediate.speech) speechCompleted++;
    if (language.completion.advanced.speech) speechCompleted++;

    const totalCompleted = quizCompleted + speechCompleted;

    return {
        completed: totalCompleted,
        quizCompleted,
        speechCompleted,
        total: 6,
        percentage: Math.round((totalCompleted / 6) * 100)
    };
}

/**
 * @route   POST /api/users/create-language
 * @desc    Create a new language entry for the user if it doesn't exist
 * @access  Private
 */
router.post('/create-language', auth, async (req, res) => {
    try {
        console.log('Create language endpoint called with body:', req.body);

        const { language, level = 'Beginner' } = req.body;

        if (!language) {
            return res.status(400).json({
                success: false,
                message: 'Language is required'
            });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if language entry already exists
        const existingLanguage = user.languages.find(l => l.language === language);

        if (existingLanguage) {
            console.log(`Language ${language} already exists for user`);
            return res.json({
                success: true,
                message: `Language ${language} already exists`,
                language: existingLanguage
            });
        }

        // Create new language entry
        const newLanguageEntry = {
            language: language,
            level: level,
            completion: {
                'Level 1': { quiz: false, speech: false, completed: false },
                'Level 2': { quiz: false, speech: false, completed: false },
                'Level 3': { quiz: false, speech: false, completed: false }
            },
            lastQuizTime: null,
            lastSpeechTime: null
        };

        user.languages.push(newLanguageEntry);
        await user.save();

        console.log(`Successfully created language entry for ${language} at ${level} level`);

        res.json({
            success: true,
            message: `Language ${language} created successfully`,
            language: newLanguageEntry
        });

    } catch (error) {
        console.error('Create language error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating language entry'
        });
    }
});

module.exports = router;
