import React, { useState, useEffect } from 'react';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';

// --- Animations --- //
const scanline = keyframes`
  0% { top: 0%; opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { top: 100%; opacity: 0; }
`;

const pulseGlow = keyframes`
  0% { box-shadow: 0 0 10px rgba(0, 255, 170, 0.2), 0 0 20px rgba(0, 255, 170, 0.2); }
  50% { box-shadow: 0 0 20px rgba(0, 255, 170, 0.6), 0 0 40px rgba(0, 255, 170, 0.4); }
  100% { box-shadow: 0 0 10px rgba(0, 255, 170, 0.2), 0 0 20px rgba(0, 255, 170, 0.2); }
`;

const textBlink = keyframes`
  0%, 100% { opacity: 1; text-shadow: 0 0 10px rgba(0, 255, 170, 0.8); }
  50% { opacity: 0.5; text-shadow: 0 0 5px rgba(0, 255, 170, 0.4); }
`;

// --- Loader Text States --- //
const LOADING_MESSAGES = [
  "Initializing AI Engine...",
  "Extracting document features...",
  "Running deep text analysis...",
  "Querying global web sources...",
  "Cross-referencing institutional database...",
  "Calculating plagiarism index...",
  "Finalizing analysis report..."
];

export const AILoader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Cycle through messages
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev));
    }, 1500); // adjust timing as needed

    // Simulate progress counting up to 99%
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 98) return 99; // Cap at 99 while loading
        return prev + Math.floor(Math.random() * 5); // jump by random amount
      });
    }, 400);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, []);

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      w="100%"
      h="100%"
      p={8}
    >
      {/* Scanner Visual Container */}
      <Box
        position="relative"
        w="250px"
        h="320px"
        border="2px solid rgba(0, 255, 170, 0.4)"
        borderRadius="xl"
        mb={8}
        overflow="hidden"
        bg="rgba(0, 20, 10, 0.5)"
        animation={`${pulseGlow} 2s infinite ease-in-out`}
        style={{
          boxShadow: 'inset 0 0 30px rgba(0, 255, 170, 0.2), 0 0 20px rgba(0,255,170,0.3)',
          backdropFilter: 'blur(10px)'
        }}
      >
        {/* Document lines mock */}
        <VStack spacing={4} mt={8} px={6} align="stretch" opacity={0.3}>
          <Box h="2px" bg="#00ffaa" w="100%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="80%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="90%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="60%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="100%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="40%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="80%" borderRadius="full" />
          <Box h="2px" bg="#00ffaa" w="95%" borderRadius="full" />
        </VStack>

        {/* The Scanning Laser Line */}
        <Box
          position="absolute"
          w="100%"
          h="4px"
          left="0"
          bg="#00ffaa"
          boxShadow="0 0 20px 4px rgba(0, 255, 170, 0.8), 0 0 40px #00ffaa"
          animation={`${scanline} 2s infinite ease-in-out`}
          zIndex={2}
        />
        
        {/* Progress Overlay */}
        <Flex
          position="absolute"
          top="0" left="0" right="0" bottom="0"
          align="center" justify="center"
          zIndex={3}
        >
          <Text
            fontSize="4xl"
            fontWeight="bold"
            color="white"
            textShadow="0 0 10px rgba(0,255,170,1)"
            fontFamily="mono"
          >
            {Math.min(progress, 99)}%
          </Text>
        </Flex>
      </Box>

      {/* Dynamic Text Messages */}
      <VStack spacing={2} align="center">
        <Text
          fontSize="xl"
          fontWeight="semibold"
          color="#00ffaa"
          fontFamily="mono"
          letterSpacing="wider"
          animation={`${textBlink} 1.5s infinite`}
          textAlign="center"
        >
          {LOADING_MESSAGES[messageIndex]}
        </Text>
        <Text fontSize="sm" color="gray.400" mt={2}>
          Please do not close this window. Analysis is ongoing...
        </Text>
      </VStack>
    </Flex>
  );
};

export default AILoader;
