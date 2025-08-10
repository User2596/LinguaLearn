const mongoose = require('mongoose');
const TextQuestion = require('../models/TextQuestion');

const seedTextQuestions = async () => {
    try {
        // Clear existing text questions
        await TextQuestion.deleteMany({});
        console.log('Cleared existing text questions');

        // Define languages and levels according to your model structure
        const languages = ['English', 'Spanish', 'French', 'Russian', 'German'];
        const levels = ['Beginner', 'Intermediate', 'Advanced'];
        const categories = ['grammar', 'vocabulary', 'reading', 'comprehension', 'culture'];

        const questions = [];
        let questionIdCounter = 1;

        // Create 5 questions for each language + level combination
        languages.forEach(language => {
            levels.forEach(level => {
                // Create 5 questions per language-level combination (1 per category)
                categories.forEach((category, categoryIndex) => {
                    const questionData = generateTextQuestion(language, level, category, questionIdCounter, categoryIndex);
                    questions.push(questionData);
                    questionIdCounter++;
                });
            });
        });

        // Insert questions with shuffled order
        const shuffledQuestions = shuffleArray(questions);
        const createdQuestions = await TextQuestion.insertMany(shuffledQuestions);
        console.log(`✅ Seeded ${createdQuestions.length} text questions successfully`);

        // Log summary by language and level
        const summary = {};
        createdQuestions.forEach(q => {
            const key = `${q.language}-${q.level}`;
            if (!summary[key]) summary[key] = 0;
            summary[key]++;
        });

        console.log('📊 Text questions per language-level:');
        Object.entries(summary).forEach(([key, count]) => {
            console.log(`   - ${key}: ${count} questions`);
        });

        return createdQuestions;
    } catch (error) {
        console.error('❌ Error seeding text questions:', error.message);
        throw error;
    }
};

const generateTextQuestion = (language, level, category, id, categoryIndex = 0) => {
    const templates = getTextQuestionTemplates(language, level, category);
    // Use the categoryIndex to cycle through available templates instead of random
    const templateIndex = categoryIndex % templates.length;
    const template = templates[templateIndex];

    return {
        questionId: `tq${String(id).padStart(3, '0')}`,
        question: template.question,
        options: template.options,
        language,
        level,
        category,
        explanation: template.explanation,
        isActive: true
    };
};

const getTextQuestionTemplates = (language, level, category) => {
    const templates = {
        English: {
            Beginner: {
                grammar: [
                    {
                        question: "What is the correct form of 'to be' for 'I'?",
                        options: [
                            { id: 'a', text: 'am', isCorrect: true },
                            { id: 'b', text: 'is', isCorrect: false },
                            { id: 'c', text: 'are', isCorrect: false },
                            { id: 'd', text: 'be', isCorrect: false }
                        ],
                        explanation: "'I am' is the correct form of the verb 'to be' when used with the first person singular pronoun 'I'."
                    },
                    {
                        question: "Which is correct for 'She _____ happy'?",
                        options: [
                            { id: 'a', text: 'am', isCorrect: false },
                            { id: 'b', text: 'is', isCorrect: true },
                            { id: 'c', text: 'are', isCorrect: false },
                            { id: 'd', text: 'be', isCorrect: false }
                        ],
                        explanation: "'She is' uses 'is' because 'she' is third person singular."
                    },
                    {
                        question: "Complete: 'They _____ students.'",
                        options: [
                            { id: 'a', text: 'am', isCorrect: false },
                            { id: 'b', text: 'is', isCorrect: false },
                            { id: 'c', text: 'are', isCorrect: true },
                            { id: 'd', text: 'be', isCorrect: false }
                        ],
                        explanation: "'They are' uses 'are' because 'they' is third person plural."
                    },
                    {
                        question: "What is the negative form of 'I am'?",
                        options: [
                            { id: 'a', text: "I'm not", isCorrect: true },
                            { id: 'b', text: "I not", isCorrect: false },
                            { id: 'c', text: "I amn't", isCorrect: false },
                            { id: 'd', text: "I don't am", isCorrect: false }
                        ],
                        explanation: "The correct negative form of 'I am' is 'I'm not' or 'I am not'."
                    },
                    {
                        question: "Choose the correct question form:",
                        options: [
                            { id: 'a', text: "You are happy?", isCorrect: false },
                            { id: 'b', text: "Are you happy?", isCorrect: true },
                            { id: 'c', text: "Do you are happy?", isCorrect: false },
                            { id: 'd', text: "Is you happy?", isCorrect: false }
                        ],
                        explanation: "In questions with 'to be', we invert the subject and verb: 'Are you happy?'"
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'hello' mean?",
                        options: [
                            { id: 'a', text: 'Goodbye', isCorrect: false },
                            { id: 'b', text: 'Please', isCorrect: false },
                            { id: 'c', text: 'Greeting', isCorrect: true },
                            { id: 'd', text: 'Thank you', isCorrect: false }
                        ],
                        explanation: "'Hello' is a common greeting used when meeting someone or starting a conversation."
                    },
                    {
                        question: "What does 'book' mean?",
                        options: [
                            { id: 'a', text: 'Something you read', isCorrect: true },
                            { id: 'b', text: 'Something you eat', isCorrect: false },
                            { id: 'c', text: 'Something you wear', isCorrect: false },
                            { id: 'd', text: 'Something you drive', isCorrect: false }
                        ],
                        explanation: "A 'book' is something you read, containing pages with text or pictures."
                    },
                    {
                        question: "What color is the sun?",
                        options: [
                            { id: 'a', text: 'Blue', isCorrect: false },
                            { id: 'b', text: 'Green', isCorrect: false },
                            { id: 'c', text: 'Yellow', isCorrect: true },
                            { id: 'd', text: 'Purple', isCorrect: false }
                        ],
                        explanation: "The sun appears yellow to us, especially when viewed from Earth."
                    },
                    {
                        question: "What do you use to write?",
                        options: [
                            { id: 'a', text: 'Pen', isCorrect: true },
                            { id: 'b', text: 'Cup', isCorrect: false },
                            { id: 'c', text: 'Chair', isCorrect: false },
                            { id: 'd', text: 'Window', isCorrect: false }
                        ],
                        explanation: "A pen is a writing instrument used to write or draw with ink."
                    },
                    {
                        question: "What do you do when you are hungry?",
                        options: [
                            { id: 'a', text: 'Sleep', isCorrect: false },
                            { id: 'b', text: 'Eat', isCorrect: true },
                            { id: 'c', text: 'Run', isCorrect: false },
                            { id: 'd', text: 'Read', isCorrect: false }
                        ],
                        explanation: "When you are hungry, you eat food to satisfy your hunger."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'The cat is on the mat.' Where is the cat?",
                        options: [
                            { id: 'a', text: 'Under the mat', isCorrect: false },
                            { id: 'b', text: 'On the mat', isCorrect: true },
                            { id: 'c', text: 'Beside the mat', isCorrect: false },
                            { id: 'd', text: 'Above the mat', isCorrect: false }
                        ],
                        explanation: "The sentence clearly states 'The cat is on the mat', indicating the cat's position."
                    }
                ],
                comprehension: [
                    {
                        question: "If someone says 'Good morning', what time of day is it?",
                        options: [
                            { id: 'a', text: 'Evening', isCorrect: false },
                            { id: 'b', text: 'Afternoon', isCorrect: false },
                            { id: 'c', text: 'Morning', isCorrect: true },
                            { id: 'd', text: 'Night', isCorrect: false }
                        ],
                        explanation: "'Good morning' is a greeting typically used in the morning hours."
                    }
                ],
                culture: [
                    {
                        question: "In English-speaking countries, what do people often say when they meet?",
                        options: [
                            { id: 'a', text: 'Hello', isCorrect: true },
                            { id: 'b', text: 'Goodbye', isCorrect: false },
                            { id: 'c', text: 'Sorry', isCorrect: false },
                            { id: 'd', text: 'Excuse me', isCorrect: false }
                        ],
                        explanation: "'Hello' is the most common greeting when meeting someone in English-speaking cultures."
                    }
                ]
            },
            Intermediate: {
                grammar: [
                    {
                        question: "Choose the correct past tense of 'go':",
                        options: [
                            { id: 'a', text: 'goed', isCorrect: false },
                            { id: 'b', text: 'went', isCorrect: true },
                            { id: 'c', text: 'gone', isCorrect: false },
                            { id: 'd', text: 'going', isCorrect: false }
                        ],
                        explanation: "'Went' is the irregular past tense form of the verb 'go'."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'accomplish' mean?",
                        options: [
                            { id: 'a', text: 'To fail', isCorrect: false },
                            { id: 'b', text: 'To achieve', isCorrect: true },
                            { id: 'c', text: 'To begin', isCorrect: false },
                            { id: 'd', text: 'To ignore', isCorrect: false }
                        ],
                        explanation: "'Accomplish' means to successfully achieve or complete something."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'Despite the rain, the picnic was enjoyable.' What can we infer?",
                        options: [
                            { id: 'a', text: 'The picnic was cancelled', isCorrect: false },
                            { id: 'b', text: 'It was a bad picnic', isCorrect: false },
                            { id: 'c', text: 'The rain ruined everything', isCorrect: false },
                            { id: 'd', text: 'The picnic was good even with rain', isCorrect: true }
                        ],
                        explanation: "'Despite' indicates that the rain didn't prevent the picnic from being enjoyable."
                    }
                ],
                comprehension: [
                    {
                        question: "What does the phrase 'break the ice' mean?",
                        options: [
                            { id: 'a', text: 'To literally break ice', isCorrect: false },
                            { id: 'b', text: 'To start a conversation', isCorrect: true },
                            { id: 'c', text: 'To end a relationship', isCorrect: false },
                            { id: 'd', text: 'To make someone angry', isCorrect: false }
                        ],
                        explanation: "'Break the ice' is an idiom meaning to initiate conversation in a social situation."
                    }
                ],
                culture: [
                    {
                        question: "In American culture, what is typically eaten for Thanksgiving?",
                        options: [
                            { id: 'a', text: 'Pizza', isCorrect: false },
                            { id: 'b', text: 'Turkey', isCorrect: true },
                            { id: 'c', text: 'Hamburgers', isCorrect: false },
                            { id: 'd', text: 'Tacos', isCorrect: false }
                        ],
                        explanation: "Turkey is the traditional centerpiece of American Thanksgiving dinner."
                    }
                ]
            },
            Advanced: {
                grammar: [
                    {
                        question: "Which sentence uses the subjunctive mood correctly?",
                        options: [
                            { id: 'a', text: 'I wish I was taller', isCorrect: false },
                            { id: 'b', text: 'I wish I were taller', isCorrect: true },
                            { id: 'c', text: 'I wish I am taller', isCorrect: false },
                            { id: 'd', text: 'I wish I will be taller', isCorrect: false }
                        ],
                        explanation: "The subjunctive mood uses 'were' instead of 'was' in hypothetical or wish statements."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'ubiquitous' mean?",
                        options: [
                            { id: 'a', text: 'Rare and unusual', isCorrect: false },
                            { id: 'b', text: 'Present everywhere', isCorrect: true },
                            { id: 'c', text: 'Extremely expensive', isCorrect: false },
                            { id: 'd', text: 'Difficult to understand', isCorrect: false }
                        ],
                        explanation: "'Ubiquitous' means existing or being everywhere at the same time; omnipresent."
                    }
                ],
                reading: [
                    {
                        question: "What literary device is used in 'The wind whispered through the trees'?",
                        options: [
                            { id: 'a', text: 'Metaphor', isCorrect: false },
                            { id: 'b', text: 'Personification', isCorrect: true },
                            { id: 'c', text: 'Alliteration', isCorrect: false },
                            { id: 'd', text: 'Hyperbole', isCorrect: false }
                        ],
                        explanation: "Personification gives human characteristics (whispering) to non-human things (wind)."
                    }
                ],
                comprehension: [
                    {
                        question: "What is the main purpose of a thesis statement in an essay?",
                        options: [
                            { id: 'a', text: 'To conclude the essay', isCorrect: false },
                            { id: 'b', text: 'To state the main argument', isCorrect: true },
                            { id: 'c', text: 'To provide examples', isCorrect: false },
                            { id: 'd', text: 'To introduce the topic', isCorrect: false }
                        ],
                        explanation: "A thesis statement presents the main argument or central claim of an essay."
                    }
                ],
                culture: [
                    {
                        question: "What is the significance of Shakespeare in English literature?",
                        options: [
                            { id: 'a', text: 'He wrote the first English novel', isCorrect: false },
                            { id: 'b', text: 'He created many words and phrases still used today', isCorrect: true },
                            { id: 'c', text: 'He invented the printing press', isCorrect: false },
                            { id: 'd', text: 'He founded the first English school', isCorrect: false }
                        ],
                        explanation: "Shakespeare contributed significantly to English vocabulary and created many phrases still in common use."
                    }
                ]
            }
        },
        Spanish: {
            Beginner: {
                grammar: [
                    {
                        question: "What is the correct conjugation of 'ser' for 'yo' (I)?",
                        options: [
                            { id: 'a', text: 'soy', isCorrect: true },
                            { id: 'b', text: 'eres', isCorrect: false },
                            { id: 'c', text: 'es', isCorrect: false },
                            { id: 'd', text: 'son', isCorrect: false }
                        ],
                        explanation: "'Soy' is the correct first person singular form of the verb 'ser' (to be)."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'hola' mean in English?",
                        options: [
                            { id: 'a', text: 'Goodbye', isCorrect: false },
                            { id: 'b', text: 'Please', isCorrect: false },
                            { id: 'c', text: 'Hello', isCorrect: true },
                            { id: 'd', text: 'Thank you', isCorrect: false }
                        ],
                        explanation: "'Hola' is the Spanish greeting equivalent to 'hello' in English."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'El gato está en la mesa.' Where is the cat?",
                        options: [
                            { id: 'a', text: 'Under the table', isCorrect: false },
                            { id: 'b', text: 'On the table', isCorrect: true },
                            { id: 'c', text: 'Beside the table', isCorrect: false },
                            { id: 'd', text: 'Above the table', isCorrect: false }
                        ],
                        explanation: "'En la mesa' means 'on the table', indicating the cat's location."
                    }
                ],
                comprehension: [
                    {
                        question: "If someone says 'Buenos días', what time of day is it?",
                        options: [
                            { id: 'a', text: 'Evening', isCorrect: false },
                            { id: 'b', text: 'Afternoon', isCorrect: false },
                            { id: 'c', text: 'Morning', isCorrect: true },
                            { id: 'd', text: 'Night', isCorrect: false }
                        ],
                        explanation: "'Buenos días' means 'good morning' and is used during morning hours."
                    }
                ],
                culture: [
                    {
                        question: "What is a common greeting in Spanish-speaking countries?",
                        options: [
                            { id: 'a', text: 'Hola', isCorrect: true },
                            { id: 'b', text: 'Adiós', isCorrect: false },
                            { id: 'c', text: 'Perdón', isCorrect: false },
                            { id: 'd', text: 'Gracias', isCorrect: false }
                        ],
                        explanation: "'Hola' is the most common informal greeting in Spanish-speaking cultures."
                    }
                ]
            },
            Intermediate: {
                grammar: [
                    {
                        question: "Choose the correct preterite form of 'hacer' for 'él' (he):",
                        options: [
                            { id: 'a', text: 'hizo', isCorrect: true },
                            { id: 'b', text: 'hice', isCorrect: false },
                            { id: 'c', text: 'hacía', isCorrect: false },
                            { id: 'd', text: 'hace', isCorrect: false }
                        ],
                        explanation: "'Hizo' is the correct preterite (past tense) form of 'hacer' for third person singular."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'lograr' mean?",
                        options: [
                            { id: 'a', text: 'To fail', isCorrect: false },
                            { id: 'b', text: 'To achieve', isCorrect: true },
                            { id: 'c', text: 'To begin', isCorrect: false },
                            { id: 'd', text: 'To ignore', isCorrect: false }
                        ],
                        explanation: "'Lograr' means to achieve or accomplish something successfully."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'A pesar de la lluvia, el picnic fue divertido.' What can we infer?",
                        options: [
                            { id: 'a', text: 'The picnic was cancelled', isCorrect: false },
                            { id: 'b', text: 'It was a bad picnic', isCorrect: false },
                            { id: 'c', text: 'The rain ruined everything', isCorrect: false },
                            { id: 'd', text: 'The picnic was fun despite rain', isCorrect: true }
                        ],
                        explanation: "'A pesar de' means 'despite', indicating the rain didn't prevent the fun picnic."
                    }
                ],
                comprehension: [
                    {
                        question: "What does the phrase 'romper el hielo' mean?",
                        options: [
                            { id: 'a', text: 'To literally break ice', isCorrect: false },
                            { id: 'b', text: 'To start a conversation', isCorrect: true },
                            { id: 'c', text: 'To end a relationship', isCorrect: false },
                            { id: 'd', text: 'To make someone angry', isCorrect: false }
                        ],
                        explanation: "'Romper el hielo' is the Spanish equivalent of 'break the ice', meaning to start a conversation."
                    }
                ],
                culture: [
                    {
                        question: "What is 'Día de los Muertos' in Mexican culture?",
                        options: [
                            { id: 'a', text: 'Halloween', isCorrect: false },
                            { id: 'b', text: 'Day of the Dead', isCorrect: true },
                            { id: 'c', text: 'Independence Day', isCorrect: false },
                            { id: 'd', text: 'Christmas', isCorrect: false }
                        ],
                        explanation: "'Día de los Muertos' (Day of the Dead) is a Mexican holiday honoring deceased loved ones."
                    }
                ]
            },
            Advanced: {
                grammar: [
                    {
                        question: "Which sentence uses the subjunctive mood correctly?",
                        options: [
                            { id: 'a', text: 'Espero que llueve mañana', isCorrect: false },
                            { id: 'b', text: 'Espero que llueva mañana', isCorrect: true },
                            { id: 'c', text: 'Espero que llovió mañana', isCorrect: false },
                            { id: 'd', text: 'Espero que va a llover mañana', isCorrect: false }
                        ],
                        explanation: "After 'espero que' expressing hope, the subjunctive 'llueva' is required, not the indicative."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'ubicuo' mean?",
                        options: [
                            { id: 'a', text: 'Rare and unusual', isCorrect: false },
                            { id: 'b', text: 'Present everywhere', isCorrect: true },
                            { id: 'c', text: 'Extremely expensive', isCorrect: false },
                            { id: 'd', text: 'Difficult to understand', isCorrect: false }
                        ],
                        explanation: "'Ubicuo' means ubiquitous - present, appearing, or found everywhere."
                    }
                ],
                reading: [
                    {
                        question: "What literary device is used in 'El viento susurraba entre los árboles'?",
                        options: [
                            { id: 'a', text: 'Metaphor', isCorrect: false },
                            { id: 'b', text: 'Personification', isCorrect: true },
                            { id: 'c', text: 'Alliteration', isCorrect: false },
                            { id: 'd', text: 'Hyperbole', isCorrect: false }
                        ],
                        explanation: "Personification gives human characteristics (whispering) to non-human things (wind)."
                    }
                ],
                comprehension: [
                    {
                        question: "What is the main purpose of a thesis statement in an essay?",
                        options: [
                            { id: 'a', text: 'To conclude the essay', isCorrect: false },
                            { id: 'b', text: 'To state the main argument', isCorrect: true },
                            { id: 'c', text: 'To provide examples', isCorrect: false },
                            { id: 'd', text: 'To introduce the topic', isCorrect: false }
                        ],
                        explanation: "A thesis statement presents the main argument or central claim of an essay."
                    }
                ],
                culture: [
                    {
                        question: "What is the significance of García Márquez in Spanish literature?",
                        options: [
                            { id: 'a', text: 'He wrote the first Spanish novel', isCorrect: false },
                            { id: 'b', text: 'He pioneered magical realism', isCorrect: true },
                            { id: 'c', text: 'He invented the printing press', isCorrect: false },
                            { id: 'd', text: 'He founded the first Spanish school', isCorrect: false }
                        ],
                        explanation: "Gabriel García Márquez was a key figure in magical realism and won the Nobel Prize in Literature."
                    }
                ]
            }
        },
        French: {
            Beginner: {
                grammar: [
                    {
                        question: "What is the correct form of 'être' (to be) for 'je' (I)?",
                        options: [
                            { id: 'a', text: 'suis', isCorrect: true },
                            { id: 'b', text: 'es', isCorrect: false },
                            { id: 'c', text: 'est', isCorrect: false },
                            { id: 'd', text: 'sommes', isCorrect: false }
                        ],
                        explanation: "'Je suis' is the correct first person singular form of 'être'."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'bonjour' mean in English?",
                        options: [
                            { id: 'a', text: 'Good evening', isCorrect: false },
                            { id: 'b', text: 'Good morning', isCorrect: true },
                            { id: 'c', text: 'Goodbye', isCorrect: false },
                            { id: 'd', text: 'Good night', isCorrect: false }
                        ],
                        explanation: "'Bonjour' means 'good morning' or 'hello' in French."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'Le chat est sur la table.' Where is the cat?",
                        options: [
                            { id: 'a', text: 'Under the table', isCorrect: false },
                            { id: 'b', text: 'On the table', isCorrect: true },
                            { id: 'c', text: 'Beside the table', isCorrect: false },
                            { id: 'd', text: 'Behind the table', isCorrect: false }
                        ],
                        explanation: "'Sur la table' means 'on the table'."
                    }
                ],
                comprehension: [
                    {
                        question: "If someone says 'Comment allez-vous?', what are they asking?",
                        options: [
                            { id: 'a', text: 'What is your name?', isCorrect: false },
                            { id: 'b', text: 'How are you?', isCorrect: true },
                            { id: 'c', text: 'Where are you from?', isCorrect: false },
                            { id: 'd', text: 'What time is it?', isCorrect: false }
                        ],
                        explanation: "'Comment allez-vous?' is a formal way to ask 'How are you?' in French."
                    }
                ],
                culture: [
                    {
                        question: "What is the traditional French greeting gesture?",
                        options: [
                            { id: 'a', text: 'Handshake', isCorrect: false },
                            { id: 'b', text: 'Air kisses on cheeks', isCorrect: true },
                            { id: 'c', text: 'Bow', isCorrect: false },
                            { id: 'd', text: 'Wave', isCorrect: false }
                        ],
                        explanation: "In France, friends often greet with air kisses on both cheeks ('la bise')."
                    }
                ]
            },
            Intermediate: {
                grammar: [
                    {
                        question: "Which is the correct past tense of 'aller' (to go) for 'nous' (we)?",
                        options: [
                            { id: 'a', text: 'nous allons', isCorrect: false },
                            { id: 'b', text: 'nous sommes allés', isCorrect: true },
                            { id: 'c', text: 'nous avons allé', isCorrect: false },
                            { id: 'd', text: 'nous allions', isCorrect: false }
                        ],
                        explanation: "'Aller' uses 'être' as auxiliary in past tense: 'nous sommes allés'."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'bibliothèque' mean?",
                        options: [
                            { id: 'a', text: 'Bookstore', isCorrect: false },
                            { id: 'b', text: 'Library', isCorrect: true },
                            { id: 'c', text: 'Museum', isCorrect: false },
                            { id: 'd', text: 'School', isCorrect: false }
                        ],
                        explanation: "'Bibliothèque' means library in French."
                    }
                ],
                reading: [
                    {
                        question: "In 'Je voudrais un café, s'il vous plaît', what is being requested?",
                        options: [
                            { id: 'a', text: 'Tea', isCorrect: false },
                            { id: 'b', text: 'Coffee', isCorrect: true },
                            { id: 'c', text: 'Water', isCorrect: false },
                            { id: 'd', text: 'Juice', isCorrect: false }
                        ],
                        explanation: "'Un café' means 'a coffee'. 'Je voudrais' is 'I would like'."
                    }
                ],
                comprehension: [
                    {
                        question: "What does 'avoir du mal à' mean?",
                        options: [
                            { id: 'a', text: 'To be good at', isCorrect: false },
                            { id: 'b', text: 'To have trouble with', isCorrect: true },
                            { id: 'c', text: 'To enjoy', isCorrect: false },
                            { id: 'd', text: 'To remember', isCorrect: false }
                        ],
                        explanation: "'Avoir du mal à' means 'to have trouble with' or 'to find it difficult to'."
                    }
                ],
                culture: [
                    {
                        question: "What time do French people typically have dinner?",
                        options: [
                            { id: 'a', text: '6:00 PM', isCorrect: false },
                            { id: 'b', text: '8:00 PM', isCorrect: true },
                            { id: 'c', text: '5:00 PM', isCorrect: false },
                            { id: 'd', text: '10:00 PM', isCorrect: false }
                        ],
                        explanation: "French dinner ('le dîner') is typically served around 8:00 PM or later."
                    }
                ]
            },
            Advanced: {
                grammar: [
                    {
                        question: "Choose the correct subjunctive form: 'Il faut que tu ___'",
                        options: [
                            { id: 'a', text: 'viens', isCorrect: false },
                            { id: 'b', text: 'viennes', isCorrect: true },
                            { id: 'c', text: 'venir', isCorrect: false },
                            { id: 'd', text: 'venais', isCorrect: false }
                        ],
                        explanation: "After 'il faut que', you must use the subjunctive: 'que tu viennes'."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'néanmoins' mean?",
                        options: [
                            { id: 'a', text: 'Therefore', isCorrect: false },
                            { id: 'b', text: 'Nevertheless', isCorrect: true },
                            { id: 'c', text: 'Moreover', isCorrect: false },
                            { id: 'd', text: 'Consequently', isCorrect: false }
                        ],
                        explanation: "'Néanmoins' means 'nevertheless' or 'however'."
                    }
                ],
                reading: [
                    {
                        question: "In 'Bien qu'il soit intelligent, il n'a pas réussi', what is implied?",
                        options: [
                            { id: 'a', text: 'He succeeded because he is smart', isCorrect: false },
                            { id: 'b', text: 'Despite being smart, he failed', isCorrect: true },
                            { id: 'c', text: 'He is not intelligent', isCorrect: false },
                            { id: 'd', text: 'Intelligence guarantees success', isCorrect: false }
                        ],
                        explanation: "'Bien que' means 'although/despite', showing contrast between being intelligent and failing."
                    }
                ],
                comprehension: [
                    {
                        question: "What does 'avoir le cafard' mean idiomatically?",
                        options: [
                            { id: 'a', text: 'To be energetic', isCorrect: false },
                            { id: 'b', text: 'To feel sad/depressed', isCorrect: true },
                            { id: 'c', text: 'To be angry', isCorrect: false },
                            { id: 'd', text: 'To be confused', isCorrect: false }
                        ],
                        explanation: "'Avoir le cafard' is an idiom meaning to feel blue or depressed."
                    }
                ],
                culture: [
                    {
                        question: "What is 'la rentrée' in French culture?",
                        options: [
                            { id: 'a', text: 'Summer vacation', isCorrect: false },
                            { id: 'b', text: 'Back-to-school period in September', isCorrect: true },
                            { id: 'c', text: 'Christmas holidays', isCorrect: false },
                            { id: 'd', text: 'Easter break', isCorrect: false }
                        ],
                        explanation: "'La rentrée' refers to the important back-to-school and back-to-work period in September."
                    }
                ]
            }
        },
        German: {
            Beginner: {
                grammar: [
                    {
                        question: "What is the correct form of 'sein' (to be) for 'ich' (I)?",
                        options: [
                            { id: 'a', text: 'bin', isCorrect: true },
                            { id: 'b', text: 'bist', isCorrect: false },
                            { id: 'c', text: 'ist', isCorrect: false },
                            { id: 'd', text: 'sind', isCorrect: false }
                        ],
                        explanation: "'Ich bin' is the correct first person singular form of 'sein'."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'Guten Tag' mean?",
                        options: [
                            { id: 'a', text: 'Good evening', isCorrect: false },
                            { id: 'b', text: 'Good day', isCorrect: true },
                            { id: 'c', text: 'Good morning', isCorrect: false },
                            { id: 'd', text: 'Good night', isCorrect: false }
                        ],
                        explanation: "'Guten Tag' is a common German greeting meaning 'good day'."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'Die Katze ist auf dem Tisch.' Where is the cat?",
                        options: [
                            { id: 'a', text: 'Under the table', isCorrect: false },
                            { id: 'b', text: 'On the table', isCorrect: true },
                            { id: 'c', text: 'Beside the table', isCorrect: false },
                            { id: 'd', text: 'Behind the table', isCorrect: false }
                        ],
                        explanation: "'auf dem Tisch' means 'on the table'."
                    }
                ],
                comprehension: [
                    {
                        question: "If someone asks 'Wie geht es Ihnen?', what do they want to know?",
                        options: [
                            { id: 'a', text: 'Your name', isCorrect: false },
                            { id: 'b', text: 'How you are doing', isCorrect: true },
                            { id: 'c', text: 'Where you live', isCorrect: false },
                            { id: 'd', text: 'What time it is', isCorrect: false }
                        ],
                        explanation: "'Wie geht es Ihnen?' is a formal way to ask 'How are you?' in German."
                    }
                ],
                culture: [
                    {
                        question: "What is a traditional German greeting gesture?",
                        options: [
                            { id: 'a', text: 'Firm handshake', isCorrect: true },
                            { id: 'b', text: 'Bow', isCorrect: false },
                            { id: 'c', text: 'Kiss on cheek', isCorrect: false },
                            { id: 'd', text: 'Wave from distance', isCorrect: false }
                        ],
                        explanation: "Germans typically greet with a firm handshake and direct eye contact."
                    }
                ]
            },
            Intermediate: {
                grammar: [
                    {
                        question: "Which article goes with 'Mädchen' (girl)?",
                        options: [
                            { id: 'a', text: 'der', isCorrect: false },
                            { id: 'b', text: 'die', isCorrect: false },
                            { id: 'c', text: 'das', isCorrect: true },
                            { id: 'd', text: 'den', isCorrect: false }
                        ],
                        explanation: "'Das Mädchen' - despite referring to a girl, 'Mädchen' is neuter gender."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'Krankenhaus' mean?",
                        options: [
                            { id: 'a', text: 'School', isCorrect: false },
                            { id: 'b', text: 'Hospital', isCorrect: true },
                            { id: 'c', text: 'Bank', isCorrect: false },
                            { id: 'd', text: 'Hotel', isCorrect: false }
                        ],
                        explanation: "'Krankenhaus' literally means 'house for the sick' = hospital."
                    }
                ],
                reading: [
                    {
                        question: "In 'Ich hätte gern einen Kaffee', what is being requested?",
                        options: [
                            { id: 'a', text: 'Tea', isCorrect: false },
                            { id: 'b', text: 'Coffee', isCorrect: true },
                            { id: 'c', text: 'Water', isCorrect: false },
                            { id: 'd', text: 'Beer', isCorrect: false }
                        ],
                        explanation: "'Einen Kaffee' means 'a coffee'. 'Ich hätte gern' is polite for 'I would like'."
                    }
                ],
                comprehension: [
                    {
                        question: "What does 'verschlafen' mean?",
                        options: [
                            { id: 'a', text: 'To sleep well', isCorrect: false },
                            { id: 'b', text: 'To oversleep', isCorrect: true },
                            { id: 'c', text: 'To fall asleep', isCorrect: false },
                            { id: 'd', text: 'To wake up', isCorrect: false }
                        ],
                        explanation: "'Verschlafen' means to oversleep or sleep through something."
                    }
                ],
                culture: [
                    {
                        question: "What is 'Oktoberfest'?",
                        options: [
                            { id: 'a', text: 'A harvest festival', isCorrect: false },
                            { id: 'b', text: 'A beer festival in Munich', isCorrect: true },
                            { id: 'c', text: 'A music festival', isCorrect: false },
                            { id: 'd', text: 'A Christmas market', isCorrect: false }
                        ],
                        explanation: "Oktoberfest is the world's largest beer festival held annually in Munich."
                    }
                ]
            },
            Advanced: {
                grammar: [
                    {
                        question: "Complete with correct subjunctive: 'Wenn ich reich ___'",
                        options: [
                            { id: 'a', text: 'bin', isCorrect: false },
                            { id: 'b', text: 'wäre', isCorrect: true },
                            { id: 'c', text: 'sei', isCorrect: false },
                            { id: 'd', text: 'war', isCorrect: false }
                        ],
                        explanation: "In unreal conditions, use Konjunktiv II: 'Wenn ich reich wäre' (If I were rich)."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'verschüchtert' mean?",
                        options: [
                            { id: 'a', text: 'Confident', isCorrect: false },
                            { id: 'b', text: 'Intimidated', isCorrect: true },
                            { id: 'c', text: 'Excited', isCorrect: false },
                            { id: 'd', text: 'Relaxed', isCorrect: false }
                        ],
                        explanation: "'Verschüchtert' means intimidated or made timid."
                    }
                ],
                reading: [
                    {
                        question: "In 'Obwohl er müde war, arbeitete er weiter', what happened?",
                        options: [
                            { id: 'a', text: 'He stopped working because he was tired', isCorrect: false },
                            { id: 'b', text: 'He continued working despite being tired', isCorrect: true },
                            { id: 'c', text: 'He was not tired', isCorrect: false },
                            { id: 'd', text: 'He went to sleep', isCorrect: false }
                        ],
                        explanation: "'Obwohl' means 'although', showing he continued working despite being tired."
                    }
                ],
                comprehension: [
                    {
                        question: "What does 'Verschlimmbessern' mean?",
                        options: [
                            { id: 'a', text: 'To improve greatly', isCorrect: false },
                            { id: 'b', text: 'To make worse by trying to improve', isCorrect: true },
                            { id: 'c', text: 'To fix perfectly', isCorrect: false },
                            { id: 'd', text: 'To ignore problems', isCorrect: false }
                        ],
                        explanation: "'Verschlimmbessern' is a German word meaning to make something worse while trying to improve it."
                    }
                ],
                culture: [
                    {
                        question: "What is 'Gemütlichkeit'?",
                        options: [
                            { id: 'a', text: 'Efficiency', isCorrect: false },
                            { id: 'b', text: 'Coziness and warmth', isCorrect: true },
                            { id: 'c', text: 'Strictness', isCorrect: false },
                            { id: 'd', text: 'Punctuality', isCorrect: false }
                        ],
                        explanation: "'Gemütlichkeit' describes a warm, cozy, convivial atmosphere or feeling."
                    }
                ]
            }
        },
        Russian: {
            Beginner: {
                grammar: [
                    {
                        question: "What is the correct form of 'быть' (to be) in present tense?",
                        options: [
                            { id: 'a', text: 'Usually omitted', isCorrect: true },
                            { id: 'b', text: 'есть', isCorrect: false },
                            { id: 'c', text: 'быть', isCorrect: false },
                            { id: 'd', text: 'был', isCorrect: false }
                        ],
                        explanation: "In Russian, the verb 'to be' is usually omitted in present tense: 'Я студент' (I am a student)."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'Привет' mean?",
                        options: [
                            { id: 'a', text: 'Goodbye', isCorrect: false },
                            { id: 'b', text: 'Hello/Hi', isCorrect: true },
                            { id: 'c', text: 'Please', isCorrect: false },
                            { id: 'd', text: 'Thank you', isCorrect: false }
                        ],
                        explanation: "'Привет' is an informal greeting meaning 'hello' or 'hi' in Russian."
                    }
                ],
                reading: [
                    {
                        question: "Read: 'Кот на столе.' Where is the cat?",
                        options: [
                            { id: 'a', text: 'Under the table', isCorrect: false },
                            { id: 'b', text: 'On the table', isCorrect: true },
                            { id: 'c', text: 'Near the table', isCorrect: false },
                            { id: 'd', text: 'Behind the table', isCorrect: false }
                        ],
                        explanation: "'На столе' means 'on the table'."
                    }
                ],
                comprehension: [
                    {
                        question: "If someone asks 'Как дела?', what do they want to know?",
                        options: [
                            { id: 'a', text: 'Your name', isCorrect: false },
                            { id: 'b', text: 'How things are going', isCorrect: true },
                            { id: 'c', text: 'Where you work', isCorrect: false },
                            { id: 'd', text: 'What time it is', isCorrect: false }
                        ],
                        explanation: "'Как дела?' is an informal way to ask 'How are things?' or 'How's it going?'"
                    }
                ],
                culture: [
                    {
                        question: "What should you do when entering a Russian home?",
                        options: [
                            { id: 'a', text: 'Keep shoes on', isCorrect: false },
                            { id: 'b', text: 'Remove shoes', isCorrect: true },
                            { id: 'c', text: 'Bow', isCorrect: false },
                            { id: 'd', text: 'Bring flowers in even numbers', isCorrect: false }
                        ],
                        explanation: "In Russian culture, it's customary to remove shoes when entering someone's home."
                    }
                ]
            },
            Intermediate: {
                grammar: [
                    {
                        question: "Which case is used with 'в магазин' (to the store)?",
                        options: [
                            { id: 'a', text: 'Nominative', isCorrect: false },
                            { id: 'b', text: 'Accusative', isCorrect: true },
                            { id: 'c', text: 'Genitive', isCorrect: false },
                            { id: 'd', text: 'Dative', isCorrect: false }
                        ],
                        explanation: "Movement 'to' a place uses accusative case: 'в магазин' (accusative)."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'одноклассник' mean?",
                        options: [
                            { id: 'a', text: 'Teacher', isCorrect: false },
                            { id: 'b', text: 'Classmate', isCorrect: true },
                            { id: 'c', text: 'Student', isCorrect: false },
                            { id: 'd', text: 'Friend', isCorrect: false }
                        ],
                        explanation: "'одноклассник' literally means 'same-class-person' = classmate."
                    }
                ],
                reading: [
                    {
                        question: "In 'Я хочу купить хлеб', what does the person want to do?",
                        options: [
                            { id: 'a', text: 'Sell bread', isCorrect: false },
                            { id: 'b', text: 'Buy bread', isCorrect: true },
                            { id: 'c', text: 'Bake bread', isCorrect: false },
                            { id: 'd', text: 'Eat bread', isCorrect: false }
                        ],
                        explanation: "'купить' means 'to buy', so 'Я хочу купить хлеб' = 'I want to buy bread'."
                    }
                ],
                comprehension: [
                    {
                        question: "What does 'ничего себе' express?",
                        options: [
                            { id: 'a', text: 'Boredom', isCorrect: false },
                            { id: 'b', text: 'Surprise/amazement', isCorrect: true },
                            { id: 'c', text: 'Sadness', isCorrect: false },
                            { id: 'd', text: 'Anger', isCorrect: false }
                        ],
                        explanation: "'ничего себе' is an expression of surprise, similar to 'wow!' or 'well I'll be!'"
                    }
                ],
                culture: [
                    {
                        question: "What is the traditional Russian tea service called?",
                        options: [
                            { id: 'a', text: 'Чайник', isCorrect: false },
                            { id: 'b', text: 'Самовар', isCorrect: true },
                            { id: 'c', text: 'Стакан', isCorrect: false },
                            { id: 'd', text: 'Блюдце', isCorrect: false }
                        ],
                        explanation: "A 'самовар' is the traditional Russian tea urn used to heat water for tea."
                    }
                ]
            },
            Advanced: {
                grammar: [
                    {
                        question: "Complete the conditional: 'Если бы я знал, я бы ___'",
                        options: [
                            { id: 'a', text: 'приду', isCorrect: false },
                            { id: 'b', text: 'пришёл бы', isCorrect: true },
                            { id: 'c', text: 'прийти', isCorrect: false },
                            { id: 'd', text: 'пришёл', isCorrect: false }
                        ],
                        explanation: "In conditional sentences with 'если бы', use 'бы' with past tense: 'пришёл бы'."
                    }
                ],
                vocabulary: [
                    {
                        question: "What does 'приблизительно' mean?",
                        options: [
                            { id: 'a', text: 'Exactly', isCorrect: false },
                            { id: 'b', text: 'Approximately', isCorrect: true },
                            { id: 'c', text: 'Definitely', isCorrect: false },
                            { id: 'd', text: 'Never', isCorrect: false }
                        ],
                        explanation: "'приблизительно' means 'approximately' or 'roughly'."
                    }
                ],
                reading: [
                    {
                        question: "In 'Хотя он устал, он продолжал работать', what happened?",
                        options: [
                            { id: 'a', text: 'He stopped working because he was tired', isCorrect: false },
                            { id: 'b', text: 'He continued working although tired', isCorrect: true },
                            { id: 'c', text: 'He was not tired', isCorrect: false },
                            { id: 'd', text: 'He went to rest', isCorrect: false }
                        ],
                        explanation: "'Хотя' means 'although', showing he continued despite being tired."
                    }
                ],
                comprehension: [
                    {
                        question: "What does 'медвежья услуга' mean idiomatically?",
                        options: [
                            { id: 'a', text: 'Great help', isCorrect: false },
                            { id: 'b', text: 'Harmful help', isCorrect: true },
                            { id: 'c', text: 'No help at all', isCorrect: false },
                            { id: 'd', text: 'Professional service', isCorrect: false }
                        ],
                        explanation: "'медвежья услуга' (bear's favor) means help that actually causes harm."
                    }
                ],
                culture: [
                    {
                        question: "What is 'дача' in Russian culture?",
                        options: [
                            { id: 'a', text: 'City apartment', isCorrect: false },
                            { id: 'b', text: 'Country house/cottage', isCorrect: true },
                            { id: 'c', text: 'Office building', isCorrect: false },
                            { id: 'd', text: 'Shopping center', isCorrect: false }
                        ],
                        explanation: "'дача' is a seasonal or year-round second home, often in the countryside."
                    }
                ]
            }
        }
    };

    // Add basic templates for other languages
    if (!templates[language]) {
        return [{
            question: `Sample ${category} question for ${language} (${level})`,
            options: [
                { id: 'a', text: 'Option A', isCorrect: true },
                { id: 'b', text: 'Option B', isCorrect: false },
                { id: 'c', text: 'Option C', isCorrect: false },
                { id: 'd', text: 'Option D', isCorrect: false }
            ],
            explanation: `This is a sample ${category} question for ${language} at ${level} level.`
        }];
    }

    const levelTemplates = templates[language][level];
    return levelTemplates[category] || [{
        question: `Sample ${category} question for ${language} (${level})`,
        options: [
            { id: 'a', text: 'Option A', isCorrect: true },
            { id: 'b', text: 'Option B', isCorrect: false },
            { id: 'c', text: 'Option C', isCorrect: false },
            { id: 'd', text: 'Option D', isCorrect: false }
        ],
        explanation: `This is a sample ${category} question for ${language} at ${level} level.`
    }];
};

// Utility function to shuffle array
const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

module.exports = seedTextQuestions;
