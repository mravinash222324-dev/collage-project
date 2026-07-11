
import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Flex,
    VStack,
    HStack,
    Text,
    Input,
    IconButton,
    Avatar,
    Badge,
    Spinner,
    Collapse,
    Button,
    Divider,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalBody,
    ModalCloseButton,
    useToast
} from '@chakra-ui/react';
import { 
    Send, 
    Bot, 
    User, 
    Code, 
    FileText, 
    Cpu, 
    Terminal, 
    Search,
    Zap,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import Editor from '@monaco-editor/react';
import { AI_BASE_URL } from '../config/api';

const MotionFlex = motion(Flex);

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
    sources?: string[];
    thinkingSteps?: string[];
    keySnippet?: string;
    relevantFile?: string;
}

interface ProjectCodebaseChatProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: number;
    githubLink?: string;
}

const ProjectCodebaseChat: React.FC<ProjectCodebaseChatProps> = ({ isOpen, onClose, projectId, githubLink }) => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'ai',
            content: "Hello! I am your **Codebase Architect**. I now use a primary **AI-Driven Discovery** method to find the most relevant files in your repository. Ask me anything about your project!",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showThinking, setShowThinking] = useState(true);
    const [activeSnippet, setActiveSnippet] = useState<{code: string; path: string} | null>(null);
    const [inspectedFiles, setInspectedFiles] = useState<string[]>([]);
    
    const [isSnippetLoading, setIsSnippetLoading] = useState(false);
    
    const toast = useToast();
    const chatEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    const getLanguageFromPath = (path: string) => {
        const ext = path.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'py': return 'python';
            case 'js':
            case 'jsx': return 'javascript';
            case 'ts':
            case 'tsx': return 'typescript';
            case 'html': return 'html';
            case 'css': return 'css';
            case 'json': return 'json';
            case 'md': return 'markdown';
            case 'yaml':
            case 'yml': return 'yaml';
            default: return 'text';
        }
    };

    const handleFileClick = async (path: string) => {
        setIsSnippetLoading(true);
        try {
            const token = localStorage.getItem('accessToken');
            // Using the existing chat-codebase endpoint but with a special query if we want, 
            // OR ideally we have a dedicated file-content endpoint. 
            // Let's check if there's a better way to fetch file content in the project.
            // For now, I'll simulate or use a direct GitHub content fetch if possible, 
            // but the safest is to ask the microservice or backend.
            
            // Assuming the backend has a way to get project files. 
            // Looking at the codebase, we might need a new endpoint or use the microservice.
            // I'll add a 'get-file' endpoint to the microservice for this.
            
            const repoUrl = githubLink || localStorage.getItem('last_repo_link') || '';
            const response = await axios.get(
                `${AI_BASE_URL}/repo-file`,
                { 
                    params: { repo: repoUrl, path: path },
                    headers: { Authorization: `Bearer ${token}` } 
                }
            );

            if (response.data && response.data.content) {
                setActiveSnippet({
                    code: response.data.content,
                    path: path
                });
            }
        } catch (error: any) {
            console.error(error);
            toast({
                title: 'File Fetch Failed',
                description: 'Could not load full file content.',
                status: 'warning',
                duration: 3000
            });
        } finally {
            setIsSnippetLoading(false);
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        const currentQuery = input;
        setInput('');
        setIsLoading(true);

        try {
            const token = localStorage.getItem('accessToken');
            const repoUrl = githubLink || localStorage.getItem('last_repo_link') || '';
            const response = await axios.post(
                `${AI_BASE_URL}/chat-codebase`,
                { query: currentQuery, github_repo_link: repoUrl, project_context: `Project ID: ${projectId}` },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            const data = response.data;
            
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: data.answer || "I couldn't find a specific answer for that.",
                timestamp: new Date(),
                sources: data.files_inspected || [],
                thinkingSteps: [
                    ...(data.search_terms && data.search_terms.length > 0 ? [`Keywords identified: ${data.search_terms.join(', ')}`] : []),
                    ...(data.files_inspected ? [`AI selected ${data.files_inspected.length} files as most relevant.`] : [])
                ],
                keySnippet: data.key_snippet,
                relevantFile: data.relevant_file
            };

            setMessages(prev => [...prev, aiMsg]);
            
            if (data.files_inspected) {
                setInspectedFiles(prev => Array.from(new Set([...prev, ...data.files_inspected])));
            }

            if (data.key_snippet) {
                setActiveSnippet({
                    code: data.key_snippet,
                    path: data.relevant_file || "Selected Snippet"
                });
            }

        } catch (error: any) {
            console.error(error);
            toast({
                title: 'Analysis Failed',
                description: error.response?.data?.error || 'Failed to connect to AI engine.',
                status: 'error'
            });
            setMessages(prev => [...prev, { 
                id: Date.now().toString(), 
                role: 'ai', 
                content: "I encountered an error while analyzing your codebase. Please ensure your GitHub link is correct and the repository is public or accessible.",
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="inside">
            <ModalOverlay backdropFilter="blur(20px) saturate(180%)" bg="rgba(0, 0, 0, 0.8)" />
            <ModalContent bg="#050505" color="white" margin={0} borderRadius={0}>
                <ModalCloseButton zIndex={10} color="gray.500" _hover={{ color: 'white' }} />
                <ModalBody p={0}>
                    <Flex h="100vh" w="100%" overflow="hidden" p={2}>
                        
                        {/* Left Sidebar - Discovered Files */}
                        <VStack 
                            w={{ base: "0", lg: "280px" }} 
                            bg="rgba(15, 15, 25, 0.6)" 
                            backdropFilter="blur(10px)"
                            borderRadius="2xl" 
                            p={4} 
                            spacing={6}
                            border="1px solid rgba(255, 255, 255, 0.05)"
                            display={{ base: 'none', lg: 'flex' }}
                        >
                            <HStack w="full" justify="space-between" mb={2}>
                                <HStack>
                                    <Box p={2} bg="purple.600" borderRadius="xl">
                                        <Layers size={18} />
                                    </Box>
                                    <VStack align="start" spacing={0}>
                                        <Text fontWeight="bold" fontSize="sm">Agent Discovery</Text>
                                        <Text fontSize="10px" color="gray.500">CLICK TO INSPECT</Text>
                                    </VStack>
                                </HStack>
                                <Badge colorScheme="green" variant="subtle" borderRadius="full">Active</Badge>
                            </HStack>

                            <VStack w="full" align="start" spacing={4} overflowY="auto" flex={1}>
                                <Text fontSize="xs" color="gray.500" fontWeight="bold" letterSpacing="widest">SELECTED FILES</Text>
                                <VStack w="full" align="start" spacing={2.5}>
                                    {inspectedFiles.length > 0 ? (
                                        inspectedFiles.map(file => (
                                            <HStack 
                                                key={file} 
                                                w="full" 
                                                p={2.5} 
                                                borderRadius="xl" 
                                                _hover={{ bg: 'whiteAlpha.100', transform: 'translateX(5px)' }} 
                                                transition="all 0.2s"
                                                cursor="pointer"
                                                border="1px solid transparent"
                                                borderColor={activeSnippet?.path === file ? 'purple.500' : 'transparent'}
                                                bg={activeSnippet?.path === file ? 'whiteAlpha.100' : 'transparent'}
                                                onClick={() => handleFileClick(file)}
                                            >
                                                <Box p={1.5} bg="whiteAlpha.50" borderRadius="lg">
                                                    <Code size={14} color="#A78BFA" />
                                                </Box>
                                                <Text fontSize="xs" color="gray.300" isTruncated title={file}>{file.split('/').pop()}</Text>
                                            </HStack>
                                        ))
                                    ) : (
                                        <Text fontSize="xs" color="gray.600" fontStyle="italic" pl={2}>Ask a question to start discovery...</Text>
                                    )}
                                </VStack>
                            </VStack>

                            <Divider borderColor="whiteAlpha.100" />

                            <VStack w="full" align="start" spacing={4}>
                                <Text fontSize="xs" color="gray.500" fontWeight="bold" letterSpacing="widest">QUICK ACTIONS</Text>
                                {['Explain Login Flow', 'Find DB Schema', 'Review Code Quality'].map(q => (
                                    <Button 
                                        key={q}
                                        variant="outline" 
                                        size="xs" 
                                        w="full" 
                                        justifyContent="start" 
                                        borderColor="whiteAlpha.200"
                                        _hover={{ bg: 'purple.900', borderColor: 'purple.500' }}
                                        leftIcon={<Zap size={12} color="#ECC94B" />}
                                        onClick={() => { setInput(q); handleSend(); }}
                                        isDisabled={isLoading}
                                        borderRadius="lg"
                                        h="32px"
                                    >
                                        {q}
                                    </Button>
                                ))}
                            </VStack>
                        </VStack>

                        {/* Main Chat Area */}
                        <Flex flex={1} mx={{ base: 0, lg: 4 }} direction="column" position="relative">
                            {/* Header */}
                            <HStack 
                                bg="rgba(255, 255, 255, 0.02)" 
                                p={4} 
                                borderRadius="2xl" 
                                mb={4} 
                                border="1px solid rgba(255, 255, 255, 0.05)"
                                justify="space-between"
                            >
                                <HStack spacing={4}>
                                    <Avatar size="sm" icon={<Bot size={20} />} bg="purple.600" ring={2} ringColor="purple.400" />
                                    <Box>
                                        <Text fontWeight="bold" fontSize="md">Codebase Architect</Text>
                                        <HStack spacing={1}>
                                            <Box w={2} h={2} borderRadius="full" bg="green.400" />
                                            <Text fontSize="xs" color="gray.500">AI Discovery Mode Enabled</Text>
                                        </HStack>
                                    </Box>
                                </HStack>
                            </HStack>

                            {/* Messages Container */}
                            <VStack 
                                flex={1} 
                                overflowY="auto" 
                                spacing={7} 
                                p={4}
                                css={{
                                    '&::-webkit-scrollbar': { width: '4px' },
                                    '&::-webkit-scrollbar-thumb': { background: '#2D3748', borderRadius: '10px' }
                                }}
                            >
                                <AnimatePresence>
                                    {messages.map((msg) => (
                                        <MotionFlex
                                            key={msg.id}
                                            w="full"
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            direction="column"
                                            align={msg.role === 'user' ? 'end' : 'start'}
                                        >
                                            <HStack spacing={3} align="start" maxW="90%">
                                                {msg.role === 'ai' && (
                                                    <Avatar size="xs" icon={<Bot size={14} />} bg="purple.600" mt={1} />
                                                )}
                                                <VStack align={msg.role === 'user' ? 'end' : 'start'} spacing={2.5}>
                                                    <Box
                                                        p={4}
                                                        borderRadius="2xl"
                                                        bg={msg.role === 'user' ? 'blue.600' : 'rgba(255, 255, 255, 0.06)'}
                                                        border="1px solid"
                                                        borderColor={msg.role === 'user' ? 'blue.400' : 'rgba(255, 255, 255, 0.1)'}
                                                        boxShadow={msg.role === 'user' ? '0 8px 32px rgba(49, 130, 206, 0.2)' : 'none'}
                                                        backdropFilter={msg.role === 'ai' ? 'blur(10px)' : 'none'}
                                                    >
                                                        <Box fontSize="sm" lineHeight="1.8" className="markdown-content" color="gray.100">
                                                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                                                        </Box>
                                                    </Box>
                                                    
                                                    {msg.thinkingSteps && msg.role === 'ai' && msg.thinkingSteps.length > 0 && (
                                                        <Box w="full">
                                                            <Button 
                                                                size="xs" 
                                                                variant="ghost" 
                                                                color="gray.500" 
                                                                leftIcon={showThinking ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
                                                                onClick={() => setShowThinking(!showThinking)}
                                                                _hover={{ bg: 'whiteAlpha.100' }}
                                                            >
                                                                Agent reasoning
                                                            </Button>
                                                            <Collapse in={showThinking}>
                                                                <VStack align="start" pl={4} borderLeft="1px solid" borderColor="purple.800" mt={2} spacing={1.5}>
                                                                    {msg.thinkingSteps.map((step, i) => (
                                                                        <HStack key={i} spacing={2}>
                                                                            <Search size={10} color="#7F9CF5" />
                                                                            <Text fontSize="10px" color="gray.500">{step}</Text>
                                                                        </HStack>
                                                                    ))}
                                                                </VStack>
                                                            </Collapse>
                                                        </Box>
                                                    )}

                                                    {msg.sources && msg.sources.length > 0 && (
                                                        <HStack spacing={2} wrap="wrap">
                                                            {msg.sources.map(src => (
                                                                <Badge 
                                                                    key={src} 
                                                                    variant="subtle" 
                                                                    colorScheme="purple" 
                                                                    fontSize="9px" 
                                                                    textTransform="none"
                                                                    borderRadius="lg"
                                                                    display="flex"
                                                                    alignItems="center"
                                                                    gap={1.5}
                                                                    p={1.5}
                                                                    cursor="pointer"
                                                                    _hover={{ bg: 'purple.700', transform: 'scale(1.05)' }}
                                                                    transition="all 0.2s"
                                                                    onClick={() => handleFileClick(src)}
                                                                >
                                                                    <FileText size={10} />
                                                                    {src.split('/').pop()}
                                                                </Badge>
                                                            ))}
                                                        </HStack>
                                                    )}
                                                </VStack>
                                                {msg.role === 'user' && (
                                                    <Avatar size="xs" icon={<User size={14} />} bg="blue.500" mt={1} />
                                                )}
                                            </HStack>
                                        </MotionFlex>
                                    ))}
                                </AnimatePresence>

                                {isLoading && (
                                    <Flex w="full" justify="start" pl={8}>
                                        <HStack spacing={3} bg="whiteAlpha.100" p={2.5} borderRadius="full" border="1px solid rgba(255,255,255,0.08)">
                                            <Spinner size="xs" color="purple.400" thickness="2px" />
                                            <Text fontSize="xs" color="gray.400" fontWeight="medium">Architect is performing deep exploration...</Text>
                                        </HStack>
                                    </Flex>
                                )}
                                <div ref={chatEndRef} />
                            </VStack>

                            {/* Input Section */}
                            <Box p={4} bg="transparent">
                                <HStack 
                                    bg="rgba(30, 30, 45, 0.7)" 
                                    p={2.5} 
                                    borderRadius="2xl" 
                                    border="1px solid rgba(255, 255, 255, 0.12)"
                                    _focusWithin={{ borderColor: 'purple.500', boxShadow: '0 0 25px rgba(139, 92, 246, 0.15)' }}
                                    transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
                                >
                                    <IconButton 
                                        aria-label="Code" 
                                        icon={<Terminal size={18} />} 
                                        variant="ghost" 
                                        size="sm" 
                                        _hover={{ bg: 'whiteAlpha.200' }}
                                        color="gray.400"
                                    />
                                    <Input 
                                        placeholder="Ask your Architect about the logic, refactors, or bugs..." 
                                        variant="unstyled" 
                                        px={2}
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                        isDisabled={isLoading}
                                        fontSize="sm"
                                        _placeholder={{ color: 'gray.600' }}
                                    />
                                    <IconButton 
                                        aria-label="Send" 
                                        icon={<Send size={18} />} 
                                        colorScheme="purple" 
                                        borderRadius="xl"
                                        size="md"
                                        onClick={handleSend}
                                        isLoading={isLoading}
                                        boxShadow="0 4px 12px rgba(128, 90, 213, 0.3)"
                                    />
                                </HStack>
                                <Text fontSize="10px" color="gray.600" textAlign="center" mt={3} letterSpacing="wider">
                                    ADVANCED REPOSITORY DISCOVERY ENGINE • 2026
                                </Text>
                            </Box>
                        </Flex>

                        {/* Right Sidebar - High-Fidelity Code Preview (Monaco) */}
                        <VStack 
                            w={{ base: "0", xl: "450px" }} 
                            ml={4}
                            bg="rgba(15, 15, 25, 0.6)" 
                            backdropFilter="blur(15px)"
                            borderRadius="2xl" 
                            p={5} 
                            spacing={5}
                            border="1px solid rgba(255, 255, 255, 0.08)"
                            display={{ base: 'none', xl: 'flex' }}
                        >
                            <HStack w="full" justify="space-between">
                                <HStack>
                                    <Box p={1.5} bg="cyan.900" borderRadius="lg">
                                        <Code size={18} color="#06B6D4" />
                                    </Box>
                                    <Text fontWeight="bold" fontSize="sm">Code Intelligence</Text>
                                </HStack>
                                {(activeSnippet || isSnippetLoading) && (
                                    <Badge colorScheme="cyan" variant="outline" fontSize="9px" borderRadius="full">
                                        {isSnippetLoading ? 'Fetching...' : 'Live Preview'}
                                    </Badge>
                                )}
                            </HStack>
                            
                            <Box 
                                flex={1} 
                                w="full" 
                                bg="#0d1117" 
                                borderRadius="2xl" 
                                overflow="hidden"
                                border="1px solid rgba(255,255,255,0.05)"
                                position="relative"
                                boxShadow="2xl"
                            >
                                {isSnippetLoading ? (
                                    <Flex direction="column" h="full" align="center" justify="center" bg="blackAlpha.400">
                                        <Spinner size="lg" color="cyan.400" thickness="4px" />
                                        <Text mt={4} fontSize="xs" color="gray.500">Retrieving full source from GitHub...</Text>
                                    </Flex>
                                ) : activeSnippet ? (
                                    <Flex direction="column" h="full">
                                        <HStack bg="#161b22" px={4} py={2} justify="space-between" borderBottom="1px solid rgba(255,255,255,0.05)">
                                            <HStack spacing={2}>
                                                <FileText size={12} color="#8b949e" />
                                                <Text color="#8b949e" fontSize="11px" fontFamily="monospace" fontWeight="medium">{activeSnippet.path}</Text>
                                            </HStack>
                                            <HStack spacing={3}>
                                                <Box w={3} h={3} borderRadius="full" bg="#ff5f56" />
                                                <Box w={3} h={3} borderRadius="full" bg="#ffbd2e" />
                                                <Box w={3} h={3} borderRadius="full" bg="#27c93f" />
                                            </HStack>
                                        </HStack>
                                        <Box flex={1}>
                                            <Editor
                                                height="100%"
                                                language={getLanguageFromPath(activeSnippet.path)}
                                                theme="vs-dark"
                                                value={activeSnippet.code}
                                                options={{
                                                    readOnly: true,
                                                    fontSize: 12,
                                                    minimap: { enabled: false },
                                                    scrollBeyondLastLine: false,
                                                    padding: { top: 10 },
                                                    fontFamily: "var(--chakra-fonts-mono)",
                                                    cursorStyle: "line",
                                                    lineNumbers: "on",
                                                    renderLineHighlight: "none",
                                                    scrollbar: {
                                                        vertical: 'visible',
                                                        horizontal: 'visible',
                                                        useShadows: false,
                                                        verticalScrollbarSize: 4,
                                                        horizontalScrollbarSize: 4
                                                    }
                                                }}
                                            />
                                        </Box>
                                    </Flex>
                                ) : (
                                    <Flex flex={1} h="full" direction="column" align="center" justify="center" p={10} textAlign="center">
                                        <Box p={6} bg="whiteAlpha.50" borderRadius="3xl" mb={6}>
                                            <Cpu size={48} color="#4A5568" />
                                        </Box>
                                        <Text color="gray.400" fontSize="md" fontWeight="bold">Architectural Insight</Text>
                                        <Text mt={2} color="gray.600" fontSize="xs" lineHeight="relaxed">
                                            The AI discovery process will extract critical logic components from your repository and render them here with full syntax highlighting.
                                        </Text>
                                    </Flex>
                                )}
                            </Box>

                            <VStack w="full" spacing={4}>
                                <HStack w="full" p={4} bg="whiteAlpha.50" borderRadius="2xl" border="1px solid rgba(255,255,255,0.06)" transition="all 0.2s" _hover={{ bg: 'whiteAlpha.100' }}>
                                    <Avatar size="xs" src={`https://github.com/${localStorage.getItem('username')}.png`} ring={1} ringColor="gray.600" />
                                    <Box flex={1}>
                                        <Text fontSize="11px" fontWeight="bold" color="gray.200">Repository Live Sync</Text>
                                        <Text fontSize="9px" color="gray.600">Deep scanning Project #{projectId}</Text>
                                    </Box>
                                    <IconButton size="xs" icon={<ExternalLink size={12}/>} variant="ghost" aria-label="Open Repo" />
                                </HStack>
                            </VStack>
                        </VStack>
                    </Flex>
                </ModalBody>
            </ModalContent>
        </Modal>
    );
};

export default ProjectCodebaseChat;
