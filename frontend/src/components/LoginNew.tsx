// @ts-nocheck
import React, { useState, useEffect, useRef } from "react";
import {
    Box,
    Button,
    Flex,
    Input,
    VStack,
    FormControl,
    FormLabel,
    Text,
    useToast,
    InputGroup,
    InputRightElement,
    IconButton,
    HStack,
    Icon,
} from "@chakra-ui/react";
import {
    Eye,
    EyeOff,
    ArrowRight,
    Hexagon,
    Boxes,
    Zap,
    Cpu,
    Globe,
    ShieldCheck,
    RefreshCw
} from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import api from "../config/api";
import BearAvatar from "./BearAvatar";
import DashboardEntry from "./DashboardEntry";
import LoginIntro from "./LoginIntro";
import axios from "axios";
import SplashCursor from "./SplashCursor";

// --- REUSABLE COMPONENTS ---

const MotionBox = motion(Box);

// Custom Cursor
const CustomCursor: React.FC<{ color: string }> = ({ color }) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const springConfig = { damping: 25, stiffness: 700 };
    const cursorX = useSpring(mouseX, springConfig);
    const cursorY = useSpring(mouseY, springConfig);

    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const updateMousePosition = (e: MouseEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };
        const handleMouseDown = () => setIsHovering(true);
        const handleMouseUp = () => setIsHovering(false);
        window.addEventListener('mousemove', updateMousePosition);
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', updateMousePosition);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    return (
        <Box pointerEvents="none" position="fixed" zIndex={9999} top={0} left={0}>
            <motion.div
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "10px",
                    height: "10px",
                    borderRadius: "50%",
                    backgroundColor: color,
                    x: cursorX,
                    y: cursorY,
                    translateX: "-50%",
                    translateY: "-50%",
                    scale: isHovering ? 1.5 : 1,
                }}
            />
            <motion.div
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    border: `1px solid ${color}`,
                    x: cursorX,
                    y: cursorY,
                    translateX: "-50%",
                    translateY: "-50%",
                    scale: isHovering ? 0.8 : 1,
                    opacity: 0.5,
                }}
            />
        </Box>
    );
};

// Particle Starfield
const Starfield: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        const stars = Array.from({ length: 200 }).map(() => ({
            x: Math.random() * width,
            y: Math.random() * height,
            size: Math.random() * 2,
            speed: Math.random() * 0.5 + 0.1,
            opacity: Math.random()
        }));
        let animationFrameId: number;
        const render = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = "white";
            stars.forEach(star => {
                ctx.globalAlpha = star.opacity;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();
                star.y -= star.speed;
                if (star.y < 0) {
                    star.y = height;
                    star.x = Math.random() * width;
                }
            });
            animationFrameId = requestAnimationFrame(render);
        };
        render();
        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = width;
            canvas.height = height;
        };
        window.addEventListener('resize', handleResize);
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);
    return <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, opacity: 0.6 }} />;
};

// Floating Orb
const FloatingOrb = ({ color, size, top, left, delay }: any) => (
    <MotionBox
        position="absolute" top={top} left={left} w={size} h={size} borderRadius="full"
        bg={`radial-gradient(circle, ${color} 0%, transparent 70%)`} filter="blur(40px)" opacity={0.6}
        animate={{ y: [0, -30, 0], scale: [1, 1.2, 1], opacity: [0.6, 0.3, 0.6] }}
        transition={{ duration: 8, repeat: Infinity, delay: delay, ease: "easeInOut" }}
        zIndex={1}
    />
);

interface UserResponse {
    role: "Teacher" | "HOD/Admin" | string;
    first_name?: string;
    last_name?: string;
}

// --- MAIN COMPONENT ---
const LoginNew: React.FC = () => {
    const [role, setRole] = useState<'student' | 'faculty'>('student');
    const [view, setView] = useState<'login' | 'register' | 'forgot-password'>('login');
    const [isFlipped, setIsFlipped] = useState(false);
    const [showIntro, setShowIntro] = useState(true);

    // Auth State
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    // Register State
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [regId, setRegId] = useState(""); // Username for registration
    // Forgot Password State
    const [fpStep, setFpStep] = useState<1 | 2 | 3>(1);
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isVerified, setIsVerified] = useState(false); // Green box state
    const [shake, setShake] = useState(false); // Error shake state

    // Shared State
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isPasswordFocused, setIsPasswordFocused] = useState(false);

    // Dashboard Entry State
    const [showDashboardEntry, setShowDashboardEntry] = useState(false);
    const [authenticatedRole, setAuthenticatedRole] = useState<string | null>(null);

    // TILT ANIMATION STATE (Non-Destructive)
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const tiltX = useTransform(y, [-0.5, 0.5], [10, -10]);
    const tiltY = useTransform(x, [-0.5, 0.5], [-10, 10]);

    // Flip Animation (Spring controlled manually to combine with tilt)
    const flipRotation = useSpring(0, { stiffness: 150, damping: 20 });

    useEffect(() => {
        flipRotation.set(isFlipped ? 180 : 0);
    }, [isFlipped, flipRotation]);

    // Combine Flip + Tilt
    const combinedRotateY = useTransform([flipRotation, tiltY], ([flip, tilt]: any[]) => flip + tilt);

    const navigate = useNavigate();
    const toast = useToast();

    // Theme Colors
    const themeColor = role === 'student' ? 'cyan.400' : 'purple.500';
    const gradientColor = role === 'student' ? 'cyan.500, blue.600' : 'purple.600, pink.600';
    const glowShadow = role === 'student'
        ? '0 0 40px rgba(6, 182, 212, 0.3), inset 0 0 20px rgba(6, 182, 212, 0.1)'
        : '0 0 40px rgba(168, 85, 247, 0.3), inset 0 0 20px rgba(168, 85, 247, 0.1)';

    const toggleView = (targetView: 'login' | 'register') => {
        setIsFlipped(targetView === 'register');
        setTimeout(() => setView(targetView), 250); // Delay state change to sync with flip
    };

    // --- HANDLERS ---

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const tokenResponse = await api.post("/auth/jwt/create/", { username, password });
            localStorage.setItem("accessToken", tokenResponse.data.access);
            localStorage.setItem("refreshToken", tokenResponse.data.refresh);
            const userResponse = await api.get<UserResponse>("/auth/users/me/");

            const userRole = userResponse.data.role;
            localStorage.setItem("userRole", userRole);
            localStorage.setItem("username", username);
            localStorage.setItem("firstName", userResponse.data.first_name || "");
            localStorage.setItem("lastName", userResponse.data.last_name || "");
            localStorage.setItem("fullName", `${userResponse.data.first_name || ""} ${userResponse.data.last_name || ""}`.trim());
            window.dispatchEvent(new Event("userRoleChange"));

            setAuthenticatedRole(userRole);
            setShowDashboardEntry(true);
        } catch (err) {
            toast({ title: "Login Failed", description: "Invalid credentials.", status: "error", position: "top" });
            setIsLoading(false);
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post("/auth/users/", {
                first_name: firstName,
                last_name: lastName,
                username: regId,
                email,
                password,
                role: role === 'student' ? "Student" : "Teacher",
            });
            toast({ title: "Registration Successful!", description: "Please log in.", status: "success", position: "top" });
            toggleView('login');
        } catch (err: any) {
            const errorMsg = err.response?.data ? Object.values(err.response.data).join(" | ") : "Registration failed.";
            toast({ title: "Error", description: errorMsg, status: "error", position: "top" });
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (fpStep === 1) { // Request OTP
            setIsLoading(true);
            try {
                // Use axios directly or api instance if prefered
                await api.post('/auth/password-reset/request/', { email });
                toast({ title: 'OTP Sent!', status: 'success', position: 'top' });
                setFpStep(2);
            } catch (err) {
                toast({ title: 'Error', description: 'Could not send OTP.', status: 'error' });
            } finally {
                setIsLoading(false);
            }

        } else if (fpStep === 2) { // Verify OTP with Backend
            if (otp.length !== 6) {
                toast({ title: 'Invalid OTP', status: 'warning' });
                return;
            }

            setIsLoading(true);
            try {
                // Verify with backend
                await api.post('/auth/password-reset/verify/', { email, otp });

                // Success: Green Animation
                setIsVerified(true);
                toast({ title: 'OTP Verified!', status: 'success', position: 'top' });

                // Wait for animation
                setTimeout(() => {
                    setFpStep(3);
                    setIsVerified(false); // Reset for next step
                    setIsLoading(false);
                }, 1000);

            } catch (err) {
                // Error: Shake Animation
                setIsLoading(false);
                setShake(true);
                toast({ title: 'Invalid OTP', description: 'Please check the code and try again.', status: 'error' });
                setTimeout(() => setShake(false), 500);
            }

        } else if (fpStep === 3) { // Reset Password
            if (newPassword !== confirmPassword) {
                toast({ title: 'Mismatch', description: 'Passwords do not match.', status: 'warning' });
                return;
            }
            setIsLoading(true);
            try {
                await api.post('/auth/password-reset/confirm/', { email, otp, new_password: newPassword });
                toast({ title: 'Success', description: 'Password reset.', status: 'success', position: 'top' });

                setView('login');
                // Reset states
                setFpStep(1);
                setOtp("");
                setNewPassword("");
                setConfirmPassword("");

            } catch (err) {
                toast({ title: 'Error', description: 'Reset failed.', status: 'error' });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const onDashboardEntryComplete = () => {
        const userRole = localStorage.getItem("userRole");
        navigate(userRole === "Teacher" || userRole === "HOD/Admin" ? "/teacher-dashboard" : "/student-dashboard");
    };

    // --- RENDER HELPERS ---

    const renderLoginForm = () => (
        <VStack spacing={4} w="full" as="form" onSubmit={handleLogin}>
            <FormControl>
                <FormLabel fontSize="xs" fontWeight="bold" color="gray.500" ml={1}>IDENTITY</FormLabel>
                <Input variant="filled" bg="whiteAlpha.50" borderRadius="xl" placeholder="USERNAME" _hover={{ bg: 'whiteAlpha.100' }} _focus={{ bg: 'black', borderColor: themeColor }} value={username} onChange={(e) => setUsername(e.target.value.toUpperCase())} color="white" fontFamily="'Rajdhani', sans-serif" fontSize="lg" />
            </FormControl>
            <FormControl>
                <FormLabel fontSize="xs" fontWeight="bold" color="gray.500" ml={1}>ACCESS CODE</FormLabel>
                <InputGroup>
                    <Input type={showPassword ? "text" : "password"} variant="filled" bg="whiteAlpha.50" borderRadius="xl" placeholder="••••••••" _hover={{ bg: 'whiteAlpha.100' }} _focus={{ bg: 'black', borderColor: themeColor }} onFocus={() => setIsPasswordFocused(true)} onBlur={() => setIsPasswordFocused(false)} value={password} onChange={(e) => setPassword(e.target.value)} color="white" fontFamily="'Rajdhani', sans-serif" fontSize="lg" />
                    <InputRightElement><IconButton aria-label="Toggle" icon={showPassword ? <EyeOff size={16} /> : <Eye size={16} />} onClick={() => setShowPassword(!showPassword)} variant="ghost" color="gray.500" _hover={{ color: "white" }} /></InputRightElement>
                </InputGroup>
            </FormControl>
            <Button type="submit" w="full" size="lg" mt={2} bgGradient={`linear(to-r, ${gradientColor})`} _hover={{ transform: 'scale(1.02)', boxShadow: '0 0 20px rgba(0,0,0,0.4)' }} color="white" borderRadius="xl" isLoading={isLoading} rightIcon={<ArrowRight size={20} />} fontFamily="'Rajdhani', sans-serif" fontWeight="bold">INITIATE SESSION</Button>
            <HStack justify="space-between" w="full" fontSize="xs" color="gray.500">
                <Button variant="link" size="xs" color="gray.500" _hover={{ color: themeColor }} onClick={() => setView('forgot-password')}>Recover Access</Button>
                <Button variant="link" size="xs" color="gray.500" _hover={{ color: themeColor }} onClick={() => toggleView('register')}>New Application</Button>
            </HStack>
        </VStack>
    );

    const renderRegisterForm = () => (
        <VStack spacing={3} w="full" as="form" onSubmit={handleRegister}>
            <HStack w="full" spacing={2}>
                <Input placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" size="sm" />
                <Input placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" size="sm" />
            </HStack>
            <Input placeholder={role === 'student' ? 'Register Number' : 'Staff ID'} value={regId} onChange={e => setRegId(e.target.value.toUpperCase())} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" size="sm" />
            <Input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" size="sm" />
            <Input type="password" placeholder="Create Password" value={password} onChange={e => setPassword(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" size="sm" />

            <Button type="submit" w="full" size="md" mt={2} bgGradient={`linear(to-r, ${gradientColor})`} _hover={{ transform: 'scale(1.02)' }} color="white" borderRadius="xl" isLoading={isLoading} fontFamily="'Rajdhani', sans-serif" fontWeight="bold">CONFIRM REGISTRATION</Button>
            <Button variant="link" size="xs" color="gray.500" _hover={{ color: themeColor }} onClick={() => toggleView('login')}>Return to Login</Button>
        </VStack>
    );

    const renderForgotPassword = () => (
        <VStack spacing={4} w="full" as="form" onSubmit={handleForgotPassword}>
            <Text fontSize="md" fontWeight="bold" color="white" mb={2}>
                {fpStep === 1 ? "Recovery Protocol" : fpStep === 2 ? "Verify Identity" : "Reset Credentials"}
            </Text>

            {fpStep === 1 && (
                <Input type="email" placeholder="Registered Email" value={email} onChange={e => setEmail(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" />
            )}
            {fpStep === 2 && (
                <MotionBox
                    animate={shake ? { x: [-10, 10, -10, 10, 0] } : {}}
                    transition={{ duration: 0.4 }}
                >
                    <Input
                        placeholder="Enter 6-Digit OTP"
                        value={otp}
                        onChange={e => setOtp(e.target.value)}
                        variant="filled"
                        bg={isVerified ? "green.500" : "whiteAlpha.50"} // Green background on success
                        borderRadius="xl"
                        borderColor={isVerified ? "green.400" : "transparent"}
                        _focus={{ borderColor: isVerified ? "green.400" : themeColor }}
                        color="white"
                        textAlign="center"
                        letterSpacing="0.5em"
                        isDisabled={isVerified} // Disable input on success
                        _disabled={{ opacity: 1, cursor: "not-allowed" }}
                    />
                </MotionBox>
            )}
            {fpStep === 3 && (
                <>
                    <Input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" />
                    <Input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} variant="filled" bg="whiteAlpha.50" borderRadius="xl" _focus={{ borderColor: themeColor }} color="white" />
                </>
            )}

            <Button type="submit" w="full" size="md" bgGradient={`linear(to-r, ${gradientColor})`} color="white" borderRadius="xl" isLoading={isLoading} rightIcon={fpStep === 3 ? <RefreshCw size={18} /> : <ArrowRight size={18} />}>
                {fpStep === 1 ? "Send OTP" : fpStep === 2 ? "Verify OTP" : "Reset Password"}
            </Button>
            <Button variant="link" size="xs" color="gray.500" _hover={{ color: themeColor }} onClick={() => { setView('login'); setFpStep(1); }}>Cancel</Button>
        </VStack>
    );

    return (
        <Box minH="100vh" w="full" bg="black" position="relative" overflow="hidden" fontFamily="'Exo 2', sans-serif" display="flex" alignItems="center" justifyContent="center" cursor="none">
            <SplashCursor />
            <CustomCursor color={role === 'student' ? '#06b6d4' : '#a855f7'} />

            {/* Fonts */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Exo+2:wght@400;700;900&family=Rajdhani:wght@500;600;700&display=swap');
                .holographic-grid {
                    background-image: linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
                    background-size: 30px 30px; transform: perspective(500px) rotateX(60deg) translateY(-100px) scale(2);
                    width: 200%; height: 200%; position: absolute; top: -50%; left: -50%; animation: gridMove 20s linear infinite; opacity: 0.3;
                }
                @keyframes gridMove { 0% { transform: perspective(500px) rotateX(60deg) translateY(0) scale(2); } 100% { transform: perspective(500px) rotateX(60deg) translateY(30px) scale(2); } }
            `}</style>

            <Box className="holographic-grid" zIndex={1} />
            <Starfield />
            <FloatingOrb color="#06b6d4" size="500px" top="-10%" left="-10%" delay={0} />
            <FloatingOrb color="#8b5cf6" size="400px" bottom="-10%" right="-10%" delay={2} />

            <AnimatePresence>
                {showIntro && (
                    <LoginIntro onComplete={() => setShowIntro(false)} />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showDashboardEntry && authenticatedRole && (
                    <DashboardEntry role={authenticatedRole} onComplete={onDashboardEntryComplete} />
                )}
            </AnimatePresence>

            <Box
                zIndex={10}
                position="relative"
                p={4}
                style={{ perspective: "2000px" }}
                onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const width = rect.width;
                    const height = rect.height;
                    const mouseX = e.clientX - rect.left;
                    const mouseY = e.clientY - rect.top;
                    const xPct = mouseX / width - 0.5;
                    const yPct = mouseY / height - 0.5;
                    x.set(xPct);
                    y.set(yPct);
                }}
                onMouseLeave={() => {
                    x.set(0);
                    y.set(0);
                }}
            >
                {!showIntro && !showDashboardEntry && (
                    <MotionBox
                        w={{ base: "320px", md: "900px" }} minH="550px"
                        bg="rgba(10,10,10,0.6)" backdropFilter="blur(30px)" border="1px solid rgba(255,255,255,0.1)" borderRadius="3xl"
                        boxShadow={glowShadow} overflow="visible" display="flex" flexDir={{ base: "column", md: "row" }} position="relative"
                        initial={{ opacity: 0, scale: 0.95, y: 100 }}
                        animate={{
                            opacity: 1, scale: 1, y: 0
                        }}
                        exit={{ opacity: 0, scale: 0.9, y: -50, filter: "blur(20px)" }}
                        whileHover={{ scale: 1.01, boxShadow: `0 0 60px ${role === 'student' ? 'rgba(6, 182, 212, 0.4)' : 'rgba(168, 85, 247, 0.4)'}` }}
                        transition={{
                            opacity: { duration: 0.8, ease: "easeOut" },
                            scale: { duration: 0.8, ease: "easeOut" },
                            y: { duration: 0.8, ease: "easeOut" }
                        }}
                        style={{
                            transformStyle: "preserve-3d",
                            rotateX: tiltX,
                            rotateY: combinedRotateY
                        }}
                    >
                        {/* HOLOGRAPHIC BORDER */}
                        <Box position="absolute" inset="0" borderRadius="3xl" p="2px" bgGradient={`linear(to-br, ${role === 'student' ? 'cyan.400, purple.500' : 'purple.500, pink.500'}, transparent, transparent)`} style={{ mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', maskComposite: 'exclude' }} opacity={0.8} pointerEvents="none" />

                        {/* --- FRONT SIDE (LOGIN / FORGOT) --- */}
                        <MotionBox
                            position="absolute" inset={0} display="flex" flexDirection={{ base: "column", md: "row" }}
                            initial={{ opacity: 1, zIndex: 10 }}
                            animate={{
                                opacity: isFlipped ? 0 : 1,
                                zIndex: isFlipped ? 0 : 10,
                                pointerEvents: isFlipped ? "none" : "auto"
                            }}
                            transition={{ duration: 0.3 }}
                        >
                            {/* LEFT SIDE ART */}
                            <Flex flex={1} bgGradient={`linear(to-br, ${role === 'student' ? 'rgba(6, 182, 212, 0.1)' : 'rgba(168, 85, 247, 0.1)'}, transparent)`} p={8} direction="column" justify="space-between" position="relative" overflow="hidden" borderTopLeftRadius="3xl" borderBottomLeftRadius="3xl">
                                <Box position="absolute" top="50%" left="50%" transform="translate(-50%, -50%)">
                                    <MotionBox animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
                                        {role === 'student' ? <Boxes size={300} strokeWidth={0.5} opacity={0.2} color="#06b6d4" /> : <Hexagon size={300} strokeWidth={0.5} opacity={0.2} color="#a855f7" />}
                                    </MotionBox>
                                </Box>
                                <VStack align="start" spacing={5} zIndex={1}>
                                    <HStack><Icon as={Zap} color={themeColor} boxSize={6} /><Text fontFamily="'Rajdhani', sans-serif" fontWeight="bold" letterSpacing="0.2em" color={themeColor}>CAMPUS CONNECT</Text></HStack>
                                    <VStack align="start" spacing={-2}><Text fontSize="5xl" fontWeight="900" color="white" lineHeight="1">FUTURE</Text><Text fontSize="5xl" fontWeight="900" color="white" opacity={0.5} lineHeight="1">ACADEMIA</Text></VStack>
                                    <Box w="50px" h="4px" bg={themeColor} borderRadius="full" />
                                </VStack>
                            </Flex>

                            {/* RIGHT SIDE FORM */}
                            <VStack flex={1} p={10} spacing={8} justify="center" bg="blackAlpha.400" borderTopRightRadius="3xl" borderBottomRightRadius="3xl">
                                <VStack spacing={4}>
                                    <HStack bg="blackAlpha.600" p={1} borderRadius="full" border="1px solid rgba(255,255,255,0.1)">
                                        <Button size="sm" borderRadius="full" variant={role === 'student' ? 'solid' : 'ghost'} colorScheme="cyan" onClick={() => setRole('student')} fontSize="xs">Student</Button>
                                        <Button size="sm" borderRadius="full" variant={role === 'faculty' ? 'solid' : 'ghost'} colorScheme="purple" onClick={() => setRole('faculty')} fontSize="xs">Faculty</Button>
                                    </HStack>
                                    <Box boxSize="100px" bg="rgba(0,0,0,0.5)" borderRadius="2xl" display="flex" alignItems="center" justifyContent="center" border="1px solid" borderColor={themeColor} boxShadow={`0 0 20px ${role === 'student' ? 'rgba(6, 182, 212, 0.2)' : 'rgba(168, 85, 247, 0.2)'}`}>
                                        <BearAvatar isPasswordFocused={isPasswordFocused} textLength={username.length} />
                                    </Box>
                                </VStack>
                                {view === 'login' ? renderLoginForm() : renderForgotPassword()}
                            </VStack>
                        </MotionBox>

                        {/* --- BACK SIDE (REGISTER) --- */}
                        <MotionBox
                            position="absolute" inset={0} display="flex" flexDirection={{ base: "column", md: "row" }}
                            initial={{ opacity: 0, zIndex: 0, rotateY: 180 }}
                            animate={{
                                opacity: isFlipped ? 1 : 0,
                                zIndex: isFlipped ? 10 : 0,
                                pointerEvents: isFlipped ? "auto" : "none"
                            }}
                            transition={{ duration: 0.3 }}
                            style={{ transform: "rotateY(180deg)" }}
                        >
                            {/* RIGHT SIDE FORM (Mirrored Position) */}
                            <VStack flex={1} p={10} spacing={8} justify="center" bg="blackAlpha.400" borderTopLeftRadius="3xl" borderBottomLeftRadius="3xl">
                                <VStack spacing={4}>
                                    <Text fontSize="2xl" fontWeight="bold" color="white" fontFamily="'Rajdhani', sans-serif">NEW {role === 'student' ? 'SCHOLAR' : 'FACULTY'} ENTRY</Text>
                                    <HStack bg="blackAlpha.600" p={1} borderRadius="full" border="1px solid rgba(255,255,255,0.1)">
                                        <Button size="sm" borderRadius="full" variant={role === 'student' ? 'solid' : 'ghost'} colorScheme="cyan" onClick={() => setRole('student')} fontSize="xs">Student</Button>
                                        <Button size="sm" borderRadius="full" variant={role === 'faculty' ? 'solid' : 'ghost'} colorScheme="purple" onClick={() => setRole('faculty')} fontSize="xs">Faculty</Button>
                                    </HStack>
                                </VStack>
                                {renderRegisterForm()}
                            </VStack>

                            {/* LEFT SIDE ART (Mirrored Position) */}
                            <Flex flex={1} bgGradient={`linear(to-bl, ${role === 'student' ? 'rgba(6, 182, 212, 0.1)' : 'rgba(168, 85, 247, 0.1)'}, transparent)`} p={8} direction="column" justify="space-between" position="relative" overflow="hidden" borderTopRightRadius="3xl" borderBottomRightRadius="3xl">
                                <Box position="absolute" top="50%" left="50%" transform="translate(-50%, -50%)">
                                    <MotionBox animate={{ rotate: -360 }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }}>
                                        {role === 'student' ? <Globe size={300} strokeWidth={0.5} opacity={0.2} color="#06b6d4" /> : <ShieldCheck size={300} strokeWidth={0.5} opacity={0.2} color="#a855f7" />}
                                    </MotionBox>
                                </Box>
                                <VStack align="end" spacing={5} zIndex={1}>
                                    <HStack><Text fontFamily="'Rajdhani', sans-serif" fontWeight="bold" letterSpacing="0.2em" color={themeColor}>JOIN THE NETWORK</Text><Icon as={Cpu} color={themeColor} boxSize={6} /></HStack>
                                    <VStack align="end" spacing={-2}><Text fontSize="5xl" fontWeight="900" color="white" lineHeight="1">BEGIN</Text><Text fontSize="5xl" fontWeight="900" color="white" opacity={0.5} lineHeight="1">JOURNEY</Text></VStack>
                                    <Box w="50px" h="4px" bg={themeColor} borderRadius="full" />
                                </VStack>
                            </Flex>
                        </MotionBox>
                    </MotionBox>
                )}
            </Box>
        </Box>
    );
};


export default LoginNew;
// Forced update
