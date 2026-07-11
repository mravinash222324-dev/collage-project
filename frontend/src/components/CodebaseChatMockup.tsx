
import React, { useState } from 'react';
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
    Divider
} from '@chakra-ui/react';
import { 
    Send, 
    Bot, 
    User, 
    Code, 
    FileText, 
    Cpu, 
    Terminal, 
    History, 
    Search, 
    Zap,
    ExternalLink,
    ChevronDown,
    ChevronUp,
    Github,
    Layers
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MotionFlex = motion(Flex);

interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: Date;
    sources?: string[];
    thinkingSteps?: string[];
}

const CodebaseChatMockup: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'ai',
            content: "Welcome to the **AI Codebase Lab**. I've indexed your repository. You can ask me about architecture, specific logic flow, or even request code refactors.",
            timestamp: new Date(),
            thinkingSteps: ["Indexing complete", "Mapped 42 files"]
        }
    ]);
    const [input, setInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [showThinking, setShowThinking] = useState(true);

    const handleSend = () => {
        if (!input.trim()) return;
        
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: input,
            timestamp: new Date()
        };
        
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsThinking(true);

        // Mocking AI Response
        setTimeout(() => {
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'ai',
                content: `Based on your codebase, the login flow is handled in \`backend/authentication/views.py\`. It uses **JWT** for stateless authentication. 

\`\`\`python
# Example from your codebase
class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = authenticate(username=..., password=...)
            # ... returns JWT token
\`\`\`

You can find the token logic in the \`serializers.py\` file.`,
                timestamp: new Date(),
                sources: ['backend/authentication/views.py', 'backend/authentication/serializers.py'],
                thinkingSteps: [
                    "Searching for 'login' in views.py...",
                    "Checking JWT implementation in settings.py",
                    "Synthesizing explanation..."
                ]
            };
            setMessages(prev => [...prev, aiMsg]);
            setIsThinking(false);
        }, 2000);
    };

    return (
        <Flex 
            h="100vh" 
            bg="#050505" 
            color="white" 
            fontFamily="'Inter', sans-serif" 
            overflow="hidden"
            p={4}
        >
            {/* Left Sidebar - Project Pulse */}
            <VStack 
                w="280px" 
                bg="rgba(20, 20, 30, 0.4)" 
                backdropFilter="blur(10px)"
                borderRadius="2xl" 
                p={4} 
                spacing={6}
                border="1px solid rgba(255, 255, 255, 0.05)"
                display={{ base: 'none', lg: 'flex' }}
            >
                <HStack w="full" justify="space-between">
                    <HStack>
                        <Box p={2} bg="purple.600" borderRadius="lg">
                            <Layers size={18} />
                        </Box>
                        <Text fontWeight="bold">Project Pulse</Text>
                    </HStack>
                    <Badge colorScheme="green" variant="subtle" borderRadius="full" px={2}>Live</Badge>
                </HStack>

                <VStack w="full" align="start" spacing={4}>
                    <Text fontSize="xs" color="gray.500" fontWeight="bold" letterSpacing="widest">INDEXED FILES</Text>
                    <VStack w="full" align="start" spacing={2.5}>
                        {['views.py', 'models.py', 'App.tsx', 'api.ts'].map(file => (
                            <HStack key={file} w="full" p={2} borderRadius="md" _hover={{ bg: 'whiteAlpha.100' }} cursor="pointer">
                                <Code size={14} color="#A78BFA" />
                                <Text fontSize="xs" color="gray.300">{file}</Text>
                            </HStack>
                        ))}
                    </VStack>
                </VStack>

                <Divider borderColor="whiteAlpha.100" />

                <VStack w="full" align="start" spacing={4}>
                    <Text fontSize="xs" color="gray.500" fontWeight="bold" letterSpacing="widest">SUGGESTED</Text>
                    {['Explain Auth', 'DB Schema', 'API Endpoints'].map(q => (
                        <Button 
                            key={q}
                            variant="outline" 
                            size="xs" 
                            w="full" 
                            justifyContent="start" 
                            borderColor="whiteAlpha.200"
                            _hover={{ bg: 'purple.900', borderColor: 'purple.500' }}
                            leftIcon={<Zap size={12} color="#ECC94B" />}
                        >
                            {q}
                        </Button>
                    ))}
                </VStack>
            </VStack>

            {/* Main Chat Area */}
            <Flex flex={1} ml={4} direction="column" position="relative">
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
                                <Text fontSize="xs" color="gray.500">System Ready • v2.0</Text>
                            </HStack>
                        </Box>
                    </HStack>
                    <HStack>
                        <IconButton aria-label="History" icon={<History size={18} />} variant="ghost" size="sm" />
                        <IconButton aria-label="Settings" icon={<Cpu size={18} />} variant="ghost" size="sm" />
                    </HStack>
                </HStack>

                {/* Messages Container */}
                <VStack 
                    flex={1} 
                    overflowY="auto" 
                    spacing={6} 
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
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                direction="column"
                                align={msg.role === 'user' ? 'end' : 'start'}
                            >
                                <HStack spacing={3} align="start" maxW="85%">
                                    {msg.role === 'ai' && (
                                        <Avatar size="xs" icon={<Bot size={14} />} bg="purple.600" mt={1} />
                                    )}
                                    <VStack align={msg.role === 'user' ? 'end' : 'start'} spacing={2}>
                                        <Box
                                            p={4}
                                            borderRadius="2xl"
                                            bg={msg.role === 'user' ? 'blue.600' : 'rgba(255, 255, 255, 0.05)'}
                                            border="1px solid"
                                            borderColor={msg.role === 'user' ? 'blue.400' : 'rgba(255, 255, 255, 0.1)'}
                                            boxShadow={msg.role === 'user' ? '0 4px 20px rgba(49, 130, 206, 0.3)' : 'none'}
                                        >
                                            <Text fontSize="sm" lineHeight="tall" whiteSpace="pre-wrap">
                                                {msg.content}
                                            </Text>
                                        </Box>
                                        
                                        {msg.thinkingSteps && msg.role === 'ai' && (
                                            <Box w="full">
                                                <Button 
                                                    size="xs" 
                                                    variant="ghost" 
                                                    color="gray.500" 
                                                    leftIcon={showThinking ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
                                                    onClick={() => setShowThinking(!showThinking)}
                                                >
                                                    Agent Process
                                                </Button>
                                                <Collapse in={showThinking}>
                                                    <VStack align="start" pl={4} borderLeft="1px solid" borderColor="whiteAlpha.200" mt={2} spacing={1}>
                                                        {msg.thinkingSteps.map((step, i) => (
                                                            <HStack key={i} spacing={2}>
                                                                <Search size={10} color="#718096" />
                                                                <Text fontSize="10px" color="gray.500">{step}</Text>
                                                            </HStack>
                                                        ))}
                                                    </VStack>
                                                </Collapse>
                                            </Box>
                                        )}

                                        {msg.sources && (
                                            <HStack spacing={2} wrap="wrap">
                                                {msg.sources.map(src => (
                                                    <Badge 
                                                        key={src} 
                                                        variant="subtle" 
                                                        colorScheme="purple" 
                                                        fontSize="10px" 
                                                        textTransform="none"
                                                        borderRadius="md"
                                                        display="flex"
                                                        alignItems="center"
                                                        gap={1}
                                                        p={1}
                                                        cursor="pointer"
                                                        _hover={{ bg: 'purple.700' }}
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

                    {isThinking && (
                        <Flex w="full" justify="start" pl={8}>
                            <HStack spacing={3} bg="whiteAlpha.50" p={2} borderRadius="full" border="1px solid rgba(255,255,255,0.05)">
                                <Spinner size="xs" color="purple.400" />
                                <Text fontSize="xs" color="gray.400">Architect is thinking...</Text>
                            </HStack>
                        </Flex>
                    )}
                </VStack>

                {/* Input Section */}
                <Box p={4} bg="transparent">
                    <HStack 
                        bg="rgba(255, 255, 255, 0.05)" 
                        p={2} 
                        borderRadius="2xl" 
                        border="1px solid rgba(255, 255, 255, 0.1)"
                        _focusWithin={{ borderColor: 'purple.500', boxShadow: '0 0 15px rgba(139, 92, 246, 0.2)' }}
                        transition="all 0.2s"
                    >
                        <IconButton 
                            aria-label="Code" 
                            icon={<Terminal size={18} />} 
                            variant="ghost" 
                            size="sm" 
                            _hover={{ bg: 'whiteAlpha.200' }}
                        />
                        <Input 
                            placeholder="Ask me anything about the codebase..." 
                            variant="unstyled" 
                            px={2}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <IconButton 
                            aria-label="Send" 
                            icon={<Send size={18} />} 
                            colorScheme="purple" 
                            borderRadius="xl"
                            size="md"
                            onClick={handleSend}
                            isLoading={isThinking}
                        />
                    </HStack>
                    <Text fontSize="10px" color="gray.600" textAlign="center" mt={2}>
                        Powered by AI Codebase Analysis Engine • 2026
                    </Text>
                </Box>
            </Flex>

            {/* Right Sidebar - File Context */}
            <VStack 
                w="300px" 
                ml={4}
                bg="rgba(20, 20, 30, 0.4)" 
                backdropFilter="blur(10px)"
                borderRadius="2xl" 
                p={4} 
                spacing={4}
                border="1px solid rgba(255, 255, 255, 0.05)"
                display={{ base: 'none', xl: 'flex' }}
            >
                <HStack w="full">
                    <Code size={18} color="#06B6D4" />
                    <Text fontWeight="bold">File Insight</Text>
                </HStack>
                
                <Box 
                    flex={1} 
                    w="full" 
                    bg="blackAlpha.400" 
                    borderRadius="xl" 
                    p={3} 
                    fontFamily="monospace" 
                    fontSize="11px"
                    border="1px solid rgba(255,255,255,0.05)"
                    overflow="hidden"
                    position="relative"
                >
                    <Flex justify="space-between" mb={2}>
                        <Text color="gray.500">views.py</Text>
                        <ExternalLink size={12} color="#4A5568" />
                    </Flex>
                    <Text color="purple.300">class</Text> LoginView(APIView):
                    <br />
                    &nbsp;&nbsp;<Text color="cyan.300">def</Text> post(self, request):
                    <br />
                    &nbsp;&nbsp;&nbsp;&nbsp;serializer = LoginSerializer(data=request.data)
                    <br />
                    &nbsp;&nbsp;&nbsp;&nbsp;<Text color="orange.300">if</Text> serializer.is_valid():
                    <br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;user = authenticate(...)
                    <br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;token = get_tokens_for_user(user)
                    <br />
                    &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<Text color="green.300">return</Text> Response(token)
                    
                    <Box 
                        position="absolute" 
                        bottom={0} 
                        left={0} 
                        w="full" 
                        h="40px" 
                        bgGradient="linear(to-t, #050505, transparent)" 
                    />
                </Box>

                <VStack w="full" spacing={3}>
                    <HStack w="full" p={3} bg="whiteAlpha.50" borderRadius="xl" border="1px solid rgba(255,255,255,0.05)">
                        <Github size={16} />
                        <Box>
                            <Text fontSize="xs" color="gray.300">Last commit 2h ago</Text>
                            <Text fontSize="10px" color="gray.500">Update auth logic</Text>
                        </Box>
                    </HStack>
                </VStack>
            </VStack>
        </Flex>
    );
};

export default CodebaseChatMockup;
