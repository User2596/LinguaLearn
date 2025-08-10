import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Layout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuth();
    const [showUserMenu, setShowUserMenu] = useState(false);

    const publicNavItems = [
    ];

    const authenticatedNavItems = [];
    const navItems = isAuthenticated ? authenticatedNavItems : publicNavItems;

    const isActive = (path) => {
        if (path === '/' && location.pathname !== '/') {
            return false;
        }
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error('Logout error:', error);
        }
        setShowUserMenu(false);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <Link to="/" className="flex items-center space-x-2">
                                <span className="text-2xl">🌍</span>
                                <span className="text-xl font-semibold text-gray-900">
                                    LinguaLearn
                                </span>
                            </Link>
                        </div>

                        {!isAuthenticated && (
                            <nav className="hidden md:flex space-x-8">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${isActive(item.path)
                                            ? 'bg-primary-100 text-primary-700'
                                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                                            }`}
                                    >
                                        <span className="text-lg">{item.icon}</span>
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </nav>
                        )}

                        <div className="flex items-center space-x-4">
                            {isAuthenticated ? (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowUserMenu(!showUserMenu)}
                                        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="w-8 h-8 rounded-full overflow-hidden border border-gray-300">
                                            <img
                                                src={user?.profile?.avatar || '/default-avatar.jpg'}
                                                alt="Profile"
                                                className="w-8 h-8 object-cover"
                                                onError={(e) => {
                                                    e.target.src = '/default-avatar.jpg';
                                                }}
                                            />
                                        </div>
                                        <span className="hidden md:block text-sm font-medium text-gray-700">
                                            {user?.profile?.name || user?.name}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {showUserMenu && (
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                                            <div className="px-4 py-2 border-b border-gray-100">
                                                <p className="text-sm font-medium text-gray-900">{user?.profile?.name || user?.name}</p>
                                                <p className="text-xs text-gray-500">{user?.email}</p>
                                            </div>
                                            <Link
                                                to="/profile"
                                                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                                onClick={() => setShowUserMenu(false)}
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <span>👤</span>
                                                    <span>Profile</span>
                                                </div>
                                            </Link>
                                            <hr className="my-2" />
                                            <button
                                                onClick={handleLogout}
                                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                            >
                                                <div className="flex items-center space-x-2">
                                                    <span>🚪</span>
                                                    <span>Logout</span>
                                                </div>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center space-x-3">
                                    <Link
                                        to="/login"
                                        className="text-gray-600 hover:text-gray-900 font-medium"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="btn-primary"
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {!isAuthenticated && (
                    <div className="md:hidden border-t border-gray-200">
                        <div className="px-4 py-2">
                            <nav className="flex justify-around">
                                {navItems.map((item) => (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex flex-col items-center py-2 px-3 rounded-lg text-xs font-medium transition-colors duration-200 ${isActive(item.path)
                                            ? 'bg-primary-100 text-primary-700'
                                            : 'text-gray-600 hover:text-gray-900'
                                            }`}
                                    >
                                        <span className="text-lg mb-1">{item.icon}</span>
                                        <span>{item.label}</span>
                                    </Link>
                                ))}
                            </nav>
                        </div>
                    </div>
                )}
            </header>

            {showUserMenu && (
                <div
                    className="fixed inset-0 z-30"
                    onClick={() => {
                        setShowUserMenu(false);
                    }}
                ></div>
            )}

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>

            <footer className="bg-white border-t border-gray-200 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-sm text-gray-500">
                        <p>&copy; 2025 LinguaLearn. Made with ❤️ for language learners.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
