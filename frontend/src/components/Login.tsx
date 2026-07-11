import React, { useState, useEffect, useRef, useMemo } from "react";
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
  Network,
  Cpu,
  Terminal,
  Activity,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import api from "../config/api";

const MotionBox = motion(Box);

import BearAvatar from "./BearAvatar";
import LoginIntro from "./LoginIntro";
import DashboardEntry from "./DashboardEntry";

interface UserResponse {
  role: "Teacher" | "HOD/Admin" | string;
  first_name?: string;
  last_name?: string;
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

// --- Background Components ---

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
      ctx.strokeStyle = "rgba(6, 182, 212, 0.15)";
      ctx.lineWidth = 1;

      points.forEach(p => {
        const noiseX = Math.sin(time + p.oy * 0.01) * 20;
        const noiseY = Math.cos(time + p.ox * 0.01) * 20;
        p.x = p.ox + noiseX;
        p.y = p.oy + noiseY;
      });

      // Draw grid lines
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
    "Initializing Neural Computing Unit...",
    "Synchronizing workspace telemetry...",
    "Encrypted handshake protocol: ACTIVE",
    "Mapping research knowledge graph...",
    "IO latency optimization: 1.2ms",
    "Awaiting credential verification...",
    "Security perimeter: FORTIFIED",
    "System resource allocation: NOMINAL",
    "Loading predictive project models...",
    "Status: READY_FOR_UPLINK"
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
      border="1px solid rgba(6, 182, 212, 0.2)"
      fontFamily="'Fira Code', monospace"
      fontSize="10px"
      color="cyan.400"
      backdropFilter="blur(10px)"
      w="300px"
      boxShadow="0 0 20px rgba(0,0,0,0.5)"
    >
      <HStack w="full" justify="space-between" borderBottom="1px solid rgba(6, 182, 212, 0.2)" pb={1} mb={1}>
        <HStack spacing={2}>
          <Icon as={Terminal} size={12} />
          <Text fontWeight="bold">KERNEL_INIT_SEQUENCE</Text>
        </HStack>
        <Box boxSize={2} borderRadius="full" bg="cyan.400" animation="pulse 1.5s infinite" />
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

// --- Main Login Component ---

const TypewriterText: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStarted(true), delay * 1000);
    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let index = 0;
    const interval = setInterval(() => {
      if (index <= text.length) {
        setDisplayedText(text.slice(0, index));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 20); // Typing speed
    return () => clearInterval(interval);
  }, [started, text]);

  return (
    <Box position="relative" display="inline-block" maxW="550px">
      {/* Invisible phantom text to reserve layout space and prevent shifting */}
      <Text
        fontSize={{ base: "lg", md: "xl" }}
        lineHeight="1.6"
        fontFamily="'DM Sans', sans-serif"
        color="transparent"
        userSelect="none"
      >
        {text}
      </Text>

      {/* Visible typing text overlay */}
      <Text
        position="absolute"
        top={0}
        left={0}
        fontSize={{ base: "lg", md: "xl" }}
        color="gray.400"
        lineHeight="1.6"
        fontFamily="'DM Sans', sans-serif"
        letterSpacing="0.01em"
      >
        {displayedText}
        <Box as="span" bg="cyan.400" w="8px" h="1em" display="inline-block" ml={1} animation="blink 1s step-end infinite" verticalAlign="middle" />
      </Text>
      <style>{`
            @keyframes blink {
                0%, 100% { opacity: 1; }
                50% { opacity: 0; }
            }
        `}</style>
    </Box>
  );
};


const Login: React.FC = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<'student' | 'faculty'>('student');
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [showDashboardEntry, setShowDashboardEntry] = useState(false);
  const [authenticatedRole, setAuthenticatedRole] = useState<string | null>(null);

  const navigate = useNavigate();
  const toast = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const tokenResponse = await api.post("/auth/jwt/create/", { username, password });
      const accessToken = tokenResponse.data.access;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("refreshToken", tokenResponse.data.refresh);

      const userResponse = await api.get<UserResponse>("/auth/users/me/");
      const userRole = userResponse.data.role;
      const firstName = userResponse.data.first_name || "";
      const lastName = userResponse.data.last_name || "";

      localStorage.setItem("userRole", userRole);
      localStorage.setItem("username", username);
      localStorage.setItem("firstName", firstName);
      localStorage.setItem("lastName", lastName);
      localStorage.setItem("fullName", `${firstName} ${lastName}`.trim());

      window.dispatchEvent(new Event("userRoleChange"));

      // TRIGGER DASHBOARD ENTRY ANIMATION
      setAuthenticatedRole(userRole);
      setShowDashboardEntry(true);

    } catch (err) {
      toast({
        title: "Login Failed",
        description: "Invalid credentials.",
        status: "error",
        duration: 4000,
        position: "top",
      });
      setIsLoading(false);
    }
  };

  const onDashboardEntryComplete = () => {
    const userRole = localStorage.getItem("userRole");
    if (userRole === "Teacher" || userRole === "HOD/Admin") {
      navigate("/teacher-dashboard");
    } else {
      navigate("/student-dashboard");
    }
  };


  const glowColor = role === 'student' ? 'rgba(6, 182, 212, 0.4)' : 'rgba(168, 85, 247, 0.4)';

  return (
    <Box
      bg="gray.950"
      minH="100vh"
      w="full"
      position="relative"
      overflow="hidden"
      fontFamily="'DM Sans', sans-serif"
    >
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

      <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@700&family=DM+Sans:wght@400;500;700&family=Fira+Code&display=swap');
            
            .cyber-grid {
                background-image: 
                    linear-gradient(rgba(6, 182, 212, 0.05) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(6, 182, 212, 0.05) 1px, transparent 1px);
                background-size: 50px 50px;
                mask-image: linear-gradient(to bottom, black, transparent);
            }

            .vignette {
                background: radial-gradient(circle, transparent 40%, rgba(0,0,0,0.8) 100%);
            }

            .scanline {
                width: 100%;
                height: 100px;
                background: linear-gradient(to bottom, transparent, rgba(6, 182, 212, 0.05), transparent);
                position: absolute;
                top: -100px;
                left: 0;
                animation: scan 4s linear infinite;
                pointer-events: none;
            }

            @keyframes scan {
                0% { top: -100px; }
                100% { top: 100vh; }
            }

            @keyframes hologram {
                0% { background-position: 0% 0%; }
                100% { background-position: 100% 100%; }
            }
        `}</style>

      <NeuralTopology />
      <Box className="cyber-grid" position="absolute" inset={0} zIndex={0} />
      <Box className="vignette" position="absolute" inset={0} zIndex={1} pointerEvents="none" />
      <Box className="scanline" zIndex={10} />

      <Box
        position="absolute" top="10%" right="5%" boxSize="400px"
        bg="purple.800" filter="blur(150px)" opacity={0.15} borderRadius="full"
      />
      <Box
        position="absolute" bottom="5%" left="5%" boxSize="500px"
        bg="cyan.800" filter="blur(180px)" opacity={0.2} borderRadius="full"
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
              <Box p={3} bg="cyan.900" borderRadius="xl" border="1px solid" borderColor="cyan.400">
                <Icon as={Network} boxSize={8} color="cyan.400" />
              </Box>
              <VStack align="flex-start" spacing={0}>
                <Text fontWeight="bold" fontSize="sm" color="cyan.400" letterSpacing="0.2em">CAMPUS CONNECT</Text>
                <Text fontSize="10px" color="gray.500" fontFamily="'Fira Code'">GEN_INTEL:v4.2</Text>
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
                filter: "drop-shadow(0px 0px 30px rgba(6, 182, 212, 0.2))"
              }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              The Apex of <br />
              <span style={{ color: "#06b6d4" }}>Academic Intelligence</span>
            </motion.h2>

            <Box mb={10}>
              <TypewriterText
                text="Where generative intelligence meets project precision. Seamlessly manage research, collaborate with teams, and transform complex ideas into executable reality."
                delay={1}
              />
            </Box>

            <HStack spacing={8} mb={10}>
              <VStack align="center" spacing={1}>
                <Icon as={Cpu} color="cyan.400" boxSize={6} />
                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">NEURAL ENGINE</Text>
              </VStack>
              <Box h="40px" w="1px" bg="gray.800" />
              <VStack align="center" spacing={1}>
                <Icon as={Activity} color="purple.400" boxSize={6} />
                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">QUANTUM SYNC</Text>
              </VStack>
              <Box h="40px" w="1px" bg="gray.800" />
              <VStack align="center" spacing={1}>
                <Icon as={Zap} color="orange.400" boxSize={6} />
                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">MATRIX FLOW</Text>
              </VStack>
            </HStack>

            <Box h="180px" display="flex" alignItems="flex-end">
              <CyberTerminal />
            </Box>
          </Flex>
        </motion.div>

        <Flex flex={1} justify="center" zIndex={10}>
          <AnimatePresence>
            {!showDashboardEntry && (
              <MotionBox
                w={{ base: "full", sm: "400px" }}
                minH="650px"
                p={0}
                initial={{ opacity: 0, scale: 0.98, rotateY: 2, y: 20 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0, y: 0 }}
                exit={{
                  scale: 4,
                  opacity: 0,
                  rotateY: 90,
                  filter: "blur(40px)",
                  transition: { duration: 1.2, ease: "circIn" }
                }}
                transition={{
                  duration: 1,
                  type: "spring",
                  stiffness: 100,
                  damping: 15,
                  mass: 1
                }}
                bg="rgba(10, 10, 10, 0.75)"
                backdropFilter="blur(30px)"
                borderRadius="3xl"
                border="1px solid"
                borderColor={role === 'student' ? "rgba(6, 182, 212, 0.3)" : "rgba(168, 85, 247, 0.3)"}
                boxShadow={`0 40px 100px -20px rgba(0,0,0,0.9), 0 0 50px ${glowColor}`}
                position="relative"
                overflow="hidden"
                role="group"
              >
                <Box
                  position="absolute"
                  inset={0}
                  bg={`linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.08) 45%, ${role === 'student' ? 'rgba(6, 182, 212, 0.1)' : 'rgba(168, 85, 247, 0.1)'} 50%, rgba(255,255,255,0.08) 55%, transparent 60%)`}
                  backgroundSize="200% 200%"
                  opacity={0}
                  transition="opacity 0.4s ease"
                  _groupHover={{
                    opacity: 1,
                    animation: "hologram 4s linear infinite"
                  }}
                  pointerEvents="none"
                  zIndex={0}
                />

                {/* Staggered Card Content */}
                <VStack spacing={0} h="full" as={motion.div} initial="hidden" animate="show" variants={{
                  show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } }
                }}>
                  <motion.div variants={itemVariants} style={{ width: "100%" }}>
                    <Flex justify="center" py={4}>
                      <Box w="60px" h="10px" bg="black" borderRadius="full" boxShadow="inset 0 2px 4px rgba(255,255,255,0.1)" />
                    </Flex>

                    <VStack spacing={4} pt={2} pb={6} borderBottom="1px solid rgba(255,255,255,0.05)">
                      <HStack spacing={0} bg="whiteAlpha.100" p={1} borderRadius="full">
                        <Button
                          size="xs" borderRadius="full" fontSize="10px" h="24px"
                          colorScheme={role === 'student' ? 'cyan' : 'gray'}
                          variant={role === 'student' ? 'solid' : 'ghost'}
                          onClick={() => setRole('student')}
                        >STUDENT</Button>
                        <Button
                          size="xs" borderRadius="full" fontSize="10px" h="24px"
                          colorScheme={role === 'faculty' ? 'purple' : 'gray'}
                          variant={role === 'faculty' ? 'solid' : 'ghost'}
                          onClick={() => setRole('faculty')}
                        >FACULTY</Button>
                      </HStack>
                      <VStack spacing={0}>
                        <Text fontSize="10px" fontWeight="900" letterSpacing="0.2em" color={role === 'student' ? "cyan.400" : "purple.400"}>
                          {role === 'student' ? "ACADEMIC ACCESS CARD" : "FACULTY ACCESS CARD"}
                        </Text>
                        <Text fontSize="8px" color="gray.600">VALID 2025-26</Text>
                      </VStack>
                    </VStack>
                  </motion.div>

                  <VStack spacing={8} p={10} w="full">
                    <motion.div variants={itemVariants}>
                      <Box position="relative">
                        <Box
                          boxSize="100px" borderRadius="2xl" bg="gray.900" border="2px solid"
                          borderColor={role === 'student' ? "cyan.500" : "purple.500"}
                          display="flex" alignItems="center" justifyContent="center" overflow="hidden"
                          boxShadow={`0 0 30px ${glowColor}`}
                        >
                          <BearAvatar isPasswordFocused={isPasswordFocused} textLength={username.length} />
                        </Box>
                        <Box
                          position="absolute" bottom={-2} right={-2} boxSize={5} bg="green.400"
                          borderRadius="full" border="3px solid" borderColor="gray.950"
                        />
                      </Box>
                    </motion.div>

                    <VStack as="form" spacing={5} w="full" onSubmit={handleLogin}>
                      <motion.div variants={itemVariants} style={{ width: "100%" }}>
                        <FormControl>
                          <FormLabel fontSize="10px" color="gray.500" fontWeight="800">IDENTITY_UID</FormLabel>
                          <Input
                            placeholder={role === 'student' ? "REG-202X-XXXX" : "STAFF-UID"}
                            value={username} onChange={e => setUsername(e.target.value.toUpperCase())}
                            variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                            _focus={{ bg: "whiteAlpha.100", borderColor: "cyan.400" }}
                            h="12" borderRadius="xl" fontFamily="'Fira Code'" textAlign="center"
                          />
                        </FormControl>
                      </motion.div>

                      <motion.div variants={itemVariants} style={{ width: "100%" }}>
                        <FormControl>
                          <FormLabel fontSize="10px" color="gray.500" fontWeight="800">ACCESS_PASSCODE</FormLabel>
                          <InputGroup>
                            <Input
                              type={showPassword ? "text" : "password"} placeholder="••••••••"
                              value={password} onChange={e => setPassword(e.target.value)}
                              onFocus={() => setIsPasswordFocused(true)}
                              onBlur={() => setIsPasswordFocused(false)}
                              variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                              _focus={{ bg: "whiteAlpha.100", borderColor: "cyan.400" }}
                              h="12" borderRadius="xl" fontFamily="'Fira Code'" textAlign="center"
                            />
                            <InputRightElement h="12">
                              <IconButton
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                icon={showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                onClick={() => setShowPassword(!showPassword)}
                                variant="ghost" p={0} color="gray.600"
                              />
                            </InputRightElement>
                          </InputGroup>
                        </FormControl>
                      </motion.div>

                      <motion.div variants={itemVariants} style={{ width: "100%" }}>
                        <Button
                          type="submit" isLoading={isLoading} w="full" h="12"
                          borderRadius="xl" colorScheme={role === 'student' ? 'cyan' : 'purple'}
                          boxShadow={`0 10px 20px -5px ${glowColor}`}
                          rightIcon={<ArrowRight size={18} />}
                        >VERIFY & CONNECT</Button>
                      </motion.div>
                    </VStack>
                  </VStack>

                  <motion.div variants={itemVariants} style={{ width: "100%", marginTop: "auto" }}>
                    <Box borderTop="1px dashed rgba(255,255,255,0.1)" bg="blackAlpha.400" px={8} py={6}>
                      <HStack justify="space-between" mb={4}>
                        <Button variant="link" size="xs" color="gray.600" onClick={() => navigate(role === 'student' ? '/register' : '/teacher-register')}>
                          {role === 'student' ? 'New Student?' : 'New Faculty?'}
                        </Button>
                        <Button variant="link" size="xs" color="gray.600" onClick={() => navigate('/forgot-password')}>Forgotten PWD</Button>
                      </HStack>
                      <Box h="30px" w="full" opacity={0.2}
                        bgImage="linear-gradient(90deg, white 1px, transparent 1px, white 3px, transparent 3px, white 7px, transparent 7px)"
                      />
                    </Box>
                  </motion.div>
                </VStack>
              </MotionBox>
            )}
          </AnimatePresence>


        </Flex>
      </Flex>
    </Box>
  );
};

export default Login;
