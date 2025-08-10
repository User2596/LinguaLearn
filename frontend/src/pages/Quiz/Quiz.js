import React, { useState, useEffect } from 'react';
import { questionAPI } from '../../services/questionAPI';
import { userAPI } from '../../services/userAPI';

const Quiz = () => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quizSettings, setQuizSettings] = useState({
        language: '',
        level: ''
    });
    const [languages, setLanguages] = useState([]);
    const [eligibleLevels, setEligibleLevels] = useState(['Beginner']); // Default to Beginner for new users
    const [startTime, setStartTime] = useState(null);

    // Load languages on component mount
    useEffect(() => {
        loadLanguages();
    }, []);

    // Timer countdown effect
    useEffect(() => {
        if (questions.length > 0 && !quizCompleted && !showResult && timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prevTime => {
                    if (prevTime <= 1) {
                        // Time's up, auto-submit answer
                        handleNextQuestion();
                        return 30; // Reset for next question
                    }
                    return prevTime - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [questions.length, quizCompleted, showResult, currentQuestionIndex]);

    // Removed auto-loading of questions when settings change
    // Now questions will only load when "Start Quiz" button is clicked

    const loadLanguages = async () => {
        // For now, always use fallback languages to ensure dropdown works
        console.log('Setting fallback languages directly');
        setLanguages(['Spanish', 'French', 'German', 'English', 'Russian']);

        // Load user's eligible levels
        try {
            const response = await userAPI.getEligibleLevels(quizSettings.language || 'Spanish');
            if (response.success) {
                setEligibleLevels(response.eligibleLevels);
            }
        } catch (error) {
            console.error('Error loading eligible levels:', error);
            // Keep default ['Beginner'] if API fails
        }

        setLoading(false);

        // Attempt API call in background for debugging
        try {
            console.log('Loading languages from API...');
            const languagesRes = await questionAPI.getLanguages();
            console.log('Languages API response:', languagesRes);
        } catch (error) {
            console.error('Error loading languages from API:', error);
        }
    };

    const createLanguageEntry = async (language, level) => {
        try {
            console.log(`🌍 Creating language entry for ${language} at ${level} level`);
            const response = await userAPI.createLanguageEntry(language, level);
            console.log('Language entry created successfully:', response);
            return response;
        } catch (error) {
            console.error('Error creating language entry:', error);
            // Don't block quiz start if language creation fails
            return null;
        }
    };

    const loadQuestions = async () => {
        if (!quizSettings.language || !quizSettings.level) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Create language entry if it doesn't exist (especially for Beginner level)
            if (quizSettings.level === 'Beginner') {
                await createLanguageEntry(quizSettings.language, quizSettings.level);
            }

            console.log('Loading questions with settings:', quizSettings);
            const params = {
                language: quizSettings.language,
                level: quizSettings.level,
                limit: 10,
                random: true
            };

            console.log('Fetching text questions with params:', params);
            const response = await questionAPI.getTextQuestions(params);

            console.log('Questions response:', response);

            if (response.data && response.data.length > 0) {
                setQuestions(response.data);
                setCurrentQuestionIndex(0);
                setScore(0);
                setShowResult(false);
                setQuizCompleted(false);
                setTimeLeft(30);
                setStartTime(Date.now());
                console.log('Questions loaded successfully:', response.data.length);
            } else {
                setError(`No ${quizSettings.level} level questions found for ${quizSettings.language}. Try a different level.`);
                console.log('No questions found for criteria:', params);
            }
        } catch (error) {
            console.error('Error loading questions:', error);
            setError('Failed to load questions. Please try again.');
        }
        setLoading(false);
    };

    const handleQuizSettingsChange = async (field, value) => {
        setQuizSettings(prev => ({
            ...prev,
            [field]: value
        }));

        // If language changed, refresh eligible levels
        if (field === 'language' && value) {
            try {
                console.log(`🌍 Language changed to ${value}, refreshing eligible levels...`);
                const response = await userAPI.getEligibleLevels(value);
                if (response.success) {
                    console.log(`✅ Updated eligible levels for ${value}:`, response.eligibleLevels);
                    setEligibleLevels(response.eligibleLevels);
                    // Reset level selection if current level is no longer eligible
                    if (quizSettings.level && !response.eligibleLevels.includes(quizSettings.level)) {
                        setQuizSettings(prev => ({
                            ...prev,
                            level: ''
                        }));
                    }
                }
            } catch (error) {
                console.error('Error loading eligible levels for language:', value, error);
            }
        }
    };

    const currentQuestion = questions[currentQuestionIndex];

    const handleAnswerSelect = (answerIndex) => {
        setSelectedAnswer(answerIndex);
    };

    const handleSubmitAnswer = async () => {
        if (!currentQuestion || selectedAnswer === null) return;

        const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
        if (isCorrect) {
            setScore(score + 1);
        }

        try {
            const timeSpent = Math.round((Date.now() - startTime) / 1000);
            await questionAPI.submitTextAnswer(
                currentQuestion._id,
                selectedAnswer,
                timeSpent
            );
        } catch (error) {
            console.error('Error submitting answer:', error);
        }

        setShowResult(true);
    };

    const handleNextQuestion = () => {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setSelectedAnswer(null);
        setShowResult(false);
        setTimeLeft(30);
        setStartTime(Date.now());
    };

    const handleFinishQuiz = async () => {
        console.log('🎯 FINISH QUIZ CALLED - THIS SHOULD APPEAR IN CONSOLE');

        // Helper function to determine what level was just completed
        const getCompletedLevel = (newLevel) => {
            if (newLevel === 'Intermediate') return 'Beginner';
            if (newLevel === 'Advanced') return 'Intermediate';
            return 'Advanced'; // If somehow a level beyond Advanced is unlocked
        };

        // Calculate final score and check if user passed
        const finalQuizScore = calculateQuizScore();
        const passingScore = getPassingScoreByLevel(quizSettings.level);

        console.log(`Quiz completion details:`, {
            totalQuestions: questions.length,
            correctAnswers: score,
            percentage: (score / questions.length) * 100,
            finalQuizScore,
            passingScore,
            level: quizSettings.level,
            language: quizSettings.language
        });

        // Track completion if user passed
        if (finalQuizScore >= passingScore) {
            try {
                console.log(`Attempting to track quiz completion:`, {
                    mode: 'quiz',
                    level: quizSettings.level,
                    language: quizSettings.language,
                    score: finalQuizScore,
                    passingScore
                });

                const response = await userAPI.updateCompletion('quiz', quizSettings.level, quizSettings.language, finalQuizScore);
                console.log('Quiz completion tracked successfully:', response);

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
                console.log('🚀 Dispatching progressUpdated event');
                const event = new CustomEvent('progressUpdated');
                const dispatched = window.dispatchEvent(event);
                console.log('📡 Event dispatched successfully:', dispatched);

                // Also try a delayed dispatch
                setTimeout(() => {
                    console.log('⏰ Dispatching delayed progressUpdated event');
                    window.dispatchEvent(new CustomEvent('progressUpdated'));
                }, 1000);
                console.log('📡 Event dispatched successfully');
            } catch (error) {
                console.error('Error tracking quiz completion:', error);
                // Don't block the UI for API errors, just log them
            }
        } else {
            console.log(`Quiz not passed - Score: ${finalQuizScore}, Required: ${passingScore}`);
        }

        setQuizCompleted(true);
    };

    const resetQuiz = () => {
        setCurrentQuestionIndex(0);
        setSelectedAnswer(null);
        setScore(0);
        setShowResult(false);
        setQuizCompleted(false);
        setTimeLeft(30);
        setQuestions([]);
        setQuizSettings({ language: '', level: '' });
        setStartTime(null);
    };

    const getScoreMessage = () => {
        const percentage = (score / questions.length) * 100;
        if (percentage >= 80) return { message: "Excellent! 🎉", color: "success" };
        if (percentage >= 60) return { message: "Good job! 👍", color: "primary" };
        if (percentage >= 40) return { message: "Keep practicing! 💪", color: "warning" };
        return { message: "More practice needed 📚", color: "danger" };
    };

    const getPassingScoreByLevel = (level) => {
        switch (level) {
            case 'Beginner': return 3.5;
            case 'Intermediate': return 4.0;
            case 'Advanced': return 4.5;
            default: return 3.5;
        }
    };

    const calculateQuizScore = () => {
        // Convert quiz score (out of total questions) to 5-point scale
        const percentage = (score / questions.length) * 100;
        return (percentage / 100) * 5; // Convert to 5-point scale
    };

    // Show loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading quiz...</p>
                </div>
            </div>
        );
    }

    // Show quiz setup if no questions loaded yet
    if (questions.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 py-12">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <h1 className="text-3xl font-bold text-center text-gray-800 mb-4">
                            Text Quiz Setup
                        </h1>
                        <p className="text-center text-gray-600 mb-8">
                            Practice reading comprehension, vocabulary, and grammar
                        </p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Language *
                                </label>
                                <select
                                    value={quizSettings.language}
                                    onChange={(e) => handleQuizSettingsChange('language', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                                    value={quizSettings.level}
                                    onChange={(e) => handleQuizSettingsChange('level', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                                    if (quizSettings.language && quizSettings.level) {
                                        loadQuestions();
                                    }
                                }}
                                disabled={!quizSettings.language || !quizSettings.level || loading}
                                className={`px-8 py-3 rounded-lg font-medium transition-colors ${!quizSettings.language || !quizSettings.level || loading
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                    }`}
                            >
                                {loading ? 'Loading Questions...' : 'Start Quiz'}
                            </button>
                        </div>                        {error && (
                            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-red-800 text-center">{error}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Quiz completed state
    if (quizCompleted) {
        const { message, color } = getScoreMessage();
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg p-8 text-center">
                    <h2 className="text-3xl font-bold text-gray-800 mb-4">Quiz Complete!</h2>
                    <div className="mb-6">
                        <div className="text-6xl mb-4">{score}</div>
                        <div className="text-2xl text-gray-600">out of {questions.length}</div>
                        <div className="text-lg text-gray-500 mt-2">
                            ({Math.round((score / questions.length) * 100)}%)
                        </div>
                    </div>
                    <div className={`text-xl font-medium mb-6 text-${color}`}>
                        {message}
                    </div>
                    <div className="space-x-4">
                        <button
                            onClick={resetQuiz}
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Take Another Quiz
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Quiz questions display
    if (questions.length > 0) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div className="text-sm text-gray-600">
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </div>
                        <div className="text-sm text-gray-600">
                            Time: {timeLeft}s
                        </div>
                        <div className="text-sm text-gray-600">
                            Score: {score}/{questions.length}
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
                        <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
                        ></div>
                    </div>

                    {/* Question */}
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-800">
                                {quizSettings.language} - {quizSettings.level}
                            </h3>
                            <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                                {currentQuestion.category}
                            </span>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg mb-6">
                            <p className="text-lg text-gray-800">{currentQuestion.question}</p>
                        </div>

                        {/* Options */}
                        <div className="space-y-3">
                            {currentQuestion.options.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleAnswerSelect(index)}
                                    disabled={showResult}
                                    className={`w-full text-left p-4 rounded-lg border transition-colors ${selectedAnswer === index
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                        } ${showResult ? 'cursor-not-allowed' : 'hover:bg-gray-50'}`}
                                >
                                    <span className="font-medium mr-3">
                                        {String.fromCharCode(65 + index)}.
                                    </span>
                                    {option}
                                </button>
                            ))}
                        </div>

                        {/* Submit button */}
                        {!showResult && (
                            <div className="text-center mt-6">
                                <button
                                    onClick={handleSubmitAnswer}
                                    disabled={selectedAnswer === null}
                                    className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
                                >
                                    Submit Answer
                                </button>
                            </div>
                        )}

                        {/* Result display */}
                        {showResult && (
                            <div className="mt-6 space-y-4">
                                {/* Result feedback */}
                                <div className={`p-4 rounded-lg text-center ${selectedAnswer === currentQuestion.correctAnswer
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                    }`}>
                                    <p className="font-medium">
                                        {selectedAnswer === currentQuestion.correctAnswer ? '🎉 Correct!' : '❌ Wrong!'}
                                    </p>
                                    {selectedAnswer !== currentQuestion.correctAnswer && (
                                        <p className="text-sm mt-2">
                                            The correct answer was: <strong>{currentQuestion.options[currentQuestion.correctAnswer]}</strong>
                                        </p>
                                    )}
                                    {currentQuestion.explanation && (
                                        <p className="text-sm mt-2">
                                            💡 {currentQuestion.explanation}
                                        </p>
                                    )}
                                </div>

                                {/* Action buttons - both green */}
                                <div className="text-center">
                                    {currentQuestionIndex < questions.length - 1 ? (
                                        <button
                                            onClick={handleNextQuestion}
                                            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium shadow-md"
                                        >
                                            Next Question →
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleFinishQuiz}
                                            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium shadow-md"
                                        >
                                            🎯 Finish Quiz
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return null;
};

export default Quiz;
