const express = require('express');
const router = express.Router();
const TextQuestion = require('../models/TextQuestion');
const AudioQuestion = require('../models/AudioQuestion');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get text questions - simplified version
router.get('/text', async (req, res) => {
    try {
        const {
            language,
            level,
            limit = 5,
            skip = 0,
            random = true
        } = req.query;

        const filter = {};

        if (language) filter.language = language;
        if (level) filter.level = level;

        console.log('Text questions filter:', filter);
        console.log('Query params:', { language, level, limit, skip, random });

        // Always use aggregation to get questions
        const pipeline = [
            { $match: filter }
        ];

        if (random === 'true') {
            pipeline.push({ $sample: { size: parseInt(limit) } });
        } else {
            pipeline.push(
                { $skip: parseInt(skip) },
                { $limit: parseInt(limit) }
            );
        }

        const questions = await TextQuestion.aggregate(pipeline);

        console.log('Found questions:', questions.length);
        if (questions.length > 0) {
            console.log('Sample question structure:', {
                id: questions[0]._id,
                question: questions[0].question?.substring(0, 50) + '...',
                optionsLength: questions[0].options?.length || 0,
                language: questions[0].language,
                level: questions[0].level
            });
        }

        // Transform the questions to match frontend expectations
        const transformedQuestions = questions.map(q => {
            const options = q.options && Array.isArray(q.options) ? q.options : [];
            const correctIndex = options.findIndex(opt => opt.isCorrect === true);

            return {
                _id: q._id,
                question: q.question,
                options: options.map(opt => opt.text),
                correctAnswer: correctIndex >= 0 ? correctIndex : 0,
                language: q.language,
                category: q.category,
                level: q.level,
                explanation: q.explanation
            };
        });

        console.log('Transformed questions:', transformedQuestions.length);
        if (transformedQuestions.length > 0) {
            console.log('Sample transformed question:', {
                question: transformedQuestions[0].question?.substring(0, 50) + '...',
                optionsCount: transformedQuestions[0].options?.length || 0,
                correctAnswer: transformedQuestions[0].correctAnswer
            });
        }

        const total = await TextQuestion.countDocuments(filter);

        res.json({
            success: true,
            data: transformedQuestions,
            total,
            page: Math.floor(skip / limit) + 1,
            pages: Math.ceil(total / limit)
        });

    } catch (error) {
        console.error('Get text questions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch text questions'
        });
    }
});

// Get audio questions - simplified version
router.get('/audio', async (req, res) => {
    try {
        const {
            language,
            level,
            limit = 5,
            skip = 0,
            random = true
        } = req.query;

        const filter = {};

        if (language) filter.language = language;
        if (level) filter.level = level;

        console.log('Audio questions filter:', filter);
        console.log('Query params:', { language, level, limit, skip, random });

        // Always use aggregation to get questions
        const pipeline = [
            { $match: filter }
        ];

        if (random === 'true') {
            pipeline.push({ $sample: { size: parseInt(limit) } });
        } else {
            pipeline.push(
                { $skip: parseInt(skip) },
                { $limit: parseInt(limit) }
            );
        }

        const questions = await AudioQuestion.aggregate(pipeline);

        console.log('Found audio questions:', questions.length);
        if (questions.length > 0) {
            console.log('Sample audio question structure:', {
                id: questions[0]._id,
                question: questions[0].question?.substring(0, 50) + '...',
                expectedText: questions[0].expectedText,
                language: questions[0].language,
                level: questions[0].level,
                phonetic: questions[0].phonetic
            });
        }

        // Transform the questions to match frontend expectations
        const transformedQuestions = questions.map(q => ({
            _id: q._id,
            question: q.question,
            expectedText: q.expectedText,
            phonetic: q.phonetic,
            language: q.language,
            category: q.category,
            level: q.level,
            threshold: q.validation?.threshold || 67,
            difficulty: q.difficulty || 3
        }));

        console.log('Transformed audio questions:', transformedQuestions.length);

        const total = await AudioQuestion.countDocuments(filter);

        res.json({
            success: true,
            data: transformedQuestions,
            total,
            page: Math.floor(skip / limit) + 1,
            pages: Math.ceil(total / limit)
        });

    } catch (error) {
        console.error('Get audio questions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch audio questions'
        });
    }
});

// Submit text question answer
router.post('/text/:questionId/submit', async (req, res) => {
    try {
        const { questionId } = req.params;
        const { selectedOption, timeSpent = 0 } = req.body;
        const userId = req.user.id;

        // Validate input
        if (selectedOption === null || selectedOption === undefined || selectedOption < 0 || selectedOption > 3) {
            return res.status(400).json({
                success: false,
                message: 'Valid selected option is required (0-3)'
            });
        }

        // Find the question
        const question = await TextQuestion.findById(questionId);
        if (!question) {
            return res.status(404).json({
                success: false,
                message: 'Question not found'
            });
        }

        // Check if answer is correct
        const isCorrect = selectedOption === question.correctOption;
        const score = isCorrect ? 100 : 0;

        // Update question statistics
        await question.updateStats(isCorrect, timeSpent);

        // Update user statistics
        const user = await User.findById(userId);
        if (user) {
            await user.updateQuizStats(question.language, isCorrect, false, timeSpent, score);
        }

        // Return result with explanation
        res.json({
            success: true,
            data: {
                correct: isCorrect,
                correctOption: question.correctOption,
                explanation: question.explanation,
                score,
                timeSpent,
                userAnswer: selectedOption
            }
        });

    } catch (error) {
        console.error('Submit text answer error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit answer'
        });
    }
});

// Submit audio question answer
router.post('/audio/:questionId/submit', async (req, res) => {
    try {
        const { questionId } = req.params;
        const { userText, timeSpent = 0 } = req.body;
        const userId = req.user.id;

        // Validate input
        if (!userText || typeof userText !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'User text is required'
            });
        }

        // Find the question
        const question = await AudioQuestion.findById(questionId);
        if (!question) {
            return res.status(404).json({
                success: false,
                message: 'Question not found'
            });
        }

        // Evaluate the response
        const evaluation = await question.evaluateResponse(userText);

        // Update question statistics
        await question.updateStats(evaluation.isAcceptable, timeSpent, evaluation.similarity);

        // Update user statistics
        const user = await User.findById(userId);
        if (user) {
            await user.updateQuizStats(question.language, evaluation.isAcceptable, true, timeSpent, evaluation.score * 100);
        }

        // Return detailed result
        res.json({
            success: true,
            data: {
                correct: evaluation.isAcceptable,
                similarity: evaluation.similarity,
                percentage: evaluation.percentage,
                score: evaluation.score * 100,
                feedback: evaluation.feedback,
                expectedText: question.text,
                userText: evaluation.normalizedUserText,
                timeSpent,
                threshold: question.threshold
            }
        });

    } catch (error) {
        console.error('Submit audio answer error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit answer'
        });
    }
});

// Test endpoint to debug
router.get('/test', (req, res) => {
    res.json({ success: true, message: 'Test endpoint working' });
});

// Get available languages
router.get('/languages', async (req, res) => {
    console.log('Languages endpoint hit!');
    try {
        const { type } = req.query;

        let languages = ['English', 'Spanish', 'French', 'Russian', 'German'];

        // Remove duplicates and sort
        const uniqueLanguages = [...new Set(languages)].sort();

        console.log('Found languages:', uniqueLanguages);

        res.json({
            success: true,
            data: uniqueLanguages
        });

    } catch (error) {
        console.error('Get languages error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch languages'
        });
    }
});

// Calculate similarity between two texts
router.post('/similarity', async (req, res) => {
    try {
        const { userText, expectedText } = req.body;

        if (!userText || !expectedText) {
            return res.status(400).json({
                success: false,
                message: 'Both userText and expectedText are required'
            });
        }

        const LevenshteinUtil = require('../utils/levenshtein');

        const comparison = LevenshteinUtil.compare(expectedText, userText, {
            threshold: 0.67,
            caseSensitive: false,
            ignorePunctuation: true,
            normalizeSpaces: true
        });

        res.json({
            success: true,
            data: {
                similarity: comparison.similarity,
                percentage: comparison.percentage,
                distance: comparison.distance,
                isAcceptable: comparison.isAcceptable,
                isPerfect: comparison.isPerfect
            }
        });

    } catch (error) {
        console.error('Similarity calculation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to calculate similarity'
        });
    }
});

module.exports = router;