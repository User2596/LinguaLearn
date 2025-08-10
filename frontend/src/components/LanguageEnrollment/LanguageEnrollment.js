import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const LanguageEnrollment = () => {
    const navigate = useNavigate();
    const [enrolledLanguages, setEnrolledLanguages] = useState([]);

    const availableLanguages = [
        { code: 'en', name: 'English', flag: '🇺🇸' },
        { code: 'es', name: 'Spanish', flag: '🇪🇸' },
        { code: 'fr', name: 'French', flag: '🇫🇷' },
        { code: 'ru', name: 'Russian', flag: '🇷🇺' },
        { code: 'de', name: 'German', flag: '🇩🇪' }
    ];

    useEffect(() => {
        // Load enrolled languages from localStorage
        const saved = localStorage.getItem('enrolledLanguages');
        if (saved) {
            setEnrolledLanguages(JSON.parse(saved));
        }
    }, []);

    const handleEnroll = (languageCode) => {
        const updated = [...enrolledLanguages, languageCode];
        setEnrolledLanguages(updated);
        localStorage.setItem('enrolledLanguages', JSON.stringify(updated));
    };

    const handleUnenroll = (languageCode) => {
        const updated = enrolledLanguages.filter(lang => lang !== languageCode);
        setEnrolledLanguages(updated);
        localStorage.setItem('enrolledLanguages', JSON.stringify(updated));
    };

    const isEnrolled = (languageCode) => {
        return enrolledLanguages.includes(languageCode);
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                    Select Languages to Learn
                </h2>

                {/* Learning Languages Enrollment */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableLanguages.map((language) => (
                        <div
                            key={language.code}
                            className="border-2 border-gray-200 rounded-lg p-6 hover:border-blue-300 transition-colors"
                        >
                            <div className="text-center">
                                <div className="text-4xl mb-3">{language.flag}</div>
                                <h3 className="text-xl font-semibold text-gray-800 mb-4">
                                    {language.name}
                                </h3>

                                {isEnrolled(language.code) ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-center text-green-600 mb-2">
                                            <svg
                                                className="w-5 h-5 mr-2"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                            Enrolled
                                        </div>
                                        <button
                                            onClick={() => handleUnenroll(language.code)}
                                            className="w-full px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                                        >
                                            Remove
                                        </button>
                                        <button
                                            onClick={() => navigate(`/quiz?language=${language.code}`)}
                                            className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                                        >
                                            Start Learning
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleEnroll(language.code)}
                                        className="w-full px-6 py-3 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors font-medium"
                                    >
                                        Enroll
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {enrolledLanguages.length > 0 && (
                    <div className="mt-8 p-4 bg-green-50 rounded-lg">
                        <h3 className="text-lg font-semibold text-green-800 mb-2">
                            Enrolled Languages ({enrolledLanguages.length})
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {enrolledLanguages.map((langCode) => {
                                const lang = availableLanguages.find(l => l.code === langCode);
                                return (
                                    <span
                                        key={langCode}
                                        className="inline-flex items-center px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm"
                                    >
                                        {lang?.flag} {lang?.name}
                                    </span>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LanguageEnrollment;
