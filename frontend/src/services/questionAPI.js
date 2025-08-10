import api from './api';

// Question API functions
export const questionAPI = {
    // Get text questions
    getTextQuestions: async (params = {}) => {
        const { language, category, level, limit = 10, skip = 0, random = false } = params;
        const queryParams = new URLSearchParams({
            limit: limit.toString(),
            skip: skip.toString(),
            random: random.toString(),
            ...(language && { language }),
            ...(category && { category }),
            ...(level && { level })
        });

        const response = await api.get(`/questions/text?${queryParams}`);
        return response.data;
    },

    // Get audio questions
    getAudioQuestions: async (params = {}) => {
        const { language, category, level, limit = 10, skip = 0, random = false } = params;
        const queryParams = new URLSearchParams({
            limit: limit.toString(),
            skip: skip.toString(),
            random: random.toString(),
            ...(language && { language }),
            ...(category && { category }),
            ...(level && { level })
        });

        const response = await api.get(`/questions/audio?${queryParams}`);
        return response.data;
    },

    // Submit text question answer
    submitTextAnswer: async (questionId, selectedOption, timeSpent = 0) => {
        const response = await api.post(`/questions/text/${questionId}/submit`, {
            selectedOption,
            timeSpent
        });
        return response.data;
    },

    // Submit audio question answer
    submitAudioAnswer: async (questionId, userText, timeSpent = 0) => {
        const response = await api.post(`/questions/audio/${questionId}/submit`, {
            userText,
            timeSpent
        });
        return response.data;
    },

    // Get available languages
    getLanguages: async (type) => {
        const queryParams = type ? `?type=${type}` : '';
        const response = await api.get(`/questions/languages${queryParams}`);
        return response.data;
    },

    // Get question categories
    getCategories: async (type = 'text', language) => {
        const queryParams = new URLSearchParams({ type });
        if (language) queryParams.append('language', language);

        const response = await api.get(`/questions/categories?${queryParams}`);
        return response.data;
    },

    // Get question statistics
    getStats: async (language, type) => {
        const queryParams = new URLSearchParams();
        if (language) queryParams.append('language', language);
        if (type) queryParams.append('type', type);

        const response = await api.get(`/questions/stats?${queryParams}`);
        return response.data;
    },

    // Calculate similarity between two texts
    calculateSimilarity: async (userText, expectedText) => {
        const response = await api.post('/questions/similarity', {
            userText,
            expectedText
        });
        return response.data;
    }
};

export default questionAPI;
