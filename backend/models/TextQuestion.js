const mongoose = require('mongoose');

const textQuestionSchema = new mongoose.Schema({
    // Question Identification
    questionId: {
        type: String,
        required: true,
        unique: true
    },

    // Question Content
    question: {
        type: String,
        required: [true, 'Question text is required'],
        trim: true,
        minlength: [5, 'Question must be at least 5 characters long']
    },

    // Multiple Choice Options
    options: [{
        id: {
            type: String,
            required: true
        },
        text: {
            type: String,
            required: true,
            trim: true
        },
        isCorrect: {
            type: Boolean,
            required: true,
            default: false
        }
    }],

    // Question Metadata
    language: {
        type: String,
        required: [true, 'Language is required'],
        enum: ['English', 'Spanish', 'French', 'Russian', 'German']
    },

    level: {
        type: String,
        required: [true, 'Level is required'],
        enum: ['Beginner', 'Intermediate', 'Advanced']
    },

    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: ['grammar', 'vocabulary', 'reading', 'comprehension', 'culture']
    },

    explanation: {
        type: String,
        trim: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    },

    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes for performance
textQuestionSchema.index({ language: 1, level: 1, category: 1 });
textQuestionSchema.index({ questionId: 1 });
textQuestionSchema.index({ isActive: 1 });

// Validation to ensure at least one correct answer
textQuestionSchema.pre('save', function (next) {
    const hasCorrectAnswer = this.options.some(option => option.isCorrect);
    if (!hasCorrectAnswer) {
        return next(new Error('At least one option must be marked as correct'));
    }

    // Ensure exactly 4 options
    if (this.options.length !== 4) {
        return next(new Error('Question must have exactly 4 options'));
    }

    next();
});

// Instance method to get correct answer
textQuestionSchema.methods.getCorrectAnswer = function () {
    return this.options.find(option => option.isCorrect);
};

// Instance method to check if answer is correct
textQuestionSchema.methods.isAnswerCorrect = function (answerId) {
    const correctOption = this.options.find(option => option.isCorrect);
    return correctOption && correctOption.id === answerId;
};

// Instance method to update statistics
textQuestionSchema.methods.updateStats = function (isCorrect, timeSpent) {
    this.statistics.totalAttempts += 1;
    if (isCorrect) {
        this.statistics.correctAttempts += 1;
    }

    if (timeSpent) {
        const totalTime = this.statistics.averageTime * (this.statistics.totalAttempts - 1) + timeSpent;
        this.statistics.averageTime = Math.round(totalTime / this.statistics.totalAttempts);
    }

    return this;
};

module.exports = mongoose.model('TextQuestion', textQuestionSchema);
