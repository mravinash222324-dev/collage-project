import React, { useState, useEffect, useCallback } from 'react';
import api from '../config/api';
import { useParams } from 'react-router-dom';
import {
  Box,
  Flex,
  useToast,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Button,
  Spinner,
  Alert,
  AlertIcon,
  Text,
  VStack,
  Input,
  Heading
} from '@chakra-ui/react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Sub-Components ---
import TeacherSidebar from './Teacher/TeacherSidebar';
import TeacherOverview from './Teacher/TeacherOverview';
import TeacherApprovals from './Teacher/TeacherApprovals';
import TeacherAssignmentManager from './TeacherAssignmentManager';
import TeacherApprovedProjects from './TeacherApprovedProjects';
import TeacherProfile from './TeacherProfile';
import UnappointedOngoingProjects from './UnappointedOngoingProjects';


const MotionBox = motion(Box);

// --- Interfaces ---
// (Ideally move these to a shared types file)
interface Submission {
  id: number;
  title: string;
  group_name: string;
  student: { username: string; first_name?: string; last_name?: string } | null;
  relevance_score: number | null;
  feasibility_score: number | null;
  innovation_score: number | null;
  abstract_text: string;
  status: 'Submitted' | 'Approved' | 'Rejected' | 'In Progress' | 'Completed' | 'Archived';
  project_id: number | null;
  created_at?: string;
  tags?: string[] | null;
  ai_summary?: string | null;
  ai_similarity_report?: { title: string; abstract_text: string; student: string } | null;
  ai_suggested_features?: string | null;
  audit_security_score?: number | null;
  audit_quality_score?: number | null;
  audit_report?: any;
  abstract_file?: string | null;
}

interface DashboardStats {
  pending_approvals: number;
  active_projects: number;
  active_assignments: number;
  vivas_scheduled: number;
  unappointed_ongoing: number;
}

interface ActivityItem {
  id: string;
  type: 'submission' | 'message' | 'system';
  text: string;
  time: string; // ISO string
}

interface Message {
  id: number;
  sender_username: string;
  recipient_username: string;
  content: string;
  timestamp: string;
}

const TeacherDashboard: React.FC = () => {
  const [activeView, setActiveView] = useState<'overview' | 'approvals' | 'assignments' | 'monitoring' | 'profile' | 'unappointed' | 'unappointed_ongoing'>('overview');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [unappointedSubmissions, setUnappointedSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real Data State
  const [stats, setStats] = useState<DashboardStats>({
    pending_approvals: 0,
    active_projects: 0,
    active_assignments: 0,
    vivas_scheduled: 0,
    unappointed_ongoing: 0
  });
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  // Messaging State
  const { isOpen: isMsgOpen, onOpen: onMsgOpen, onClose: onMsgClose } = useDisclosure();
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [msgError, setMsgError] = useState('');

  // User Profile State
  const [userProfile, setUserProfile] = useState({ name: '', email: '', avatarUrl: '' });


  const { submissionId } = useParams();
  const toast = useToast();

  // --- Effects ---

  // Handle direct link to submission
  useEffect(() => {
    if (submissionId) {
      // Logic to auto-open submission details (can be implemented later or integrated into Approvals component)
      setActiveView('approvals');
    }
  }, [submissionId]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userRes = await api.get('/auth/users/me/');
        if (userRes.data) {
          const fullName = `${userRes.data.first_name || ''} ${userRes.data.last_name || ''}`.trim() || userRes.data.username;

          let style = 'avataaars';
          let seed = userRes.data.username;
          let avatarUrl = `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;

          try {
            const xpRes = await api.get('/gamification/me/');
            if (xpRes.data) {
              style = xpRes.data.avatar_style || 'avataaars';
              seed = xpRes.data.avatar_seed || seed;
              avatarUrl = `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
            }
          } catch (e) { /* ignore */ }

          setUserProfile({
            name: fullName,
            email: userRes.data.email,
            avatarUrl: avatarUrl
          });
        }
      } catch (error) {
        console.error("Failed to fetch user data", error);
      }
    };
    fetchUserData();
  }, []);

  // Clock Effect
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Data Functions
  const fetchDashboardData = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        api.get('/teacher/stats/'),
        api.get('/teacher/activity/')
      ]);
      setStats(statsRes.data);
      setActivities(activityRes.data);
    } catch (err) {
      console.error("Failed to fetch dashboard data", err);
    }
  };

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/teacher/appointed/');
      setSubmissions(response.data);
    } catch (err) {
      console.error(err);
      toast({ title: 'Failed to fetch submissions', status: 'error', duration: 3000 });
    } finally {
      setLoading(false);
    }
  };

  const fetchUnappointedSubmissions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/teacher/unappointed/');
      setUnappointedSubmissions(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Initial Load based on view
  useEffect(() => {
    if (activeView === 'overview') {
      fetchDashboardData();
      fetchUnappointedSubmissions();
      // fetch submissions too for priority list
      api.get('/teacher/appointed/').then(res => setSubmissions(res.data)).catch(console.error);
    } else if (activeView === 'approvals') {
      fetchSubmissions();
    } else if (activeView === 'unappointed') {
      fetchUnappointedSubmissions();
    }
  }, [activeView]);


  // Actions
  const handleReview = async (submissionId: number, status: 'Approved' | 'Rejected') => {
    try {
      await api.patch(`/teacher/submissions/${submissionId}/`, { status });
      toast({ title: `Submission ${status}`, status: status === 'Approved' ? 'success' : 'info' });
      fetchSubmissions();
      fetchUnappointedSubmissions();
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      toast({ title: 'Action failed', status: 'error' });
    }
  };

  // Messaging Logic
  const fetchMessages = useCallback(async (projectId: number) => {
    setLoadingMessages(true);
    setMsgError('');
    try {
      const response = await api.get(`/projects/${projectId}/messages/`);
      setMessages(response.data);
    } catch (err) {
      setMsgError('Failed to load messages.');
      console.error(err);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const openMessageModal = (projectId: number) => {
    setSelectedProjectId(projectId);
    setMessages([]);
    fetchMessages(projectId);
    onMsgOpen();
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedProjectId) return;
    setSendingMessage(true);
    try {
      const response = await api.post(`/projects/${selectedProjectId}/messages/`, { content: newMessage });
      const addedMessages = Array.isArray(response.data) ? response.data : [response.data];
      setMessages((prev) => [...prev, ...addedMessages]);
      setNewMessage('');
      toast({ title: 'Message Sent', status: 'success', duration: 2000, isClosable: true });
    } catch (err) {
      toast({ title: 'Error Sending Message', status: 'error', duration: 3000, isClosable: true });
      console.error(err);
    } finally {
      setSendingMessage(false);
    }
  };

  // --- Render ---

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return (
          <TeacherOverview
            stats={stats}
            submissions={submissions}
            unappointedSubmissions={unappointedSubmissions}
            activities={activities}
            setActiveView={setActiveView}
            greeting={currentTime.getHours() < 12 ? 'Good Morning' : currentTime.getHours() < 18 ? 'Good Afternoon' : 'Good Evening'}
            currentTime={currentTime}
          />
        );
      case 'approvals':
        return (
          <TeacherApprovals
            submissions={submissions}
            loading={loading}
            onReview={handleReview}
            onOpenMessage={openMessageModal}
          />
        );
      case 'unappointed':
        return (
          <Box>
            <Heading mb={6}>Other Group Projects - Unassigned</Heading>
            <TeacherApprovals
              submissions={unappointedSubmissions}
              loading={loading}
              onReview={handleReview}
              onOpenMessage={openMessageModal}
            />
          </Box>
        );
      case 'assignments': return <TeacherAssignmentManager />;
      case 'monitoring': return <TeacherApprovedProjects />;
      case 'profile': return <TeacherProfile />;
      case 'unappointed_ongoing': return <UnappointedOngoingProjects />;
      default: return null;
    }
  };

  return (
    <Flex minH="100vh" bg="#050510" color="white" overflowX="hidden">
      {/* Sidebar */}
      <TeacherSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        userProfile={userProfile}
      />

      {/* Main Content */}
      <Box
        flex="1"
        ml={{ base: 0, lg: '280px' }}
        p={{ base: 4, lg: 8 }}
        pt={{ base: 20, lg: 8 }}
        transition="all 0.3s"
        position="relative"
      >
        {/* Background Mesh Gradients */}
        <Box position="fixed" top="0" left="0" right="0" bottom="0" zIndex={-1} pointerEvents="none">
          <Box position="absolute" top="-20%" right="-10%" w="600px" h="600px" bg="purple.900" opacity={0.15} filter="blur(120px)" borderRadius="full" />
          <Box position="absolute" bottom="-20%" left="-10%" w="600px" h="600px" bg="blue.900" opacity={0.15} filter="blur(120px)" borderRadius="full" />
        </Box>

        {/* Mobile Header Placeholder (Sidebar handles desktop) */}
        <Box display={{ base: 'flex', lg: 'none' }} pos="fixed" top={0} left={0} right={0} bg="#050510" p={4} zIndex={99} borderBottom="1px solid rgba(255,255,255,0.1)">
          <Text fontWeight="bold">NEXUS Teacher Portal</Text>
          {/* Mobile Menu Trigger would go here */}
        </Box>

        <AnimatePresence mode="wait">
          <MotionBox
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </MotionBox>
        </AnimatePresence>
      </Box>

      {/* Message Modal */}
      <Modal isOpen={isMsgOpen} onClose={onMsgClose} size="lg">
        <ModalOverlay backdropFilter="blur(10px)" />
        <ModalContent bg="#1A202C" color="white" border="1px solid" borderColor="whiteAlpha.200">
          <ModalHeader>Project Messages</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch" maxH="400px" overflowY="auto" mb={4}>
              {loadingMessages ? (
                <Spinner color="cyan.400" />
              ) : msgError ? (
                <Alert status="error" borderRadius="md">
                  <AlertIcon />
                  {msgError}
                </Alert>
              ) : messages.length === 0 ? (
                <Text color="gray.500">No messages yet.</Text>
              ) : (
                messages.map((msg) => (
                  <Box key={msg.id} p={3} bg="whiteAlpha.100" borderRadius="md">
                    <Text fontWeight="bold" fontSize="sm" color="cyan.300">{msg.sender_username}</Text>
                    <Text fontSize="md">{msg.content}</Text>
                    <Text fontSize="xs" color="gray.500">{new Date(msg.timestamp).toLocaleString()}</Text>
                  </Box>
                ))
              )}
            </VStack>
            <Input
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              bg="blackAlpha.400"
              border="none"
              _focus={{ ring: 1, ringColor: "cyan.400" }}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onMsgClose} color="gray.400">Close</Button>
            <Button colorScheme="cyan" onClick={handleSendMessage} isLoading={sendingMessage}>Send</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

    </Flex>
  );
};

export default TeacherDashboard;
