import React, { useState } from 'react';
import { Box, Flex, Button, Text, VStack, Heading, Badge, CircularProgress, CircularProgressLabel, Divider } from '@chakra-ui/react';
import AILoader from './AILoader';

type ScanState = 'IDLE' | 'SCANNING' | 'RESULT';

const PlagiarismLoaderTest: React.FC = () => {
  const [scanState, setScanState] = useState<ScanState>('IDLE');
  
  const startScan = () => {
    setScanState('SCANNING');
    
    // Simulate real upload & scanning process (takes approx 8 seconds)
    setTimeout(() => {
      setScanState('RESULT');
    }, 10000);
  };

  const resetState = () => {
    setScanState('IDLE');
  };

  return (
    <Flex
      minH="100vh"
      w="100%"
      bgGradient="linear(to-br, #0a0f1a, #000814)"
      align="center"
      justify="center"
      p={6}
    >
      {scanState === 'IDLE' && (
        <VStack spacing={8} bg="rgba(255,255,255,0.02)" p={10} borderRadius="2xl" border="1px solid rgba(255,255,255,0.05)" backdropFilter="blur(20px)" shadow="2xl">
          <Heading color="white" size="lg">Upload Project File</Heading>
          <Text color="gray.300" textAlign="center" maxW="400px">
            Mock Test Page. Click the button below to simulate uploading a document and running the AI Plagiarism scanner.
          </Text>
          <Button 
            size="lg" 
            colorScheme="teal" 
            onClick={startScan}
            w="full"
            bgGradient="linear(to-r, teal.400, blue.500)"
            _hover={{ bgGradient: "linear(to-r, teal.500, blue.600)" }}
          >
            Upload Document & Start Scan
          </Button>
        </VStack>
      )}

      {scanState === 'SCANNING' && (
        <Box w="100%" maxW="800px">
          <AILoader />
        </Box>
      )}

      {scanState === 'RESULT' && (
        <FadeInBox>
          <Flex direction="column" align="center" bg="rgba(20, 0, 0, 0.4)" p={10} borderRadius="2xl" border="1px solid rgba(255, 50, 50, 0.3)" backdropFilter="blur(20px)" shadow="0 0 40px rgba(255,0,0,0.1)">
            <Box mb={6} position="relative">
              <CircularProgress value={87} color="red.400" size="120px" thickness="8px">
                <CircularProgressLabel color="white" fontWeight="bold">87%</CircularProgressLabel>
              </CircularProgress>
            </Box>
            
            <Badge colorScheme="red" fontSize="1.2em" p={2} borderRadius="md" mb={4}>
              SIMILARITY FOUND!
            </Badge>

            <Heading color="white" size="md" mb={2}>High Risk of Plagiarism Detected</Heading>
            <Text color="gray.300" textAlign="center" maxW="500px" mb={6}>
              The AI neural scanner found a strong match with existing content from the institutional database and external web sources. 
            </Text>

            <Divider borderColor="whiteAlpha.200" mb={6} />

            <Flex w="100%" justify="space-between" mb={8} mt={2}>
              <VStack align="start">
                <Text color="gray.400" fontSize="sm">Matches Internet</Text>
                <Text color="white" fontWeight="bold">72%</Text>
              </VStack>
              <VStack align="start">
                <Text color="gray.400" fontSize="sm">Matches Institution</Text>
                <Text color="white" fontWeight="bold">15%</Text>
              </VStack>
              <VStack align="start">
                <Text color="gray.400" fontSize="sm">AI Generated</Text>
                <Text color="white" fontWeight="bold">High Probability</Text>
              </VStack>
            </Flex>

            <Flex w="full" gap={4}>
              <Button flex={1} colorScheme="red" variant="solid">
                View Detailed Report (Mock)
              </Button>
              <Button flex={1} colorScheme="gray" variant="outline" color="white" onClick={resetState} _hover={{ bg: "whiteAlpha.200" }}>
                Test Again
              </Button>
            </Flex>
          </Flex>
        </FadeInBox>
      )}
    </Flex>
  );
};

// Simple fade-in wrapper component
const FadeInBox: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <Box animation="fadeIn 0.5s ease-out" sx={{ '@keyframes fadeIn': { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } } }}>
      {children}
    </Box>
  );
};

export default PlagiarismLoaderTest;
