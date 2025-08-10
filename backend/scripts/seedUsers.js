const mongoose = require('mongoose');
const User = require('../models/User');

const seedUsers = async () => {
    try {
        // Clear existing users
        await User.deleteMany({});
        console.log('Cleared existing users');

        // Create sample users with realistic passwords
        const users = [
            {
                name: 'Alex Chen',
                email: 'alex.chen@example.com',
                password: 'alex-2024',
                profile: {
                    avatar: null,
                    bio: 'Tech professional learning Spanish for business trips'
                },
                languages: [
                    {
                        language: 'Spanish',
                        level: 'Intermediate',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: false,
                                completed: false
                            },
                            advanced: {
                                quiz: false,
                                speech: false,
                                completed: false
                            }
                        },
                        lastQuizTime: new Date('2024-01-15T10:00:00Z')
                    }
                ],
                streak: 7,
                highestStreak: 12,
                isActive: true,
                createdAt: new Date('2023-12-01T00:00:00Z'),
                lastLogin: new Date('2024-01-20T08:30:00Z')
            },
            {
                name: 'Maria Rodriguez',
                email: 'maria.rodriguez@example.com',
                password: 'maria-98765',
                profile: {
                    avatar: null,
                    bio: 'University student passionate about French literature'
                },
                languages: [
                    {
                        language: 'French',
                        level: 'Advanced',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            advanced: {
                                quiz: true,
                                speech: false,
                                completed: false
                            }
                        },
                        lastQuizTime: new Date('2024-01-18T14:00:00Z')
                    }
                ],
                streak: 15,
                highestStreak: 20,
                isActive: true,
                createdAt: new Date('2023-11-15T00:00:00Z'),
                lastLogin: new Date('2024-01-19T19:45:00Z')
            },
            {
                name: 'David Kim',
                email: 'david.kim@example.com',
                password: 'david-54321',
                profile: {
                    avatar: null,
                    bio: 'Travel blogger exploring European languages'
                },
                languages: [
                    {
                        language: 'Italian',
                        level: 'Beginner',
                        completion: {
                            beginner: {
                                quiz: false,
                                speech: false,
                                completed: false
                            },
                            intermediate: {
                                quiz: false,
                                speech: false,
                                completed: false
                            },
                            advanced: {
                                quiz: false,
                                speech: false,
                                completed: false
                            }
                        },
                        lastQuizTime: null
                    }
                ],
                streak: 3,
                highestStreak: 8,
                isActive: true,
                createdAt: new Date('2024-01-01T00:00:00Z'),
                lastLogin: new Date('2024-01-18T11:20:00Z')
            },
            {
                name: 'Sarah Johnson',
                email: 'sarah.johnson@example.com',
                password: 'sarah-77889',
                profile: {
                    avatar: null,
                    bio: 'High school teacher learning German for exchange program'
                },
                languages: [
                    {
                        language: 'German',
                        level: 'Intermediate',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: false,
                                speech: false,
                                completed: false
                            },
                            advanced: {
                                quiz: false,
                                speech: false,
                                completed: false
                            }
                        },
                        lastQuizTime: new Date('2024-01-16T09:15:00Z')
                    }
                ],
                streak: 5,
                highestStreak: 5,
                isActive: true,
                createdAt: new Date('2024-01-05T00:00:00Z'),
                lastLogin: new Date('2024-01-17T15:30:00Z')
            },
            {
                name: 'Emma Wilson',
                email: 'emma.wilson@example.com',
                password: 'emma-12456',
                profile: {
                    avatar: null,
                    bio: 'Marketing specialist learning Portuguese for Latin American markets'
                },
                languages: [
                    {
                        language: 'Portuguese',
                        level: 'Beginner',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: false,
                                completed: false
                            },
                            intermediate: {
                                quiz: false,
                                speech: false,
                                completed: false
                            },
                            advanced: {
                                quiz: false,
                                speech: false,
                                completed: false
                            }
                        },
                        lastQuizTime: new Date('2024-01-14T16:30:00Z')
                    }
                ],
                streak: 2,
                highestStreak: 6,
                isActive: true,
                createdAt: new Date('2024-01-08T00:00:00Z'),
                lastLogin: new Date('2024-01-19T10:15:00Z')
            },
            {
                name: 'Master User',
                email: 'master@example.com',
                password: 'masterpass123',
                profile: {
                    avatar: null,
                    bio: 'Master level user with complete progress in all languages and skills'
                },
                languages: [
                    {
                        language: 'Spanish',
                        level: 'Master',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            advanced: {
                                quiz: true,
                                speech: true,
                                completed: true
                            }
                        },
                        lastQuizTime: new Date('2024-01-20T18:45:00Z')
                    },
                    {
                        language: 'French',
                        level: 'Master',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            advanced: {
                                quiz: true,
                                speech: true,
                                completed: true
                            }
                        },
                        lastQuizTime: new Date('2024-01-20T19:30:00Z')
                    },
                    {
                        language: 'German',
                        level: 'Master',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            advanced: {
                                quiz: true,
                                speech: true,
                                completed: true
                            }
                        },
                        lastQuizTime: new Date('2024-01-20T20:15:00Z')
                    },
                    {
                        language: 'English',
                        level: 'Master',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            advanced: {
                                quiz: true,
                                speech: true,
                                completed: true
                            }
                        },
                        lastQuizTime: new Date('2024-01-20T21:00:00Z')
                    },
                    {
                        language: 'Russian',
                        level: 'Master',
                        completion: {
                            beginner: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            intermediate: {
                                quiz: true,
                                speech: true,
                                completed: true
                            },
                            advanced: {
                                quiz: true,
                                speech: true,
                                completed: true
                            }
                        },
                        lastQuizTime: new Date('2024-01-20T21:30:00Z')
                    }
                ],
                streak: 45,
                highestStreak: 50,
                isActive: true,
                createdAt: new Date('2023-12-01T00:00:00Z'),
                lastLogin: new Date('2024-01-20T20:15:00Z')
            },
            {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
                profile: {
                    avatar: null,
                    bio: 'Demo user for testing the language learning platform'
                },
                languages: [
                    {
                        language: 'Spanish',
                        level: 'Beginner',
                        completion: {
                            beginner: {
                                quiz: false,
                                speech: false,
                                completed: false
                            },
                            intermediate: {
                                quiz: false,
                                speech: false,
                                completed: false
                            },
                            advanced: {
                                quiz: false,
                                speech: false,
                                completed: false
                            }
                        },
                        lastQuizTime: null
                    }
                ],
                streak: 1,
                highestStreak: 1,
                isActive: true,
                createdAt: new Date('2024-01-10T00:00:00Z'),
                lastLogin: new Date('2024-01-20T12:00:00Z')
            },
        ];

        console.log('Creating users...');
        const createdUsers = await User.create(users);
        console.log(`✅ Successfully created ${createdUsers.length} users`);

        // Print user details
        createdUsers.forEach((user, index) => {
            console.log(`${index + 1}. ${user.name} (${user.email})`);
            console.log(`   Password: ${users[index].password}`);
            console.log(`   Bio: ${user.profile.bio}`);
            console.log(`   Streak: ${user.streak} (Best: ${user.highestStreak})`);
            console.log(`   Languages: ${user.languages.map(l => `${l.language} (${l.level})`).join(', ')}`);
            console.log('');
        });

        return createdUsers;

    } catch (error) {
        console.error('❌ Error seeding users:', error);
        if (error.name === 'ValidationError') {
            Object.keys(error.errors).forEach(key => {
                console.error(`   - ${key}: ${error.errors[key].message}`);
            });
        }
        throw error;
    }
};

module.exports = seedUsers;

// Run if called directly
if (require.main === module) {
    const connectDB = require('../config/database');

    const runSeeding = async () => {
        try {
            await connectDB();
            await seedUsers();
            console.log('✅ User seeding completed successfully');
            process.exit(0);
        } catch (error) {
            console.error('❌ User seeding failed:', error);
            process.exit(1);
        }
    };

    runSeeding();
}
