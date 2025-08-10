import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AudioQuestionComponent from '../../components/AudioQuestion/AudioQuestionComponent';
import { questionAPI } from '../../services/questionAPI';
import { userAPI } from '../../services/userAPI';

const SpeakingPractice = () => {
    // States for setup form
    const [languages, setLanguages] = useState([]);
    const [eligibleLevels, setEligibleLevels] = useState(['Beginner']); // Default to Beginner for new users
    const [practiceSettings, setPracticeSettings] = useState({
        language: '',
        level: ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // States for practice session
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [score, setScore] = useState(0);
    const [practiceStarted, setPracticeStarted] = useState(false);
    const [practiceCompleted, setPracticeCompleted] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const [currentResult, setCurrentResult] = useState({
        isCorrect: false,
        similarity: 0,
        userAnswer: '',
        resultType: 'wrong', // 'correct', 'close', 'wrong'
        scoreToAdd: 0
    });
    const [questionSimilarities, setQuestionSimilarities] = useState([]); // Track similarity for each question
    const [sessionStats, setSessionStats] = useState({ totalQuestions: 0, correctAnswers: 0, averageAccuracy: 0 });

    useEffect(() => {
        loadLanguages();

        // Listen for progress update events to refresh eligible levels
        const handleProgressUpdate = () => {
            console.log('🔄 Progress update event received in SpeakingPractice, refreshing eligible levels...');
            if (practiceSettings.language) {
                loadEligibleLevelsForLanguage(practiceSettings.language);
            }
        };

        window.addEventListener('progressUpdated', handleProgressUpdate);
        return () => window.removeEventListener('progressUpdated', handleProgressUpdate);
    }, [practiceSettings.language]);

    const loadEligibleLevelsForLanguage = async (language) => {
        try {
            const response = await userAPI.getEligibleLevels(language);
            if (response.success) {
                console.log(`✅ Refreshed eligible levels for ${language}:`, response.eligibleLevels);
                setEligibleLevels(response.eligibleLevels);
            }
        } catch (error) {
            console.error('Error loading eligible levels for language:', language, error);
        }
    };

    useEffect(() => {
        if (questions.length > 0) {
            setCurrentQuestion(questions[currentQuestionIndex]);
        }
    }, [questions, currentQuestionIndex]);

    const loadLanguages = async () => {
        try {
            setLanguages(['Spanish', 'French', 'German', 'English', 'Russian']);

            // Load user's eligible levels for a default language initially
            // This will be updated when user selects their language
            try {
                const response = await userAPI.getEligibleLevels('English'); // Default to English
                if (response.success) {
                    setEligibleLevels(response.eligibleLevels);
                }
            } catch (error) {
                console.error('Error loading eligible levels:', error);
                // Keep default ['Beginner'] if API fails
            }

            setLoading(false);
        } catch (error) {
            console.error('Error loading languages:', error);
            setLanguages(['Spanish', 'French', 'German', 'English', 'Russian']);
            setLoading(false);
        }
    };

    const loadAudioQuestions = async () => {
        if (!practiceSettings.language || !practiceSettings.level) {
            return;
        }

        setLoading(true);
        setError(null);
        try {
            // Add language to user's progress when starting practice
            console.log(`Adding language to progress:`, {
                language: practiceSettings.language,
                level: practiceSettings.level
            });

            try {
                await userAPI.createLanguageEntry(practiceSettings.language, practiceSettings.level);
                console.log('Language added to progress successfully');

                // Dispatch progress update event
                window.dispatchEvent(new CustomEvent('progressUpdated'));
            } catch (error) {
                console.error('Error adding language to progress:', error);
                // Don't block the practice session if language addition fails
            }

            const params = {
                language: practiceSettings.language,
                level: practiceSettings.level,
                limit: 5,
                random: true
            };

            console.log('Loading audio questions with params:', params);

            // Fetch real audio questions from MongoDB via API
            const response = await questionAPI.getAudioQuestions(params);

            if (response.success && response.data.length > 0) {
                const threshold = getThresholdByLevel(practiceSettings.level);

                // Transform the data to match component expectations
                const audioQuestions = response.data.map(q => ({
                    _id: q._id,
                    questionId: q.questionId || q._id,
                    question: q.question,
                    expectedText: q.expectedText,
                    phonetic: q.phonetic,
                    language: q.language,
                    level: q.level,
                    category: q.category,
                    validation: {
                        // Use dynamic threshold based on level
                        threshold: threshold
                    }
                }));

                setQuestions(audioQuestions);
                setCurrentQuestionIndex(0);
                setPracticeStarted(true);
                setSessionStats({
                    totalQuestions: audioQuestions.length,
                    correctAnswers: 0,
                    averageAccuracy: 0
                });
            } else {
                throw new Error('No audio questions found for the selected language and level');
            }

        } catch (error) {
            console.error('Error loading audio questions:', error);
            setError(`Failed to load pronunciation exercises: ${error.message}. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    const handlePracticeSettingsChange = async (field, value) => {
        setPracticeSettings(prev => ({
            ...prev,
            [field]: value
        }));

        // If language changed, refresh eligible levels
        if (field === 'language' && value) {
            try {
                console.log(`🌍 Language changed to ${value}, refreshing eligible levels...`);
                await loadEligibleLevelsForLanguage(value);
                // Reset level selection if current level is no longer eligible
                const response = await userAPI.getEligibleLevels(value);
                if (response.success && practiceSettings.level && !response.eligibleLevels.includes(practiceSettings.level)) {
                    setPracticeSettings(prev => ({
                        ...prev,
                        level: ''
                    }));
                }
            } catch (error) {
                console.error('Error loading eligible levels for language:', value, error);
            }
        }
    };

    const getThresholdByLevel = (level) => {
        switch (level) {
            case 'Beginner': return 67;
            case 'Intermediate': return 80;
            case 'Advanced': return 90;
            default: return 67; // Default to beginner threshold
        }
    };

    const handleSkipQuestion = () => {
        // Skip current question with 0 score - directly move to next question
        // No score added (0 points for skip)

        // Store 0 similarity for skipped question
        setQuestionSimilarities(prev => [...prev, 0]);

        // Clear states and move to next question
        setShowResult(false);
        setCurrentResult({
            isCorrect: false,
            similarity: 0,
            userAnswer: '',
            resultType: 'wrong',
            scoreToAdd: 0
        });

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            setPracticeCompleted(true);
        }
    };

    const handleNextQuestion = () => {
        // Add score from current result when moving to next question
        if (currentResult.scoreToAdd > 0) {
            setScore(prev => prev + currentResult.scoreToAdd);
            setSessionStats(prev => ({
                ...prev,
                correctAnswers: prev.correctAnswers + 1
            }));
        }

        // Store similarity for accuracy calculation (including skipped = 0)
        setQuestionSimilarities(prev => [...prev, currentResult.similarity || 0]);

        // Clear all states and move to next question
        setShowResult(false);
        setCurrentResult({
            isCorrect: false,
            similarity: 0,
            userAnswer: '',
            resultType: 'wrong',
            scoreToAdd: 0
        });

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            setPracticeCompleted(true);
        }
    };

    const handleAnswerSubmit = async (userAnswer) => {
        if (!currentQuestion) return;

        const threshold = getThresholdByLevel(practiceSettings.level);

        try {
            // Calculate similarity using backend
            const similarityResponse = await questionAPI.calculateSimilarity(userAnswer, currentQuestion.expectedText);
            const similarity = similarityResponse.data.percentage;

            // Determine result type with case-insensitive exact match check
            const normalize = (str) => str.toLowerCase().trim().replace(/[^\w\s]/g, '');
            const isExactMatch = normalize(userAnswer) === normalize(currentQuestion.expectedText);

            let resultType;
            let scoreToAdd = 0;

            if (isExactMatch) {
                resultType = 'correct';
                scoreToAdd = 1; // Full score for exact match
            } else if (similarity >= threshold) { // Use dynamic threshold
                resultType = 'close';
                scoreToAdd = Math.ceil(similarity * similarity / 10000); // This will be 1 for anything >= threshold
            } else {
                resultType = 'wrong';
                scoreToAdd = 0; // No score if below threshold
            }

            // Store the result details (but don't add to score yet)
            setCurrentResult({
                isCorrect: scoreToAdd > 0,
                similarity,
                userAnswer,
                resultType,
                scoreToAdd // Store the score to add later
            });

            setShowResult(true);

        } catch (error) {
            console.error('Error submitting answer:', error);
            // Fallback to local calculation if API fails
            const similarity = calculateSimilarity(userAnswer, currentQuestion.expectedText);

            const normalize = (str) => str.toLowerCase().trim().replace(/[^\w\s]/g, '');
            const isExactMatch = normalize(userAnswer) === normalize(currentQuestion.expectedText);

            let resultType;
            let scoreToAdd = 0;

            if (isExactMatch) {
                resultType = 'correct';
                scoreToAdd = 1;
            } else if (similarity >= threshold) { // Use dynamic threshold in fallback too
                resultType = 'close';
                scoreToAdd = Math.ceil(similarity * similarity / 10000);
            } else {
                resultType = 'wrong';
                scoreToAdd = 0;
            }

            setCurrentResult({
                isCorrect: scoreToAdd > 0,
                similarity,
                userAnswer,
                resultType,
                scoreToAdd
            });

            setShowResult(true);
        }
    };

    const calculateSimilarity = (userInput, expected) => {
        // Normalize both strings: lowercase, trim, remove punctuation
        const normalize = (str) => str.toLowerCase().trim().replace(/[^\w\s]/g, '');

        const user = normalize(userInput);
        const exp = normalize(expected);

        // Exact match gets 100%
        if (user === exp) return 100;

        // Split into words and filter empty strings
        const userWords = user.split(/\s+/).filter(word => word.length > 0);
        const expWords = exp.split(/\s+/).filter(word => word.length > 0);

        if (expWords.length === 0) return 0;
        if (userWords.length === 0) return 0;

        // Count matches in both directions for better accuracy
        let userMatches = 0;
        let expMatches = 0;

        // Count how many user words are in expected
        userWords.forEach(word => {
            if (expWords.includes(word)) userMatches++;
        });

        // Count how many expected words are in user input
        expWords.forEach(word => {
            if (userWords.includes(word)) expMatches++;
        });

        // Calculate similarity as average of both directions
        const userSimilarity = (userMatches / userWords.length) * 100;
        const expSimilarity = (expMatches / expWords.length) * 100;

        // Use the average but give more weight to covering expected content
        const avgSimilarity = (userSimilarity * 0.3 + expSimilarity * 0.7);

        // Bonus for getting most of the content even if some words are missing
        // If we got 80%+ of expected words, give extra points
        if (expSimilarity >= 80) {
            return Math.min(100, Math.round(avgSimilarity + 10));
        }

        return Math.round(avgSimilarity);
    };

    const resetPractice = () => {
        setPracticeStarted(false);
        setPracticeCompleted(false);
        setCurrentQuestionIndex(0);
        setScore(0);
        setQuestions([]);
        setCurrentQuestion(null);
        setShowResult(false);
        setCurrentResult({
            isCorrect: false,
            similarity: 0,
            userAnswer: '',
            resultType: 'wrong',
            scoreToAdd: 0
        });
        setPracticeSettings({ language: '', level: '' });
        setSessionStats({ totalQuestions: 0, correctAnswers: 0, averageAccuracy: 0 });
        setQuestionSimilarities([]); // Reset similarities array
    };

    const handleFinish = async () => {
        // Helper function to determine what level was just completed
        const getCompletedLevel = (newLevel) => {
            if (newLevel === 'Intermediate') return 'Beginner';
            if (newLevel === 'Advanced') return 'Intermediate';
            return 'Advanced'; // If somehow a level beyond Advanced is unlocked
        };

        // Add score from current result when finishing
        if (currentResult.scoreToAdd > 0) {
            setScore(prev => prev + currentResult.scoreToAdd);
            setSessionStats(prev => ({
                ...prev,
                correctAnswers: prev.correctAnswers + 1
            }));
        }

        // Store similarity for the last question
        setQuestionSimilarities(prev => [...prev, currentResult.similarity || 0]);

        // Calculate final score including the current result
        const finalScore = score + (currentResult.scoreToAdd || 0);
        const passingScore = getPassingScoreByLevel(practiceSettings.level);

        // Track completion if user passed
        if (finalScore >= passingScore) {
            try {
                console.log(`Attempting to track speaking practice completion:`, {
                    mode: 'speaking',
                    level: practiceSettings.level,
                    language: practiceSettings.language,
                    score: finalScore,
                    passingScore
                });

                const response = await userAPI.updateCompletion('speaking', practiceSettings.level, practiceSettings.language, finalScore);
                console.log('Speaking practice completion tracked successfully:', response);

                // Update eligible levels if they changed
                if (response.success && response.eligibleLevels) {
                    const previousEligibleLevels = [...eligibleLevels];
                    setEligibleLevels(response.eligibleLevels);

                    // Check if a new level was unlocked
                    const newLevelsUnlocked = response.eligibleLevels.filter(
                        level => !previousEligibleLevels.includes(level)
                    );

                    if (newLevelsUnlocked.length > 0) {
                        // Show popup for the first new level unlocked
                        const newLevel = newLevelsUnlocked[0];
                        const completedLevel = getCompletedLevel(newLevel);

                        window.dispatchEvent(new CustomEvent('levelCompleted', {
                            detail: {
                                level: completedLevel,
                                nextLevel: newLevel
                            }
                        }));
                    }
                }

                // Dispatch progress update event
                window.dispatchEvent(new CustomEvent('progressUpdated'));
            } catch (error) {
                console.error('Error tracking speaking practice completion:', error);
                // Don't block the UI for API errors, just log them
            }
        } else {
            console.log(`Speaking practice not passed - Score: ${finalScore}, Required: ${passingScore}`);
        }

        // Clear the current result to prevent double-adding
        setCurrentResult({
            isCorrect: false,
            similarity: 0,
            userAnswer: '',
            resultType: 'wrong',
            scoreToAdd: 0
        });

        setPracticeCompleted(true);
    };

    const getPassingScoreByLevel = (level) => {
        switch (level) {
            case 'Beginner': return 3.5;
            case 'Intermediate': return 4.0;
            case 'Advanced': return 4.5;
            default: return 3.5;
        }
    };

    const getScoreMessage = (finalScore = score) => {
        const passingScore = getPassingScoreByLevel(practiceSettings.level);
        const level = practiceSettings.level;

        if (finalScore >= 4.8) return {
            message: "Perfect score! Excellent pronunciation! 🎉",
            color: "text-green-600"
        };
        if (finalScore >= passingScore) return {
            message: `Great job! You passed ${level} level! 👏`,
            color: "text-blue-600"
        };
        if (finalScore >= passingScore - 0.5) return {
            message: `Good effort! You need ${passingScore} out of 5 to pass ${level}! 📈`,
            color: "text-yellow-600"
        };
        return {
            message: `Keep practicing! You need ${passingScore} out of 5 to pass ${level}! 💪`,
            color: "text-red-600"
        };
    };

    const calculateSimilarityAccuracy = () => {
        const threshold = getThresholdByLevel(practiceSettings.level);

        // Get all similarities including the current one if it exists
        const allSimilarities = [...questionSimilarities];
        if (currentResult.similarity > 0 && !questionSimilarities.includes(currentResult.similarity)) {
            allSimilarities.push(currentResult.similarity);
        }

        if (allSimilarities.length === 0) return 0;

        // Calculate accuracy using formula: (similarity*similarity/10000) for each question / total questions * 100%
        // Only similarities that meet or exceed threshold contribute to accuracy calculation
        const totalAccuracy = allSimilarities.reduce((sum, similarity) => {
            if (similarity >= threshold) {
                return sum + (similarity * similarity / 10000);
            }
            return sum; // Below threshold contributes 0
        }, 0);

        return Math.round((totalAccuracy / allSimilarities.length) * 100);
    };

    const calculateSimilarityScore = () => {
        const threshold = getThresholdByLevel(practiceSettings.level);

        // Get all similarities including the current one if it exists
        const allSimilarities = [...questionSimilarities];
        if (currentResult.similarity > 0 && !questionSimilarities.includes(currentResult.similarity)) {
            allSimilarities.push(currentResult.similarity);
        }

        if (allSimilarities.length === 0) return 0;

        // Calculate final score using formula: (similarity*similarity/10000) for each question
        // Only similarities that meet or exceed threshold contribute to score
        const totalScore = allSimilarities.reduce((sum, similarity) => {
            if (similarity >= threshold) {
                return sum + (similarity * similarity / 10000);
            }
            return sum; // Below threshold contributes 0
        }, 0);

        return totalScore; // Return raw score with decimal places
    };

    // Show setup form if practice hasn't started
    if (!practiceStarted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <div className="text-center mb-8">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                </svg>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-800 mb-4">
                                Speech Practice Setup
                            </h1>
                            <p className="text-gray-600">
                                Practice pronunciation and speaking skills with interactive audio exercises
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Language *
                                </label>
                                <select
                                    value={practiceSettings.language}
                                    onChange={(e) => handlePracticeSettingsChange('language', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    required
                                >
                                    <option value="">Select a language</option>
                                    {languages.map(lang => (
                                        <option key={lang} value={lang}>
                                            {lang}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Difficulty Level *
                                </label>
                                <select
                                    value={practiceSettings.level}
                                    onChange={(e) => handlePracticeSettingsChange('level', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    required
                                >
                                    <option value="">Select difficulty level</option>
                                    {eligibleLevels.includes('Beginner') && (
                                        <option value="Beginner">Beginner</option>
                                    )}
                                    {eligibleLevels.includes('Intermediate') && (
                                        <option value="Intermediate">Intermediate</option>
                                    )}
                                    {eligibleLevels.includes('Advanced') && (
                                        <option value="Advanced">Advanced</option>
                                    )}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-center pt-6">
                            <button
                                onClick={() => {
                                    if (practiceSettings.language && practiceSettings.level) {
                                        loadAudioQuestions();
                                    }
                                }}
                                disabled={!practiceSettings.language || !practiceSettings.level || loading}
                                className={`px-8 py-3 rounded-lg font-medium transition-colors ${!practiceSettings.language || !practiceSettings.level || loading
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-green-600 text-white hover:bg-green-700'
                                    }`}
                            >
                                {loading ? 'Loading Exercises...' : 'Start Speech Practice'}
                            </button>
                        </div>

                        {error && (
                            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-800 text-center">{error}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Show practice completed state
    if (practiceCompleted) {
        // Use similarity-based calculations for both score and accuracy
        const finalScore = calculateSimilarityScore();
        const { message, color } = getScoreMessage(finalScore);
        const accuracy = calculateSimilarityAccuracy();

        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>

                        <h2 className="text-3xl font-bold text-gray-800 mb-4">Practice Complete!</h2>
                        <p className={`text-xl font-semibold mb-6 ${color}`}>{message}</p>

                        <div className="bg-gray-50 rounded-lg p-6 mb-6">
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div>
                                    <p className="text-2xl font-bold text-green-600">{finalScore.toFixed(1)}</p>
                                    <p className="text-sm text-gray-600">Score</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-blue-600">{questions.length}</p>
                                    <p className="text-sm text-gray-600">Total</p>
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-purple-600">{accuracy}%</p>
                                    <p className="text-sm text-gray-600">Accuracy</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={resetPractice}
                                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors"
                            >
                                Practice Again
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Show current question
    if (currentQuestion) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12">
                <div className="container mx-auto px-4 max-w-4xl">
                    {/* Progress Header */}
                    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <div className="text-right">
                                <h2 className="text-xl font-semibold text-gray-800">
                                    Speech Practice
                                </h2>
                                <p className="text-sm text-gray-600">
                                    {practiceSettings.language} • {practiceSettings.level}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-600">Question</p>
                                <p className="text-xl font-bold text-green-600">
                                    {currentQuestionIndex + 1} / {questions.length}
                                </p>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                                className="bg-green-600 h-3 rounded-full transition-all duration-500"
                                style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                            ></div>
                        </div>

                        <div className="flex justify-between items-center mt-2 text-sm text-gray-600">
                            <span>Progress: {Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}%</span>
                            <span>Score: {score} / {currentQuestionIndex + 1}</span>
                        </div>
                    </div>

                    {/* Audio Question Component */}
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <AudioQuestionComponent
                            question={currentQuestion}
                            onAnswer={handleAnswerSubmit}
                            onSkip={handleSkipQuestion}
                            onNext={handleNextQuestion}
                            onFinish={handleFinish}
                            showResult={showResult}
                            isCorrect={currentResult.isCorrect}
                            resultType={currentResult.resultType}
                            similarity={currentResult.similarity}
                            userAnswer={currentResult.userAnswer}
                            isLastQuestion={currentQuestionIndex === questions.length - 1}
                        />
                    </div>
                </div>
            </div>
        );
    }

    // Loading state
    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 py-12 flex items-center justify-center">
            <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-4"></div>
                <p className="text-gray-600">Loading speaking practice...</p>
            </div>
        </div>
    );
};

export default SpeakingPractice;
