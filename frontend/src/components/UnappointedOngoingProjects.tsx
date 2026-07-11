import React, { useEffect, useState, useCallback } from 'react';
import api from '../config/api';
import {
    Box,
    Flex,
    Heading,
    Text,
    SimpleGrid,
    Badge,
    Spinner,
    Icon,
    Button,
    Progress,
    VStack,
    HStack,
    Alert,
    AlertIcon,
    Center,
    useDisclosure,
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    Divider
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ExternalLink,
    Bookmark as BookmarkIcon,
    User,
    BookCopy,
    Activity
} from 'lucide-react';

const MotionBox = motion(Box);

interface Project {
    id: number;
    title: string;
    student_name: string;
    status: string;
    progress_percentage: number;
    category: string;
    submission_id: number;
    abstract_text: string;
    group_name?: string;
    teachers: string[];
}

const UnappointedOngoingProjects: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    const handleViewDetails = (project: Project) => {
        setSelectedProject(project);
        onOpen();
    };

    const fetchProjects = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/teacher/unappointed-ongoing/');
            setProjects(Array.isArray(response.data) ? response.data : []);
        } catch (err) {
            setError('Failed to fetch unappointed ongoing projects.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    if (loading) {
        return (
            <Flex direction="column" align="center" justify="center" minH="400px">
                <Spinner size="xl" color="cyan.400" thickness="4px" speed="0.65s" emptyColor="gray.800" mb={4} />
                <Text color="gray.400" className="animate-pulse">Scanning system for unmanaged projects...</Text>
            </Flex>
        );
    }

    return (
        <VStack spacing={8} align="stretch" w="full">
            <Box>
                <Heading
                    size="2xl"
                    bgGradient="linear(to-r, #00d2ff, #3a7bd5)"
                    bgClip="text"
                    mb={2}
                >
                    Global Project Monitor
                </Heading>
                <Text color="gray.400" fontSize="lg">
                    Monitor progress of projects managed by other teachers or currently unassigned.
                </Text>
            </Box>

            {error && (
                <Alert status="error" variant="subtle" borderRadius="xl">
                    <AlertIcon />
                    {error}
                </Alert>
            )}

            {projects.length === 0 ? (
                <Center
                    py={24}
                    bg="rgba(15, 23, 42, 0.5)"
                    borderRadius="3xl"
                    border="2px dashed"
                    borderColor="whiteAlpha.100"
                >
                    <VStack spacing={6}>
                        <Box p={6} bg="whiteAlpha.50" borderRadius="full">
                            <Icon as={BookmarkIcon} boxSize={10} color="gray.600" />
                        </Box>
                        <VStack spacing={2}>
                            <Heading size="md" color="whiteAlpha.800">No Other Projects</Heading>
                            <Text color="gray.500" maxW="md" textAlign="center">
                                There are no other ongoing projects in the system right now.
                            </Text>
                        </VStack>
                    </VStack>
                </Center>
            ) : (
                <SimpleGrid columns={{ base: 1, md: 2 }} spacing={8}>
                    <AnimatePresence>
                        {projects.map((project) => (
                            <MotionBox
                                key={project.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                p={8}
                                borderRadius="3xl"
                                bg="rgba(15, 23, 42, 1)"
                                border="1px solid"
                                borderColor="whiteAlpha.100"
                                transition="all 0.3s"
                                _hover={{
                                    borderColor: "cyan.400",
                                    transform: "translateY(-4px)",
                                    boxShadow: "0 0 30px rgba(0, 210, 255, 0.1)"
                                }}
                            >
                                <Flex justify="space-between" align="start" mb={6}>
                                    <HStack spacing={4}>
                                        <Center
                                            w={12}
                                            h={12}
                                            borderRadius="2xl"
                                            bg="cyan.400"
                                            color="white"
                                            fontWeight="bold"
                                            fontSize="xl"
                                            boxShadow="0 0 20px rgba(0, 210, 255, 0.3)"
                                        >
                                            {project.title.charAt(0)}
                                        </Center>
                                        <VStack align="start" spacing={0}>
                                            <Heading size="md" color="white" noOfLines={1}>
                                                {project.title}
                                            </Heading>
                                            <HStack spacing={2} divider={<Text color="gray.600">•</Text>}>
                                                <Text fontSize="sm" color="cyan.300" fontWeight="bold">
                                                    {project.group_name || 'No Group'}
                                                </Text>
                                                <Text fontSize="sm" color="gray.500">
                                                    By {project.student_name}
                                                </Text>
                                            </HStack>
                                        </VStack>
                                    </HStack>
                                    {project.teachers && project.teachers.length > 0 ? (
                                        <Badge
                                            colorScheme="purple"
                                            variant="subtle"
                                            px={3}
                                            py={1}
                                            borderRadius="full"
                                            fontSize="xs"
                                            textTransform="uppercase"
                                            letterSpacing="wider"
                                        >
                                            Mentored by {project.teachers[0]} {project.teachers.length > 1 && `+${project.teachers.length - 1}`}
                                        </Badge>
                                    ) : (
                                        <Badge
                                            colorScheme="orange"
                                            variant="subtle"
                                            px={3}
                                            py={1}
                                            borderRadius="full"
                                            fontSize="xs"
                                            textTransform="uppercase"
                                            letterSpacing="wider"
                                        >
                                            Unassigned
                                        </Badge>
                                    )}
                                </Flex>

                                <Box mb={8}>
                                    <Text color="gray.400" fontSize="sm" noOfLines={3} lineHeight="relaxed">
                                        {project.abstract_text}
                                    </Text>
                                </Box>

                                <VStack spacing={4} align="stretch">
                                    <Flex justify="space-between" align="center">
                                        <Text color="gray.500" fontSize="sm" fontWeight="medium">Development Progress</Text>
                                        <Text color="cyan.400" fontWeight="bold" fontSize="sm">{project.progress_percentage}%</Text>
                                    </Flex>
                                    <Progress
                                        value={project.progress_percentage}
                                        height="8px"
                                        borderRadius="full"
                                        bg="whiteAlpha.100"
                                        colorScheme="cyan"
                                        hasStripe
                                        isAnimated
                                    />
                                </VStack>

                                <Flex mt={8} pt={6} borderTop="1px solid" borderColor="whiteAlpha.100" justify="space-between" align="center">
                                    <Badge colorScheme="cyan" variant="solid" px={2} py={1} borderRadius="md" fontSize="2xs">
                                        {project.category}
                                    </Badge>
                                    <Button
                                        variant="ghost"
                                        color="gray.400"
                                        size="sm"
                                        rightIcon={<Icon as={ExternalLink} />}
                                        _hover={{ color: "white", bg: "whiteAlpha.100" }}
                                        onClick={() => handleViewDetails(project)}
                                    >
                                        View Details
                                    </Button>
                                </Flex>
                            </MotionBox>
                        ))}
                    </AnimatePresence>
                </SimpleGrid>
            )}

            {/* Project Details Modal */}
            <Modal isOpen={isOpen} onClose={onClose} size="3xl" scrollBehavior="inside">
                <ModalOverlay backdropFilter="blur(5px)" />
                <ModalContent bg="#0b1120" color="white" border="1px solid" borderColor="whiteAlpha.200" borderRadius="2xl">
                    <ModalHeader borderBottom="1px solid" borderColor="whiteAlpha.100" pb={4}>
                        <HStack justify="space-between">
                            <Text>{selectedProject?.title}</Text>
                            <Badge colorScheme={selectedProject?.status === 'Completed' ? 'green' : 'blue'} px={3} py={1} borderRadius="full">
                                {selectedProject?.status}
                            </Badge>
                        </HStack>
                    </ModalHeader>
                    <ModalCloseButton />
                    <ModalBody py={6}>
                        {selectedProject && (
                            <VStack align="stretch" spacing={6}>
                                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                                    <Box p={4} bg="whiteAlpha.50" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100">
                                        <HStack mb={2} color="gray.400">
                                            <Icon as={User} size={16} />
                                            <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">Student</Text>
                                        </HStack>
                                        <Text fontWeight="medium">{selectedProject.student_name}</Text>
                                        {selectedProject.group_name && (
                                            <Text fontSize="sm" color="cyan.400">{selectedProject.group_name}</Text>
                                        )}
                                    </Box>
                                    
                                    <Box p={4} bg="whiteAlpha.50" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100">
                                        <HStack mb={2} color="gray.400">
                                            <Icon as={BookCopy} size={16} />
                                            <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">Category</Text>
                                        </HStack>
                                        <Text fontWeight="medium">{selectedProject.category}</Text>
                                    </Box>

                                    <Box p={4} bg="whiteAlpha.50" borderRadius="xl" border="1px solid" borderColor="whiteAlpha.100">
                                        <HStack mb={2} color="gray.400">
                                            <Icon as={Activity} size={16} />
                                            <Text fontSize="sm" fontWeight="bold" textTransform="uppercase">Mentors</Text>
                                        </HStack>
                                        <Text fontWeight="medium">
                                            {selectedProject.teachers?.length > 0 ? selectedProject.teachers.join(', ') : 'Unassigned'}
                                        </Text>
                                    </Box>
                                </SimpleGrid>

                                <Box>
                                    <Text fontSize="sm" fontWeight="bold" color="gray.400" textTransform="uppercase" mb={3}>Development Progress</Text>
                                    <HStack spacing={4}>
                                        <Progress value={selectedProject.progress_percentage} flex="1" size="sm" colorScheme="cyan" borderRadius="full" bg="whiteAlpha.100" />
                                        <Text fontWeight="bold" color="cyan.400">{selectedProject.progress_percentage}%</Text>
                                    </HStack>
                                </Box>

                                <Divider borderColor="whiteAlpha.100" />

                                <Box>
                                    <Text fontSize="sm" fontWeight="bold" color="gray.400" textTransform="uppercase" mb={3}>Project Abstract</Text>
                                    <Text color="gray.300" lineHeight="tall" whiteSpace="pre-wrap">
                                        {selectedProject.abstract_text}
                                    </Text>
                                </Box>
                            </VStack>
                        )}
                    </ModalBody>
                    <ModalFooter borderTop="1px solid" borderColor="whiteAlpha.100" pt={4}>
                        <Button variant="ghost" mr={3} onClick={onClose} color="gray.400" _hover={{ bg: "whiteAlpha.100" }}>
                            Close Window
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>
        </VStack>
    );
};

export default UnappointedOngoingProjects;
