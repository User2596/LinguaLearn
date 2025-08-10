import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../services/api';

// Auth Context
const AuthContext = createContext();

// Auth Actions
const AUTH_ACTIONS = {
    LOGIN_START: 'LOGIN_START',
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGIN_FAILURE: 'LOGIN_FAILURE',
    LOGOUT: 'LOGOUT',
    REGISTER_START: 'REGISTER_START',
    REGISTER_SUCCESS: 'REGISTER_SUCCESS',
    REGISTER_FAILURE: 'REGISTER_FAILURE',
    LOAD_USER: 'LOAD_USER',
    UPDATE_USER: 'UPDATE_USER'
};

// Initial State
const initialState = {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    loading: true,
    error: null
};

// Auth Reducer
const authReducer = (state, action) => {
    switch (action.type) {
        case AUTH_ACTIONS.LOGIN_START:
        case AUTH_ACTIONS.REGISTER_START:
            return {
                ...state,
                loading: true,
                error: null
            };

        case AUTH_ACTIONS.LOGIN_SUCCESS:
        case AUTH_ACTIONS.REGISTER_SUCCESS:
            // Save token to localStorage
            localStorage.setItem('token', action.payload.token);

            return {
                ...state,
                user: action.payload.user,
                token: action.payload.token,
                isAuthenticated: true,
                loading: false,
                error: null
            };

        case AUTH_ACTIONS.LOGIN_FAILURE:
        case AUTH_ACTIONS.REGISTER_FAILURE:
            // Remove token from localStorage
            localStorage.removeItem('token');
            return {
                ...state,
                user: null,
                token: null,
                isAuthenticated: false,
                loading: false,
                error: action.payload
            };

        case AUTH_ACTIONS.LOGOUT:
            // Remove token from localStorage
            localStorage.removeItem('token');
            return {
                ...state,
                user: null,
                token: null,
                isAuthenticated: false,
                loading: false,
                error: null
            };

        case AUTH_ACTIONS.LOAD_USER:
            return {
                ...state,
                user: action.payload,
                isAuthenticated: true,
                loading: false
            };

        case AUTH_ACTIONS.UPDATE_USER:
            const updatedUser = { ...state.user, ...action.payload };

            return {
                ...state,
                user: updatedUser
            };

        default:
            return state;
    }
};

// Auth Provider Component
export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Load user on component mount
    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem('token');

            if (token) {
                try {
                    const response = await api.get('/auth/me');
                    const user = response.data.user;

                    dispatch({
                        type: AUTH_ACTIONS.LOAD_USER,
                        payload: user
                    });
                } catch (error) {
                    console.error('Error loading user:', error);
                    // If token is invalid, remove it
                    localStorage.removeItem('token');
                    dispatch({ type: AUTH_ACTIONS.LOGOUT });
                }
            } else {
                dispatch({ type: AUTH_ACTIONS.LOGOUT });
            }
        };

        loadUser();
    }, []);

    // Login function
    const login = async (email, password) => {
        try {
            dispatch({ type: AUTH_ACTIONS.LOGIN_START });

            const response = await api.post('/auth/login', {
                email,
                password
            });

            dispatch({
                type: AUTH_ACTIONS.LOGIN_SUCCESS,
                payload: {
                    user: response.data.user,
                    token: response.data.token
                }
            });

            return response.data;
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Login failed';
            dispatch({
                type: AUTH_ACTIONS.LOGIN_FAILURE,
                payload: errorMessage
            });
            throw error;
        }
    };

    // Register function
    const register = async (name, email, password) => {
        try {
            dispatch({ type: AUTH_ACTIONS.REGISTER_START });

            const response = await api.post('/auth/register', {
                name,
                email,
                password
            });

            dispatch({
                type: AUTH_ACTIONS.REGISTER_SUCCESS,
                payload: {
                    user: response.data.user,
                    token: response.data.token
                }
            });

            return response.data;
        } catch (error) {
            const errorMessage = error.response?.data?.message || 'Registration failed';
            dispatch({
                type: AUTH_ACTIONS.REGISTER_FAILURE,
                payload: errorMessage
            });
            throw error;
        }
    };

    // Logout function
    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
        }
    };

    // Update user profile locally (without API call)
    const updateUserLocal = (userData) => {
        dispatch({
            type: AUTH_ACTIONS.UPDATE_USER,
            payload: userData
        });
    };

    // Update user profile
    const updateUser = async (userData) => {
        try {
            const response = await api.put('/auth/profile', userData);

            dispatch({
                type: AUTH_ACTIONS.UPDATE_USER,
                payload: response.data.user
            });

            return response.data;
        } catch (error) {
            console.error('Update user error:', error);
            throw error;
        }
    };

    // Update learning progress
    const updateLearningProgress = async (progressData) => {
        try {
            const response = await api.put('/users/learning-progress', progressData);

            dispatch({
                type: AUTH_ACTIONS.UPDATE_USER,
                payload: response.data.user
            });

            return response.data;
        } catch (error) {
            console.error('Update learning progress error:', error);
            throw error;
        }
    };

    const value = {
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        error: state.error,
        login,
        register,
        logout,
        updateUser,
        updateUserLocal,
        updateLearningProgress
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to use auth context
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
