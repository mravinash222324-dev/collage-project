import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { Box, Text, VStack, HStack, Flex } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Cpu, ShieldCheck, Globe, Users, Lock, ChevronRight } from 'lucide-react';

const MotionBox = motion(Box);
const MotionFlex = motion(Flex);

interface DashboardEntryProps {
    role: "Teacher" | "HOD/Admin" | string;
    onComplete: () => void;
}

const DashboardEntry: React.FC<DashboardEntryProps> = ({ role, onComplete }) => {
    const [step, setStep] = useState(0);
    const isTeacher = role === "Teacher" || role === "HOD/Admin";

    // Theme Config
    const theme = isTeacher ? {
        primary: "purple.400",
        secondary: "gold",
        bgUser: "linear-gradient(135deg, #1a0b2e 0%, #000 100%)",
        accent: "#a855f7",
        font: "'Orbitron', sans-serif",
        icon: ShieldCheck,
        title: "COMMAND DATA UPLINK"
    } : {
        primary: "cyan.400",
        secondary: "green.400",
        bgUser: "linear-gradient(135deg, #001a1a 0%, #000 100%)",
        accent: "#06b6d4",
        font: "'Fira Code', monospace",
        icon: Terminal,
        title: "NEURAL LINK ESTABLISHED"
    };

    useEffect(() => {
        // Timeline
        const timeouts = [
            setTimeout(() => setStep(1), 1000), // Phase 1: Connection
            setTimeout(() => setStep(2), 2500), // Phase 2: Auth/Modules
            setTimeout(() => setStep(3), 4000), // Phase 3: Access Granted
            setTimeout(() => onComplete(), 5500) // Finish
        ];
        return () => timeouts.forEach(clearTimeout);
    }, [onComplete]);

    return ReactDOM.createPortal(
        <Box
            position="fixed"
            top="0"
            left="0"
            right="0"
            bottom="0"
            zIndex="99999"
            bg="black"
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
            fontFamily={theme.font}
        >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Fira+Code:wght@300;500;700&display=swap');
            `}</style>

            {/* Background Grid */}
            <Box
                position="absolute"
                inset="0"
                bgImage={`linear-gradient(${theme.accent}10 1px, transparent 1px), linear-gradient(90deg, ${theme.accent}10 1px, transparent 1px)`}
                bgSize="50px 50px"
                opacity={0.3}
            />

            {/* Teacher: Rotating Globe Effect / Student: Matrix Rain Placeholder */}
            {isTeacher && (
                <MotionBox
                    position="absolute"
                    w="800px" h="800px"
                    border="1px solid" borderColor="purple.900"
                    borderRadius="full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
                    opacity={0.2}
                />
            )}

            <AnimatePresence mode="wait">
                {/* STEP 0: INITIALIZATION */}
                {step === 0 && (
                    <MotionBox
                        key="init"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, y: -20, filter: "blur(10px)" }}
                        transition={{ duration: 0.5 }}
                    >
                        <VStack spacing={6}>
                            <MotionBox
                                animate={{ rotate: [0, 360] }}
                                transition={{ duration: 2, ease: "easeInOut" }}
                            >
                                <theme.icon size={64} color={theme.accent} />
                            </MotionBox>
                            <Text color={theme.primary} fontSize="xl" letterSpacing="widest">
                                {isTeacher ? "INITIALIZING COMMAND PROTOCOLS..." : "ESTABLISHING NEURAL HANDSHAKE..."}
                            </Text>
                            <HStack spacing={2}>
                                {[...Array(3)].map((_, i) => (
                                    <MotionBox
                                        key={i}
                                        w="8px" h="8px" bg={theme.primary}
                                        animate={{ opacity: [0.2, 1, 0.2] }}
                                        transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                                    />
                                ))}
                            </HStack>
                        </VStack>
                    </MotionBox>
                )}

                {/* STEP 1: VERIFICATION & MODULES */}
                {step === 1 && (
                    <MotionBox
                        key="modules"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                        w="full" maxW="600px" px={8}
                    >
                        <VStack spacing={4} align="stretch">
                            <Text color="gray.500" fontSize="xs" textAlign="right">SECURE_LEVEL_5</Text>

                            {/* Module Loading List */}
                            {[
                                { text: isTeacher ? "FACULTY_DB_ACCESS" : "ACADEMIC_RECORDS", icon: Globe },
                                { text: isTeacher ? "STUDENT_MONITORING" : "PROJECT_MODULES", icon: Users },
                                { text: isTeacher ? "GRADING_ALGORITHMS" : "TEAM_SYNC_NODE", icon: Cpu }
                            ].map((item, idx) => (
                                <MotionFlex
                                    key={idx}
                                    justify="space-between"
                                    bg="whiteAlpha.100" p={4} borderRadius="sm"
                                    borderLeft="4px solid" borderColor={theme.primary}
                                    initial={{ x: -50, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: idx * 0.3 }}
                                >
                                    <HStack>
                                        <item.icon size={16} color={theme.accent} />
                                        <Text color="gray.300" fontSize="sm">{item.text}</Text>
                                    </HStack>
                                    <Text color={theme.secondary} fontSize="xs">ACTIVE</Text>
                                </MotionFlex>
                            ))}
                        </VStack>
                    </MotionBox>
                )}

                {/* STEP 2: AUTH GRANTED */}
                {step === 2 && (
                    <MotionBox
                        key="auth"
                        initial={{ scale: 2, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    >
                        <VStack spacing={4}>
                            <Lock size={48} color={theme.accent} />
                            <Text fontSize="4xl" fontWeight="bold" color="white" textAlign="center">
                                {isTeacher ? "OVERSEER ACCESS" : "STUDENT ACCESS"}
                            </Text>
                            <Text fontSize="2xl" color={theme.secondary} letterSpacing="0.5em" fontWeight="bold">
                                GRANTED
                            </Text>
                        </VStack>
                    </MotionBox>
                )}

                {/* STEP 3: WELCOME */}
                {step === 3 && (
                    <MotionBox
                        key="welcome"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                    >
                        <VStack spacing={2}>
                            <Text color={theme.primary} fontSize="lg" letterSpacing="widest">WELCOME TO</Text>
                            <Text
                                fontSize="5xl"
                                fontWeight="900"
                                bgGradient={`linear(to-r, ${theme.primary}, ${isTeacher ? 'purple.200' : 'cyan.200'})`}
                                bgClip="text"
                                letterSpacing="tighter"
                            >
                                CAMPUS CONNECT
                            </Text>
                            <HStack color="gray.500" fontSize="sm">
                                <Text>SESSION ID: {Math.random().toString(36).substr(2, 8).toUpperCase()}</Text>
                                <ChevronRight size={14} />
                            </HStack>
                        </VStack>
                    </MotionBox>
                )}

            </AnimatePresence>
        </Box>,
        document.body
    );
};

export default DashboardEntry;
