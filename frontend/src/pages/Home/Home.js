import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    // Redirect signed-in users to dashboard
    useEffect(() => {
        if (user) {
            navigate('/dashboard');
        }
    }, [user, navigate]);
    const features = [
        {
            icon: '🧠',
            title: 'Interactive Quizzes',
            description: 'Test your vocabulary and grammar with engaging quizzes tailored to your level.',
            action: 'Take Quiz',
            link: '/quiz',
            color: 'success'
        },
        {
            icon: '🎤',
            title: 'Speech Practice',
            description: 'Improve your pronunciation and speaking confidence with AI-powered feedback.',
            action: 'Practice Speaking',
            link: '/speaking-practice',
            color: 'primary'
        },
        {
            icon: '📊',
            title: 'Progress Tracking',
            description: 'Monitor your learning journey with detailed analytics and achievements.',
            action: 'View Progress',
            link: '/progress',
            color: 'purple'
        }
    ];

    const stats = [
        { number: '1,000+', label: 'Vocabulary Words' },
        { number: '50+', label: 'Grammar Rules' },
        { number: '10+', label: 'Languages' },
        { number: '95%', label: 'Success Rate' }
    ];

    return (
        <div className="animate-fade-in">
            {/* Hero Section */}
            <section className="text-center py-12 md:py-20">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                        Master Languages
                        <span className="text-primary-600 block">with LinguaLearn</span>
                    </h1>
                    <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
                        Learn faster and smarter with our gamified language learning platform. Practice speaking, take quizzes, and track your progress.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/register" className="btn-primary text-lg px-8 py-3">
                            Get Started
                        </Link>
                        <Link to="/about" className="btn-secondary text-lg px-8 py-3">
                            Learn More
                        </Link>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-white rounded-2xl shadow-sm mb-16">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <div key={index} className="text-center">
                            <div className="text-3xl md:text-4xl font-bold text-primary-600 mb-2">
                                {stat.number}
                            </div>
                            <div className="text-sm text-gray-600">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section className="py-12">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Everything You Need to Learn
                    </h2>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Our platform combines proven learning methods with modern technology
                        to create an effective and enjoyable experience.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div key={index} className="card text-center hover:shadow-lg transition-all duration-300 animate-slide-up">
                            <div className="text-4xl mb-4">{feature.icon}</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 mb-6">
                                {feature.description}
                            </p>
                            <Link
                                to={feature.link}
                                className={`${feature.color === 'primary' ? 'btn-primary' :
                                    feature.color === 'success' ? 'btn-success' :
                                        feature.color === 'warning' ? 'btn-warning' :
                                            feature.color === 'purple' ? 'btn-purple' :
                                                'btn-secondary'
                                    } w-full ${feature.link === '#' ? 'opacity-50 cursor-not-allowed' : ''
                                    }`}
                                onClick={feature.link === '#' ? (e) => e.preventDefault() : undefined}
                            >
                                {feature.action}
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            {/* Call to Action */}
            <section className="py-16 text-center bg-gradient-to-r from-primary-50 to-primary-100 rounded-2xl mt-16">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        Ready to Start Your Language Journey?
                    </h2>
                    <p className="text-lg text-gray-600 mb-8">
                        Join thousands of learners who are already improving their language skills
                        with our innovative platform.
                    </p>
                    <Link to="/register" className="btn-primary text-lg px-8 py-3">
                        Get Started
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;
