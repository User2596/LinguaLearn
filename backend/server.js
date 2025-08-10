const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const questionRoutes = require('./routes/questions');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Database connection
console.log('🔄 Attempting to connect to MongoDB...');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/language-learning-app', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(async () => {
        console.log('🟢 Connected to MongoDB');
        console.log(`📂 Database: ${process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/languagelearning'}`);
    })
    .catch(err => {
        console.error('🔴 MongoDB connection error:', err.message);
        console.log('💡 Troubleshooting steps:');
        console.log('   1. Make sure MongoDB is installed and running');
        console.log('   2. Start MongoDB service: net start MongoDB');
        console.log('   3. Or run MongoDB manually: mongod --dbpath=C:\\data\\db');
        console.log('   4. Check if port 27017 is available');
        process.exit(1);
    });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/questions', questionRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'LinguaLearn API is running',
        timestamp: new Date().toISOString()
    });
});

// Manual seeding endpoint (for testing)
app.post('/api/seed', async (req, res) => {
    try {
        const TextQuestion = require('./models/TextQuestion');
        const AudioQuestion = require('./models/AudioQuestion');

        // Clear existing data
        await TextQuestion.deleteMany({});
        await AudioQuestion.deleteMany({});

        // Sample data
        const textQuestions = [
            {
                questionId: 'text_en_001',
                question: "What is the correct form of 'to be' with 'I'?",
                options: ["am", "is", "are", "be"],
                correctOption: 0,
                language: "english",
                category: "Grammar",
                level: "Beginner",
                explanation: "'I am' is the correct form.",
                tags: ["verb", "grammar"]
            },
            {
                questionId: 'text_es_001',
                question: "How do you say 'Hello' in Spanish?",
                options: ["Adiós", "Hola", "Gracias", "Por favor"],
                correctOption: 1,
                language: "spanish",
                category: "Vocabulary",
                level: "Beginner",
                explanation: "'Hola' means hello in Spanish.",
                tags: ["greetings"]
            },
            {
                questionId: 'text_fr_001',
                question: "What is 'the book' in French?",
                options: ["la livre", "le livre", "les livre", "un livre"],
                correctOption: 1,
                language: "french",
                category: "Grammar",
                level: "Beginner",
                explanation: "'Livre' is masculine, so it uses 'le'.",
                tags: ["articles"]
            }
        ];

        const audioQuestions = [
            {
                questionId: 'audio_en_001',
                text: "Hello, how are you today?",
                language: "english",
                category: "pronunciation",
                level: "Beginner",
                instructions: "Repeat this greeting clearly.",
                tags: ["greetings"],
                threshold: 0.7
            },
            {
                questionId: 'audio_es_001',
                text: "Hola, ¿cómo estás?",
                language: "spanish",
                category: "pronunciation",
                level: "Beginner",
                instructions: "Practice the Spanish greeting.",
                tags: ["greetings"],
                threshold: 0.7
            }
        ];

        // Insert questions
        const textResults = await TextQuestion.insertMany(textQuestions);
        const audioResults = await AudioQuestion.insertMany(audioQuestions);

        res.json({
            success: true,
            message: 'Database seeded successfully',
            data: {
                textQuestions: textResults.length,
                audioQuestions: audioResults.length,
                total: textResults.length + audioResults.length
            }
        });

    } catch (error) {
        console.error('Seeding error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to seed database',
            error: error.message
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(err.status || 500).json({
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ message: 'API endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 LinguaLearn API server running on port ${PORT}`);
    console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
});

module.exports = app;
