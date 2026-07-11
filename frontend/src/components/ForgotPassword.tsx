import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,

  Text,
  useToast,
  Flex,
  HStack,
  PinInput,
  PinInputField,
  Icon,
  InputGroup,
  InputRightElement
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import {

  Cpu,
  Terminal,
  Activity,

  ArrowRight,
  ArrowLeft,
  Mail,
  Lock,
  KeyRound,
  ShieldCheck,
  RefreshCw
} from "lucide-react";
import BearAvatar from './BearAvatar';
import { API_BASE_URL } from '../config/api';

const MotionBox = motion(Box);

// --- Background Components (Duplicated for consistency) ---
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
      ctx.strokeStyle = "rgba(168, 85, 247, 0.15)"; // Purple tint for Recovery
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
    "Detecting auth irregularity...",
    "Initiating recovery protocol...",
    "Generating one-time secure token...",
    "Encrypting communication channel...",
    "Verifying user identity hash...",
    "Packet routing: SECURE_PRIORITY",
    "Awaiting user challenge response...",
    "Status: RECOVERY_MODE_ACTIVE"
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
      border="1px solid rgba(168, 85, 247, 0.2)"
      fontFamily="'Fira Code', monospace"
      fontSize="10px"
      color="purple.400"
      backdropFilter="blur(10px)"
      w="300px"
      boxShadow="0 0 20px rgba(0,0,0,0.5)"
    >
      <HStack w="full" justify="space-between" borderBottom="1px solid rgba(168, 85, 247, 0.2)" pb={1} mb={1}>
        <HStack spacing={2}>
          <Icon as={Terminal} size={12} />
          <Text fontWeight="bold">KERNEL_RECOVERY_SEQ</Text>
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
    }, 20);
    return () => clearInterval(interval);
  }, [started, text]);

  return (
    <Box position="relative" display="inline-block" maxW="550px">
      {/* Invisible phantom text */}
      <Text
        fontSize={{ base: "lg", md: "xl" }}
        lineHeight="1.6"
        fontFamily="'DM Sans', sans-serif"
        color="transparent"
        userSelect="none"
      >
        {text}
      </Text>
      {/* Visible typing text */}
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
        <Box as="span" bg="purple.400" w="8px" h="1em" display="inline-block" ml={1} animation="blink 1s step-end infinite" verticalAlign="middle" />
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

const ForgotPassword: React.FC = () => {
  // UI State: 1=Email, 2=OTP, 3=NewPassword
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Data State
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  // STEP 1: Request OTP
  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/password-reset/request/`, { email });

      toast({
        title: 'OTP Sent!',
        description: `We sent a code to ${email}.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
      setStep(2); // Move to OTP step
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Could not send OTP. Try again.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // STEP 2: Validate OTP Input (Client side only)
  const handleVerifyOTPLocal = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast({ title: 'Invalid OTP', description: 'OTP must be 6 digits.', status: 'warning' });
      return;
    }
    setStep(3); // Move to Password step
  };

  // STEP 3: Final Reset
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) return;

    if (newPassword !== confirmPassword) {
      toast({ title: 'Mismatch', description: 'Passwords do not match.', status: 'warning' });
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/auth/password-reset/confirm/`, {
        email,
        otp,
        new_password: newPassword,
      });

      toast({
        title: 'Password Reset Successful',
        description: 'You can now login with your new password.',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top',
      });
      navigate('/'); // Redirect to Login
    } catch (error: any) {
      toast({
        title: 'Reset Failed',
        description: error.response?.data?.error || 'Invalid OTP or Request.',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Text Length for Bear
  const getTextLength = () => {
    if (step === 1) return email.length;
    if (step === 2) return otp.length;
    return 0;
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

            .vignette {
                background: radial-gradient(circle, transparent 40%, rgba(0,0,0,0.8) 100%);
            }

            .scanline {
                width: 100%;
                height: 100px;
                background: linear-gradient(to bottom, transparent, rgba(168, 85, 247, 0.05), transparent);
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

      {/* Backgrounds */}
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
        {/* LEFT SIDE — Recovery Branding */}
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
              <Box p={3} bg="purple.900" borderRadius="xl" border="1px solid" borderColor="purple.500">
                <Icon as={ShieldCheck} boxSize={8} color="purple.400" />
              </Box>
              <VStack align="flex-start" spacing={0}>
                <Text fontWeight="bold" fontSize="sm" color="purple.400" letterSpacing="0.2em">CAMPUS CONNECT</Text>
                <Text fontSize="10px" color="gray.500" fontFamily="'Fira Code'">RECOVERY:v4.2</Text>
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
              Secure Access <br />
              <span style={{ color: "#a855f7" }}>Recovery Protocol</span>
            </motion.h2>

            <Box mb={10}>
              <TypewriterText
                text="Initiating automated credential restoration sequence. Follow the prompts to securely verify identity and re-establish account access."
                delay={1}
              />
            </Box>

            <HStack spacing={8} mb={10}>
              <VStack align="center" spacing={1}>
                <Icon as={Cpu} color="purple.400" boxSize={6} />
                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">ID_VERIFY</Text>
              </VStack>
              <Box h="40px" w="1px" bg="gray.800" />
              <VStack align="center" spacing={1}>
                <Icon as={Activity} color="purple.400" boxSize={6} />
                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">TOKEN_GEN</Text>
              </VStack>
              <Box h="40px" w="1px" bg="gray.800" />
              <VStack align="center" spacing={1}>
                <Icon as={RefreshCw} color="pink.400" boxSize={6} />
                <Text fontSize="10px" color="gray.500" letterSpacing="0.1em">RESET_SYNC</Text>
              </VStack>
            </HStack>

            <Box h="180px" display="flex" alignItems="flex-end">
              <CyberTerminal />
            </Box>
          </Flex>
        </motion.div>

        {/* RIGHT SIDE — Recovery Card */}
        <Flex flex={1} justify="center" zIndex={10}>
          <MotionBox
            w={{ base: "full", sm: "450px" }}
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
            {/* Holographic Texture */}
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

            <VStack spacing={0} h="full" as={motion.div} initial="hidden" animate="show" variants={{
              show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } }
            }}>
              <motion.div variants={itemVariants} style={{ width: "100%" }}>
                <Flex justify="center" py={4}>
                  <Box w="60px" h="10px" bg="black" borderRadius="full" boxShadow="inset 0 2px 4px rgba(255,255,255,0.1)" />
                </Flex>
                <VStack spacing={0} pb={6} borderBottom="1px solid rgba(255,255,255,0.05)">
                  <Text fontSize="10px" fontWeight="900" letterSpacing="0.2em" color="purple.400">
                    CREDENTIAL RESTORATION
                  </Text>
                  <Text fontSize="8px" color="gray.600">SECURE CHANNEL</Text>
                </VStack>
              </motion.div>

              <VStack spacing={6} p={8} w="full">
                <motion.div variants={itemVariants}>
                  <Box position="relative">
                    <Box
                      boxSize="100px" borderRadius="2xl" bg="gray.900" border="2px solid"
                      borderColor="purple.500"
                      display="flex" alignItems="center" justifyContent="center" overflow="hidden"
                      boxShadow="0 0 30px rgba(168, 85, 247, 0.4)"
                      mx="auto"
                    >
                      <BearAvatar isPasswordFocused={isPasswordFocused} textLength={getTextLength()} />
                    </Box>
                    <Box
                      position="absolute" bottom={-2} right="calc(50% - 50px - 10px)" boxSize={5} bg="purple.400"
                      borderRadius="full" border="3px solid black"
                    />
                  </Box>
                </motion.div>

                <motion.div variants={itemVariants} style={{ width: '100%' }}>
                  {/* STEP 1: EMAIL */}
                  {step === 1 && (
                    <Box as="form" onSubmit={handleRequestOTP} w="full">
                      <FormControl isRequired>
                        <FormLabel fontSize="10px" color="gray.500" fontWeight="800">REGISTERED EMAIL</FormLabel>
                        <InputGroup>
                          <Input
                            placeholder="student@example.com"
                            value={email} onChange={e => setEmail(e.target.value)}
                            onFocus={() => setIsPasswordFocused(false)}
                            variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                            _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                            h="12" borderRadius="xl" fontFamily="'Fira Code'"
                          />
                          <InputRightElement h="12" pointerEvents="none"><Icon as={Mail} color="gray.600" /></InputRightElement>
                        </InputGroup>
                      </FormControl>
                      <Button
                        type="submit" isLoading={isLoading} w="full" h="12" mt={6}
                        borderRadius="xl" colorScheme="purple"
                        boxShadow="0 10px 20px -5px rgba(168, 85, 247, 0.4)"
                        rightIcon={<ArrowRight size={18} />}
                      >
                        SEND VERIFICATION OTP
                      </Button>
                    </Box>
                  )}

                  {/* STEP 2: OTP */}
                  {step === 2 && (
                    <Box as="form" onSubmit={handleVerifyOTPLocal} w="full">
                      <Text fontSize="xs" color="gray.400" mb={4} textAlign="center">
                        Enter the 6-digit code sent to<br /> <Text as="span" color="purple.300">{email}</Text>
                      </Text>
                      <HStack justify="center" spacing={2} mb={6}>
                        <PinInput
                          otp
                          value={otp}
                          onChange={(val) => { setOtp(val); setIsPasswordFocused(false); }}
                          size="lg"
                          placeholder="·"
                          focusBorderColor="purple.400"
                        >
                          {[1, 2, 3, 4, 5, 6].map((i) => (
                            <PinInputField
                              key={i}
                              bg="whiteAlpha.50"
                              borderColor="rgba(255,255,255,0.1)"
                              color="white"
                              _focus={{ borderColor: 'purple.400', transform: 'scale(1.1)' }}
                              borderRadius="md"
                              w="12" h="14"
                              fontFamily="'Fira Code'"
                            />
                          ))}
                        </PinInput>
                      </HStack>
                      <Button
                        type="submit" w="full" h="12"
                        borderRadius="xl" colorScheme="purple"
                        boxShadow="0 10px 20px -5px rgba(168, 85, 247, 0.4)"
                        rightIcon={<ArrowRight size={18} />}
                      >
                        VERIFY TOKEN
                      </Button>
                      <Button variant="link" size="xs" color="purple.300" w="full" mt={3} onClick={() => setStep(1)}>
                        Incorrect Email? Retrying...
                      </Button>
                    </Box>
                  )}

                  {/* STEP 3: NEW PASSWORD */}
                  {step === 3 && (
                    <Box as="form" onSubmit={handleResetPassword} w="full">
                      <VStack spacing={4}>
                        <FormControl isRequired>
                          <FormLabel fontSize="10px" color="gray.500" fontWeight="800">NEW PASSWORD</FormLabel>
                          <InputGroup>
                            <Input
                              type="password" placeholder="••••••••"
                              value={newPassword} onChange={e => setNewPassword(e.target.value)}
                              onFocus={() => setIsPasswordFocused(true)}
                              onBlur={() => setIsPasswordFocused(false)}
                              variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                              _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                              h="12" borderRadius="xl" fontFamily="'Fira Code'"
                            />
                            <InputRightElement h="12" pointerEvents="none"><Icon as={KeyRound} color="gray.600" /></InputRightElement>
                          </InputGroup>
                        </FormControl>
                        <FormControl isRequired>
                          <FormLabel fontSize="10px" color="gray.500" fontWeight="800">CONFIRM PASSWORD</FormLabel>
                          <InputGroup>
                            <Input
                              type="password" placeholder="••••••••"
                              value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                              onFocus={() => setIsPasswordFocused(true)}
                              onBlur={() => setIsPasswordFocused(false)}
                              variant="filled" bg="whiteAlpha.50" _hover={{ bg: "whiteAlpha.100" }}
                              _focus={{ bg: "whiteAlpha.100", borderColor: "purple.400" }}
                              h="12" borderRadius="xl" fontFamily="'Fira Code'"
                            />
                            <InputRightElement h="12" pointerEvents="none"><Icon as={Lock} color="gray.600" /></InputRightElement>
                          </InputGroup>
                        </FormControl>
                      </VStack>
                      <Button
                        type="submit" isLoading={isLoading} w="full" h="12" mt={6}
                        borderRadius="xl" colorScheme="green"
                        boxShadow="0 10px 20px -5px rgba(72, 187, 120, 0.4)"
                        rightIcon={<ShieldCheck size={18} />}
                      >
                        RESET & SECURE
                      </Button>
                    </Box>
                  )}
                </motion.div>

              </VStack>

              <motion.div variants={itemVariants} style={{ width: "100%", marginTop: "auto" }}>
                <Box borderTop="1px dashed rgba(255,255,255,0.1)" bg="blackAlpha.400" px={8} py={4}>
                  <Button
                    variant="link" size="xs" color="gray.500" leftIcon={<ArrowLeft size={14} />}
                    onClick={() => navigate('/')}
                    _hover={{ color: "purple.400" }}
                  >
                    ABORT & RETURN TO LOGIN
                  </Button>
                </Box>
              </motion.div>
            </VStack>
          </MotionBox>
        </Flex>
      </Flex>
    </Box>
  );
};

export default ForgotPassword;