import React, { useState, useEffect, useRef, useMemo } from "react";
import api from "../config/api";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    FormControl,
    FormLabel,
    Input,
    VStack,
    Alert,
    AlertIcon,
    Flex,
    Text,
    useToast,
    HStack,
    Icon,
    InputGroup,
    InputRightElement,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import {
    Network,
    Cpu,
    Terminal,
    Activity,
    Zap,
    ArrowRight,
    Mail,
    FileDigit,
    KeyRound
} from "lucide-react";
import BearAvatar from "./BearAvatar";

const MotionBox = motion(Box);

// --- Background Components (Reused for consistency) ---

const NeuralTopology: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const points: { x: number; y: number; ox: number; oy: number; vx: number; vy: number }[] = [];
        const density = 25;
        const spacing = Math.max(width, height) / density;

        for (let x = 0; x < width + spacing; x += spacing) {
            for (let y = 0; y < height + spacing; y += spacing) {
                points.push({ x, y, ox: x, oy: y, vx: 0, vy: 0 });
            }
        }

        let time = 0;

        const animate = () => {
            time += 0.01;
            ctx.clearRect(0, 0, width, height);
            ctx.strokeStyle = "rgba(168, 85, 247, 0.15)"; // Purple for Faculty
            ctx.lineWidth = 1;

            points.forEach(p => {
                const noiseX = Math.sin(time + p.oy * 0.01) * 20;
                const noiseY = Math.cos(time + p.ox * 0.01) * 20;
                p.x = p.ox + noiseX;
                p.y = p.oy + noiseY;
            });

            for (let i = 0; i < points.length; i++) {
                const p = points[i];
                const right = points.find(pr => pr.ox === p.ox + spacing && pr.oy === p.oy);
                if (right) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(right.x, right.y);
                    ctx.stroke();
                }
                const down = points.find(pd => pd.oy === p.oy + spacing && pd.ox === p.ox);
                if (down) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(down.x, down.y);
                    ctx.stroke();
                }
            }

            requestAnimationFrame(animate);
        };

        const handleResize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };

        animate();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return <canvas ref={canvasRef} style={{ position: "absolute", top: 0, left: 0, zIndex: 0, opacity: 0.4 }} />;
};

const CyberTerminal: React.FC = () => {
    const [logs, setLogs] = useState<string[]>([]);
    const logPool = useMemo(() => [
        "Initializing Faculty Protocol...",
        "Verifying academic credentials...",
        "Allocating administrative workspace...",
        "Connecting to Research Grid...",
        "Syncing with Neural Engine...",
        "Establishing secure channel...",
        "Protocol: FACULTY_HANDSHAKE",
        "System resource check: PASS",
    ], []);

    useEffect(() => {
        const interval = setInterval(() => {
            const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const message = logPool[Math.floor(Math.random() * logPool.length)];
            setLogs(prev => [...prev.slice(-4), `[${time}] ${message}`]);
        }, 2000);
        return () => clearInterval(interval);
    }, [logPool]);

    return (
        <VStack
            align="flex-start"
            spacing={1}
            p={3}
            bg="blackAlpha.700"
            borderRadius="md"
            border="1px solid rgba(168, 85, 247, 0.2)" // Purple border for Faculty
            fontFamily="'Fira Code', monospace"
            fontSize="10px"
            color="purple.400" // Purple text
            backdropFilter="blur(10px)"
            w="300px"
            boxShadow="0 0 20px rgba(0,0,0,0.5)"
        >
            <HStack w="full" justify="space-between" borderBottom="1px solid rgba(168, 85, 247, 0.2)" pb={1} mb={1}>
                <HStack spacing={2}>
                    <Icon as={Terminal} size={12} />
                    <Text fontWeight="bold">KERNEL_FACULTY_INIT</Text>
                </HStack>
                <Box boxSize={2} borderRadius="full" bg="purple.400" animation="pulse 1.5s infinite" />
            </HStack>
            {logs.map((log, i) => (
                <Text key={i} opacity={(i + 1) / logs.length}>{log}</Text>
            ))}
            <style>{`
                @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.3; transform: scale(0.8); }
                    100% { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </VStack>
    );
};

// --- Main Component ---

const TeacherRegister: React.FC = () => {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [username, setUsername] = useState(""); // Staff ID
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);

    const navigate = useNavigate();
    const toast = useToast();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            await api.post("/auth/users/", {
                first_name: firstName,
                last_name: lastName,
                username, // Staff ID
                email,
                password,
                role: "Teacher",
            });

            toast({
                title: "Faculty Registration Successful!",
                description: "Your account has been created. Please log in.",
                status: "success",
                duration: 3000,
                isClosable: true,
                position: "top",
            });

            setTimeout(() => navigate("/"), 1500);
        } catch (err: any) {
            const errorMessage = err.response?.data
                ? Object.entries(err.response.data)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(" | ")
                : "Registration failed. Please check your details.";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
    };

    return (
        <Box
            bg="gray.950"
            minH="100vh"
            w="full"
            position="relative"
            overflow="hidden"
            fontFamily="'DM Sans', sans-serif"
        >
            <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&family=DM+Sans:wght@400;500;700&family=Fira+Code&display=swap');
            
            .cyber-grid {
                background-image: 
                    linear-gradient(rgba(168, 85, 247, 0.05) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(168, 85, 247, 0.05) 1px, transparent 1px);
                background-size: 50px 50px;
                mask-image: linear-gradient(to bottom, black, transparent);
            }
        `}</style>


            <NeuralTopology />
            <Box className="cyber-grid" position="absolute" inset={0} zIndex={0} />

            {/* Glow Effects */}
            <Box
                position="absolute" top="10%" right="5%" boxSize="400px"
                bg="purple.800" filter="blur(150px)" opacity={0.25} borderRadius="full"
            />
            <Box
                position="absolute" bottom="5%" left="5%" boxSize="500px"
                bg="purple.900" filter="blur(180px)" opacity={0.2} borderRadius="full"
            />

            <Flex
                direction={{ base: "column", lg: "row" }}
                align="center"
                justify="center"
                minH="100vh"
                zIndex={5}
                position="relative"
                maxW="1440px"
                mx="auto"
                px={6}
            >
                {/* LEFT SIDE — Branding */}
                <motion.div
                    style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 2,
                        height: "100%"
                    }}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1, ease: "easeOut" }}
                >
                    <Flex
                        direction="column"
                        justify="center"
                        align={{ base: "center", lg: "flex-start" }}
                        px={{ base: 6, md: 16 }}
                        textAlign={{ base: "center", lg: "left" }}
                        w="full"
                    >
                        <HStack spacing={4} mb={6}>
                            <Box p={3} bg="purple.900" borderRadius="xl" border="1px solid" borderColor="purple.400">
                                <Icon as={Network} boxSize={8} color="purple.400" />
                            </Box>
                            <VStack align="flex-start" spacing={0}>
                                <Text fontWeight="bold" fontSize="sm" color="purple.400" letterSpacing="0.2em">CAMPUS CONNECT</Text>
                                <Text fontSize="10px" color="gray.500" fontFamily="'Fira Code'">FACULTY_NODE:v4.2</Text>
                            </VStack>
                        </HStack>

                        <motion.h2
                            style={{
                                fontSize: "3.5rem",
                                fontWeight: "700",
                                letterSpacing: "-0.03em",
                                lineHeight: "1.1",
                                marginBottom: "1.5rem",
                                background: "linear-gradient(180deg, #ffffff 0%, #cbd5e1 100%)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                                filter: "drop-shadow(0px 0px 30px rgba(168, 85, 247, 0.2))"
                            }}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.8 }}
                        >
                            Empower the <br />
                            <span style={{ color: "#a855f7" }}>Academic Future</span>
                        </motion.h2>

                        <Text fontSize="xl" color="gray.400" mb={10} maxW="550px">
                            Join the faculty network to guide projects, monitor progress, and shape the next generation of innovators with AI-enhanced tools.
                        </Text>

                        <HStack spacing={8} mb={10}>
                            <VStack align="center" spacing={1}>
                                <Icon as={Cpu} color="purple.400" boxSize={6} />
                                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">MENTOR_AI</Text>
                            </VStack>
                            <Box h="40px" w="1px" bg="gray.800" />
                            <VStack align="center" spacing={1}>
                                <Icon as={Activity} color="cyan.400" boxSize={6} />
                                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">LIVE_TRACKING</Text>
                            </VStack>
                            <Box h="40px" w="1px" bg="gray.800" />
                            <VStack align="center" spacing={1}>
                                <Icon as={Zap} color="pink.400" boxSize={6} />
                                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">AUTO_GRADING</Text>
                            </VStack>
                        </HStack>

                        <Box h="180px" display="flex" alignItems="flex-end">
                            <CyberTerminal />
                        </Box>
                    </Flex>
                </motion.div>

                {/* RIGHT SIDE — Registration Card */}
                <Flex flex={1} justify="center" zIndex={10}>
                    <MotionBox
                        w={{ base: "full", sm: "480px" }}
                        p={0}
                        initial={{ opacity: 0, scale: 0.98, rotateY: 2, y: 20 }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                        transition={{ duration: 1, type: "spring", stiffness: 100, damping: 15, mass: 1 }}
                        bg="rgba(10, 10, 10, 0.75)"
                        backdropFilter="blur(30px)"
                        borderRadius="3xl"
                        border="1px solid rgba(168, 85, 247, 0.3)"
                        boxShadow="0 40px 100px -20px rgba(0,0,0,0.9), 0 0 50px rgba(168, 85, 247, 0.2)"
                        position="relative"
                        overflow="hidden"
                        role="group"
                    >
                        <Box
                            position="absolute"
                            inset={0}
                            bg="linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.08) 45%, rgba(168, 85, 247, 0.1) 50%, rgba(255,255,255,0.08) 55%, transparent 60%)"
                            backgroundSize="200% 200%"
                            opacity={0}
                            transition="opacity 0.4s ease"
                            _groupHover={{ opacity: 1, animation: "hologram 4s linear infinite" }}
                            pointerEvents="none"
                            zIndex={0}
                        />
                        <style>{`
                 @keyframes hologram {
                    0% { background-position: 0% 0%; }
                    100% { background-position: 100% 100%; }
                }
            `}</style>

                        <VStack spacing={0} h="full" as={motion.div} initial="hidden" animate="show" variants={{
                            show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } }
                        }}>

                            <motion.div variants={itemVariants} style={{ width: "100%" }}>
                                <Flex justify="center" py={4}>
                                    <Box w="60px" h="10px" bg="black" borderRadius="full" boxShadow="inset 0 2px 4px rgba(255,255,255,0.1)" />
                                </Flex>

                                <VStack spacing={0} pb={6} borderBottom="1px solid rgba(255,255,255,0.05)">
                                    <Text fontSize="10px" fontWeight="900" letterSpacing="0.2em" color="purple.400">
                                        FACULTY REGISTRATION
                                    </Text>
                                    <Text fontSize="8px" color="gray.600">SESSION 2025-26</Text>
                                </VStack>
                            </motion.div>

                            <VStack spacing={6} p={8} w="full">
                                <motion.div variants={itemVariants}>
                                    <Box position="relative">
                                        <Box
                                            boxSize="90px" borderRadius="2xl" bg="gray.900" border="2px solid"
                                            borderColor="purple.500"
                                            display="flex" alignItems="center" justifyContent="center" overflow="hidden"
                                            boxShadow="0 0 30px rgba(168, 85, 247, 0.4)"
                                            mx="auto"
                                        >
                                            <BearAvatar isPasswordFocused={isPasswordFocused} textLength={username.length + firstName.length} />
                                        </Box>
                                        <Box
                                            position="absolute" bottom={-2} right="calc(50% - 45px - 10px)" boxSize={4} bg="purple.400"
                                            borderRadius="full" border="2px solid black"
                                        />
                                    </Box>
                                </motion.div>

                                {error && (
                                    <motion.div variants={itemVariants} style={{ width: "100%" }}>
                                        <Alert status="error" borderRadius="md" bg="red.900" border="1px solid red">
                                            <AlertIcon />
                                            <Text fontSize="xs" color="red.200">{error}</Text>
                                        </Alert>
                                    </motion.div>
                                )}

                                <motion.div variants={itemVariants} style={{ width: "100%" }}>
                                    <Box as="form" onSubmit={handleRegister} w="full">
                                        <VStack spacing={4}>
                                            <HStack spacing={4} w="full">
                                                <FormControl isRequired>
                                                    <FormLabel fontSize="10px" color="gray.500" fontWeight="800">FIRST NAME</FormLabel>
                                                    <Input
                                                        placeholder="Alice"
                                                        value={firstName} onChange={e => setFirstName(e.target.value)}
                                                        onFocus={() => setIsPasswordFocused(false)}
                                                        variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                                                        _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                                                        h="10" borderRadius="xl" fontFamily="'Fira Code'"
                                                    />
                                                </FormControl>
                                                <FormControl isRequired>
                                                    <FormLabel fontSize="10px" color="gray.500" fontWeight="800">LAST NAME</FormLabel>
                                                    <Input
                                                        placeholder="Smith"
                                                        value={lastName} onChange={e => setLastName(e.target.value)}
                                                        onFocus={() => setIsPasswordFocused(false)}
                                                        variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                                                        _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                                                        h="10" borderRadius="xl" fontFamily="'Fira Code'"
                                                    />
                                                </FormControl>
                                            </HStack>

                                            <FormControl isRequired>
                                                <FormLabel fontSize="10px" color="gray.500" fontWeight="800">STAFF ID</FormLabel>
                                                <InputGroup>
                                                    <Input
                                                        placeholder="e.g. EMP1001"
                                                        value={username} onChange={e => setUsername(e.target.value.toUpperCase())}
                                                        onFocus={() => setIsPasswordFocused(false)}
                                                        variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                                                        _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                                                        h="10" borderRadius="xl" fontFamily="'Fira Code'"
                                                    />
                                                    <InputRightElement h="10" pointerEvents="none">
                                                        <Icon as={FileDigit} color="gray.600" size={16} />
                                                    </InputRightElement>
                                                </InputGroup>
                                            </FormControl>

                                            <FormControl isRequired>
                                                <FormLabel fontSize="10px" color="gray.500" fontWeight="800">EMAIL</FormLabel>
                                                <InputGroup>
                                                    <Input
                                                        type="email" placeholder="faculty@college.edu"
                                                        value={email} onChange={e => setEmail(e.target.value)}
                                                        onFocus={() => setIsPasswordFocused(false)}
                                                        variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                                                        _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                                                        h="10" borderRadius="xl" fontFamily="'Fira Code'"
                                                    />
                                                    <InputRightElement h="10" pointerEvents="none">
                                                        <Icon as={Mail} color="gray.600" size={16} />
                                                    </InputRightElement>
                                                </InputGroup>
                                            </FormControl>

                                            <FormControl isRequired>
                                                <FormLabel fontSize="10px" color="gray.500" fontWeight="800">PASSWORD</FormLabel>
                                                <InputGroup>
                                                    <Input
                                                        type="password" placeholder="••••••••"
                                                        value={password} onChange={e => setPassword(e.target.value)}
                                                        onFocus={() => setIsPasswordFocused(true)}
                                                        onBlur={() => setIsPasswordFocused(false)}
                                                        variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                                                        _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                                                        h="10" borderRadius="xl" fontFamily="'Fira Code'"
                                                    />
                                                    <InputRightElement h="10" pointerEvents="none">
                                                        <Icon as={KeyRound} color="gray.600" size={16} />
                                                    </InputRightElement>
                                                </InputGroup>
                                            </FormControl>

                                            <Button
                                                type="submit" isLoading={loading} w="full" h="12" mt={2}
                                                borderRadius="xl" colorScheme="purple"
                                                boxShadow="0 10px 20px -5px rgba(168, 85, 247, 0.4)"
                                                rightIcon={<ArrowRight size={18} />}
                                            >
                                                CONFIRM FACULTY ACCOUNT
                                            </Button>
                                        </VStack>
                                    </Box>
                                </motion.div>
                            </VStack>

                            <motion.div variants={itemVariants} style={{ width: "100%", marginTop: "auto" }}>
                                <Box borderTop="1px dashed rgba(255,255,255,0.1)" bg="blackAlpha.400" px={8} py={4}>
                                    <HStack justify="center" spacing={1}>
                                        <Text fontSize="xs" color="gray.500">Already a member?</Text>
                                        <Button
                                            variant="link" size="xs" color="purple.400"
                                            onClick={() => navigate('/')}
                                            fontFamily="'Fira Code'"
                                        >
                                            ACCESS_LOGIN
                                        </Button>
                                    </HStack>
                                    <Box h="20px" w="full" opacity={0.2} mt={2}
                                        bgImage="linear-gradient(90deg, white 1px, transparent 1px, white 3px, transparent 3px, white 7px, transparent 7px)"
                                    />
                                </Box>
                            </motion.div>
                        </VStack>
                    </MotionBox>
                </Flex>
            </Flex>
        </Box>
    );
};

export default TeacherRegister;
