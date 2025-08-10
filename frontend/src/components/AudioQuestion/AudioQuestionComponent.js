import React, { useState, useRef, useEffect } from 'react';

const AudioQuestionComponent = ({ question, onAnswer, onSkip, onNext, onFinish, isCorrect, showResult, resultType, similarity, userAnswer, isLastQuestion }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [transcription, setTranscription] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [shouldSubmit, setShouldSubmit] = useState(false);

    const recognition = useRef(null);
    const isRecordingRef = useRef(false);
    const shouldSubmitRef = useRef(false);

    // Clear local state when results are shown (parent handles the result)
    useEffect(() => {
        if (showResult) {
            setTranscription('');  // Clear transcription when result is shown
            setError('');
            setIsProcessing(false);
            setIsRecording(false);
            setShouldSubmit(false);
        }
    }, [showResult]);

    // Clear transcription when question changes (moving to next question)
    useEffect(() => {
        setTranscription('');
        setError('');
        setIsProcessing(false);
        setIsRecording(false);
        setShouldSubmit(false);
    }, [question]);

    // Sync refs with state
    useEffect(() => {
        isRecordingRef.current = isRecording;
        shouldSubmitRef.current = shouldSubmit;
    }, [isRecording, shouldSubmit]);

    useEffect(() => {
        // Initialize speech recognition if supported
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognition.current = new SpeechRecognition();

            recognition.current.continuous = true; // Keep listening until manually stopped
            recognition.current.interimResults = false;
            recognition.current.lang = getLanguageCode(question.language);

            // Remove any default timeout behavior
            if (recognition.current.serviceURI) {
                recognition.current.maxAlternatives = 1;
            }

            recognition.current.onstart = () => {
                setIsProcessing(true);
                setError('');
            };

            recognition.current.onresult = (event) => {
                // Get the most recent result
                const lastResult = event.results[event.results.length - 1];
                if (lastResult.isFinal) {
                    const transcript = lastResult[0].transcript;
                    setTranscription(transcript);
                }
                setIsProcessing(false);
            };

            recognition.current.onerror = (event) => {
                setError('Speech recognition not supported in this browser');
                setIsProcessing(false);
            };

            recognition.current.onend = () => {
                setIsProcessing(false);

                // Only set recording to false if user manually stopped
                // Otherwise, restart recognition to keep listening
                if (!shouldSubmitRef.current && isRecordingRef.current) {
                    try {
                        recognition.current.start();
                    } catch (error) {
                        // If we can't restart, just stop recording
                        setIsRecording(false);
                    }
                } else {
                    setIsRecording(false);
                }
            };
        } else {
            setError('Speech recognition not supported in this browser');
        }

        return () => {
            if (recognition.current) {
                recognition.current.abort();
            }
        };
    }, [question.language, onAnswer]);

    // Handle submission when transcription is ready and should submit
    useEffect(() => {
        if (shouldSubmit && transcription && transcription.trim()) {
            onAnswer(transcription);
            setShouldSubmit(false);
        }
    }, [shouldSubmit, transcription, onAnswer]);

    const getLanguageCode = (language) => {
        const languageCodes = {
            'Spanish': 'es-ES',
            'French': 'fr-FR',
            'German': 'de-DE',
            'English': 'en-US',
            'Russian': 'ru-RU'
        };
        return languageCodes[language] || 'en-US';
    };

    const startRecording = async () => {
        try {
            setIsRecording(true);
            setError('');
            setTranscription('');

            // Start speech recognition if available
            if (recognition.current && question.type !== 'listening') {
                recognition.current.start();
            }

        } catch (error) {
            setError('Microphone access denied or unavailable');
            console.error('Error accessing microphone:', error);
        }
    };

    const stopRecording = () => {
        setShouldSubmit(true);
        setIsRecording(false);

        if (recognition.current) {
            recognition.current.stop();
        }
    };

    const handleRerecord = () => {
        // Re-recording is just like starting fresh - same as start recording
        startRecording();
    };

    const handleSkip = () => {
        // Skip is just calling skip - same as initial skip
        onSkip();
    };

    const handleNext = () => {
        // Next is just calling next - same as skip but after result
        onNext();
    };

    const handleFinish = () => {
        // Finish is just calling finish
        onFinish();
    };

    const getQuestionTypeInstruction = () => {
        switch (question.type) {
            case 'pronunciation':
                return 'Speak clearly and pronounce the words correctly';
            case 'listening':
                return 'Listen carefully and repeat what you hear';
            case 'speaking':
                return 'Speak clearly and pronounce the words correctly';
            default:
                return 'Speak clearly and pronounce the words correctly';
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
            <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">
                        {question.type === 'pronunciation' ? 'Pronunciation Practice' :
                            question.type === 'listening' ? 'Listening Exercise' :
                                question.type === 'speaking' ? 'Speaking Practice' : 'Speech Practice'}
                    </h3>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                        {question.level}
                    </span>
                </div>

                <div className="mb-4">
                    <p className="text-xl text-gray-900 font-medium mb-2">{question.question}</p>
                    {question.phonetic && (
                        <p className="text-gray-600 italic">/{question.phonetic}/</p>
                    )}
                </div>

                <div className="text-center text-sm text-gray-600 mb-4">
                    {getQuestionTypeInstruction()}
                </div>
            </div>

            {/* Audio Controls */}
            <div className="space-y-4">
                {/* Recording Controls */}
                <div className="flex justify-center space-x-4 flex-wrap gap-2">
                    {!isRecording && !showResult && (
                        <>
                            {/* Start Recording Button - Red with Mic Emoji */}
                            <button
                                onClick={startRecording}
                                className="flex items-center space-x-2 bg-red-500 text-white px-6 py-3 rounded-lg hover:bg-red-600 transition-colors"
                                disabled={isProcessing}
                            >
                                <span>🎤</span>
                                <span>Start Recording</span>
                            </button>

                            {/* Skip Button - Gray */}
                            <button
                                onClick={handleSkip}
                                className="flex items-center space-x-2 bg-gray-400 text-white px-6 py-3 rounded-lg hover:bg-gray-500 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L8 12.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 009 6v1.798l-3.445-2.63z" clipRule="evenodd" />
                                </svg>
                                <span>Skip Question</span>
                            </button>
                        </>
                    )}

                    {!isRecording && showResult && (
                        <>
                            {/* Re-record Button - Orange */}
                            <button
                                onClick={handleRerecord}
                                className="flex items-center space-x-2 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
                                disabled={isProcessing}
                            >
                                <span>🎤</span>
                                <span>Re-record</span>
                            </button>
                        </>
                    )}

                    {/* While recording: Stop Recording (transforms from Re-record) */}
                    {isRecording && (
                        <div className="text-center">
                            <button
                                onClick={stopRecording}
                                className="flex items-center space-x-2 bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 transition-colors animate-pulse mx-auto"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                                </svg>
                                <span>Stop Recording</span>
                            </button>
                            <p className="text-sm text-gray-600 mt-2">
                                💡 Press "Stop Recording" once you're done speaking
                            </p>
                        </div>
                    )}
                </div>

                {/* Processing Indicator */}
                {isProcessing && (
                    <div className="text-center">
                        <div className="inline-flex items-center text-blue-600">
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Processing...
                        </div>
                    </div>
                )}

                {/* Transcription Display - only show when not showing result */}
                {transcription && !showResult && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-sm text-blue-800 mb-1">What you said:</p>
                        <p className="text-lg text-blue-900 font-medium">"{transcription}"</p>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800">{error}</p>
                    </div>
                )}

                {/* Result Display */}
                {showResult && (
                    <div>
                        <div className={`p-4 rounded-lg text-center ${resultType === 'correct' ? 'bg-green-100 text-green-800' :
                            resultType === 'close' ? 'bg-yellow-100 text-yellow-800' :
                                resultType === 'skipped' ? 'bg-gray-100 text-gray-800' :
                                    'bg-red-100 text-red-800'
                            }`}>
                            <p className="font-medium">
                                {resultType === 'correct' ? '✅ Correct Answer!' :
                                    resultType === 'close' ? '🟡 Close Enough!' :
                                        resultType === 'skipped' ? '⏭️ Question Skipped' :
                                            '❌ Wrong Answer'}
                            </p>

                            {/* Show user's answer for reference */}
                            {userAnswer && userAnswer !== 'Skipped' && (
                                <p className="text-sm mt-2">
                                    Your answer: "{userAnswer}"
                                </p>
                            )}

                            {/* Show expected answer for wrong, close, or skipped answers */}
                            {resultType !== 'correct' && question.expectedText && (
                                <p className="text-sm mt-2">
                                    Expected: "{question.expectedText}"
                                </p>
                            )}

                            {/* Show similarity score for close/wrong answers (not skipped) */}
                            {resultType !== 'correct' && resultType !== 'skipped' && similarity !== undefined && (
                                <p className="text-xs mt-2 opacity-75">
                                    Similarity: {Math.round(similarity)}%
                                </p>
                            )}

                            <p className="text-sm mt-2">
                                {resultType === 'correct' ? '🎉 Perfect pronunciation!' :
                                    resultType === 'close' ? '👏 Good effort! Very close!' :
                                        resultType === 'skipped' ? '📚 Try the next question!' :
                                            '💪 Keep practicing!'}
                            </p>
                        </div>

                        {/* Next Question Button - Green, below result */}
                        <div className="flex justify-center mt-4">
                            <button
                                onClick={isLastQuestion ? handleFinish : handleNext}
                                className="flex items-center space-x-2 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L8 12.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 009 6v1.798l-3.445-2.63z" clipRule="evenodd" />
                                </svg>
                                <span>{isLastQuestion ? 'Finish' : 'Next Question'}</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AudioQuestionComponent;
