import React from 'react';
import {
    Box,
    VStack,
    Button,
    Icon,
    Text,
    Heading,
    Flex,
    Avatar,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    MenuDivider,
} from '@chakra-ui/react';
import {
    LayoutDashboard,
    CheckSquare,
    BookOpen,
    Activity,
    MonitorPlay,
    User,
    Settings,
    LogOut,
    ChevronDown,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TeacherSidebarProps {
    activeView: string;
    setActiveView: (view: any) => void;
    userProfile?: {
        name: string;
        email: string;
        avatarUrl: string;
    };
}

const TeacherSidebar: React.FC<TeacherSidebarProps> = ({ activeView, setActiveView, userProfile }) => {
    const navigate = useNavigate();

    const navItems = [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'approvals', label: 'Approvals', icon: CheckSquare },

        { id: 'assignments', label: 'Assignments', icon: BookOpen },
        { id: 'unappointed_ongoing', label: 'Other Ongoing', icon: Activity },
        { id: 'monitoring', label: 'Monitoring', icon: MonitorPlay },
        { id: 'profile', label: 'Profile', icon: User },
    ];

    const sidebarBg = "rgba(10, 10, 25, 0.7)";
    const sidebarBorder = "rgba(255, 255, 255, 0.08)";
    const activeBg = "linear-gradient(90deg, rgba(0, 240, 255, 0.15) 0%, rgba(0, 240, 255, 0) 100%)";
    const activeBorder = "#00F0FF";
    const textActive = "#00F0FF";
    const textInactive = "gray.400";

    return (
        <Box
            w={{ base: '0', lg: '280px' }}
            display={{ base: 'none', lg: 'block' }}
            h="100vh"
            position="fixed"
            left={0}
            top={0}
            bg={sidebarBg}
            backdropFilter="blur(20px)"
            borderRight="1px solid"
            borderColor={sidebarBorder}
            zIndex={100}
            p={6}
        >
            <VStack spacing={8} align="stretch" h="full">
                {/* Brand Header */}
                <Flex align="center" gap={3} px={2}>
                    <Box
                        w="40px"
                        h="40px"
                        bgGradient="linear(to-br, cyan.400, purple.600)"
                        borderRadius="xl"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        boxShadow="0 0 20px rgba(0, 240, 255, 0.3)"
                    >
                        <Text fontSize="2xl" fontWeight="black" color="white" lineHeight="1">C</Text>
                    </Box>
                    <Box>
                        <Heading size="md" color="white" letterSpacing="tight">
                            CAMPUS CONNECT
                        </Heading>
                        <Text fontSize="xs" color="cyan.400" letterSpacing="widest" textTransform="uppercase">
                            Teacher Portal
                        </Text>
                    </Box>
                </Flex>

                {/* Navigation Area */}
                <VStack spacing={2} align="stretch" flex={1} overflowY="auto" sx={{ 'scrollbarWidth': 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
                    <Text fontSize="xs" fontWeight="bold" color="gray.600" textTransform="uppercase" letterSpacing="wider" mb={2} px={2}>
                        Main Menu
                    </Text>
                    {navItems.map((item) => {
                        const isActive = activeView === item.id;
                        return (
                            <Button
                                key={item.id}
                                variant="ghost"
                                justifyContent="flex-start"
                                h="50px"
                                px={4}
                                bg={isActive ? activeBg : 'transparent'}
                                borderLeft="3px solid"
                                borderColor={isActive ? activeBorder : 'transparent'}
                                color={isActive ? textActive : textInactive}
                                leftIcon={<Icon as={item.icon} size={20} color={isActive ? textActive : "inherit"} />}
                                _hover={{
                                    bg: "whiteAlpha.50",
                                    color: "white",
                                    pl: 5,
                                }}
                                transition="all 0.2s"
                                onClick={() => setActiveView(item.id)}
                                fontWeight={isActive ? "bold" : "medium"}
                            >
                                {item.label}
                            </Button>
                        );
                    })}
                </VStack>

                {/* Footer / User Area */}
                <Box pt={4} borderTop="1px solid" borderColor="whiteAlpha.100">
                    <Menu placement="top-start" offset={[0, 20]}>
                        <MenuButton as={Button} w="full" variant="ghost" h="auto" py={3} px={2} _hover={{ bg: "whiteAlpha.50" }}>
                            <Flex align="center" gap={3}>
                                <Avatar
                                    size="sm"
                                    name={userProfile?.name}
                                    src={userProfile?.avatarUrl}
                                    border="2px solid"
                                    borderColor="cyan.500"
                                />
                                <Box flex={1} textAlign="left">
                                    <Text fontSize="sm" color="white" fontWeight="bold" noOfLines={1}>
                                        {userProfile?.name || "Professor"}
                                    </Text>
                                    <Text fontSize="xs" color="gray.500" noOfLines={1}>
                                        {userProfile?.email || "Faculty"}
                                    </Text>
                                </Box>
                                <ChevronDown size={16} color="gray" />
                            </Flex>
                        </MenuButton>
                        <MenuList bg="#050510" borderColor="whiteAlpha.200" boxShadow="dark-lg">
                            <MenuItem bg="transparent" icon={<Settings size={16} />} onClick={() => navigate('/settings')} _hover={{ bg: "whiteAlpha.100" }}>
                                Settings
                            </MenuItem>
                            <MenuItem bg="transparent" icon={<BookOpen size={16} />} onClick={() => navigate('/help')} _hover={{ bg: "whiteAlpha.100" }}>
                                Help & Support
                            </MenuItem>
                            <MenuDivider borderColor="whiteAlpha.200" />
                            <MenuItem bg="transparent" color="red.400" icon={<LogOut size={16} />} onClick={() => { localStorage.clear(); navigate('/') }} _hover={{ bg: "whiteAlpha.100" }}>
                                Logout
                            </MenuItem>
                        </MenuList>
                    </Menu>
                </Box>
            </VStack>
        </Box>
    );
};

export default TeacherSidebar;
