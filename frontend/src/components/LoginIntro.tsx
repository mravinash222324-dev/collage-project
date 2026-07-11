import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { Box, Text, VStack, HStack, Flex } from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Fingerprint, ShieldCheck, Cpu } from 'lucide-react';

const MotionBox = motion(Box);
const MotionText = motion(Text);
const MotionFlex = motion(Flex);

interface LoginIntroProps {
    onComplete: () => void;
}

const LoginIntro: React.FC<LoginIntroProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);

    useEffect(() => {
        // Step Sequence
        const timeouts = [
            setTimeout(() => setStep(1), 1000), // Boot
            setTimeout(() => setStep(2), 2500), // Biometric
            setTimeout(() => setStep(3), 4000), // Access Granted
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
            fontFamily="'Fira Code', monospace"
        >
            {/* Background Grid - Matrix Style */}
            <Box
                position="absolute"
                inset="0"
                bgImage="linear-gradient(rgba(0, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.03) 1px, transparent 1px)"
                bgSize="40px 40px"
                opacity={0.5}
            />

            <AnimatePresence mode="wait">
                {/* STEP 0: SYSTEM BOOT */}
                {step === 0 && (
                    <MotionBox
                        key="boot"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, scale: 1.5, filter: "blur(10px)" }}
                        transition={{ duration: 0.5 }}
                    >
                        <VStack spacing={4}>
                            <Cpu size={64} color="#0BC5EA" />
                            <VStack spacing={1} align="center">
                                <Text color="cyan.400" fontSize="lg" fontWeight="bold">NEURAL_KERNEL_v5.0</Text>
                                <Typewriter text="INITIALIZING SYSTEM CORE..." speed={30} />
                                <Typewriter text="LOADING MODULES: [AUTH, CRYPTO, UI]..." speed={20} delay={500} />
                                <Text color="green.400" fontSize="xs">MEMORY CHECK: OK</Text>
                            </VStack>
                            <MotionBox
                                w="200px" h="2px" bg="gray.800" overflow="hidden"
                                mt={4}
                            >
                                <MotionBox
                                    w="100%" h="100%" bg="cyan.400"
                                    initial={{ x: "-100%" }}
                                    animate={{ x: "0%" }}
                                    transition={{ duration: 0.8, ease: "linear" }}
                                />
                            </MotionBox>
                        </VStack>
                    </MotionBox>
                )}

                {/* STEP 1: BIOMETRIC SCAN */}
                {step === 1 && (
                    <MotionBox
                        key="scan"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Box position="relative" w="200px" h="200px" display="flex" alignItems="center" justifyContent="center">
                            {/* Rotating Rings */}
                            <MotionBox
                                position="absolute" inset="-20px"
                                border="2px dashed" borderColor="cyan.600" borderRadius="full"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                            />
                            <MotionBox
                                position="absolute" inset="0px"
                                border="2px solid" borderColor="cyan.800" borderRadius="full"
                                animate={{ rotate: -360 }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                            />

                            <VStack spacing={2} zIndex={1}>
                                <Fingerprint size={64} color="#0BC5EA" />
                                <Text color="cyan.200" fontSize="xs" letterSpacing="widest">IDENTITY VERIFICATION</Text>
                            </VStack>

                            {/* Scanning Line */}
                            <MotionBox
                                position="absolute"
                                top="0"
                                left="0"
                                width="100%"
                                height="4px"
                                bg="cyan.400"
                                boxShadow="0 0 15px cyan"
                                animate={{ top: ["0%", "100%", "0%"] }}
                                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                            />
                        </Box>
                    </MotionBox>
                )}

                {/* STEP 2: SECURITY CHECK */}
                {step === 2 && (
                    <MotionBox
                        key="security"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                    >
                        <VStack spacing={6}>
                            <HStack spacing={4}>
                                <ShieldCheck size={48} color="#48BB78" /> {/* Green */}
                                <VStack align="start" spacing={0}>
                                    <Text color="green.400" fontSize="2xl" fontWeight="bold">SECURE LINK ESTABLISHED</Text>
                                    <Text color="gray.500" fontSize="sm">ENCRYPTION: AES-256-GCM</Text>
                                </VStack>
                            </HStack>
                            <HStack spacing={2}>
                                {[1, 2, 3].map(i => (
                                    <MotionBox
                                        key={i}
                                        w="10px" h="10px" bg="green.500" borderRadius="full"
                                        animate={{ opacity: [0.2, 1, 0.2] }}
                                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                                    />
                                ))}
                            </HStack>
                        </VStack>
                    </MotionBox>
                )}

                {/* STEP 3: WELCOME */}
                {step === 3 && (
                    <MotionFlex
                        key="welcome"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
                        transition={{ duration: 0.8 }}
                        flexDir="column"
                        align="center"
                    >
                        <MotionText
                            fontSize="6xl"
                            fontWeight="900"
                            color="white"
                            letterSpacing="tighter"
                            initial={{ y: 50, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 100 }}
                        >
                            SYSTEM
                            <Text as="span" color="cyan.400"> ONLINE</Text>
                        </MotionText>
                        <Text color="gray.400" letterSpacing="widest" mt={2}>WELCOME TO CAMPUS CONNECT</Text>
                    </MotionFlex>
                )}
            </AnimatePresence>

        </Box>,
        document.body
    );
};

// Helper for typewriter effect
const Typewriter = ({ text, speed = 50, delay = 0 }: { text: string; speed?: number; delay?: number }) => {
    const [displayed, setDisplayed] = useState("");

    useEffect(() => {
        const start = setTimeout(() => {
            let i = 0;
            const timer = setInterval(() => {
                setDisplayed(text.substring(0, i + 1));
                i++;
                if (i === text.length) clearInterval(timer);
            }, speed);
            return () => clearInterval(timer);
        }, delay);
        return () => clearTimeout(start);
    }, [text, speed, delay]);

    return <Text color="gray.400" fontSize="xs" fontFamily="'Fira Code', monospace">{displayed}</Text>;
}

export default LoginIntro;
