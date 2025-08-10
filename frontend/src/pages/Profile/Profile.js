import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/userAPI';
import api from '../../services/api';

const Profile = () => {
    const { user, updateUserLocal } = useAuth();
    const fileInputRef = useRef(null);
    const [profileImage, setProfileImage] = useState(null);
    const [editingField, setEditingField] = useState(''); // 'name', 'email', or 'password'
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        bio: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || '',
                email: user.email || '',
                bio: user.profile?.bio || ''
            }));
        }
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check file type
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
            if (!allowedTypes.includes(file.type)) {
                return;
            }

            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                setProfileImage(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUpdateField = async (field) => {
        setLoading(true);
        setError('');
        setMessage('');

        try {
            let updateData = {};

            if (field === 'name') {
                updateData.name = formData.name;
            } else if (field === 'bio') {
                updateData.bio = formData.bio;
            }

            if (profileImage) {
                updateData.avatar = profileImage;
            }

            console.log('🔄 Starting profile update for field:', field);
            console.log('📝 Update data:', updateData);

            const response = await userAPI.updateProfile(updateData);
            console.log('✅ Profile update response:', response);

            if (response.success) {
                setMessage('Profile updated successfully!');
                setEditingField('');

                // Update user context with new data locally (no API call)
                updateUserLocal(response.user);

                // Clear image after upload
                setProfileImage(null);
            } else {
                setError(response.message || `Failed to update ${field}`);
            }
        } catch (error) {
            console.error('❌ Profile update error:', error);
            console.error('❌ Error response:', error.response);
            console.error('❌ Error request:', error.request);
            console.error('❌ Error config:', error.config);
            setError(error.response?.data?.message || `Failed to update ${field}`);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async () => {
        setLoading(true);
        setError('');
        setMessage('');

        try {
            // Validate password fields
            if (!formData.currentPassword) {
                setError('Current password is required');
                return;
            }
            if (!formData.newPassword) {
                setError('New password is required');
                return;
            }
            if (formData.newPassword !== formData.confirmPassword) {
                setError('New passwords do not match');
                return;
            }
            if (formData.newPassword.length < 8) {
                setError('New password must be at least 8 characters long');
                return;
            }

            const updateData = {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            };

            const response = await api.put('/auth/update-password', updateData);

            if (response.data.success) {
                setMessage('Password updated successfully!');
                setEditingField('');

                // Clear password fields
                setFormData(prev => ({
                    ...prev,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                }));
            } else {
                setError(response.data.message || 'Failed to update password');
            }
        } catch (error) {
            console.error('Password update error:', error);
            setError(error.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelEdit = () => {
        setEditingField('');
        setFormData(prev => ({
            ...prev,
            name: user?.name || '',
            email: user?.email || '',
            currentPassword: '',
            newPassword: '',
            confirmPassword: ''
        }));
        setError('');
        setMessage('');
        setProfileImage(null);
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
                    <p className="text-gray-600">Manage your account information and preferences</p>
                </div>

                <div className="bg-white rounded-xl shadow-md p-8">
                    {/* Profile Header */}
                    <div className="flex flex-col items-center justify-center mb-8">
                        <div className="relative mb-6">
                            <div
                                className="w-48 h-48 rounded-full cursor-pointer shadow-xl border-4 border-gray-200 overflow-hidden"
                                onClick={() => fileInputRef.current?.click()}
                                title="Click to change profile picture"
                            >
                                <img
                                    src={profileImage || user?.profile?.avatar || '/default-avatar.jpg'}
                                    alt="Profile"
                                    className="w-48 h-48 rounded-full object-cover"
                                    onError={(e) => {
                                        e.target.src = '/default-avatar.jpg';
                                    }}
                                />
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageUpload}
                                accept=".jpg,.jpeg,.png"
                                className="hidden"
                            />
                        </div>
                        <div className="text-center">
                            <h2 className="text-4xl font-bold text-gray-900 mb-2">{user.name}</h2>
                            <p className="text-gray-600 text-lg mb-3">{user.email}</p>
                            <p className="text-sm text-gray-500 max-w-md">Click on your avatar to update your profile picture</p>
                        </div>
                    </div>

                    {/* Messages */}
                    {message && (
                        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                            {error}
                        </div>
                    )}

                    {/* Basic Information */}
                    <div className="space-y-6">
                        <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>

                        {/* Name Field */}
                        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                {editingField === 'name' ? (
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:outline-none"
                                        autoFocus
                                    />
                                ) : (
                                    <p className="text-gray-900 py-2">{user.name}</p>
                                )}
                            </div>
                            <div className="ml-4 flex space-x-2">
                                {editingField === 'name' ? (
                                    <>
                                        <button
                                            onClick={() => handleUpdateField('name')}
                                            disabled={loading}
                                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {loading ? '...' : 'Save'}
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setEditingField('name')}
                                        className="text-gray-400 hover:text-blue-600"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Email Field */}
                        <div className="p-4 border border-gray-200 rounded-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                <p className="text-gray-900 py-2">{user.email}</p>
                                <p className="text-black text-xs mt-1">Email cannot be edited</p>
                            </div>
                        </div>

                        {/* Bio Field */}
                        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                {editingField === 'bio' ? (
                                    <textarea
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleInputChange}
                                        rows={3}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:border-blue-500 focus:outline-none"
                                        autoFocus
                                        placeholder="Tell us about yourself..."
                                    />
                                ) : (
                                    <p className="text-gray-900 py-2">{formData.bio || 'No bio added yet'}</p>
                                )}
                            </div>
                            <div className="ml-4 flex space-x-2">
                                {editingField === 'bio' ? (
                                    <>
                                        <button
                                            onClick={() => handleUpdateField('bio')}
                                            disabled={loading}
                                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {loading ? '...' : 'Save'}
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setEditingField('bio')}
                                        className="text-gray-400 hover:text-blue-600"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Password Section */}
                        <div className="p-4 border border-gray-200 rounded-lg">
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-sm font-medium text-gray-700">Password</h4>
                                {editingField !== 'password' && (
                                    <button
                                        onClick={() => setEditingField('password')}
                                        className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                                    >
                                        Change Password
                                    </button>
                                )}
                            </div>

                            {editingField === 'password' && (
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                        <div className="relative">
                                            <input
                                                type={showCurrentPassword ? 'text' : 'password'}
                                                name="currentPassword"
                                                value={formData.currentPassword}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:border-blue-500 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                            >
                                                <img
                                                    src={showCurrentPassword ? '/password-hide.svg' : '/password-show.svg'}
                                                    alt={showCurrentPassword ? 'Hide password' : 'Show password'}
                                                    className="w-5 h-5"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? 'text' : 'password'}
                                                name="newPassword"
                                                value={formData.newPassword}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:border-blue-500 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                            >
                                                <img
                                                    src={showNewPassword ? '/password-hide.svg' : '/password-show.svg'}
                                                    alt={showNewPassword ? 'Hide password' : 'Show password'}
                                                    className="w-5 h-5"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleInputChange}
                                                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:border-blue-500 focus:outline-none"
                                            />
                                            <button
                                                type="button"
                                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            >
                                                <img
                                                    src={showConfirmPassword ? '/password-hide.svg' : '/password-show.svg'}
                                                    alt={showConfirmPassword ? 'Hide password' : 'Show password'}
                                                    className="w-5 h-5"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={handleUpdatePassword}
                                            disabled={loading}
                                            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {loading ? 'Updating...' : 'Update Password'}
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
