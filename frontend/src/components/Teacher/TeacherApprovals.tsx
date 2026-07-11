import React from 'react';
import {
    Box,
    Heading,
    Text,
    Badge,
    Button,
    VStack,
    HStack,
    Avatar,
    Icon,
    Flex,
    Tooltip,
    Spinner,
    Center
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle,
    XCircle,
    MessageSquare,
    BookOpen,
    MonitorPlay,
} from 'lucide-react';

const MotionBox = motion(Box);
import { API_BASE_URL } from '../../config/api';

interface TeacherApprovalsProps {
    submissions: any[];
    loading: boolean;
    onReview: (id: number, status: 'Approved' | 'Rejected') => void;
    onOpenMessage: (projectId: number) => void;
}

const TeacherApprovals: React.FC<TeacherApprovalsProps> = ({ submissions, loading, onReview, onOpenMessage }) => {

    const scoreColor = (score: number | null | undefined): string => {
        if (score === null || score === undefined) return 'gray';
        if (score >= 7.5) return 'cyan';
        if (score >= 5) return 'yellow';
        return 'red';
    };

    if (loading) {
        return (
            <Center h="50vh">
                <Spinner size="xl" color="cyan.400" thickness="4px" />
            </Center>
        );
    }

    if (submissions.length === 0) {
        return (
            <Flex direction="column" align="center" justify="center" h="50vh" bg="rgba(255, 255, 255, 0.02)" borderRadius="2xl" border="1px dashed" borderColor="gray.700">
                <Icon as={CheckCircle} size={48} color="green.400" mb={4} opacity={0.6} />
                <Text color="gray.400" fontSize="lg">All caught up! No pending submissions.</Text>
            </Flex>
        );
    }

    return (
        <VStack spacing={6} align="stretch">
            <Flex justify="space-between" align="center">
                <Heading size="lg" bgGradient="linear(to-r, white, gray.400)" bgClip="text">Project Approvals</Heading>
                <Badge colorScheme="orange" p={2} borderRadius="md" variant="subtle" border="1px solid" borderColor="orange.500">
                    {submissions.length} Pending
                </Badge>
            </Flex>

            <VStack spacing={6} align="stretch">
                <AnimatePresence>
                    {submissions.map((sub, index) => (
                        <MotionBox
                            key={sub.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                            transition={{ delay: index * 0.05 }}
                            p={6}
                            borderRadius="2xl"
                            bg="rgba(10, 10, 25, 0.6)"
                            border="1px solid rgba(255, 255, 255, 0.08)"
                            backdropFilter="blur(10px)"
                            boxShadow="0 4px 20px rgba(0,0,0,0.2)"
                            whileHover={{
                                scale: 1.005,
                                borderColor: 'rgba(0, 240, 255, 0.3)',
                                boxShadow: '0 10px 30px rgba(0, 240, 255, 0.05)'
                            }}
                        >
                            <Flex justify="space-between" mb={4} direction={{ base: "column", md: "row" }} gap={4}>
                                <HStack align="flex-start" spacing={4}>
                                    <Avatar
                                        size="md"
                                        name={sub.student?.username}
                                        src={sub.student?.username ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${sub.student.username}` : undefined}
                                        border="2px solid"
                                        borderColor="cyan.500"
                                    />
                                    <Box>
                                        <Heading size="md" color="white" mb={1}>{sub.title}</Heading>
                                        <HStack>
                                            <Text fontSize="sm" color="cyan.400" fontWeight="bold">
                                                {sub.student?.first_name} {sub.student?.last_name}
                                            </Text>
                                            <Text fontSize="xs" color="gray.500">•</Text>
                                            <Text fontSize="xs" color="gray.500">{new Date(sub.created_at || Date.now()).toLocaleDateString()}</Text>
                                        </HStack>
                                    </Box>
                                </HStack>
                                <HStack>
                                    <Badge colorScheme="yellow" variant="solid" px={3} py={1} borderRadius="full">Submitted</Badge>
                                </HStack>
                            </Flex>

                            <Text fontSize="md" color="gray.300" mb={6} noOfLines={3} lineHeight="tall">
                                {sub.abstract_text}
                            </Text>

                            {/* AI Analysis Grid */}
                            <Box mb={6} bg="rgba(0,0,0,0.2)" p={4} borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100">
                                <Text fontSize="xs" color="gray.500" fontWeight="bold" textTransform="uppercase" mb={3} letterSpacing="wider">
                                    AI Feasibility Analysis
                                </Text>
                                <Flex gap={4} wrap="wrap">
                                    <Tooltip label="Relevance to Course" hasArrow bg="gray.700">
                                        <Badge variant="outline" colorScheme={scoreColor(sub.relevance_score)} px={3} py={1} fontSize="xs">
                                            Relevance: {sub.relevance_score?.toFixed(1) ?? 'N/A'}
                                        </Badge>
                                    </Tooltip>
                                    <Tooltip label="Technical Feasibility" hasArrow bg="gray.700">
                                        <Badge variant="outline" colorScheme={scoreColor(sub.feasibility_score)} px={3} py={1} fontSize="xs">
                                            Feasibility: {sub.feasibility_score?.toFixed(1) ?? 'N/A'}
                                        </Badge>
                                    </Tooltip>
                                    <Tooltip label="Innovation Factor" hasArrow bg="gray.700">
                                        <Badge variant="outline" colorScheme={scoreColor(sub.innovation_score)} px={3} py={1} fontSize="xs">
                                            Innovation: {sub.innovation_score?.toFixed(1) ?? 'N/A'}
                                        </Badge>
                                    </Tooltip>
                                </Flex>

                                {/* AI Features */}
                                {sub.ai_summary && (
                                    <HStack mt={4} align="start" spacing={2} p={3} bg="rgba(49, 130, 206, 0.2)" borderRadius="lg">
                                        <Icon as={MonitorPlay} color="blue.300" mt={1} />
                                        <Text fontSize="sm" color="gray.300"><b>AI Summary:</b> {sub.ai_summary}</Text>
                                    </HStack>
                                )}
                            </Box>

                            {/* Action Bar */}
                            <Flex justify="space-between" align="center" pt={4} borderTop="1px solid" borderColor="whiteAlpha.100" wrap="wrap" gap={3}>
                                <HStack>
                                    {sub.abstract_file && (
                                        <Button
                                            size="sm"
                                            leftIcon={<Icon as={BookOpen} />}
                                            variant="ghost"
                                            colorScheme="cyan"
                                            as="a"
                                            href={sub.abstract_file.startsWith('http') ? sub.abstract_file : `${API_BASE_URL}${sub.abstract_file}`}
                                            target="_blank"
                                        >
                                            View PDF
                                        </Button>
                                    )}
                                    {sub.project_id && (
                                        <Button
                                            size="sm"
                                            leftIcon={<Icon as={MessageSquare} />}
                                            variant="ghost"
                                            colorScheme="blue"
                                            onClick={() => onOpenMessage(sub.project_id!)}
                                        >
                                            Chat
                                        </Button>
                                    )}
                                </HStack>

                                <HStack spacing={3}>
                                    <Button
                                        colorScheme="red"
                                        variant="outline"
                                        leftIcon={<Icon as={XCircle} />}
                                        onClick={() => onReview(sub.id, 'Rejected')}
                                        _hover={{ bg: "red.500", color: "white", borderColor: "red.500" }}
                                    >
                                        Reject
                                    </Button>
                                    <Button
                                        colorScheme="green"
                                        variant="solid"
                                        leftIcon={<Icon as={CheckCircle} />}
                                        onClick={() => onReview(sub.id, 'Approved')}
                                        boxShadow="0 0 15px rgba(72, 187, 120, 0.3)"
                                        _hover={{ transform: 'translateY(-2px)', boxShadow: '0 5px 20px rgba(72, 187, 120, 0.5)' }}
                                    >
                                        Approve Project
                                    </Button>
                                </HStack>
                            </Flex>
                        </MotionBox>
                    ))}
                </AnimatePresence>
            </VStack>
        </VStack>
    );
};

export default TeacherApprovals;
