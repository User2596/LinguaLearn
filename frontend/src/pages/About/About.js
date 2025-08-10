import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-success-50">
            <div className="container mx-auto px-4 py-16">
                {/* Hero Section */}
                <section className="text-center mb-16">
                    <div className="inline-flex items-center space-x-2 mb-8">
                        <span className="text-6xl">🌍</span>
                        <h1 className="text-5xl font-bold text-gray-900">LinguaLearn</h1>
                    </div>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                        A modern, effective, and minimalist language learning experience designed to help you
                        master new languages through gamification, interactive exercises, and real-time feedback.
                    </p>
                </section>

                {/* Mission Section */}
                <section className="mb-16">
                    <div className="card max-w-4xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
                            Our Mission
                        </h2>
                        <p className="text-lg text-gray-700 leading-relaxed mb-6">
                            We believe that language learning should be engaging, accessible, and effective.
                            Our platform combines proven learning methods with modern technology to create
                            an experience that emphasizes usability over visual complexity and follows the
                            KISS principle: Keep It Simple, Straightforward.
                        </p>
                        <p className="text-lg text-gray-700 leading-relaxed">
                            Whether you're a beginner starting your first foreign language or an advanced
                            learner perfecting your skills, LinguaLearn provides the tools and motivation
                            you need to succeed.
                        </p>
                    </div>
                </section>

                {/* Key Features Section */}
                <section className="mb-16">
                    <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
                        What Makes Us Different
                    </h2>
                    <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Gamification */}
                        <div className="card text-center">
                            <div className="text-4xl mb-4">🎮</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                Gamified Learning
                            </h3>
                            <p className="text-gray-600">
                                Earn badges, track streaks, and level up as you progress.
                                Our gamification system keeps you motivated and engaged
                                throughout your learning journey.
                            </p>
                        </div>

                        {/* Interactive Quizzes */}
                        <div className="card text-center">
                            <div className="text-4xl mb-4">🧠</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                Interactive Exercises
                            </h3>
                            <p className="text-gray-600">
                                Vocabulary quizzes, grammar challenges, and comprehension tests
                                tailored to your level. Learn through engaging, bite-sized lessons.
                            </p>
                        </div>

                        {/* Minimalist Design */}
                        <div className="card text-center">
                            <div className="text-4xl mb-4">✨</div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                Clean, Focused UI
                            </h3>
                            <p className="text-gray-600">
                                No distractions, no clutter. Our minimalist design helps you
                                focus on what matters most: learning. Every element serves
                                a purpose.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Technology Stack */}
                <section className="mb-16">
                    <div className="card max-w-4xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">
                            Built with Modern Technology
                        </h2>
                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-4">Frontend</h3>
                                <ul className="space-y-2 text-gray-700">
                                    <li>• React.js for dynamic user interfaces</li>
                                    <li>• Tailwind CSS for responsive design</li>
                                    <li>• Minimalist UI principles</li>
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-4">Backend</h3>
                                <ul className="space-y-2 text-gray-700">
                                    <li>• Node.js + Express REST API</li>
                                    <li>• MongoDB for scalable data storage</li>
                                    <li>• Progressive Web App capabilities</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Call to Action */}
                <section className="text-center">
                    <div className="card max-w-2xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            Ready to Start Learning?
                        </h2>
                        <p className="text-lg text-gray-600 mb-8">
                            Join thousands of learners who are already mastering new languages
                            with our effective, gamified approach.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/register" className="btn-primary text-lg px-8 py-3">
                                Get Started Free
                            </Link>
                            <Link to="/" className="btn-secondary text-lg px-8 py-3">
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default About;
