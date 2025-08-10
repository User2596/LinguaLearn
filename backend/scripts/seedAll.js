const mongoose = require('mongoose');
const seedUsers = require('./seedUsers');
const seedTextQuestions = require('./seedTextQuestions');
const seedAudioQuestions = require('./seedAudioQuestions');

const seedAll = async () => {
    try {
        console.log('🌱 Starting database seeding...');
        console.log('='.repeat(50));

        // Connect to MongoDB if not already connected
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/languagelearning');
            console.log('📡 Connected to MongoDB');
        }

        console.log('\n👥 Seeding Users...');
        console.log('-'.repeat(30));
        const users = await seedUsers();

        console.log('\n❓ Seeding Text Questions...');
        console.log('-'.repeat(30));
        const textQuestions = await seedTextQuestions() || [];

        console.log('\n🎵 Seeding Audio Questions...');
        console.log('-'.repeat(30));
        const audioQuestions = await seedAudioQuestions() || [];

        console.log('\n' + '='.repeat(50));
        console.log('🎉 Database seeding completed successfully!');
        console.log('📊 Summary:');
        console.log(`   - Users created: ${users?.length || 0}`);
        console.log(`   - Text Questions created: ${textQuestions?.length || 0}`);
        console.log(`   - Audio Questions created: ${audioQuestions?.length || 0}`);
        console.log(`   - Total Questions: ${(textQuestions?.length || 0) + (audioQuestions?.length || 0)}`);

        console.log('\n✅ All seeding operations completed successfully!');
        return { users, textQuestions, audioQuestions };

    } catch (error) {
        console.error('❌ Error during seeding:', error.message);
        console.error('Stack trace:', error.stack);
        throw error;
    }
};

// If this script is run directly, execute seeding
if (require.main === module) {
    seedAll()
        .then(() => {
            console.log('\n🔚 Seeding script finished. You can now start the application.');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n💥 Seeding failed:', error.message);
            process.exit(1);
        });
}

module.exports = seedAll;