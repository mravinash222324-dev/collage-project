import React, { useState } from 'react';
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalFooter,
    ModalBody,
    ModalCloseButton,
    Button,
    Box,
    Tabs,
    TabList,
    TabPanels,
    Tab,
    TabPanel,
    useToast,
    HStack,
    Text,
    Icon,
} from '@chakra-ui/react';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';

import { Copy, Terminal } from 'lucide-react';
import api from '../config/api';

interface RefactorPreviewProps {
    isOpen: boolean;
    onClose: () => void;
    originalCode: string;
    refactoredCode: string;
    fileName: string;
    projectId: number | null;
}

const RefactorPreview: React.FC<RefactorPreviewProps> = ({
    isOpen,
    onClose,
    originalCode,
    refactoredCode,
    fileName,
    projectId,
}) => {
    const [tabIndex, setTabIndex] = useState(0);
    const toast = useToast();

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(refactoredCode);
            toast({
                title: 'Code Copied!',
                description: 'Refactored code copied to clipboard.',
                status: 'success',
                duration: 2000,
            });

            // Log Activity
            if (projectId) {
                try {
                    await api.post('/log-activity/', {
                        action: 'Code Copied (Refactor)',
                        project_id: projectId,
                        details: { file: fileName }
                    });
                } catch (error) {
                    console.error("Failed to log activity", error);
                }
            }
        } catch (err) {
            toast({
                title: 'Failed to copy',
                description: 'Could not copy code to clipboard.',
                status: 'error',
            });
        }
    };

    const extension = fileName.split('.').pop() || 'javascript';
    const languageMap: { [key: string]: string } = {
        'py': 'python',
        'js': 'javascript',
        'ts': 'typescript',
        'tsx': 'typescript',
        'jsx': 'javascript',
        'html': 'html',
        'css': 'css',
        'java': 'java',
        'cpp': 'cpp',
    };
    const language = languageMap[extension] || 'javascript';

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full" scrollBehavior="inside">
            <ModalOverlay backdropFilter="blur(5px)" />
            <ModalContent bg="gray.900" color="white">
                <ModalHeader>
                    <HStack>
                        <Icon as={Terminal} color="cyan.400" />
                        <Text>AI Refactor Preview: {fileName}</Text>
                    </HStack>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody p={0}>
                    <Tabs index={tabIndex} onChange={setTabIndex} variant="soft-rounded" colorScheme="cyan" height="100%" display="flex" flexDirection="column">
                        <Box px={4} pt={2} bg="gray.800" borderBottom="1px solid" borderColor="whiteAlpha.100">
                            <TabList mb={2}>
                                <Tab color="gray.400" _selected={{ color: 'white', bg: 'whiteAlpha.200' }}>Diff View</Tab>
                                <Tab color="gray.400" _selected={{ color: 'white', bg: 'whiteAlpha.200' }}>Live Web Preview</Tab>
                            </TabList>
                        </Box>

                        <Box flex="1" overflow="hidden" position="relative" display="flex" flexDirection="column">
                            {tabIndex === 0 && (
                                <Box flex="1" overflowY="auto" bg="gray.900" p={4}>
                                    <ReactDiffViewer
                                        oldValue={originalCode}
                                        newValue={refactoredCode}
                                        splitView={true}
                                        compareMethod={DiffMethod.WORDS}
                                        styles={{
                                            variables: {
                                                dark: {
                                                    diffViewerBackground: '#171923',
                                                    diffViewerTitleBackground: '#2D3748',
                                                    addedBackground: '#044B53',
                                                    addedColor: '#81E6D9',
                                                    removedBackground: '#63171B',
                                                    removedColor: '#FEB2B2',
                                                    wordAddedBackground: '#2C7A7B',
                                                    wordRemovedBackground: '#9B2C2C',
                                                }
                                            }
                                        }}
                                        useDarkTheme={true}
                                        leftTitle="Original"
                                        rightTitle="Refactored (AI)"
                                    />
                                </Box>
                            )}
                            
                            {tabIndex === 1 && (
                                <Box flex="1" bg="white" position="relative" minHeight="600px">
                                    {['html', 'css', 'javascript', 'typescript'].includes(language) ? (
                                        <iframe
                                            title="Live Preview"
                                            srcDoc={language === 'html' ? refactoredCode : `
                                                <!DOCTYPE html>
                                                <html>
                                                <head>
                                                    <meta charset="UTF-8" />
                                                    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                                                    <style>
                                                        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; }
                                                        ${language === 'css' ? refactoredCode : ''}
                                                    </style>
                                                    <!-- React & ReactDOM -->
                                                    <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
                                                    <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
                                                    <!-- Babel for JSX -->
                                                    <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
                                                    <script src="https://cdn.tailwindcss.com"></script>
                                                </head>
                                                <body>
                                                    <div id="root"></div>
                                                    ${['javascript', 'typescript'].includes(language) ? `
                                                    <script type="text/babel" data-type="module">
                                                        const { useState, useEffect, useRef, useMemo, useCallback, useContext, useReducer } = React;
                                                        
                                                        try {
                                                            // Strip imports
                                                            let code = \`${refactoredCode.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`;
                                                            code = code.replace(/import .* from .*;/g, '');
                                                            
                                                            // Find the exported component name
                                                            const exportMatch = code.match(/export default\\s+([a-zA-Z0-9_]+)/);
                                                            let componentName = exportMatch ? exportMatch[1] : null;
                                                            
                                                            // Strip export default statement
                                                            code = code.replace(/export default\\s+[a-zA-Z0-9_]+;?/, '');
                                                            
                                                            // Evaluate the component definition
                                                            eval(Babel.transform(code, { presets: ['env', 'react'] }).code);
                                                            
                                                            // Mount it
                                                            if (componentName && typeof window[componentName] !== 'undefined') {
                                                                const root = ReactDOM.createRoot(document.getElementById('root'));
                                                                root.render(React.createElement(window[componentName]));
                                                            } else {
                                                                // Fallback if no export default found
                                                                const funcMatch = code.match(/function\\s+([A-Z][a-zA-Z0-9_]*)/) || code.match(/const\\s+([A-Z][a-zA-Z0-9_]*)\\s*=/);
                                                                if (funcMatch && typeof window[funcMatch[1]] !== 'undefined') {
                                                                    const root = ReactDOM.createRoot(document.getElementById('root'));
                                                                    root.render(React.createElement(window[funcMatch[1]]));
                                                                } else {
                                                                     document.getElementById('root').innerHTML = '<div style="padding: 20px;">Code executed, but no React component was found to render.</div>';
                                                                }
                                                            }
                                                        } catch (err) {
                                                            const el = document.getElementById('root');
                                                            el.innerHTML = '<div style="color:red; font-family: monospace; padding: 20px; background: #fee; border: 1px solid red; border-radius: 5px;"><h4>Preview Error</h4><p>' + err.message + '</p></div>';
                                                            console.error(err);
                                                        }
                                                    </script>` : ''}
                                                </body>
                                                </html>
                                            `}
                                            style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                                            sandbox="allow-scripts allow-modals allow-popups"
                                        />
                                    ) : (
                                        <Box p={8} textAlign="center" color="gray.500" h="100%" display="flex" alignItems="center" justifyContent="center">
                                            <Text fontSize="lg">
                                                Live Web Preview is supported for Web technologies (HTML, JS, TSX). 
                                                The current file ({fileName}) appears to be a backend language.
                                            </Text>
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Tabs>
                </ModalBody>

                <ModalFooter bg="gray.800" borderTop="1px solid" borderColor="whiteAlpha.100">
                    <Button variant="ghost" mr={3} onClick={onClose} color="gray.400" _hover={{ bg: 'whiteAlpha.100', color: 'white' }}>
                        Close
                    </Button>
                    <Button
                        leftIcon={<Copy size={16} />}
                        colorScheme="cyan"
                        onClick={handleCopyCode}
                        bgGradient="linear(to-r, cyan.500, blue.500)"
                        _hover={{ bgGradient: "linear(to-r, cyan.400, blue.400)" }}
                    >
                        Copy Refactored Code
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default RefactorPreview;
