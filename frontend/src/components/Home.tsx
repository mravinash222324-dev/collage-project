import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Text, Heading, SimpleGrid, Icon, VStack, HStack, Container, Flex, Avatar, Accordion, AccordionItem, AccordionButton, AccordionPanel, AccordionIcon } from '@chakra-ui/react';
import { motion, useMotionValue, useTransform, useInView, animate } from 'framer-motion';
import ForceGraph3D, { type ForceGraphMethods } from 'react-force-graph-3d';
import { Rocket, Brain, Shield, Users, ArrowRight, Zap, Globe, CheckCircle, Clock, FileText, Award, Star } from 'lucide-react';
import { FaReact, FaPython, FaNodeJs, FaAws, FaDocker } from 'react-icons/fa';
import { SiOpenai, SiTensorflow, SiSupabase, SiTypescript } from 'react-icons/si';
import SplashCursor from './SplashCursor';
import LogoLoop from './LogoLoop';

const MotionBox = motion(Box);
const MotionHeading = motion(Heading);
const MotionText = motion(Text);

// ----------------------------------------------------------------------
// 🌌 3D Data Generation for Background
// ----------------------------------------------------------------------
const generateGraphData = () => {
    const nodes = [];
    const links = [];
    const N = 50;

    // Core nodes
    nodes.push({ id: 'core', size: 10, color: '#00f7ff' });

    for (let i = 0; i < N; i++) {
        nodes.push({ id: i, size: Math.random() * 3 + 1, color: i % 3 === 0 ? '#ff0080' : '#7928ca' });
        links.push({ source: 'core', target: i });
        if (i > 0 && Math.random() > 0.5) {
            links.push({ source: i, target: Math.floor(Math.random() * i) });
        }
    }
    return { nodes, links };
};

// ----------------------------------------------------------------------
// ⌨️ Typewriter Effect Component
// ----------------------------------------------------------------------
const TypewriterText = ({ words }: { words: string[] }) => {
    const [index, setIndex] = useState(0);
    const [subIndex, setSubIndex] = useState(0);
    const [reverse, setReverse] = useState(false);
    const [blink, setBlink] = useState(true);

    // Blinking cursor
    useEffect(() => {
        const timeout2 = setInterval(() => {
            setBlink((prev) => !prev);
        }, 500);
        return () => clearInterval(timeout2);
    }, []);

    // Typing logic
    useEffect(() => {
        if (subIndex === words[index].length + 1 && !reverse) {
            setReverse(true);
            return;
        }

        if (subIndex === 0 && reverse) {
            setReverse(false);
            setIndex((prev) => (prev + 1) % words.length);
            return;
        }

        const timeout = setTimeout(() => {
            setSubIndex((prev) => prev + (reverse ? -1 : 1));
        }, Math.max(reverse ? 75 : subIndex === words[index].length ? 1000 : 150, Math.random() * 350));

        return () => clearTimeout(timeout);
    }, [subIndex, index, reverse, words]);

    return (
        <Text as="span" bgGradient="linear(to-r, #00f7ff, #ad00ff, #ff0080)" bgClip="text">
            {`${words[index].substring(0, subIndex)}${blink ? "|" : " "}`}
        </Text>
    );
};

// ----------------------------------------------------------------------
// 🧊 3D Tilt Card Component
// ----------------------------------------------------------------------
interface FeatureCardProps {
    icon: any;
    title: string;
    desc: string;
    delay: number;
}

const TiltCard: React.FC<FeatureCardProps> = ({ icon, title, desc, delay }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const rotateX = useTransform(y, [-100, 100], [10, -10]);
    const rotateY = useTransform(x, [-100, 100], [-10, 10]);

    return (
        <MotionBox
            style={{ x, y, rotateX, rotateY, z: 100 }}
            drag
            dragElastic={0.16}
            dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
            whileHover={{ cursor: "grab" }}
            whileTap={{ cursor: "grabbing" }}
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay }}
            p={6}
            bg="rgba(255, 255, 255, 0.03)"
            backdropFilter="blur(16px)"
            border="1px solid rgba(255, 255, 255, 0.05)"
            borderRadius="2xl"
            boxShadow="0 4px 30px rgba(0, 0, 0, 0.1)"
            position="relative"
            overflow="hidden"
            _before={{
                content: '""',
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                borderRadius: '2xl',
                padding: '1px',
                background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0))',
                mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                maskComposite: 'exclude',
                pointerEvents: 'none',
            }}
        >
            <VStack align="start" spacing={4} style={{ transform: "translateZ(50px)" }}>
                <Box p={3} bgGradient="linear(to-br, #ff0080, #7928ca)" borderRadius="xl">
                    <Icon as={icon} boxSize={6} color="white" />
                </Box>
                <Heading size="md" bgGradient="linear(to-r, white, gray.400)" bgClip="text">
                    {title}
                </Heading>
                <Text color="gray.400" fontSize="sm">
                    {desc}
                </Text>
            </VStack>
        </MotionBox>
    );
};

// ----------------------------------------------------------------------
// 📊 Animated Statistics Component
// ----------------------------------------------------------------------
const StatItem = ({ label, value, suffix = "+" }: { label: string, value: number, suffix?: string }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });
    const count = useMotionValue(0);
    const rounded = useTransform(count, (latest) => Math.round(latest));
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        if (isInView) {
            const controls = animate(count, value, { duration: 2 });
            return controls.stop;
        }
    }, [isInView, value, count]);

    useEffect(() => {
        const unsubscribe = rounded.on("change", (latest) => {
            setDisplayValue(latest);
        });
        return unsubscribe;
    }, [rounded]);

    return (
        <VStack ref={ref} spacing={0}>
            <Heading size="3xl" bgGradient="linear(to-b, white, #00f7ff)" bgClip="text">
                {displayValue}{suffix}
            </Heading>
            <Text color="gray.400" fontSize="sm" textTransform="uppercase" letterSpacing="wider">
                {label}
            </Text>
        </VStack>
    );
};

// ----------------------------------------------------------------------
// ⏳ Timeline Component
// ----------------------------------------------------------------------
const TimelineItem = ({ title, desc, icon, align }: any) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
        <Flex
            ref={ref}
            w="100%"
            justify={align === 'left' ? 'flex-start' : 'flex-end'}
            position="relative"
            pb={10}
        >
            {/* Center Line Dot */}
            <Box
                position="absolute"
                left="50%"
                transform="translateX(-50%)"
                w="20px"
                h="20px"
                bg={isInView ? "#00f7ff" : "gray.700"}
                borderRadius="full"
                border="4px solid rgba(0,0,0,0.5)"
                zIndex={2}
                transition="background 0.5s ease"
            />

            <MotionBox
                initial={{ opacity: 0, x: align === 'left' ? -50 : 50 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ duration: 0.6 }}
                w={{ base: "100%", md: "40%" }}
                bg="rgba(255,255,255,0.03)"
                p={6}
                borderRadius="xl"
                border="1px solid rgba(255,255,255,0.05)"
                backdropFilter="blur(10px)"
            >
                <HStack mb={2}>
                    <Icon as={icon} color="#00f7ff" />
                    <Heading size="md" color="white">{title}</Heading>
                </HStack>
                <Text color="gray.400" fontSize="sm">{desc}</Text>
            </MotionBox>
        </Flex>
    );
};

// ----------------------------------------------------------------------
// 💻 Tech Stack Marquee
// ----------------------------------------------------------------------
const TechMarquee = () => {
    const logos = [
        { node: <Icon as={FaReact} boxSize={10} color="#61DAFB" opacity={0.8} /> },
        { node: <Icon as={SiTypescript} boxSize={10} color="#3178C6" opacity={0.8} /> },
        { node: <Icon as={FaPython} boxSize={10} color="#3776AB" opacity={0.8} /> },
        { node: <Icon as={SiOpenai} boxSize={10} color="#412991" opacity={0.8} /> },
        { node: <Icon as={FaNodeJs} boxSize={10} color="#339933" opacity={0.8} /> },
        { node: <Icon as={SiSupabase} boxSize={10} color="#3ECF8E" opacity={0.8} /> },
        { node: <Icon as={SiTensorflow} boxSize={10} color="#FF6F00" opacity={0.8} /> },
        { node: <Icon as={FaAws} boxSize={10} color="#FF9900" opacity={0.8} /> },
        { node: <Icon as={FaDocker} boxSize={10} color="#2496ED" opacity={0.8} /> },
    ];

    return (
        <Box py={16} position="relative" overflow="hidden" borderY="1px solid rgba(255,255,255,0.05)" bg="rgba(0,0,0,0.2)">
            <Box display="flex" flexDirection="row" justifyContent="center">
                <LogoLoop
                    logos={logos}
                    speed={60}
                    direction="left"
                    pauseOnHover={true}
                    width="100%"
                    logoHeight={50}
                    gap={80}
                    fadeOut={false}
                />
            </Box>
        </Box>
    );
};

// ----------------------------------------------------------------------
// 💬 Testimonials Component
// ----------------------------------------------------------------------
const Testimonials = () => {
    const props = [
        { name: "Rahul S.", role: "Computer Science Student", text: "The AI viva prep was a lifesaver! It asked me questions I didn't even think of. Highly recommended." },
        { name: "Prof. Anjali D.", role: "HOD, CSE Dept", text: "Finally, a system that tracks progress transparently. The plagiarism check gives us peace of mind." },
        { name: "Vikram K.", role: "Alumni (Batch '25)", text: "Managing our final year project was so smooth. The Kanban board kept us on track perfectly." }
    ]
    return (
        <Container maxW="container.xl" py={20}>
            <Heading textAlign="center" mb={16} size="2xl">
                What People <Box as="span" color="#00f7ff">Say</Box>
            </Heading>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
                {props.map((t, i) => (
                    <Box key={i} p={8} bg="rgba(255,255,255,0.03)" borderRadius="xl" border="1px solid rgba(255,255,255,0.05)">
                        <HStack mb={4}>
                            <Star fill="gold" color="gold" size={20} />
                            <Star fill="gold" color="gold" size={20} />
                            <Star fill="gold" color="gold" size={20} />
                            <Star fill="gold" color="gold" size={20} />
                            <Star fill="gold" color="gold" size={20} />
                        </HStack>
                        <Text color="gray.300" fontSize="lg" mb={6} fontStyle="italic">"{t.text}"</Text>
                        <HStack>
                            <Avatar name={t.name} size="sm" bgGradient="linear(to-br, #00f7ff, #7928ca)" />
                            <Box>
                                <Text fontWeight="bold" fontSize="sm">{t.name}</Text>
                                <Text color="gray.500" fontSize="xs">{t.role}</Text>
                            </Box>
                        </HStack>
                    </Box>
                ))}
            </SimpleGrid>
        </Container>
    )
}

// ----------------------------------------------------------------------
// ❓ FAQ Component
// ----------------------------------------------------------------------
const FAQ = () => {
    return (
        <Container maxW="container.md" py={20}>
            <Heading textAlign="center" mb={12} size="2xl">
                Common <Box as="span" color="#00f7ff">Questions</Box>
            </Heading>
            <Accordion allowToggle>
                {[
                    { q: "How does the AI Viva work?", a: "Our AI analyzes your source code and documentation to generate context-aware questions efficiently simulators a real external examiner." },
                    { q: "Is my project data secure?", a: "Yes, we use enterprise-grade encryption and role-based access control. Mentors can only see assigned projects." },
                    { q: "Can I connect with Alumni?", a: "Absolutely! The Alumni Portal allows you to request mentorship and view archived top projects for inspiration." },
                    { q: "Does it support group projects?", a: "Yes, you can form teams, invite members, and assign role-based tasks on the Kanban board." }
                ].map((item, i) => (
                    <AccordionItem key={i} border="none" mb={4} bg="rgba(255,255,255,0.03)" borderRadius="lg">
                        <h2>
                            <AccordionButton _expanded={{ bg: 'rgba(0,247,255,0.1)', color: '#00f7ff' }} borderRadius="lg" p={4}>
                                <Box flex="1" textAlign="left" fontWeight="bold">
                                    {item.q}
                                </Box>
                                <AccordionIcon />
                            </AccordionButton>
                        </h2>
                        <AccordionPanel pb={4} color="gray.400">
                            {item.a}
                        </AccordionPanel>
                    </AccordionItem>
                ))}
            </Accordion>
        </Container>
    )
}


// ----------------------------------------------------------------------
// 🚀 Main Home Component
// ----------------------------------------------------------------------
const Home = () => {
    const navigate = useNavigate();
    const fgRef = useRef<ForceGraphMethods>();
    const [graphData] = useState(generateGraphData());

    // Camera orbit animation for the 3D graph
    useEffect(() => {
        let angle = 0;
        const interval = setInterval(() => {
            if (fgRef.current) {
                angle += 0.003;
                fgRef.current.cameraPosition({
                    x: 200 * Math.sin(angle),
                    z: 200 * Math.cos(angle),
                });
            }
        }, 16);
        return () => clearInterval(interval);
    }, []);

    return (
        <Box position="relative" w="100%" minH="100vh" overflowX="hidden" bg="#000814">
            <SplashCursor />

            {/* 🎥 3D Background */}
            <Box position="fixed" top={0} left={0} w="100%" h="100%" zIndex={0}>
                <ForceGraph3D
                    ref={fgRef}
                    graphData={graphData}
                    backgroundColor="rgba(0,0,0,0)" // Transparent to release to parent container
                    nodeLabel="id"
                    nodeColor="color"
                    nodeRelSize={4}
                    linkColor={() => 'rgba(255,255,255,0.1)'}
                    linkOpacity={0.3}
                    linkWidth={1}
                />
                {/* Gradient Overlay for Readability */}
                <Box
                    position="absolute"
                    top={0} left={0} w="100%" h="100%"
                    bgGradient="linear(to-b, rgba(10,15,26,0.85), rgba(0,8,20,0.95), black)"
                    pointerEvents="none"
                />
            </Box>

            {/* 🛸 Main Content Layer */}
            <Box position="relative" zIndex={10}>

                {/* 🧭 Navbar */}
                <Container maxW="container.xl" py={6}>
                    <Flex justify="space-between" align="center">
                        <HStack spacing={3}>
                            <Icon as={Brain} boxSize={8} color="#00f7ff" />
                            <Heading size="lg" fontFamily="heading" bgGradient="linear(to-r, #00f7ff, #0088ff)" bgClip="text">
                                AI PMS
                            </Heading>
                        </HStack>
                        <Button
                            onClick={() => navigate('/login')}
                            variant="outline"
                            colorScheme="cyan"
                            size="md"
                            _hover={{ bg: 'rgba(0, 247, 255, 0.1)', transform: 'translateY(-2px)' }}
                            borderColor="rgba(0, 247, 255, 0.4)"
                            borderRadius="full"
                            px={8}
                        >
                            Login
                        </Button>
                    </Flex>
                </Container>

                {/* 💥 Hero Section */}
                <Container maxW="container.xl" pt={20} pb={20}>
                    <VStack spacing={8} align="center" textAlign="center">
                        <MotionHeading
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                            size="4xl"
                            lineHeight="shorter"
                            fontWeight="extrabold"
                            maxW="900px"
                        >
                            <Box as="span" display="block" color="white" mb={2}>
                                Revolutionize Your
                            </Box>
                            <TypewriterText words={["College Projects", "Research Work", "Viva Preparation", "Team Collaboration"]} />
                        </MotionHeading>

                        <MotionText
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            fontSize="xl"
                            color="gray.400"
                            maxW="600px"
                        >
                            The ultimate platform for students and faculty to collaborate, track, and manage academic projects with AI-powered insights.
                        </MotionText>

                        <MotionBox
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                        >
                            <Button
                                size="lg"
                                height="60px"
                                px={10}
                                fontSize="xl"
                                bgGradient="linear(to-r, #00f7ff, #0088ff)"
                                _hover={{
                                    bgGradient: 'linear(to-r, #00c3ff, #0066cc)',
                                    boxShadow: '0 0 20px rgba(0, 247, 255, 0.5)',
                                    transform: 'scale(1.05)'
                                }}
                                color="black"
                                fontWeight="bold"
                                borderRadius="full"
                                rightIcon={<ArrowRight />}
                                onClick={() => navigate('/login')}
                            >
                                Get Started Now
                            </Button>
                        </MotionBox>
                    </VStack>
                </Container>

                {/* 📊 Stats Section */}
                <Box borderY="1px solid rgba(255,255,255,0.05)" bg="rgba(0,0,0,0.3)" backdropFilter="blur(10px)">
                    <Container maxW="container.xl" py={12}>
                        <SimpleGrid columns={{ base: 2, md: 4 }} spacing={10} textAlign="center">
                            <StatItem label="Active Projects" value={150} />
                            <StatItem label="Students" value={1200} />
                            <StatItem label="Mentors" value={45} />
                            <StatItem label="Success Rate" value={98} suffix="%" />
                        </SimpleGrid>
                    </Container>
                </Box>

                {/* 💎 3D Cards Grid */}
                <Container maxW="container.xl" py={24}>
                    <Heading textAlign="center" mb={16} size="2xl">
                        Why Choose <Box as="span" color="#00f7ff">AI PMS</Box>?
                    </Heading>
                    <SimpleGrid columns={{ base: 1, md: 3 }} spacing={8}>
                        <TiltCard
                            icon={Rocket}
                            title="Seamless Management"
                            desc="Track progress, submit milestones, and manage deadlines effortlessly with our Kanban boards."
                            delay={0.6}
                        />
                        <TiltCard
                            icon={Brain}
                            title="AI-Powered Assistant"
                            desc="Get real-time feedback, code reviews, and viva preparation from our advanced AI mentor."
                            delay={0.7}
                        />
                        <TiltCard
                            icon={Shield}
                            title="Secure & Reliable"
                            desc="Your intellectual property is safe with enterprise-grade security and role-based access."
                            delay={0.8}
                        />
                        <TiltCard
                            icon={Users}
                            title="Collaborative Groups"
                            desc="Form teams, assign roles, and work together in real-time with integrated chat."
                            delay={0.9}
                        />
                        <TiltCard
                            icon={Globe}
                            title="Alumni Network"
                            desc="Connect with seniors, view past top projects, and get inspired for your own work."
                            delay={1.0}
                        />
                        <TiltCard
                            icon={Zap}
                            title="Instant Analytics"
                            desc="Visual dashboards for teachers and students to monitor performance and bottlenecks."
                            delay={1.1}
                        />
                    </SimpleGrid>
                </Container>

                {/* 💻 Tech Stack Marquee */}
                <TechMarquee />

                {/* ⏳ How It Works (Timeline) */}
                <Container maxW="container.lg" py={20}>
                    <Heading textAlign="center" mb={20} size="2xl">
                        How It <Box as="span" color="#00f7ff">Works</Box>
                    </Heading>
                    <Box position="relative">
                        {/* Vertical Center Line */}
                        <Box
                            position="absolute"
                            left="50%"
                            top="0"
                            bottom="0"
                            transform="translateX(-50%)"
                            w="2px"
                            bgGradient="linear(to-b, transparent, #00f7ff, transparent)"
                            zIndex={0}
                        />

                        <VStack spacing={0} w="100%">
                            <TimelineItem
                                icon={FileText}
                                title="Submit Project Idea"
                                desc="Students submit their project abstract and form a team. Teachers review and approve feasible ideas."
                                align="left"
                            />
                            <TimelineItem
                                icon={Users}
                                title="Find a Mentor"
                                desc="Connect with faculty mentors who guide you through the development lifecycle."
                                align="right"
                            />
                            <TimelineItem
                                icon={Clock}
                                title="Sprint Execution"
                                desc="Break down work into tasks, track progress on the board, and commit code regularly."
                                align="left"
                            />
                            <TimelineItem
                                icon={CheckCircle}
                                title="AI Evaluation & Viva"
                                desc="Our AI analyzes your code and simulates a viva voce to prepare you for the final demo."
                                align="right"
                            />
                            <TimelineItem
                                icon={Award}
                                title="Final Submission"
                                desc="Upload reports, get final grades, and archive your project in the college repository."
                                align="left"
                            />
                        </VStack>
                    </Box>
                </Container>

                {/* 💬 Testimonials */}
                <Testimonials />

                {/* ❓ FAQ */}
                <FAQ />

                {/* 🦶 Footer Area */}
                <Box borderTop="1px solid rgba(255,255,255,0.1)" bg="rgba(0,0,0,0.8)" py={10}>
                    <Container maxW="container.xl" textAlign="center">
                        <Text color="gray.500">© 2026 College Project Management System. All rights reserved.</Text>
                    </Container>
                </Box>
            </Box>
        </Box>
    );
};

export default Home;
