import api from './api';

// User API functions
export const userAPI = {
    // Update user completion status for a specific mode and level
    updateCompletion: async (mode, level, language = 'Spanish', score = 5.0) => {
        const response = await api.put('/users/completion', {
            mode, // 'quiz' or 'speaking'
            level, // 'Beginner', 'Intermediate', 'Advanced'
            language, // language name
            score // user's score
        });
        return response.data;
    },

    // Get user's eligible levels
    getEligibleLevels: async (language = 'Spanish') => {
        const response = await api.get(`/users/eligible-levels?language=${language}`);
        return response.data;
    },

    // Get user's completion status
    getCompletionStatus: async () => {
        const response = await api.get('/users/completion-status');
        return response.data;
    },

    // Get user's achievements and progress
    getAchievements: async () => {
        const response = await api.get('/users/achievements');
        return response.data;
    },

    // Create a new language entry for the user
    createLanguageEntry: async (language, level = 'Beginner') => {
        const response = await api.post('/users/create-language', {
            language,
            level
        });
        return response.data;
    },

    // Update user profile
    updateProfile: async (profileData) => {
        const response = await api.put('/users/profile', profileData);
        return response.data;
    }
};

export default userAPI;
