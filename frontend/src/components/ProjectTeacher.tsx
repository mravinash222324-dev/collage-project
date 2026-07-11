import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import {
    Box, VStack, HStack, Text, Input, Button, Heading,
    useToast, Spinner, Badge, Stack, SimpleGrid
} from '@chakra-ui/react';
import { Send, GraduationCap, BookOpen, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import api, { API_BASE_URL, AI_BASE_URL } from '../config/api';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const MotionBox = motion(Box);

interface ProjectTeacherProps {
    project: {
        id: number;
        title: string;
        abstract: string;
        tech_stack: string;
    };
    onClose: () => void;
}

const ProjectTeacher: React.FC<ProjectTeacherProps> = ({ project, onClose }) => {
    // State
    const [step, setStep] = useState<'loading' | 'selection' | 'lesson' | 'quiz' | 'complete' | 'report'>('loading');
    const [reportMarkdown, setReportMarkdown] = useState('');

    const [syllabus, setSyllabus] = useState<any[]>([]);
    const [concept, setConcept] = useState<any>(null);
    const [chatHistory, setChatHistory] = useState<any[]>([]);
    const [input, setInput] = useState('');
    const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
    const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
    const [score, setScore] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [loadingChat, setLoadingChat] = useState(false);

    // NEW STATE
    const [newTopic, setNewTopic] = useState('');
    const [loadingAdd, setLoadingAdd] = useState(false);

    const toast = useToast();
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom of chat
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [chatHistory, loadingChat, step]);

    // Handle Add/Delete
    const handleAddTopic = async () => {
        if (!newTopic.trim()) return;
        setLoadingAdd(true);
        try {
            const token = localStorage.getItem('accessToken');
            const res = await axios.post(`${API_BASE_URL}/teacher/syllabus/update/`, {
                project_id: project.id,
                action: 'add',
                topic_name: newTopic
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSyllabus(res.data.syllabus);
            setNewTopic('');
            toast({ title: 'Topic Added', status: 'success' });
        } catch (err: any) {
            console.error(err);
            toast({ title: 'Failed to add topic', description: err.response?.data?.error || "Error", status: 'error' });
        } finally {
            setLoadingAdd(false);
        }
    };

    const handleDeleteTopic = async (topicName: string) => {
        if (!confirm(`Remove ${topicName}?`)) return;
        try {
            const token = localStorage.getItem('accessToken');
            const res = await axios.post(`${API_BASE_URL}/teacher/syllabus/update/`, {
                project_id: project.id,
                action: 'delete',
                topic_name: topicName
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setSyllabus(res.data.syllabus);
            toast({ title: 'Topic Removed', status: 'success' });
        } catch (err: any) {
            console.error(err);
            toast({ title: 'Failed to remove topic', description: err.response?.data?.error || "Error", status: 'error' });
        }
    };


    // 1. Initial Load: Get Syllabus
    useEffect(() => {
        const fetchSyllabus = async () => {
            try {
                const activeUser = localStorage.getItem('username') || "Unknown";
                if (activeUser === "Unknown") {
                    console.error("No username found in session");
                    return;
                }

                const res = await axios.post(`${AI_BASE_URL}/teach-concept/syllabus`, {
                    student_username: activeUser
                });

                if (res.data.error) throw new Error(res.data.error);

                if (res.data.syllabus && Array.isArray(res.data.syllabus)) {
                    setSyllabus(res.data.syllabus);
                    setStep('selection');
                } else {
                    startLesson(null);
                }
            } catch (err) {
                console.error("Syllabus Error:", err);
                startLesson(null);
            }
        };
        fetchSyllabus();
    }, [project]);

    const startLesson = async (selectedConcept: any) => {
        setStep('loading');
        try {
            const res = await axios.post(`${AI_BASE_URL}/teach-concept/lesson`, {
                title: project.title,
                abstract: project.abstract,
                tech_stack: project.tech_stack || "General",
                concept: selectedConcept ? selectedConcept.name : null
            });

            if (res.data.error) throw new Error(res.data.error);

            setConcept(res.data);
            setChatHistory([{
                role: 'ai',
                content: `Hello! Let's dive into **${res.data.concept_name}**. ${res.data.lesson_intro}`
            }]);
            setStep('lesson');

        } catch (err) {
            console.error(err);
            toast({ title: 'Failed to prepare lesson', status: 'error' });
            onClose();
        }
    };

    // Scroll to bottom
    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [chatHistory]);

    // 2. Chat Logic
    const handleSend = async () => {
        if (!input.trim()) return;
        const msg = input;
        setInput('');
        setChatHistory(prev => [...prev, { role: 'user', content: msg }]);
        setLoadingChat(true);

        try {
            const res = await axios.post(`${AI_BASE_URL}/teach-concept/chat`, {
                title: project.title,
                abstract: project.abstract,
                current_concept: concept.concept_name,
                chat_history: chatHistory,
                user_message: msg
            });

            setChatHistory(prev => [...prev, { role: 'ai', content: res.data.reply }]);
        } catch (err) {
            toast({ title: 'Teacher is thinking...', status: 'warning' });
        } finally {
            setLoadingChat(false);
        }
    };

    // 3. Start Quiz
    const startQuiz = async () => {
        setLoadingChat(true);
        // Reset Logic
        setScore(0);
        setIsSubmitted(false);
        setQuizAnswers([]);

        try {
            const res = await axios.post(`${AI_BASE_URL}/teach-concept/quiz`, {
                title: project.title,
                concept: concept.concept_name
            });

            if (res.data.questions) {
                setQuizQuestions(res.data.questions);
                setQuizAnswers(new Array(res.data.questions.length).fill(-1));
                setStep('quiz');
            }
        } catch (err) {
            toast({ title: 'Could not generate quiz', status: 'error' });
        } finally {
            setLoadingChat(false);
        }
    };

    // 4. Submit Quiz
    const submitQuiz = async () => {
        let correctCount = 0;
        quizQuestions.forEach((q, idx) => {
            if (quizAnswers[idx] === q.correct_index) correctCount++;
        });

        const finalScore = Math.round((correctCount / quizQuestions.length) * 100);
        setScore(finalScore);
        setIsSubmitted(true);

        if (finalScore >= 60) {
            try {
                const res = await api.post('/gamification/mastery/', {
                    concept_name: concept.concept_name,
                    project_context: project.title,
                    score: finalScore
                });
                toast({
                    title: 'Concept Mastered!',
                    description: `You earned ${res.data.xp_gained} XP!`,
                    status: 'success',
                    duration: 5000
                });
            } catch (err) {
                console.error("Failed to save mastery", err);
            }
        }
        setStep('complete');
    };

    const generateReport = async () => {
        setStep('loading');
        try {
            const res = await axios.post(`${AI_BASE_URL}/teach-concept/generate-report`, {
                title: project.title,
                abstract: project.abstract,
                tech_stack: project.tech_stack || "Modern Web Stack"
            });

            if (res.data.report_markdown) {
                setReportMarkdown(res.data.report_markdown);
                setStep('report');
            } else {
                throw new Error("No report generated");
            }
        } catch (err) {
            toast({ title: 'Report Generation Failed', status: 'error' });
            setStep('selection');
        }
    };

    const downloadReport = () => {
        const element = document.createElement("a");
        const file = new Blob([reportMarkdown], { type: 'text/markdown' });
        element.href = URL.createObjectURL(file);
        element.download = "Project_Report.md";
        document.body.appendChild(element);
        element.click();
    };

    // Render
    return ReactDOM.createPortal(
        <Box
            position="fixed"
            top="0"
            left="0"
            w="100vw"
            h="100vh"
            bg="#0f111a"
            zIndex={9999}
            display="flex"
            flexDirection="column"
            fontFamily="'Inter', sans-serif"
        >
            {/* 1. Header (Fixed Height) */}
            <HStack h="60px" px={6} bg="#1a1d2d" borderBottom="1px solid" borderColor="whiteAlpha.100" justify="space-between" flexShrink={0}>
                <HStack>
                    <Box p={1.5} bg="cyan.500" borderRadius="md" boxShadow="0 0 15px rgba(6,182,212,0.5)">
                        <GraduationCap fill="white" size={18} />
                    </Box>
                    <VStack align="start" spacing={0} ml={2}>
                        <Heading size="sm" color="white" letterSpacing="wide">ODIN</Heading>
                        <Text fontSize="10px" color="gray.400" fontWeight="bold">Developed by Avinash</Text>
                    </VStack>
                    {step === 'report' && <Badge ml={4} colorScheme="orange">PROJECT REPORT</Badge>}
                </HStack>
                <Button size="xs" colorScheme="red" variant="ghost" onClick={onClose}>Close</Button>
            </HStack>

            {/* 2. Main Layout */}
            <Box flex={1} display="flex" overflow="hidden">
                {step === 'selection' ? (
                    <VStack flex={1} p={10} overflowY="auto" spacing={8} align="center" bgGradient="linear(to-b, #0f111a, #1a1d2d)">
                        <VStack spacing={3} mb={4}>
                            <Heading color="white" size="2xl">Select a Topic</Heading>
                            <Text color="gray.400">Choose a concept to master or generate resources.</Text>
                        </VStack>

                        {/* NEW: Report Generator Card */}
                        <MotionBox
                            whileHover={{ scale: 1.02 }}
                            onClick={generateReport}
                            p={6}
                            bgGradient="linear(to-r, orange.900, red.900)"
                            border="1px solid"
                            borderColor="orange.500"
                            borderRadius="xl"
                            cursor="pointer"
                            w="full" maxW="1200px"
                            boxShadow="0 0 30px rgba(237, 137, 54, 0.2)"
                        >
                            <HStack spacing={4}>
                                <Box p={3} bg="orange.500" borderRadius="full"><BookOpen color="white" size={24} /></Box>
                                <VStack align="start" spacing={0}>
                                    <Heading size="md" color="white">Generate Project Report (Chapters 1-5)</Heading>
                                    <Text color="orange.200" fontSize="sm">AI will write your full documentation automatically.</Text>
                                </VStack>
                            </HStack>
                        </MotionBox>

                        <HStack w="full" maxW="1200px" mb={6}>
                            <Input
                                placeholder="Add a custom topic (e.g. Dijkstra's Algorithm)"
                                value={newTopic}
                                onChange={(e) => setNewTopic(e.target.value)}
                                bg="#1a1d2d"
                                color="white"
                                border="1px solid"
                                borderColor="whiteAlpha.200"
                            />
                            <Button colorScheme="cyan" onClick={handleAddTopic} isLoading={loadingAdd}>
                                Add Topic
                            </Button>
                        </HStack>

                        <SimpleGrid columns={[1, 2, 3]} spacing={6} w="full" maxW="1200px">
                            {syllabus.map((topic: any, i: number) => (
                                <MotionBox
                                    key={i}
                                    whileHover={{ y: -5 }}
                                    p={6}
                                    bg="#1a1d2d"
                                    border="1px solid"
                                    borderColor="whiteAlpha.100"
                                    borderRadius="xl"
                                    position="relative" // For absolute positioning of delete
                                    _hover={{ borderColor: 'cyan.500', boxShadow: '0 0 20px rgba(6,182,212,0.2)' }}
                                >
                                    {/* Delete Button (Only for user added or if allow all) */}
                                    <Button
                                        size="xs"
                                        colorScheme="red"
                                        variant="ghost"
                                        position="absolute"
                                        top={2}
                                        right={2}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteTopic(topic.name);
                                        }}
                                    >
                                        X
                                    </Button>

                                    <Box onClick={() => startLesson(topic)} cursor="pointer">
                                        <Badge mb={3} colorScheme={topic.difficulty === 'Hard' ? 'red' : topic.difficulty === 'Medium' ? 'yellow' : 'green'}>
                                            {topic.difficulty}
                                        </Badge>
                                        <Heading size="md" color="white" mb={2}>{topic.name}</Heading>
                                        <Text fontSize="sm" color="gray.400">{topic.description}</Text>
                                    </Box>
                                </MotionBox>
                            ))}
                        </SimpleGrid>

                    </VStack>
                ) : step === 'report' ? (
                    <VStack flex={1} overflowY="hidden" p={0}>
                        <HStack w="full" p={4} bg="#131520" borderBottom="1px solid" borderColor="whiteAlpha.100" justify="space-between">
                            <Heading size="md" color="white">Generated Report Preview</Heading>
                            <HStack>
                                <Button variant="outline" colorScheme="gray" onClick={() => setStep('selection')}>Back</Button>
                                <Button colorScheme="green" onClick={downloadReport}>Download .MD File</Button>
                            </HStack>
                        </HStack>
                        <Box flex={1} w="full" maxW="900px" overflowY="auto" p={8} color="gray.300" className="markdown-body">
                            <ReactMarkdown components={{
                                h1: ({ node, ...props }) => <Heading size="2xl" color="white" mb={6} mt={4} {...props} />,
                                h2: ({ node, ...props }) => <Heading size="xl" color="cyan.400" mb={4} mt={8} borderBottom="1px solid" borderColor="gray.700" pb={2} {...props} />,
                                p: ({ node, ...props }) => <Text fontSize="lg" lineHeight="1.8" mb={4} {...props} />,
                                ul: ({ node, ...props }) => <Box as="ul" pl={6} mb={4} {...props} />,
                                li: ({ node, ...props }) => <Box as="li" mb={2} {...props} />
                            }}>
                                {reportMarkdown}
                            </ReactMarkdown>
                        </Box>
                    </VStack>
                ) : (
                    <>
                        {/* 3. Sidebar: Chat (Fixed Width 350px - 450px) */}
                        <VStack
                            w={{ base: "100%", md: "400px" }}
                            bg="#131520"
                            borderRight="1px solid"
                            borderColor="whiteAlpha.100"
                            spacing={0}
                            display={{ base: step === 'lesson' ? 'flex' : 'none', md: 'flex' }} // Responsive switching
                        >
                            {/* Chat Messages (Scrollable) */}
                            <Box
                                flex={1}
                                w="full"
                                overflowY="auto"
                                p={4}
                                ref={scrollRef}
                                css={{ '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { background: '#333' } }}
                            >
                                <VStack spacing={4} align="stretch" pb={4}>
                                    {chatHistory.map((msg, i) => (
                                        <Box
                                            key={i}
                                            alignSelf={msg.role === 'user' ? 'flex-end' : 'flex-start'}
                                            maxW="90%"
                                        >
                                            <Box
                                                p={3}
                                                bg={msg.role === 'user' ? 'cyan.600' : '#25293d'}
                                                color="white"
                                                borderRadius="lg"
                                                borderBottomRightRadius={msg.role === 'user' ? 0 : 'lg'}
                                                borderBottomLeftRadius={msg.role === 'ai' ? 0 : 'lg'}
                                                fontSize="sm"
                                                lineHeight="1.6"
                                                boxShadow="md"
                                            >
                                                {msg.role === 'ai' && <Text fontSize="xs" color="gray.400" mb={1} fontWeight="bold">ODIN</Text>}
                                                {msg.content}
                                            </Box>
                                        </Box>
                                    ))}
                                    {loadingChat && (
                                        <Box alignSelf="flex-start" p={3} bg="#25293d" borderRadius="lg" fontSize="sm">
                                            <HStack>
                                                <Spinner size="xs" color="cyan.400" />
                                                <Text color="gray.400">Thinking...</Text>
                                            </HStack>
                                        </Box>
                                    )}
                                </VStack>
                            </Box>

                            {/* Input Area (Fixed at Bottom) */}
                            <Box w="full" p={4} borderTop="1px solid" borderColor="whiteAlpha.100" bg="#131520">
                                <HStack>
                                    <Input
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                        placeholder="Ask a question..."
                                        bg="#1a1d2d"
                                        border="none"
                                        textColor="white"
                                        _focus={{ ring: 1, ringColor: "cyan.500" }}
                                    />
                                    <Button onClick={handleSend} colorScheme="cyan" variant="solid" size="md">
                                        <Send size={18} />
                                    </Button>
                                </HStack>
                            </Box>
                        </VStack>

                        {/* 4. Main Stage: Blackboard/Quiz (Flex Grow) */}
                        <Box flex={1} bg="#0f111a" overflowY="auto" p={8} position="relative">
                            <Box
                                position="absolute" inset={0} opacity={0.05}
                                backgroundImage="linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)"
                                backgroundSize="40px 40px"
                                pointerEvents="none"
                            />

                            {step === 'loading' && (
                                <VStack h="full" justify="center">
                                    <Spinner size="xl" color="cyan.500" thickness="4px" />
                                    <Text color="gray.400" mt={4}>Preparing Lesson Material...</Text>
                                </VStack>
                            )}

                            {step === 'lesson' && concept && (
                                <VStack maxW="800px" mx="auto" spacing={10} mt={10}>
                                    <VStack spacing={4} textAlign="center">
                                        <Badge colorScheme="cyan" px={3} py={1} borderRadius="full">LESSON MODE</Badge>
                                        <Heading size="3xl" color="white" lineHeight="1.2">{concept.concept_name}</Heading>
                                        <Text fontSize="2xl" color="gray.400">"{concept.analogy}"</Text>
                                    </VStack>

                                    <Box p={8} bg="#1a1d2d" borderRadius="2xl" border="1px solid" borderColor="whiteAlpha.100" boxShadow="xl">
                                        <Heading size="md" color="cyan.400" mb={4}>Introduction</Heading>
                                        <Text color="gray.300" fontSize="lg" lineHeight="1.8">
                                            {concept.lesson_intro}
                                        </Text>
                                    </Box>

                                    <Button
                                        size="lg"
                                        colorScheme="green"
                                        w="full"
                                        maxW="400px"
                                        h="60px"
                                        rightIcon={<CheckCircle />}
                                        onClick={startQuiz}
                                        boxShadow="0 0 20px rgba(72,187,120,0.3)"
                                        _hover={{ transform: 'scale(1.02)' }}
                                    >
                                        I'm Ready for the Quiz
                                    </Button>
                                </VStack>
                            )}

                            {step === 'quiz' && (
                                <VStack maxW="700px" mx="auto" spacing={8} mt={5}>
                                    <Heading color="white">Knowledge Check</Heading>
                                    {quizQuestions.map((q, i) => {
                                        // Review Logic
                                        const isReviewMode = isSubmitted; // If score exists, we are reviewing
                                        const userAnswer = quizAnswers[i];
                                        const isCorrect = userAnswer === q.correct_index;

                                        return (
                                            <Box key={i} w="full" p={6} bg="#1a1d2d" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100">
                                                <HStack justify="space-between" mb={4}>
                                                    <Text color="white" fontSize="lg" fontWeight="bold">{i + 1}. {q.question}</Text>
                                                    {isReviewMode && (
                                                        <Badge colorScheme={isCorrect ? 'green' : 'red'}>
                                                            {isCorrect ? 'Correct' : 'Incorrect'}
                                                        </Badge>
                                                    )}
                                                </HStack>

                                                <Stack spacing={3}>
                                                    {q.options.map((opt: string, optIdx: number) => {
                                                        // Determine Color for Review
                                                        let btnColor = 'gray'; // default
                                                        let variant = 'outline';

                                                        if (isReviewMode) {
                                                            if (optIdx === q.correct_index) {
                                                                btnColor = 'green'; // Show correct answer
                                                                variant = 'solid';
                                                            } else if (optIdx === userAnswer && !isCorrect) {
                                                                btnColor = 'red'; // Show user's wrong answer
                                                                variant = 'solid';
                                                            }
                                                        } else {
                                                            // Standard Quiz Mode
                                                            if (userAnswer === optIdx) {
                                                                btnColor = 'cyan';
                                                                variant = 'solid';
                                                            }
                                                        }

                                                        return (
                                                            <Button
                                                                key={optIdx}
                                                                variant={variant}
                                                                colorScheme={btnColor}
                                                                isDisabled={isReviewMode} // Disable clicking in review
                                                                justifyContent="flex-start"
                                                                h="auto" py={4} whiteSpace="normal" textAlign="left"
                                                                color={btnColor === 'gray' ? 'white' : undefined} // Keep white if outline
                                                                _hover={{ bg: !isReviewMode && userAnswer === optIdx ? 'cyan.600' : 'whiteAlpha.200' }}
                                                                onClick={() => {
                                                                    if (isReviewMode) return;
                                                                    const newAns = [...quizAnswers];
                                                                    newAns[i] = optIdx;
                                                                    setQuizAnswers(newAns);
                                                                }}
                                                            >
                                                                {opt}
                                                            </Button>
                                                        );
                                                    })}
                                                </Stack>
                                            </Box>
                                        );
                                    })}

                                    {isSubmitted ? (
                                        <Button colorScheme="cyan" size="lg" w="full" onClick={() => setStep('complete')}>Back to Score</Button>
                                    ) : (
                                        <Button colorScheme="green" size="lg" w="full" onClick={submitQuiz}>Submit Answers</Button>
                                    )}
                                </VStack>
                            )}

                            {step === 'complete' && (
                                <VStack h="full" justify="center" spacing={6}>
                                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                                        <Box p={8} bg={score >= 60 ? "green.500" : "red.500"} borderRadius="full" boxShadow="0 0 60px currentColor">
                                            {score >= 60 ? <CheckCircle size={80} color="white" /> : <GraduationCap size={80} color="white" />}
                                        </Box>
                                    </motion.div>
                                    <Heading size="4xl" color="white">{score}%</Heading>
                                    <Text fontSize="xl" color="gray.300">
                                        {score >= 60 ? "Mastery Achieved!" : "Keep practicing. You can do it!"}
                                    </Text>

                                    <HStack spacing={4}>
                                        <Button size="lg" variant="outline" colorScheme="cyan" onClick={() => setStep('quiz')}>Review Answers</Button>
                                        <Button size="lg" variant="solid" colorScheme="gray" onClick={() => setStep('selection')}>Back to Curriculum</Button>
                                    </HStack>
                                </VStack>
                            )}
                        </Box>
                    </>
                )}
            </Box>
        </Box>,
        document.body
    );
};

export default ProjectTeacher;
