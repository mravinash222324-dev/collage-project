
import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Box, Text, VStack, Heading, Flex } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';

const MotionBox = motion(Box);
const MotionText = motion(Text);
const MotionHeading = motion(Heading);

interface IntroProps {
    onComplete: () => void;
    userStats: {
        rank: number;
        level: number;
        title: string;
        username: string;
    } | null;
}

const LeaderboardIntro: React.FC<IntroProps> = ({ onComplete, userStats }) => {

    useEffect(() => {
        const timer = setTimeout(() => {
            onComplete();
        }, 4500); // 4.5 seconds intro
        return () => clearTimeout(timer);
    }, [onComplete]);

    if (!userStats) return null;

    return ReactDOM.createPortal(
        <Box
            position="fixed"
            top="0"
            left="0"
            right="0"
            bottom="0"
            zIndex="99999" // Ultra high z-index
            bg="black"
            display="flex"
            alignItems="center"
            justifyContent="center"
            overflow="hidden"
        >
            {/* Ambient Background Effect - Reddish Center */}
            <MotionBox
                position="absolute"
                width="600px"
                height="600px"
                borderRadius="full"
                bg="radial-gradient(circle, rgba(229, 62, 62, 0.4) 0%, rgba(0, 0, 0, 0) 70%)"
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0.8, 0.5]
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            {/* Particle Effects (Simple Stars) */}
            {[...Array(20)].map((_, i) => (
                <MotionBox
                    key={i}
                    position="absolute"
                    bg="white"
                    borderRadius="full"
                    width={Math.random() * 3 + "px"}
                    height={Math.random() * 3 + "px"}
                    top={Math.random() * 100 + "%"}
                    left={Math.random() * 100 + "%"}
                    animate={{
                        y: [0, -100],
                        opacity: [0, 1, 0]
                    }}
                    transition={{
                        duration: Math.random() * 2 + 1,
                        repeat: Infinity,
                        delay: Math.random() * 2
                    }}
                />
            ))}

            <VStack spacing={6} zIndex="1" textAlign="center">

                {/* 1. "ENTERING THE ARENA" */}
                <MotionText
                    fontSize="sm"
                    letterSpacing="widest"
                    color="gray.500"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    ENTERING THE LEADERBOARD ARENA
                </MotionText>

                {/* 2. User Name with Glitch Effect representation */}
                <MotionHeading
                    size="4xl" // Huge text
                    color="white"
                    fontWeight="900"
                    textTransform="uppercase"
                    initial={{ scale: 0.5, opacity: 0, filter: "blur(10px)" }}
                    animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
                    transition={{ delay: 0.5, duration: 0.5, type: "spring" }}
                >
                    {userStats.username}
                </MotionHeading>

                {/* 3. Rank Display - Slamming in */}
                <MotionBox
                    initial={{ scale: 2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
                >
                    <Flex align="center" justify="center" gap={4}>
                        <Crown size={40} color="#F6E05E" />
                        <Text fontSize="5xl" fontWeight="bold" color="yellow.400" textShadow="0 0 20px rgba(236, 201, 75, 0.6)">
                            RANK #{userStats.rank}
                        </Text>
                        <Crown size={40} color="#F6E05E" />
                    </Flex>
                </MotionBox>

                {/* 4. Level & Title */}
                <MotionBox
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.0, duration: 0.8 }}
                >
                    <VStack spacing={2}>
                        <Text fontSize="2xl" color="white" fontWeight="bold">
                            LEVEL {userStats.level}
                        </Text>
                        <Box px={6} py={2} border="1px solid" borderColor="red.500" borderRadius="full" bg="rgba(229, 62, 62, 0.2)">
                            <Text fontSize="lg" color="red.300" letterSpacing="widest" fontWeight="bold">
                                {userStats.title}
                            </Text>
                        </Box>
                    </VStack>
                </MotionBox>

            </VStack>

            {/* Bottom pulsing line */}
            <MotionBox
                position="absolute"
                bottom="10%"
                width="80%"
                height="1px"
                bgGradient="linear(to-r, transparent, red.500, transparent)"
                animate={{ width: ["0%", "80%"], opacity: [0, 1, 0] }}
                transition={{ duration: 3, ease: "easeOut" }}
            />
        </Box>,
        document.body
    );
};

export default LeaderboardIntro;
