import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// Level completion popup component
const LevelCompletionPopup = ({ isOpen, level, nextLevel, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md mx-4 text-center transform animate-pulse">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Congratulations!
                </h2>
                <p className="text-gray-600 mb-4">
                    You've completed the <span className="font-semibold text-green-600">{level}</span> level!
                </p>
                {nextLevel && (
                    <p className="text-gray-700 mb-6">
                        You can now access <span className="font-semibold text-blue-600">{nextLevel}</span> level content!
                    </p>
                )}
                <button
                    onClick={onClose}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors"
                >
                    Continue Learning
                </button>
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { user } = useAuth();
    const [userStats, setUserStats] = useState({
        currentStreak: 0,
        languageCount: 0
    });
    const [showLevelPopup, setShowLevelPopup] = useState(false);
    const [completedLevel, setCompletedLevel] = useState('');
    const [nextLevel, setNextLevel] = useState('');

    useEffect(() => {
        fetchUserStats();

        // Listen for level completion events
        const handleLevelCompletion = (event) => {
            const { level, nextLevel: next } = event.detail;
            setCompletedLevel(level);
            setNextLevel(next);
            setShowLevelPopup(true);
        };

        window.addEventListener('levelCompleted', handleLevelCompletion);
        return () => window.removeEventListener('levelCompleted', handleLevelCompletion);
    }, []);

    // Update stats when user object changes (e.g., after login)
    useEffect(() => {
        if (user) {
            setUserStats({
                currentStreak: user.streak || 0,
                languageCount: user.languages?.length || 0
            });
        }
    }, [user]);

    const fetchUserStats = async () => {
        try {
            const response = await api.get('/users/profile');
            if (response.data.success) {
                const userData = response.data.user;
                setUserStats({
                    currentStreak: userData.streak || 0,
                    languageCount: userData.languages?.length || 0
                });
            }
        } catch (error) {
            console.error('Error fetching user stats:', error);
        }
    };

    const quickActions = [
        {
            title: 'Take Quiz',
            description: 'Test your knowledge with interactive quizzes',
            icon: '🧠',
            link: '/quiz',
            color: 'bg-blue-500 hover:bg-blue-600'
        },
        {
            title: 'Practice Speech',
            description: 'Improve your pronunciation and speaking skills',
            icon: '🎤',
            link: '/speaking-practice',
            color: 'bg-green-500 hover:bg-green-600'
        },
        {
            title: 'View Progress',
            description: 'Track your learning journey and achievements',
            icon: '📊',
            link: '/progress',
            color: 'bg-purple-500 hover:bg-purple-600'
        }
    ];

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
                {/* Welcome Section */}
                <div className="bg-gradient-to-r from-blue-400 to-green-400 rounded-2xl text-white p-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white">
                                <img
                                    src={user?.profile?.avatar || '/default-avatar.jpg'}
                                    alt="Profile"
                                    className="w-16 h-16 rounded-full object-cover"
                                    onError={(e) => {
                                        e.target.src = '/default-avatar.jpg';
                                    }}
                                />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold mb-2">
                                    {getGreeting()}, {user?.name}! 👋
                                </h1>
                                <p className="text-blue-100 text-lg">
                                    Welcome to your language learning journey!
                                </p>
                            </div>
                        </div>
                        <div className="text-6xl opacity-20">
                            🌍
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-700 mb-1">Current Streak</h3>
                                <p className="text-gray-500 text-sm">Days of continuous learning</p>
                            </div>
                            <div className="text-3xl">🔥</div>
                        </div>
                        <div className="mt-4">
                            <div className="text-4xl font-bold text-orange-600">
                                {userStats.currentStreak}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                                {userStats.currentStreak === 1 ? 'day' : 'days'}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-700 mb-1">Best Streak</h3>
                                <p className="text-gray-500 text-sm">Longest streak achieved</p>
                            </div>
                            <div className="text-3xl">🏆</div>
                        </div>
                        <div className="mt-4">
                            <div className="text-4xl font-bold text-purple-600">
                                {user?.highestStreak || 0}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                                {user?.highestStreak === 1 ? 'day' : 'days'}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-700 mb-1">Languages Learning</h3>
                                <p className="text-gray-500 text-sm">Active language studies</p>
                            </div>
                            <div className="text-3xl">🌐</div>
                        </div>
                        <div className="mt-4">
                            <div className="text-4xl font-bold text-green-600">
                                {userStats.languageCount}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                                {userStats.languageCount === 1 ? 'language' : 'languages'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {quickActions.map((action, index) => (
                            <Link
                                key={index}
                                to={action.link}
                                className={`block p-6 rounded-xl text-white transform transition-all duration-200 hover:scale-105 ${action.color}`}
                            >
                                <div className="text-4xl mb-4">{action.icon}</div>
                                <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
                                <p className="text-sm opacity-90">{action.description}</p>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Continue Learning */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-8 text-center border">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                        Continue Learning
                    </h2>
                    <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                        Keep building your language skills with our interactive lessons and practice sessions.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/quiz" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors text-lg">
                            Take Quiz
                        </Link>
                        <Link to="/speaking-practice" className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-8 rounded-lg transition-colors text-lg">
                            Practice Speech
                        </Link>
                    </div>
                </div>
            </div>

            {/* Level Completion Popup */}
            <LevelCompletionPopup
                isOpen={showLevelPopup}
                level={completedLevel}
                nextLevel={nextLevel}
                onClose={() => setShowLevelPopup(false)}
            />
        </div>
    );
};

export default Dashboard;
