import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import Home from './pages/Home/Home';
import About from './pages/About/About';
import Quiz from './pages/Quiz/Quiz';
import SpeakingPractice from './pages/SpeakingPractice/SpeakingPractice';
import Progress from './pages/Progress/Progress';
import Profile from './pages/Profile/Profile';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';

function App() {
    return (
        <AuthProvider>
            <Router>
                <Routes>
                    {/* Auth Routes (without Layout) */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Routes with Layout */}
                    <Route path="/*" element={
                        <Layout>
                            <Routes>
                                {/* Public Routes */}
                                <Route path="/" element={<Home />} />
                                <Route path="/about" element={<About />} />

                                {/* Protected Routes */}
                                <Route path="/dashboard" element={
                                    <ProtectedRoute>
                                        <Dashboard />
                                    </ProtectedRoute>
                                } />
                                <Route path="/quiz" element={
                                    <ProtectedRoute>
                                        <Quiz />
                                    </ProtectedRoute>
                                } />
                                <Route path="/quiz/:language" element={
                                    <ProtectedRoute>
                                        <Quiz />
                                    </ProtectedRoute>
                                } />
                                <Route path="/speaking-practice" element={
                                    <ProtectedRoute>
                                        <SpeakingPractice />
                                    </ProtectedRoute>
                                } />
                                <Route path="/progress" element={
                                    <ProtectedRoute>
                                        <Progress />
                                    </ProtectedRoute>
                                } />
                                <Route path="/profile" element={
                                    <ProtectedRoute>
                                        <Profile />
                                    </ProtectedRoute>
                                } />
                            </Routes>
                        </Layout>
                    } />
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;
