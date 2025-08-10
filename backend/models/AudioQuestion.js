const mongoose = require('mongoose');

const audioQuestionSchema = new mongoose.Schema({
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
        minlength: [2, 'Question must be at least 5 characters long']
    },

    // Expected Text Response
    expectedText: {
        type: String,
        required: [true, 'Expected text is required'],
        trim: true
    },

    // Phonetic representation
    phonetic: {
        type: String,
        trim: true
    },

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
        enum: ['words', 'phrase', 'sentence']
    },

    // Validation Settings
    validation: {
        threshold: {
            type: Number,
            default: 67,
            min: 0,
            max: 100
        },
        ignorePunctuation: {
            type: Boolean,
            default: true
        }
    },

    // Additional Metadata
    difficulty: {
        type: Number,
        min: 1,
        max: 5,
        default: 3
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
audioQuestionSchema.index({ language: 1, level: 1, category: 1 });
audioQuestionSchema.index({ questionId: 1 });
audioQuestionSchema.index({ isActive: 1 });

// Instance method to calculate similarity
audioQuestionSchema.methods.calculateSimilarity = function (userInput) {
    const expected = this.expectedText.toLowerCase();
    const input = userInput.toLowerCase();

    // Simple Levenshtein distance calculation
    const levenshteinDistance = (str1, str2) => {
        const matrix = [];
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        return matrix[str2.length][str1.length];
    };

    const distance = levenshteinDistance(expected, input);
    const maxLength = Math.max(expected.length, input.length);
    const similarity = maxLength === 0 ? 100 : ((maxLength - distance) / maxLength) * 100;

    return Math.round(similarity);
};

// Instance method to check if answer is correct
audioQuestionSchema.methods.isAnswerCorrect = function (userInput) {
    const similarity = this.calculateSimilarity(userInput);
    return similarity >= this.validation.threshold;
};

// Instance method to update statistics
audioQuestionSchema.methods.updateStats = function (similarity, timeSpent) {
    this.statistics.totalAttempts += 1;

    if (similarity >= this.validation.threshold) {
        this.statistics.correctAttempts += 1;
    }

    // Update average accuracy
    const totalAccuracy = this.statistics.averageAccuracy * (this.statistics.totalAttempts - 1) + similarity;
    this.statistics.averageAccuracy = Math.round(totalAccuracy / this.statistics.totalAttempts);

    // Update average time if provided
    if (timeSpent) {
        const totalTime = this.statistics.averageTime * (this.statistics.totalAttempts - 1) + timeSpent;
        this.statistics.averageTime = Math.round(totalTime / this.statistics.totalAttempts);
    }

    return this;
};

module.exports = mongoose.model('AudioQuestion', audioQuestionSchema);