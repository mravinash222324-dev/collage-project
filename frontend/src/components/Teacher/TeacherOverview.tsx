import React from 'react';
import {
    Box,
    Heading,
    Text,
    SimpleGrid,
    Icon,
    Flex,
    Button,
    VStack,
    HStack,

} from '@chakra-ui/react';

import {
    Activity,
    BookOpen,
    CheckSquare,
    AlertTriangle,
    User,
    CheckCircle,
    MessageSquare,
    Bell,
    ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';



interface TeacherOverviewProps {
    stats: any;
    submissions: any[];
    unappointedSubmissions: any[];
    activities: any[];
    setActiveView: (view: any) => void;
    greeting: string;
    currentTime: Date;
}

const TeacherOverview: React.FC<TeacherOverviewProps> = ({
    stats,
    submissions,
    // unappointedSubmissions, // Removed from view
    activities,
    setActiveView,
    greeting,
    currentTime
}) => {
    const navigate = useNavigate();

    const formatTimeAgo = (isoString: string) => {
        const date = new Date(isoString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        return `${Math.floor(diffInSeconds / 86400)}d ago`;
    };

    return (
        <VStack spacing={8} align="stretch">
            {/* Welcome Header */}
            <Flex justify="space-between" align="flex-end" mb={4}>
                <Box>
                    <Text fontSize="sm" color="cyan.400" fontWeight="bold" letterSpacing="widest" mb={1} textTransform="uppercase">
                        Command Center
                    </Text>
                    <Heading size="2xl" bgGradient="linear(to-r, white, gray.400)" bgClip="text" letterSpacing="tight">
                        {greeting}, Professor
                    </Heading>
                </Box>
                <VStack align="end" spacing={0}>
                    <Text fontSize="4xl" fontWeight="black" fontFamily="monospace" color="cyan.400" lineHeight="1" textShadow="0 0 20px rgba(0, 240, 255, 0.4)">
                        {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                    <Text fontSize="md" color="gray.500" fontWeight="medium">
                        {currentTime.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                    </Text>
                </VStack>
            </Flex>


            {/* --- Hero Section: Management Console & Quick Actions --- */}
            <Box>
                <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6} mb={8}>
                    {/* Primary Action: Assignments */}
                    <Button
                        height="140px"
                        variant="unstyled"
                        display="flex"
                        bg="linear-gradient(145deg, rgba(66, 153, 225, 0.15) 0%, rgba(66, 153, 225, 0.05) 100%)"
                        border="1px solid"
                        borderColor="blue.500"
                        backdropFilter="blur(10px)"
                        _hover={{
                            bg: "linear-gradient(145deg, rgba(66, 153, 225, 0.25) 0%, rgba(66, 153, 225, 0.1) 100%)",
                            transform: "translateY(-4px)",
                            boxShadow: "0 10px 30px -10px rgba(66, 153, 225, 0.4)"
                        }}
                        transition="all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)"
                        onClick={() => setActiveView('assignments')}
                        justifyContent="space-between"
                        alignItems="center"
                        p={8}
                        borderRadius="2xl"
                        w="full"
                        position="relative"
                        overflow="hidden"
                    >
                        {/* Background Decor */}
                        <Box position="absolute" right="-20px" bottom="-20px" opacity={0.1} transform="rotate(-15deg)">
                            <Icon as={BookOpen} size={120} color="blue.300" />
                        </Box>

                        <VStack align="start" spacing={1} zIndex={1}>
                            <HStack mb={2}>
                                <Box p={2} bg="blue.500" borderRadius="md" boxShadow="0 0 15px blue">
                                    <Icon as={BookOpen} size={20} color="white" />
                                </Box>
                                <Text fontSize="sm" color="blue.300" fontWeight="bold" letterSpacing="wide">ASSIGNMENTS</Text>
                            </HStack>
                            <Heading size="lg" color="white" fontWeight="black">Deploy</Heading>
                            <Text fontSize="sm" color="gray.400">Create & Manage Project Tasks</Text>
                        </VStack>

                        <Flex
                            w="40px" h="40px"
                            borderRadius="full"
                            border="1px solid"
                            borderColor="blue.500"
                            align="center"
                            justify="center"
                            bg="whiteAlpha.100"
                        >
                            <Icon as={ArrowRight} color="blue.300" size={20} />
                        </Flex>
                    </Button>

                    {/* Secondary Action: Submissions */}
                    <Button
                        height="140px"
                        variant="unstyled"
                        display="flex"
                        bg="linear-gradient(145deg, rgba(72, 187, 120, 0.15) 0%, rgba(72, 187, 120, 0.05) 100%)"
                        border="1px solid"
                        borderColor="green.500"
                        backdropFilter="blur(10px)"
                        _hover={{
                            bg: "linear-gradient(145deg, rgba(72, 187, 120, 0.25) 0%, rgba(72, 187, 120, 0.1) 100%)",
                            transform: "translateY(-4px)",
                            boxShadow: "0 10px 30px -10px rgba(72, 187, 120, 0.4)"
                        }}
                        transition="all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)"
                        onClick={() => setActiveView('approvals')}
                        justifyContent="space-between"
                        alignItems="center"
                        p={8}
                        borderRadius="2xl"
                        w="full"
                        position="relative"
                        overflow="hidden"
                    >
                        {/* Background Decor */}
                        <Box position="absolute" right="-20px" bottom="-20px" opacity={0.1} transform="rotate(-15deg)">
                            <Icon as={CheckSquare} size={120} color="green.300" />
                        </Box>

                        <VStack align="start" spacing={1} zIndex={1}>
                            <HStack mb={2}>
                                <Box p={2} bg="green.500" borderRadius="md" boxShadow="0 0 15px green">
                                    <Icon as={CheckSquare} size={20} color="white" />
                                </Box>
                                <Text fontSize="sm" color="green.300" fontWeight="bold" letterSpacing="wide">REVIEW</Text>
                            </HStack>
                            <Heading size="lg" color="white" fontWeight="black">Submissions</Heading>
                            <Text fontSize="sm" color="green.200">
                                {stats.pending_approvals > 0 ? `${stats.pending_approvals} Pending Review` : 'All Caught Up'}
                            </Text>
                        </VStack>

                        <Flex
                            w="40px" h="40px"
                            borderRadius="full"
                            border="1px solid"
                            borderColor="green.500"
                            align="center"
                            justify="center"
                            bg="whiteAlpha.100"
                        >
                            <Icon as={ArrowRight} color="green.300" size={20} />
                        </Flex>
                    </Button>

                    {/* Tertiary Action: Quick Actions Grid */}
                    <Box
                        height="140px"
                        p={4}
                        bg="whiteAlpha.50"
                        borderRadius="2xl"
                        border="1px solid"
                        borderColor="whiteAlpha.100"
                    >
                        <Text fontSize="xs" color="gray.500" fontWeight="bold" mb={3} ml={1}>QUICK ACTIONS</Text>
                        <SimpleGrid columns={2} spacing={2} h="calc(100% - 24px)">
                            <Button
                                variant="ghost"
                                h="full"
                                colorScheme="cyan"
                                flexDirection="column"
                                gap={2}
                                bg="whiteAlpha.50"
                                _hover={{ bg: "cyan.900", color: "cyan.200" }}
                                onClick={() => setActiveView('unappointed_ongoing')}
                            >
                                <Icon as={User} />
                                <Text fontSize="xs">Other Projects</Text>
                            </Button>
                            <Button
                                variant="ghost"
                                h="full"
                                colorScheme="orange"
                                flexDirection="column"
                                gap={2}
                                bg="whiteAlpha.50"
                                _hover={{ bg: "orange.900", color: "orange.200" }}
                                onClick={() => setActiveView('monitoring')}
                            >
                                <Icon as={Activity} />
                                <Text fontSize="xs">Monitor</Text>
                            </Button>
                        </SimpleGrid>
                    </Box>
                </SimpleGrid>
            </Box>

            {/* --- Secondary Content Split: Priority Inbox & Feed --- */}
            <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={8}>

                {/* LEFT: Priority Inbox */}
                <Box gridColumn={{ lg: "span 2" }}>

                    {/* Priority Inbox */}
                    <Box>
                        <Heading size="md" mb={6} color="gray.300" display="flex" alignItems="center" gap={2}>
                            <Icon as={AlertTriangle} color="orange.400" /> Priority Items
                        </Heading>

                        <VStack spacing={4} align="stretch">
                            {/* High Priority Quality Alerts */}
                            {submissions.filter((s: any) => (s.audit_security_score && s.audit_security_score < 70)).slice(0, 2).map((sub: any) => (
                                <HStack key={sub.id} p={4} bg="rgba(245, 101, 101, 0.1)" borderRadius="xl" borderLeft="4px solid" borderLeftColor="red.500" spacing={4}>
                                    <Icon as={AlertTriangle} color="red.400" size={24} />
                                    <Box flex={1}>
                                        <Text fontWeight="bold" color="red.200">Quality Alert: {sub.title}</Text>
                                        <Text fontSize="sm" color="gray.400">Security Score: {sub.audit_security_score}/100. Review advised.</Text>
                                    </Box>
                                    <Button size="sm" colorScheme="red" variant="outline" onClick={() => navigate(`/teacher/submissions/${sub.id}`)}>Review</Button>
                                </HStack>
                            ))}


                            {/* If No Alerts: Show Pending Approvals (limit 3) */}
                            {submissions.every((s: any) => !s.audit_security_score || s.audit_security_score >= 70) && submissions.length > 0 && (
                                <>
                                    <Text fontSize="sm" color="gray.500" fontWeight="bold" textTransform="uppercase" mb={2}>Pending Reviews</Text>
                                    {submissions.slice(0, 3).map((sub: any) => (
                                        <HStack key={sub.id} p={4} bg="rgba(66, 153, 225, 0.1)" borderRadius="xl" borderLeft="4px solid" borderLeftColor="blue.500" spacing={4}>
                                            <Icon as={CheckCircle} color="blue.400" size={24} />
                                            <Box flex={1}>
                                                <Text fontWeight="bold" color="blue.200">{sub.title}</Text>
                                                <Text fontSize="sm" color="gray.400">Submitted by {sub.student?.first_name || 'Student'}</Text>
                                            </Box>
                                            <Button size="sm" colorScheme="blue" variant="solid" onClick={() => navigate(`/teacher/submissions/${sub.id}`)}>Review</Button>
                                        </HStack>
                                    ))}
                                </>
                            )}

                            {/* Empty State: Only if NO alerts AND NO pending submissions */}
                            {submissions.every((s: any) => (!s.audit_security_score || s.audit_security_score >= 70)) && submissions.length === 0 && (
                                <Flex p={8} direction="column" align="center" justify="center" bg="whiteAlpha.50" borderRadius="xl" border="1px dashed" borderColor="gray.700">
                                    <Icon as={CheckCircle} color="green.500" size={32} mb={2} />
                                    <Text color="gray.400">All caught up! No urgent items.</Text>
                                </Flex>
                            )}
                        </VStack>
                    </Box>
                </Box>

                {/* RIGHT: Activity Feed */}
                <Box>
                    <Box
                        bg="rgba(0,0,0,0.2)"
                        p={6}
                        borderRadius="2xl"
                        border="1px solid rgba(255,255,255,0.05)"
                        backdropFilter="blur(10px)"
                        h="full"
                        maxH="600px"
                        overflowY="hidden"
                        display="flex"
                        flexDirection="column"
                    >
                        <Heading size="md" mb={6} color="gray.300" display="flex" alignItems="center" gap={2}>
                            <Icon as={Activity} color="purple.400" /> Live Feed
                        </Heading>

                        <VStack align="stretch" spacing={0} overflowY="auto" flex={1} sx={{ '&::-webkit-scrollbar': { width: '4px' }, '&::-webkit-scrollbar-thumb': { background: '#4A5568' } }}>
                            {activities.length === 0 ? (
                                <Text color="gray.500" fontSize="sm" textAlign="center" mt={10}>No recent activity.</Text>
                            ) : (
                                activities.map((activity: any, index: number) => (
                                    <Box key={activity.id} position="relative" pb={6} _last={{ pb: 0 }}>
                                        {/* Timeline Line */}
                                        {index !== activities.length - 1 && (
                                            <Box position="absolute" left="19px" top="36px" bottom="0" w="2px" bg="whiteAlpha.100" />
                                        )}

                                        <HStack align="flex-start" spacing={4}>
                                            <Box
                                                mt={1}
                                                boxSize="40px"
                                                borderRadius="full"
                                                bg={activity.type === 'message' ? 'blue.900' : activity.type === 'system' ? 'purple.900' : 'green.900'}
                                                display="flex"
                                                alignItems="center"
                                                justifyContent="center"
                                                border="1px solid"
                                                borderColor={activity.type === 'message' ? 'blue.500' : activity.type === 'system' ? 'purple.500' : 'green.500'}
                                                zIndex={1}
                                                boxShadow={`0 0 10px ${activity.type === 'message' ? '#3182CE' : activity.type === 'system' ? '#805AD5' : '#38A169'}40`}
                                            >
                                                <Icon as={activity.type === 'message' ? MessageSquare : activity.type === 'system' ? Bell : CheckCircle} size={18} color="white" />
                                            </Box>
                                            <Box pt={1}>
                                                <Text fontSize="xs" fontWeight="bold" color="gray.400" textTransform="uppercase">{activity.type}</Text>
                                                <Text fontSize="sm" color="gray.200" mb={1} fontWeight="medium">{activity.text}</Text>
                                                <Text fontSize="xs" color="gray.600">{formatTimeAgo(activity.time)}</Text>
                                            </Box>
                                        </HStack>
                                    </Box>
                                ))
                            )}
                        </VStack>
                    </Box>
                </Box>

            </SimpleGrid>
        </VStack>
    );
};

export default TeacherOverview;
