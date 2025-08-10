const mongoose = require('mongoose');
const AudioQuestion = require('../models/AudioQuestion');

const seedAudioQuestions = async () => {
    try {
        // Clear existing audio questions
        await AudioQuestion.deleteMany({});
        console.log('Cleared existing audio questions');

        // Define languages and levels according to your model structure
        const languages = ['English', 'Spanish', 'French', 'Russian', 'German'];
        const levels = ['Beginner', 'Intermediate', 'Advanced'];
        const categories = ['words', 'phrase', 'sentence'];

        const questions = [];
        let questionIdCounter = 1;

        // Create questions for each language + level combination
        languages.forEach(language => {
            levels.forEach(level => {
                // Create 5 questions per language-level combination (2 words, 2 phrases, 1 sentence)
                categories.forEach((category, index) => {
                    const questionsPerCategory = category === 'sentence' ? 1 : 2;
                    for (let i = 0; i < questionsPerCategory; i++) {
                        const questionData = generateAudioQuestion(language, level, category, questionIdCounter, i);
                        questions.push(questionData);
                        questionIdCounter++;
                    }
                });
            });
        });

        // Insert questions with shuffled order
        const shuffledQuestions = shuffleArray(questions);
        const createdQuestions = await AudioQuestion.insertMany(shuffledQuestions);
        console.log(`✅ Seeded ${createdQuestions.length} audio questions successfully`);

        // Log summary by language and level
        const summary = {};
        createdQuestions.forEach(q => {
            const key = `${q.language}-${q.level}`;
            if (!summary[key]) summary[key] = 0;
            summary[key]++;
        });

        console.log('📊 Audio questions per language-level:');
        Object.entries(summary).forEach(([key, count]) => {
            console.log(`   - ${key}: ${count} questions`);
        });

        return createdQuestions;
    } catch (error) {
        console.error('❌ Error seeding audio questions:', error.message);
        throw error;
    }
};

const generateAudioQuestion = (language, level, category, id, categoryIndex) => {
    const templates = getAudioQuestionTemplates(language, level, category);
    // Use the categoryIndex to ensure unique questions within each category
    const templateIndex = categoryIndex % templates.length;
    const template = templates[templateIndex];

    return {
        questionId: `aq${String(id).padStart(3, '0')}`,
        question: template.question,
        expectedText: template.expectedText,
        phonetic: template.phonetic || '',
        language,
        level,
        category,
        validation: {
            threshold: level === 'Beginner' ? 67 : level === 'Intermediate' ? 80 : 90
        },
        isActive: true
    };
};

const getAudioQuestionTemplates = (language, level, category) => {
    const templates = {
        English: {
            Beginner: {
                words: [
                    {
                        question: "Pronounce this word: 'Hello'",
                        expectedText: "Hello",
                        phonetic: "/həˈloʊ/",
                        hints: ["A common greeting word"]
                    },
                    {
                        question: "Pronounce this word: 'Water'",
                        expectedText: "Water",
                        phonetic: "/ˈwɔtər/",
                        hints: ["A basic necessity liquid"]
                    },
                    {
                        question: "Pronounce this word: 'Cat'",
                        expectedText: "Cat",
                        phonetic: "/kæt/",
                        hints: ["A common household pet"]
                    },
                    {
                        question: "Pronounce this word: 'Book'",
                        expectedText: "Book",
                        phonetic: "/bʊk/",
                        hints: ["Something you read"]
                    },
                    {
                        question: "Pronounce this word: 'House'",
                        expectedText: "House",
                        phonetic: "/haʊs/",
                        hints: ["A place where people live"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronounce this phrase: 'Thank you'",
                        expectedText: "Thank you",
                        phonetic: "/θæŋk juː/",
                        hints: ["An expression of gratitude"]
                    },
                    {
                        question: "Pronounce this phrase: 'Good morning'",
                        expectedText: "Good morning",
                        phonetic: "/ɡʊd ˈmɔrnɪŋ/",
                        hints: ["A greeting used in the morning"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronounce this sentence: 'My name is Sarah and I live in New York.'",
                        expectedText: "My name is Sarah and I live in New York.",
                        hints: ["A simple introduction sentence"]
                    }
                ]
            },
            Intermediate: {
                words: [
                    {
                        question: "Pronounce this word: 'Pronunciation'",
                        expectedText: "Pronunciation",
                        phonetic: "/prəˌnʌnsiˈeɪʃən/",
                        hints: ["Break it into syllables: pro-nun-ci-a-tion"]
                    },
                    {
                        question: "Pronounce this word: 'Restaurant'",
                        expectedText: "Restaurant",
                        phonetic: "/ˈrɛstərɑnt/",
                        hints: ["A place where people eat meals"]
                    },
                    {
                        question: "Pronounce this word: 'Beautiful'",
                        expectedText: "Beautiful",
                        phonetic: "/ˈbjuːtɪfəl/",
                        hints: ["Describing something lovely to look at"]
                    },
                    {
                        question: "Pronounce this word: 'Comfortable'",
                        expectedText: "Comfortable",
                        phonetic: "/ˈkʌmftəbəl/",
                        hints: ["Feeling relaxed and at ease"]
                    },
                    {
                        question: "Pronounce this word: 'Necessary'",
                        expectedText: "Necessary",
                        phonetic: "/ˈnɛsəˌsɛri/",
                        hints: ["Something that is needed or required"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronounce this phrase: 'Excuse me, please'",
                        expectedText: "Excuse me, please",
                        phonetic: "/ɪkˈskjuz mi plis/",
                        hints: ["A polite way to get attention"]
                    },
                    {
                        question: "Pronounce this phrase: 'How much does it cost?'",
                        expectedText: "How much does it cost?",
                        phonetic: "/haʊ mʌʧ dʌz ɪt kɔst/",
                        hints: ["Asking about price"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronounce this sentence: 'Yesterday I went to the library to study for my exam.'",
                        expectedText: "Yesterday I went to the library to study for my exam.",
                        hints: ["A story about studying at the library"]
                    }
                ]
            },
            Advanced: {
                words: [
                    {
                        question: "Pronounce this word: 'Entrepreneurship'",
                        expectedText: "Entrepreneurship",
                        phonetic: "/ˌɑntrəprəˈnɜrʃɪp/",
                        hints: ["Stress is on the fourth syllable: -NEUR-"]
                    },
                    {
                        question: "Pronounce this word: 'Pharmaceutical'",
                        expectedText: "Pharmaceutical",
                        phonetic: "/ˌfɑrməˈsuːtɪkəl/",
                        hints: ["Related to medicine and drugs"]
                    },
                    {
                        question: "Pronounce this word: 'Consciousness'",
                        expectedText: "Consciousness",
                        phonetic: "/ˈkɑnʃəsnəs/",
                        hints: ["State of being aware and awake"]
                    },
                    {
                        question: "Pronounce this word: 'Extraordinary'",
                        expectedText: "Extraordinary",
                        phonetic: "/ɪkˈstrɔrdəˌnɛri/",
                        hints: ["Beyond what is normal or usual"]
                    },
                    {
                        question: "Pronounce this word: 'Incomprehensible'",
                        expectedText: "Incomprehensible",
                        phonetic: "/ˌɪnkɑmprɪˈhɛnsəbəl/",
                        hints: ["Impossible to understand"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronounce this phrase: 'Nevertheless, the evidence suggests'",
                        expectedText: "Nevertheless, the evidence suggests",
                        phonetic: "/ˌnɛvərðəˈlɛs ðə ˈɛvədəns səˈdʒɛsts/",
                        hints: ["Academic transitional phrase"]
                    },
                    {
                        question: "Pronounce this phrase: 'In spite of the circumstances'",
                        expectedText: "In spite of the circumstances",
                        phonetic: "/ɪn spaɪt ʌv ðə ˈsɜrkəmˌstænsəz/",
                        hints: ["Formal expression meaning 'despite'"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronounce this sentence: 'The interdisciplinary approach to sustainable development requires collaboration between various stakeholders.'",
                        expectedText: "The interdisciplinary approach to sustainable development requires collaboration between various stakeholders.",
                        hints: ["Academic sentence about sustainable development"]
                    }
                ]
            }
        },
        Spanish: {
            Beginner: {
                words: [
                    {
                        question: "Pronuncia esta palabra: 'Hola'",
                        expectedText: "Hola",
                        phonetic: "/ˈo.la/",
                        hints: ["Un saludo común"]
                    },
                    {
                        question: "Pronuncia esta palabra: 'Agua'",
                        expectedText: "Agua",
                        phonetic: "/ˈa.ɣwa/",
                        hints: ["Líquido esencial para la vida"]
                    },
                    {
                        question: "Pronuncia esta palabra: 'Gato'",
                        expectedText: "Gato",
                        phonetic: "/ˈɡa.to/",
                        hints: ["Una mascota común"]
                    },
                    {
                        question: "Pronuncia esta palabra: 'Libro'",
                        expectedText: "Libro",
                        phonetic: "/ˈli.βro/",
                        hints: ["Algo que lees"]
                    },
                    {
                        question: "Pronuncia esta palabra: 'Casa'",
                        expectedText: "Casa",
                        phonetic: "/ˈka.sa/",
                        hints: ["Lugar donde vives"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronuncia esta frase: 'Muchas gracias'",
                        expectedText: "Muchas gracias",
                        phonetic: "/ˈmu.ʧas ˈɣra.θjas/",
                        hints: ["Expresión de agradecimiento"]
                    },
                    {
                        question: "Pronuncia esta frase: 'Buenos días'",
                        expectedText: "Buenos días",
                        phonetic: "/ˈbwe.nos ˈdi.as/",
                        hints: ["Saludo matutino"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronuncia esta oración: 'Me llamo María y vivo en Barcelona.'",
                        expectedText: "Me llamo María y vivo en Barcelona.",
                        hints: ["Una oración de presentación simple"]
                    }
                ]
            },
            Intermediate: {
                words: [
                    {
                        question: "Pronuncia esta palabra: 'Pronunciación'",
                        expectedText: "Pronunciación",
                        phonetic: "/pro.nun.θja.ˈθjon/",
                        hints: ["Sepárala en sílabas: pro-nun-cia-ción"]
                    },
                    {
                        question: "Pronuncia esta palabra: 'Restaurante'",
                        expectedText: "Restaurante",
                        phonetic: "/res.taw.ˈran.te/",
                        hints: ["Lugar donde se sirven comidas"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronuncia esta frase: 'Disculpe, por favor'",
                        expectedText: "Disculpe, por favor",
                        phonetic: "/dis.ˈkul.pe por fa.ˈβor/",
                        hints: ["Manera educada de llamar la atención"]
                    },
                    {
                        question: "Pronuncia esta frase: '¿Cuánto cuesta esto?'",
                        expectedText: "¿Cuánto cuesta esto?",
                        phonetic: "/ˈkwan.to ˈkwes.ta ˈes.to/",
                        hints: ["Preguntando sobre el precio"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronuncia esta oración: 'Ayer fui a la biblioteca para estudiar para mi examen.'",
                        expectedText: "Ayer fui a la biblioteca para estudiar para mi examen.",
                        hints: ["Una historia sobre estudiar en la biblioteca"]
                    }
                ]
            },
            Advanced: {
                words: [
                    {
                        question: "Pronuncia esta palabra: 'Otorrinolaringólogo'",
                        expectedText: "Otorrinolaringólogo",
                        phonetic: "/o.to.ri.no.la.rin.ˈɡo.lo.ɣo/",
                        hints: ["El acento está en 'go': -GÓ-"]
                    },
                    {
                        question: "Pronuncia esta palabra: 'Farmacéutico'",
                        expectedText: "Farmacéutico",
                        phonetic: "/far.ma.ˈθew.ti.ko/",
                        hints: ["Relacionado con medicinas"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronuncia esta frase: 'Sin embargo, la evidencia sugiere'",
                        expectedText: "Sin embargo, la evidencia sugiere",
                        phonetic: "/sin em.ˈbar.ɣo la e.βi.ˈðen.θja su.ˈxje.re/",
                        hints: ["Frase de transición académica"]
                    },
                    {
                        question: "Pronuncia esta frase: 'A pesar de las circunstancias'",
                        expectedText: "A pesar de las circunstancias",
                        phonetic: "/a pe.ˈsar de las θir.kuns.ˈtan.θjas/",
                        hints: ["Expresión formal que significa 'despite'"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronuncia esta oración: 'El enfoque interdisciplinario del desarrollo sostenible requiere colaboración entre varios actores interesados.'",
                        expectedText: "El enfoque interdisciplinario del desarrollo sostenible requiere colaboración entre varios actores interesados.",
                        hints: ["Oración académica sobre desarrollo sostenible"]
                    }
                ]
            }
        },
        French: {
            Beginner: {
                words: [
                    {
                        question: "Pronuncie ce mot: 'Bonjour'",
                        expectedText: "Bonjour",
                        phonetic: "/bɔ̃.ˈʒuʁ/",
                        hints: ["Un salut commun"]
                    },
                    {
                        question: "Pronuncie ce mot: 'Eau'",
                        expectedText: "Eau",
                        phonetic: "/o/",
                        hints: ["Liquide essentiel"]
                    },
                    {
                        question: "Pronuncie ce mot: 'Chat'",
                        expectedText: "Chat",
                        phonetic: "/ʃa/",
                        hints: ["Un animal domestique"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronuncie cette phrase: 'Merci beaucoup'",
                        expectedText: "Merci beaucoup",
                        phonetic: "/mɛʁ.si bo.ˈku/",
                        hints: ["Expression de gratitude"]
                    },
                    {
                        question: "Pronuncie cette phrase: 'Bonne journée'",
                        expectedText: "Bonne journée",
                        phonetic: "/bɔn ʒuʁ.ˈne/",
                        hints: ["Souhait pour la journée"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronuncie cette phrase: 'Je m'appelle Marie et je vis à Paris.'",
                        expectedText: "Je m'appelle Marie et je vis à Paris.",
                        hints: ["Une phrase de présentation simple"]
                    }
                ]
            },
            Intermediate: {
                words: [
                    {
                        question: "Pronuncie ce mot: 'Prononciation'",
                        expectedText: "Prononciation",
                        phonetic: "/pʁɔ.nɔ̃.sja.ˈsjɔ̃/",
                        hints: ["Séparez en syllabes: pro-non-ci-a-tion"]
                    },
                    {
                        question: "Pronuncie ce mot: 'Restaurant'",
                        expectedText: "Restaurant",
                        phonetic: "/ʁɛs.to.ˈʁɑ̃/",
                        hints: ["Un lieu où l'on mange"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronuncie cette phrase: 'Excusez-moi, s'il vous plaît'",
                        expectedText: "Excusez-moi, s'il vous plaît",
                        phonetic: "/ɛks.kyze mwa sil vu plɛ/",
                        hints: ["Manière polie d'attirer l'attention"]
                    },
                    {
                        question: "Pronuncie cette phrase: 'Combien ça coûte?'",
                        expectedText: "Combien ça coûte?",
                        phonetic: "/kɔ̃.bjɛ̃ sa kut/",
                        hints: ["Demander le prix"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronuncie cette phrase: 'Hier je suis allé à la bibliothèque pour étudier pour mon examen.'",
                        expectedText: "Hier je suis allé à la bibliothèque pour étudier pour mon examen.",
                        hints: ["Une histoire sur l'étude à la bibliothèque"]
                    }
                ]
            },
            Advanced: {
                words: [
                    {
                        question: "Pronuncie ce mot: 'Anticonstitutionnellement'",
                        expectedText: "Anticonstitutionnellement",
                        phonetic: "/ɑ̃.ti.kɔ̃s.ti.ty.sjɔ.nɛl.ˈmɑ̃/",
                        hints: ["L'accent est sur la dernière syllabe"]
                    },
                    {
                        question: "Pronuncie ce mot: 'Pharmaceutique'",
                        expectedText: "Pharmaceutique",
                        phonetic: "/faʁ.ma.sø.ˈtik/",
                        hints: ["Relatif aux médicaments"]
                    }
                ],
                phrase: [
                    {
                        question: "Pronuncie cette phrase: 'Néanmoins, les preuves suggèrent'",
                        expectedText: "Néanmoins, les preuves suggèrent",
                        phonetic: "/ne.ɑ̃.mwɛ̃ le pʁøv syʒ.ˈʒɛʁ/",
                        hints: ["Phrase de transition académique"]
                    },
                    {
                        question: "Pronuncie cette phrase: 'Malgré les circonstances'",
                        expectedText: "Malgré les circonstances",
                        phonetic: "/mal.ɡʁe le siʁ.kɔ̃s.ˈtɑ̃s/",
                        hints: ["Expression formelle signifiant 'despite'"]
                    }
                ],
                sentence: [
                    {
                        question: "Pronuncie cette phrase: 'L'approche interdisciplinaire du développement durable nécessite une collaboration entre diverses parties prenantes.'",
                        expectedText: "L'approche interdisciplinaire du développement durable nécessite une collaboration entre diverses parties prenantes.",
                        hints: ["Phrase académique sur le développement durable"]
                    }
                ]
            }
        },
        German: {
            Beginner: {
                words: [
                    {
                        question: "Sprich dieses Wort aus: 'Hallo'",
                        expectedText: "Hallo",
                        phonetic: "/ˈhalo/",
                        hints: ["Eine gewöhnliche Begrüßung"]
                    },
                    {
                        question: "Sprich dieses Wort aus: 'Wasser'",
                        expectedText: "Wasser",
                        phonetic: "/ˈvasɐ/",
                        hints: ["Eine lebenswichtige Flüssigkeit"]
                    },
                    {
                        question: "Sprich dieses Wort aus: 'Katze'",
                        expectedText: "Katze",
                        phonetic: "/ˈkatsə/",
                        hints: ["Ein gewöhnliches Haustier"]
                    }
                ],
                phrase: [
                    {
                        question: "Sprich diese Phrase aus: 'Vielen Dank'",
                        expectedText: "Vielen Dank",
                        phonetic: "/ˈfiːlən daŋk/",
                        hints: ["Ausdruck der Dankbarkeit"]
                    },
                    {
                        question: "Sprich diese Phrase aus: 'Guten Morgen'",
                        expectedText: "Guten Morgen",
                        phonetic: "/ˈɡuːtn̩ ˈmɔʁɡən/",
                        hints: ["Morgendlicher Gruß"]
                    }
                ],
                sentence: [
                    {
                        question: "Sprich diesen Satz aus: 'Ich heiße Anna und ich wohne in Berlin.'",
                        expectedText: "Ich heiße Anna und ich wohne in Berlin.",
                        hints: ["Ein einfacher Vorstellungssatz"]
                    }
                ]
            },
            Intermediate: {
                words: [
                    {
                        question: "Sprich dieses Wort aus: 'Aussprache'",
                        expectedText: "Aussprache",
                        phonetic: "/ˈaʊ̯sˌʃpraːxə/",
                        hints: ["Teile es in Silben: Aus-spra-che"]
                    },
                    {
                        question: "Sprich dieses Wort aus: 'Restaurant'",
                        expectedText: "Restaurant",
                        phonetic: "/ʁɛstoˈʁɑ̃ː/",
                        hints: ["Ein Ort, wo man Mahlzeiten isst"]
                    }
                ],
                phrase: [
                    {
                        question: "Sprich diese Phrase aus: 'Entschuldigen Sie, bitte'",
                        expectedText: "Entschuldigen Sie, bitte",
                        phonetic: "/ɛntˈʃʊldɪɡən ziː ˈbɪtə/",
                        hints: ["Höfliche Art, Aufmerksamkeit zu erregen"]
                    },
                    {
                        question: "Sprich diese Phrase aus: 'Was kostet das?'",
                        expectedText: "Was kostet das?",
                        phonetic: "/vas ˈkɔstət das/",
                        hints: ["Nach dem Preis fragen"]
                    }
                ],
                sentence: [
                    {
                        question: "Sprich diesen Satz aus: 'Gestern bin ich in die Bibliothek gegangen, um für meine Prüfung zu lernen.'",
                        expectedText: "Gestern bin ich in die Bibliothek gegangen, um für meine Prüfung zu lernen.",
                        hints: ["Eine Geschichte über das Lernen in der Bibliothek"]
                    }
                ]
            },
            Advanced: {
                words: [
                    {
                        question: "Sprich dieses Wort aus: 'Verantwortlichkeit'",
                        expectedText: "Verantwortlichkeit",
                        phonetic: "/fɛɐ̯ˈantvɔʁtlɪçkaɪt/",
                        hints: ["Die Betonung liegt auf 'wort': Ver-ANT-wort-lich-keit"]
                    },
                    {
                        question: "Sprich dieses Wort aus: 'Pharmazeutisch'",
                        expectedText: "Pharmazeutisch",
                        phonetic: "/faʁmaˈtsɔɪtɪʃ/",
                        hints: ["Bezogen auf Medikamente"]
                    }
                ],
                phrase: [
                    {
                        question: "Sprich diese Phrase aus: 'Dennoch deuten die Beweise darauf hin'",
                        expectedText: "Dennoch deuten die Beweise darauf hin",
                        phonetic: "/ˈdɛnoːx ˈdɔɪtən diː bəˈvaɪzə daˈʁaʊf hɪn/",
                        hints: ["Akademische Übergangsphrase"]
                    },
                    {
                        question: "Sprich diese Phrase aus: 'Trotz der Umstände'",
                        expectedText: "Trotz der Umstände",
                        phonetic: "/tʁoːts deːɐ̯ ˈʊmˌʃtɛndə/",
                        hints: ["Formaler Ausdruck für 'despite'"]
                    }
                ],
                sentence: [
                    {
                        question: "Sprich diesen Satz aus: 'Der interdisziplinäre Ansatz für nachhaltige Entwicklung erfordert Zusammenarbeit zwischen verschiedenen Interessengruppen.'",
                        expectedText: "Der interdisziplinäre Ansatz für nachhaltige Entwicklung erfordert Zusammenarbeit zwischen verschiedenen Interessengruppen.",
                        hints: ["Akademischer Satz über nachhaltige Entwicklung"]
                    }
                ]
            }
        },
        Russian: {
            Beginner: {
                words: [
                    {
                        question: "Произнеси это слово: 'Привет'",
                        expectedText: "Привет",
                        phonetic: "/prʲɪˈvʲet/",
                        hints: ["Обычное приветствие"]
                    },
                    {
                        question: "Произнеси это слово: 'Вода'",
                        expectedText: "Вода",
                        phonetic: "/vɐˈda/",
                        hints: ["Жизненно важная жидкость"]
                    },
                    {
                        question: "Произнеси это слово: 'Кот'",
                        expectedText: "Кот",
                        phonetic: "/kot/",
                        hints: ["Обычное домашнее животное"]
                    }
                ],
                phrase: [
                    {
                        question: "Произнеси эту фразу: 'Большое спасибо'",
                        expectedText: "Большое спасибо",
                        phonetic: "/bɐlʲˈʂojə spɐˈsʲibə/",
                        hints: ["Выражение благодарности"]
                    },
                    {
                        question: "Произнеси эту фразу: 'Доброе утро'",
                        expectedText: "Доброе утро",
                        phonetic: "/ˈdobrəjə ˈutrə/",
                        hints: ["Утреннее приветствие"]
                    }
                ],
                sentence: [
                    {
                        question: "Произнеси это предложение: 'Меня зовут Анна и я живу в Москве.'",
                        expectedText: "Меня зовут Анна и я живу в Москве.",
                        hints: ["Простое предложение-представление"]
                    }
                ]
            },
            Intermediate: {
                words: [
                    {
                        question: "Произнеси это слово: 'Произношение'",
                        expectedText: "Произношение",
                        phonetic: "/prəɪznɐˈʂenʲɪjə/",
                        hints: ["Раздели на слоги: про-из-но-ше-ние"]
                    },
                    {
                        question: "Произнеси это слово: 'Ресторан'",
                        expectedText: "Ресторан",
                        phonetic: "/rʲɪstɐˈran/",
                        hints: ["Место, где едят"]
                    }
                ],
                phrase: [
                    {
                        question: "Произнеси эту фразу: 'Извините, пожалуйста'",
                        expectedText: "Извините, пожалуйста",
                        phonetic: "/ɪzvʲɪˈnʲitʲə pɐˈʐalʊjstə/",
                        hints: ["Вежливый способ привлечь внимание"]
                    },
                    {
                        question: "Произнеси эту фразу: 'Сколько это стоит?'",
                        expectedText: "Сколько это стоит?",
                        phonetic: "/ˈskolʲkə ˈetə ˈstoɪt/",
                        hints: ["Спрашивать о цене"]
                    }
                ],
                sentence: [
                    {
                        question: "Произнеси это предложение: 'Вчера я ходил в библиотеку готовиться к экзамену.'",
                        expectedText: "Вчера я ходил в библиотеку готовиться к экзамену.",
                        hints: ["История об учёбе в библиотеке"]
                    }
                ]
            },
            Advanced: {
                words: [
                    {
                        question: "Произнеси это слово: 'Ответственность'",
                        expectedText: "Ответственность",
                        phonetic: "/ɐtˈvʲetstvʲɪnəstʲ/",
                        hints: ["Ударение на третий слог: от-вет-СТВЕН-ность"]
                    },
                    {
                        question: "Произнеси это слово: 'Фармацевтический'",
                        expectedText: "Фармацевтический",
                        phonetic: "/fərmɐˈtsɛftʲɪtʂɪskʲɪj/",
                        hints: ["Связанный с лекарствами"]
                    }
                ],
                phrase: [
                    {
                        question: "Произнеси эту фразу: 'Тем не менее, доказательства указывают'",
                        expectedText: "Тем не менее, доказательства указывают",
                        phonetic: "/tʲem nʲe ˈmʲenʲeje dəkɐˈzatʲɪlʲstvə ʊˈkazɨvəjʊt/",
                        hints: ["Академическая переходная фраза"]
                    },
                    {
                        question: "Произнеси эту фразу: 'Несмотря на обстоятельства'",
                        expectedText: "Несмотря на обстоятельства",
                        phonetic: "/nʲɪsˈmotrʲə nə ɐbstɐˈjatʲɪlʲstvə/",
                        hints: ["Формальное выражение, означающее 'despite'"]
                    }
                ],
                sentence: [
                    {
                        question: "Произнеси это предложение: 'Междисциплинарный подход к устойчивому развитию требует сотрудничества между различными заинтересованными сторонами.'",
                        expectedText: "Междисциплинарный подход к устойчивому развитию требует сотрудничества между различными заинтересованными сторонами.",
                        hints: ["Академическое предложение об устойчивом развитии"]
                    }
                ]
            }
        }
    };

    // Add basic templates for any missing languages
    if (!templates[language]) {
        return [{
            question: `Pronounce this sample ${category} for ${language} (${level})`,
            expectedText: `Sample response for ${language}`,
            phonetic: '',
        }];
    }

    const levelTemplates = templates[language][level];
    return levelTemplates[category] || [{
        question: `Pronounce this sample ${category} for ${language} (${level})`,
        expectedText: `Sample response for ${language}`,
        phonetic: '',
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

module.exports = seedAudioQuestions;
