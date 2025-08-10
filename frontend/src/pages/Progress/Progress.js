import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const Progress = () => {
    const [achievements, setAchievements] = useState([]);
    const [languageProgress, setLanguageProgress] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log('🎯 Progress component mounted, initial data fetch');
        fetchUserData();

        // Listen for progress updates
        const handleProgressUpdate = () => {
            console.log('🔄 Progress update event received in Progress component, refreshing data...');
            fetchUserData();
        };

        // Listen for focus events to refresh data when returning to the page
        const handleFocus = () => {
            console.log('👁️ Window focused in Progress component, refreshing data...');
            fetchUserData();
        };

        console.log('🎯 Setting up progress update listeners in Progress component');
        window.addEventListener('progressUpdated', handleProgressUpdate);
        window.addEventListener('focus', handleFocus);

        return () => {
            console.log('🧹 Cleaning up progress update listeners');
            window.removeEventListener('progressUpdated', handleProgressUpdate);
            window.removeEventListener('focus', handleFocus);
        };
    }, []);

    const fetchUserData = async () => {
        try {
            console.log('📡 Fetching progress data from API...');
            const response = await api.get('/users/achievements');
            if (response.data.success) {
                console.log('✅ Progress data received:', {
                    achievements: response.data.achievements,
                    languageProgress: response.data.languageProgress
                });
                setAchievements(response.data.achievements);
                setLanguageProgress(response.data.languageProgress);
            } else {
                console.error('❌ API returned success: false');
            }
        } catch (error) {
            console.error('❌ Error fetching user data:', error);
        } finally {
            setLoading(false);
        }
    };

    const LanguageProgressCard = ({ language }) => {
        const progress = calculateProgress(language.completion);

        return (
            <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow mb-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">{language.language}</h3>
                    <span className="text-sm text-gray-500">Level: {language.level}</span>
                </div>

                <div className="mt-4 pt-4 border-t">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Overall Progress</span>
                        <span className="text-sm font-medium">{progress.completed}/6</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mt-2 flex">
                        <div
                            className="bg-green-500 h-3 rounded-l-full transition-all duration-300"
                            style={{ width: `${(progress.quizCompleted / 6) * 100}%` }}
                        ></div>
                        <div
                            className="bg-blue-500 h-3 rounded-r-full transition-all duration-300"
                            style={{ width: `${(progress.speakingCompleted / 6) * 100}%` }}
                        ></div>
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>Quiz: {progress.quizCompleted}/3</span>
                        <span>Speaking: {progress.speakingCompleted}/3</span>
                    </div>
                </div>
            </div>
        );
    };

    const calculateProgress = (completion) => {
        let quizCompleted = 0;
        let speakingCompleted = 0;

        if (completion.beginner.quiz) quizCompleted++;
        if (completion.intermediate.quiz) quizCompleted++;
        if (completion.advanced.quiz) quizCompleted++;

        if (completion.beginner.speech) speakingCompleted++;
        if (completion.intermediate.speech) speakingCompleted++;
        if (completion.advanced.speech) speakingCompleted++;

        return {
            quizCompleted,
            speakingCompleted,
            completed: quizCompleted + speakingCompleted
        };
    };

    const AchievementBadge = ({ achievement }) => {
        return (
            <div className={`relative p-6 rounded-xl border-2 transition-all duration-200 ${achievement.achieved
                ? 'border-yellow-300 bg-yellow-50 shadow-md hover:shadow-lg'
                : 'border-gray-200 bg-gray-50 opacity-60'
                }`}>
                <div className="text-center">
                    <div className={`text-4xl mb-2 ${achievement.achieved ? 'grayscale-0' : 'grayscale'}`}>
                        {achievement.icon}
                    </div>
                    <h3 className={`font-bold mb-1 ${achievement.achieved ? 'text-gray-900' : 'text-gray-500'}`}>
                        {achievement.name}
                    </h3>
                    <p className={`text-sm mb-2 ${achievement.achieved ? 'text-gray-600' : 'text-gray-400'}`}>
                        {achievement.description}
                    </p>
                    {achievement.progress && (
                        <div className={`text-xs font-medium ${achievement.achieved ? 'text-green-600' : 'text-gray-500'}`}>
                            {achievement.progress}
                        </div>
                    )}
                </div>
                {achievement.achieved && (
                    <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                        ✓
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading your progress...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Learning Progress</h1>
                    <p className="text-gray-600">Track your achievements and language mastery</p>
                </div>

                <div className="mb-12">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Achievements</h2>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {achievements.map((achievement, index) => (
                            <AchievementBadge key={achievement.id || index} achievement={achievement} />
                        ))}
                    </div>
                </div>

                <div className="mb-12">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Your Languages</h2>
                        <div className="text-sm text-gray-600">
                            <span className="inline-flex items-center space-x-2">
                                <div className="w-4 h-4 bg-green-100 border border-green-500 rounded"></div>
                                <span>Quiz</span>
                            </span>
                            <span className="inline-flex items-center space-x-2 ml-4">
                                <div className="w-4 h-4 bg-blue-100 border border-blue-500 rounded"></div>
                                <span>Speech</span>
                            </span>
                        </div>
                    </div>

                    {languageProgress.length > 0 ? (
                        <div className="space-y-4">
                            {languageProgress.map((language, index) => (
                                <LanguageProgressCard key={index} language={language} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-white rounded-xl shadow-md p-8 text-center">
                            <div className="text-gray-400 mb-4">
                                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Languages Yet</h3>
                            <p className="text-gray-600 mb-6">Start your language learning journey by taking your first quiz!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Progress;
