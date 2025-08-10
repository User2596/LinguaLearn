const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // Basic User Information
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [
            /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email address'
        ]
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
        select: false
    },

    // Profile Information
    profile: {
        avatar: {
            type: String,
            default: null
        },
        bio: {
            type: String,
            maxlength: [500, 'Bio cannot exceed 500 characters']
        }
    },

    // Learning Progress - matches backend-db.instructions.md schema
    languages: [{
        language: {
            type: String,
            required: true
        },
        level: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced', 'Master'],
            default: 'Beginner'
        }, // Eligible level is the level or below. for master all 3 below.
        completion: {
            beginner: {
                quiz: { type: Boolean, default: false },
                speech: { type: Boolean, default: false },
                completed: { type: Boolean, default: false }
            },
            intermediate: {
                quiz: { type: Boolean, default: false },
                speech: { type: Boolean, default: false },
                completed: { type: Boolean, default: false }
            },
            advanced: {
                quiz: { type: Boolean, default: false },
                speech: { type: Boolean, default: false },
                completed: { type: Boolean, default: false }
            }
        },
        lastQuizTime: {
            type: Date
        }
    }],

    streak: {
        type: Number,
        default: 0
    },
    highestStreak: {
        type: Number,
        default: 0
    },
    // Account Status
    isActive: {
        type: Boolean,
        default: true
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: {
        type: Date
    },

    // Authentication Tokens
    emailVerificationToken: {
        type: String,
        select: false
    },
    passwordResetToken: {
        type: String,
        select: false
    },
    passwordResetExpires: {
        type: Date,
        select: false
    }
}, {
    timestamps: true
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ 'languages.language': 1 });
userSchema.index({ 'languages.streak': -1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const hashedPassword = await bcrypt.hash(this.password, 12);
        this.password = hashedPassword;
        next();
    } catch (error) {
        next(error);
    }
});

// Update avatar if name changes
userSchema.pre('save', function (next) {
    if (this.isModified('name') && this.name) {
        if (!this.profile.avatar || this.profile.avatar === this.name.charAt(0).toUpperCase()) {
            this.profile.avatar = this.name.charAt(0).toUpperCase();
        }
    }
    next();
});

// Instance method to check password
userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Password comparison failed');
    }
};

// Instance method to get user without sensitive data
userSchema.methods.toJSON = function () {
    const userObject = this.toObject();
    delete userObject.password;
    delete userObject.emailVerificationToken;
    delete userObject.passwordResetToken;
    delete userObject.passwordResetExpires;

    // Add profileImage from profile.avatar for frontend compatibility
    if (userObject.profile && userObject.profile.avatar) {
        userObject.profileImage = userObject.profile.avatar;
    }

    return userObject;
};

// Instance method to add or update language progress
userSchema.methods.addLanguage = function (language, level = 'Beginner') {
    const existingLanguage = this.languages.find(lang => lang.language === language);

    if (!existingLanguage) {
        this.languages.push({
            language,
            level,
            quizzes: { total: 0, correct: 0, accuracy: 0 },
            completion: {
                beginner: { quiz: false, speech: false, completed: false },
                intermediate: { quiz: false, speech: false, completed: false },
                advanced: { quiz: false, speech: false, completed: false }
            },
            eligibleLevels: ['Beginner'], // Start with only Beginner accessible
            streak: 0
        });
    }

    return this;
};

// Instance method to update quiz statistics
userSchema.methods.updateQuizStats = function (language, isCorrect) {
    const languageData = this.languages.find(lang => lang.language === language);

    if (languageData) {
        languageData.quizzes.total += 1;
        if (isCorrect) {
            languageData.quizzes.correct += 1;
            languageData.streak += 1;
        } else {
            languageData.streak = 0;
        }

        // Calculate accuracy
        languageData.quizzes.accuracy = languageData.quizzes.total > 0
            ? Math.round((languageData.quizzes.correct / languageData.quizzes.total) * 100)
            : 0;

        languageData.lastQuizTime = new Date();
    }

    return this;
};

// Instance method to update completion status for quiz or speaking/speech
userSchema.methods.updateCompletion = function (language, level, type, score) {
    console.log(`updateCompletion called with:`, { language, level, type, score });

    // Normalize speaking/speech to speech for database consistency
    const normalizedType = (type === 'speaking' || type === 'speech') ? 'speech' : type;

    const languageData = this.languages.find(lang => lang.language === language);
    if (!languageData) {
        console.log(`No language data found for ${language}`);
        return this;
    }

    const levelKey = level.toLowerCase();
    console.log(`levelKey: ${levelKey}, normalizedType: ${normalizedType}`);

    const passingScores = {
        beginner: 3.5,
        intermediate: 4.0,
        advanced: 4.5
    };

    // Check if the score meets the passing criteria
    const passed = score >= passingScores[levelKey];
    console.log(`Score check: ${score} >= ${passingScores[levelKey]} = ${passed}`);

    if (passed) {
        console.log(`Before update - ${levelKey}.${normalizedType}:`, languageData.completion[levelKey][normalizedType]);

        // Update completion status
        languageData.completion[levelKey][normalizedType] = true;

        console.log(`After update - ${levelKey}.${normalizedType}:`, languageData.completion[levelKey][normalizedType]);

        // Check if both quiz and speech are completed for this level
        const bothCompleted = languageData.completion[levelKey].quiz && languageData.completion[levelKey].speech;
        languageData.completion[levelKey].completed = bothCompleted;

        console.log(`Both completed for ${levelKey}: quiz=${languageData.completion[levelKey].quiz}, speech=${languageData.completion[levelKey].speech}, completed=${bothCompleted}`);

        // Update eligible levels based on completed levels
        this.updateEligibleLevels(languageData);
    } else {
        console.log(`Score ${score} did not meet passing threshold ${passingScores[levelKey]} for ${levelKey} level`);
    }

    return this;
};

// Instance method to update level based on completion
userSchema.methods.updateEligibleLevels = function (languageData) {
    // Determine the current level based on completions
    if (languageData.completion.beginner.completed &&
        languageData.completion.intermediate.completed &&
        languageData.completion.advanced.completed) {
        languageData.level = 'Master';
    } else if (languageData.completion.intermediate.completed) {
        languageData.level = 'Advanced';
    } else if (languageData.completion.beginner.completed) {
        languageData.level = 'Intermediate';
    } else {
        languageData.level = 'Beginner';
    }

    return this;
};

// Instance method to get eligible levels for a language
userSchema.methods.getEligibleLevels = function (language) {
    const languageData = this.languages.find(lang => lang.language === language);
    if (!languageData) return ['Beginner'];

    const eligibleLevels = ['Beginner']; // Always start with Beginner

    // Add Intermediate if Beginner is completed
    if (languageData.completion.beginner.completed) {
        eligibleLevels.push('Intermediate');
    }

    // Add Advanced if Intermediate is completed
    if (languageData.completion.intermediate.completed) {
        eligibleLevels.push('Advanced');
    }

    return eligibleLevels;
};

module.exports = mongoose.model('User', userSchema);
