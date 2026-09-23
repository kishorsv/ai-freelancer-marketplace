import React, { useState, useEffect } from 'react';
import { 
  db, 
  isFirebaseConnected, 
  auth, 
  OperationType, 
  handleFirestoreError 
} from '../lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy 
} from 'firebase/firestore';
import ClientProjectPipeline from './ClientProjectPipeline';
import ClientPaymentFlow from './ClientPaymentFlow';
import SecureWorkspace from './SecureWorkspace';
import AdminDashboard from './AdminDashboard';
import KycVerification from './KycVerification';
import SkillAssessments from './SkillAssessments';
import AIJobMatcher from './AIJobMatcher';
import MilestoneCompletionChart from './MilestoneCompletionChart';
import WorkspaceChat from './WorkspaceChat';
import ProjectTimeTracker from './ProjectTimeTracker';
import NotificationCenter from './NotificationCenter';
import BillingHistory from './BillingHistory';
import ProjectBlueprints from './ProjectBlueprints';
import SharedWhiteboard from './SharedWhiteboard';
import EscrowVerification from './EscrowVerification';
import { FreelancerDashboard } from './FreelancerDashboard';
import { FreelancerResume } from './FreelancerResume';
import { FreelancerPortfolio } from './FreelancerPortfolio';
import { FreelancerCertificates } from './FreelancerCertificates';
import { FreelancerSkills } from './FreelancerSkills';
import { FreelancerExperience } from './FreelancerExperience';
import { FreelancerAvailability } from './FreelancerAvailability';
import { FreelancerEarnings } from './FreelancerEarnings';
import { FreelancerWallet } from './FreelancerWallet';
import { FreelancerWithdraw } from './FreelancerWithdraw';
import { FreelancerReviews } from './FreelancerReviews';
import { FreelancerCalendar } from './FreelancerCalendar';
import { FreelancerRecommendations } from './FreelancerRecommendations';
import { FreelancerSettings } from './FreelancerSettings';
import ContextualChatSidebar from './ContextualChatSidebar';
import SatelliteIntelligence from './SatelliteIntelligence';
import {
  Job,
  Application,
  Contract,
  ChatMessage,
  UserProfile,
  UserRole,
  EnterpriseTeamMember,
  Milestone,
  AppNotification,
  ProjectBlueprint
} from '../types';
import {
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_CONTRACTS,
  INITIAL_MESSAGES,
  INITIAL_TEAM_MEMBERS,
  getSavedData,
  saveData
} from '../mockData';
import {
  TrendingUp,
  Briefcase,
  Layers,
  MessageSquare,
  User,
  Settings,
  PlusCircle,
  FileText,
  DollarSign,
  Clock,
  ChevronRight,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Users,
  Shield,
  Send,
  Sliders,
  Sparkles,
  Info,
  Award,
  Camera,
  Upload,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  FolderGit2,
  LayoutDashboard,
  Wallet,
  ArrowUpRight,
  Star,
  Bell,
  Calendar,
  Building,
  CheckCircle,
  FileCode,
  Globe,
  Share2,
  Lock,
  Cpu,
  ArrowRight,
  ChevronLeft,
  Play,
  Pause,
  ExternalLink,
  Zap,
  Satellite
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardsProps {
  role: UserRole;
  user: UserProfile;
  onLogout: () => void;
  onSwitchRole: (newRole: UserRole) => void;
  onUpdateUser: (fields: Partial<UserProfile>) => void;
}

export default function Dashboards({ role, user, onLogout, onSwitchRole, onUpdateUser }: DashboardsProps) {
  // --- Persistent States from LocalStorage ---
  const [jobs, setJobs] = useState<Job[]>(() => getSavedData('jobs', INITIAL_JOBS));
  const [applications, setApplications] = useState<Application[]>(() => getSavedData('applications', INITIAL_APPLICATIONS));
  const [contracts, setContracts] = useState<Contract[]>(() => getSavedData('contracts', INITIAL_CONTRACTS));
  const [messages, setMessages] = useState<ChatMessage[]>(() => getSavedData('messages', INITIAL_MESSAGES));
  const [teamMembers, setTeamMembers] = useState<EnterpriseTeamMember[]>(() => getSavedData('team_members', INITIAL_TEAM_MEMBERS));
  const [earnings, setEarnings] = useState<number>(() => getSavedData('earnings', 14820));
  const [notifications, _setNotifications] = useState<AppNotification[]>(() => {
    try {
      const saved = localStorage.getItem('ai_marketplace_notifications');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seen = new Set<string>();
          const clean: AppNotification[] = [];
          for (const item of parsed) {
            if (item && item.id && !seen.has(item.id)) {
              seen.add(item.id);
              clean.push(item);
            }
          }
          if (clean.length > 0) return clean;
        }
      }
    } catch (e) {
      console.error('Error parsing notifications state:', e);
    }
    return [
      {
        id: 'init-notif-jobmatch',
        type: 'job_match',
        title: '🎯 New Job Match: Senior Autonomous Agent Engineer (98% Match)',
        message: 'A high-priority $18,500 contract matching your PyTorch, LangGraph, and Agentic AI skills was posted by Aperture Labs.',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        isRead: false,
        linkTab: 'browse',
        meta: { jobId: 'job-101', matchScore: 98 }
      },
      {
        id: 'init-notif-fileupload',
        type: 'file_update',
        title: '📁 File Update Received: v2.1_quantized_weights.onnx',
        message: 'Aperture Systems uploaded new deliverable artifact v2.1 (142.5 MB) to Contract #1 repository with SHA256 checksum verification.',
        timestamp: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
        isRead: false,
        linkTab: 'my-jobs',
        meta: { fileName: 'v2.1_quantized_weights.onnx', contractId: 'c1' }
      },
      {
        id: 'init-notif-1',
        type: 'invitation',
        title: '🤖 Project Invitation: LLaMA-3 Agent Swarm',
        message: 'Aperture Systems Corp invited you to apply for "Multi-Agent LangGraph Swarm Orchestration". Est. Budget: $18,500.',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        isRead: false,
        linkTab: 'browse',
        meta: { jobId: 'job-1' }
      },
      {
        id: 'init-notif-2',
        type: 'message',
        title: '💬 New Message: Sarah Jenkins',
        message: '"Hi Specialist! The technical committee reviewed your fine-tuning assessment. Can we book a final technical call today?"',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        isRead: false,
        linkTab: 'workspace-chat',
        meta: { channelId: 'room-job-1' }
      },
      {
        id: 'init-notif-3',
        type: 'milestone',
        title: '🎉 Milestone Approved ($4,500)',
        message: 'Milestone 1: "Load & Prep Semantic Chunking Blueprints" has been approved by OmniDoc Corp. Funds released to your wallet!',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        isRead: true,
        linkTab: 'escrow-payouts',
        meta: { contractId: 'contract-1' }
      }
    ];
  });

  const [toasts, setToasts] = useState<AppNotification[]>([]);
  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>> = (value) => {
    _setNotifications((prev) => {
      const rawNext = typeof value === 'function' ? (value as Function)(prev) : value;
      
      const seenIds = new Set<string>();
      const next: AppNotification[] = [];
      if (Array.isArray(rawNext)) {
        for (const item of rawNext) {
          if (item && item.id && !seenIds.has(item.id)) {
            seenIds.add(item.id);
            next.push(item);
          }
        }
      }

      const added = next.filter((n: AppNotification) => !prev.some((p: AppNotification) => p.id === n.id));
      const deleted = prev.filter((p: AppNotification) => !next.some((n: AppNotification) => n.id === p.id));
      const updated = next.filter((n: AppNotification) => {
        const matched = prev.find((p: AppNotification) => p.id === n.id);
        return matched && matched.isRead !== n.isRead;
      });

      if (added.length > 0) {
        setToasts((tPrev) => {
          const combined = [...added, ...tPrev];
          const tSeen = new Set<string>();
          return combined.filter(t => {
            if (!t || !t.id || tSeen.has(t.id)) return false;
            tSeen.add(t.id);
            return true;
          }).slice(0, 3);
        });
      }

      if (isFirebaseConnected && db && auth?.currentUser) {
        const userId = auth.currentUser.uid;
        
        added.forEach(async (n: AppNotification) => {
          try {
            await setDoc(doc(db, 'users', userId, 'notifications', n.id), n);
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, `users/${userId}/notifications/${n.id}`);
          }
        });
        
        deleted.forEach(async (p: AppNotification) => {
          try {
            await deleteDoc(doc(db, 'users', userId, 'notifications', p.id));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, `users/${userId}/notifications/${p.id}`);
          }
        });
        
        updated.forEach(async (n: AppNotification) => {
          try {
            await updateDoc(doc(db, 'users', userId, 'notifications', n.id), { isRead: n.isRead });
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, `users/${userId}/notifications/${n.id}`);
          }
        });
      }

      return next;
    });
  };

  // --- UI Navigation ---
  // Default tabs per role
  const getDefaultTab = (uRole: UserRole) => {
    if (uRole === 'freelancer') return 'dashboard';
    if (uRole === 'client') return 'my-posts';
    return 'enterprise-overview';
  };
  const [activeTab, setActiveTab] = useState<string>(getDefaultTab(role));
  const [initialChatRoomId, setInitialChatRoomId] = useState<string | undefined>(undefined);
  const [activeWhiteboardContractId, setActiveWhiteboardContractId] = useState<string | null>(null);
  const [isAiChatSidebarOpen, setIsAiChatSidebarOpen] = useState(false);

  // Update default tab if role switches
  useEffect(() => {
    setActiveTab(getDefaultTab(role));
  }, [role]);

  const handleNavigateTab = (tabId: string, options?: any) => {
    let targetRole = role;
    if (
      tabId === 'dashboard' ||
      tabId === 'profile' ||
      tabId === 'resume' ||
      tabId === 'portfolio' ||
      tabId === 'certificates' ||
      tabId === 'skills' ||
      tabId === 'experience' ||
      tabId === 'availability' ||
      tabId === 'ai-skill-score' ||
      tabId === 'earnings' ||
      tabId === 'wallet' ||
      tabId === 'withdraw' ||
      tabId === 'reviews' ||
      tabId === 'notifications' ||
      tabId === 'calendar' ||
      tabId === 'ai-recommendations' ||
      tabId === 'settings' ||
      tabId === 'browse' ||
      tabId === 'my-applications' ||
      tabId === 'active-contracts' ||
      tabId === 'time-tracker' ||
      tabId === 'assessments' ||
      tabId === 'kyc-verification' ||
      tabId === 'workspace-chat'
    ) {
      targetRole = 'freelancer';
    } else if (tabId === 'my-posts' || tabId === 'post-job' || tabId === 'ai-pipeline') {
      targetRole = 'client';
    } else if (tabId === 'enterprise-overview' || tabId === 'team') {
      targetRole = 'company';
    } else if (tabId === 'billing-history' || tabId === 'project-blueprints') {
      if (role !== 'client' && role !== 'company') {
        targetRole = 'client';
      }
    }
    
    if (targetRole !== role) {
      onSwitchRole(targetRole);
    }
    
    setActiveTab(tabId);
    
    if (tabId === 'workspace-chat' && options?.channelId) {
      setInitialChatRoomId(options.channelId);
      setSelectedChatChannel(options.channelId);
    }

    if (tabId === 'browse' && options?.selectJobId) {
      const match = jobs.find((j) => j.id === options.selectJobId);
      if (match) {
        setSelectedJob(match);
        setBidAmount(match.budget);
        setIsApplying(true);
      }
    }
  };

  // --- Real-time Alerts Simulator State ---
  const [isSimEnabled, setIsSimEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('realtime_telemetry_sim_enabled');
    return saved ? saved === 'true' : true; // Enabled by default for rich telemetry testing!
  });
  const [simInterval, setSimInterval] = useState<number>(() => {
    const saved = localStorage.getItem('realtime_telemetry_sim_interval');
    return saved ? Number(saved) : 25000; // 25s default
  });

  // Track simulation settings changes in local storage
  useEffect(() => {
    localStorage.setItem('realtime_telemetry_sim_enabled', String(isSimEnabled));
  }, [isSimEnabled]);

  useEffect(() => {
    localStorage.setItem('realtime_telemetry_sim_interval', String(simInterval));
  }, [simInterval]);

  // --- Sync Profile and Notifications to Firestore (if connected) ---
  useEffect(() => {
    if (!isFirebaseConnected || !db || !auth) return;
    
    // Listen for auth state changes to start listeners
    const unsubscribeAuth = auth.onAuthStateChanged((firebaseUser) => {
      if (!firebaseUser) return;
      
      const userId = firebaseUser.uid;
      const userPath = `users/${userId}`;
      const notificationsPath = `users/${userId}/notifications`;
      
      // 1. Sync User Profile to Firestore on change
      try {
        setDoc(doc(db, 'users', userId), {
          name: user.name || firebaseUser.displayName || 'Google User',
          email: user.email || firebaseUser.email || '',
          phone: user.phone || '',
          role: role,
          isVerified: user.isVerified,
          kycStatus: user.kycStatus,
          expertBadges: user.expertBadges || []
        }, { merge: true }).catch((err) => {
          handleFirestoreError(err, OperationType.WRITE, userPath);
        });
      } catch (err) {
        console.error('Failed to sync profile to Firestore:', err);
      }
      
      // 2. Real-time notifications synchronization
      const q = query(
        collection(db, 'users', userId, 'notifications'),
        orderBy('timestamp', 'desc')
      );
      
      const unsubscribeNotifications = onSnapshot(q, (snapshot) => {
        const firestoreNotifs: AppNotification[] = [];
        snapshot.forEach((doc) => {
          firestoreNotifs.push(doc.data() as AppNotification);
        });
        
        // Prevent infinite loops by checking if local state differs
        if (firestoreNotifs.length > 0) {
          const matched = firestoreNotifs.length === notifications.length &&
            firestoreNotifs.every((n, i) => n.id === notifications[i]?.id && n.isRead === notifications[i]?.isRead);
          if (!matched) {
            _setNotifications(firestoreNotifs);
          }
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.LIST, notificationsPath);
      });
      
      return () => {
        unsubscribeNotifications();
      };
    });
    
    return () => {
      unsubscribeAuth();
    };
  }, [user, role]);

  // --- REAL-TIME EVENT SUBSCRIBER (WebSockets & Verified Telemetry) ---
  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socket = new WebSocket(`${protocol}//${window.location.host}`);

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'satellite_observation_updated' && data.payload?.observation) {
          const obs = data.payload.observation;
          const satNotif: AppNotification = {
            id: `sat-event-${Date.now()}`,
            type: 'job_match',
            title: `🛰️ Satellite Pass Update: ${obs.productName}`,
            message: `Verified observation retrieved for ${obs.latitude.toFixed(2)}°N, ${obs.longitude.toFixed(2)}°E. Solar GHI: ${obs.metrics.solarIrradianceGhi} W/m², Cloud Cover: ${obs.metrics.cloudCoverTotalPct}%.`,
            timestamp: new Date().toISOString(),
            isRead: false,
            linkTab: 'satellite-intelligence'
          };
          setNotifications((prev) => [satNotif, ...prev.slice(0, 20)]);
        }
      } catch (err) {
        // Ignored
      }
    };

    return () => {
      socket.close();
    };
  }, []);

  // --- Sync storage changes ---
  useEffect(() => { saveData('jobs', jobs); }, [jobs]);
  useEffect(() => { saveData('applications', applications); }, [applications]);
  useEffect(() => { saveData('contracts', contracts); }, [contracts]);
  useEffect(() => { saveData('messages', messages); }, [messages]);
  useEffect(() => { saveData('team_members', teamMembers); }, [teamMembers]);
  useEffect(() => { saveData('earnings', earnings); }, [earnings]);
  useEffect(() => {
    localStorage.setItem('ai_marketplace_notifications', JSON.stringify(notifications));
  }, [notifications]);

  if (role === 'admin') {
    return (
      <AdminDashboard
        user={user}
        onLogout={onLogout}
        onSwitchRole={onSwitchRole}
        jobs={jobs}
        setJobs={setJobs}
        onUpdateUser={onUpdateUser}
      />
    );
  }

  // --- Filtering & Job Search (Freelancer / Client) ---
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');

  const categories = ['All', 'Generative AI', 'Agentic AI', 'Computer Vision', 'NLP', 'MLOps'];

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || job.category === selectedCategory;
    const matchesLevel = selectedLevel === 'All' || job.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  // --- Selected Object Details for Modals/Views ---
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [bidAmount, setBidAmount] = useState<number>(3000);
  const [coverLetter, setCoverLetter] = useState('');
  const [selectedPortfolioIds, setSelectedPortfolioIds] = useState<string[]>([]);
  const [isGeneratingProposal, setIsGeneratingProposal] = useState(false);
  const [proposalGenError, setProposalGenError] = useState<string | null>(null);

  const getModalPortfolioProjects = () => {
    try {
      const saved = localStorage.getItem('freelancer_portfolio_projects');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: '1',
        title: 'Dense MoE Router with Custom CUDA Kernels',
        category: 'Deep Learning Optimization',
        description: 'Engineered a specialized dense Mixture-of-Experts routing layer, achieving 3.5x faster expert routing in inference serving by loading customized Triton kernels and mapping thread-block cache grids.',
        technologies: ['PyTorch', 'CUDA', 'Triton', 'C++', 'Deepspeed'],
        githubUrl: 'https://github.com/profile/cuda-moe-router',
        metrics: '350% Faster Inference Serving'
      },
      {
        id: '2',
        title: 'Autonomous Swarm Broker with LangGraph',
        category: 'Agentic Workflows',
        description: 'Constructed an autonomous team of 15 containerized agents negotiating legal compliance reviews. Implemented backoff retry schedules and local vector persistence databases to index intermediate states.',
        technologies: ['LangGraph', 'LangChain', 'FastAPI', 'Qdrant', 'Docker'],
        liveUrl: 'https://swarm-broker.demo.ai',
        githubUrl: 'https://github.com/profile/langgraph-swarm',
        metrics: 'SOC-2 Compliance Compliant'
      },
      {
        id: '3',
        title: 'BioGPT-7B Medical fine-tuning adapter',
        category: 'Fine-Tuning / NLP',
        description: 'Performed multi-task instruction fine-tuning on BioGPT using QLoRA. Configured custom reward predictors using Direct Preference Optimization (DPO) to reduce hallucinatory outputs.',
        technologies: ['Transformers', 'QLoRA', 'DeepSpeed', 'DPO', 'AWS'],
        githubUrl: 'https://github.com/profile/biogpt-medical',
        metrics: '0.04% Error Rate on PubMed Tests'
      }
    ];
  };

  const handleAutoGenerateProposal = async () => {
    if (!selectedJob) return;
    setIsGeneratingProposal(true);
    setProposalGenError(null);

    const allPortfolio = getModalPortfolioProjects();
    const chosenItems = allPortfolio.filter((p: any) => selectedPortfolioIds.includes(p.id));

    try {
      const response = await fetch('/api/generate-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job: selectedJob,
          portfolioItems: chosenItems,
          freelancerName: user.name || 'You (AI Specialist)',
          freelancerTitle: user.title || 'Lead Generative AI Architect'
        })
      });

      if (!response.ok) {
        throw new Error('API server returned error during proposal generation.');
      }

      const data = await response.json();
      if (data.proposal) {
        setCoverLetter(data.proposal);
      } else {
        throw new Error('Empty proposal response received.');
      }
    } catch (err: any) {
      console.error(err);
      setProposalGenError(err.message || 'Generation failed. Proceed with manual pitch input.');
    } finally {
      setIsGeneratingProposal(false);
    }
  };

  // --- Post a Job fields (Client / Company) ---
  const [newJob, setNewJob] = useState({
    title: '',
    category: 'Generative AI',
    budget: 5000,
    budgetType: 'fixed' as 'fixed' | 'hourly',
    duration: '1 Month',
    level: 'Expert' as 'Entry' | 'Intermediate' | 'Expert',
    skills: '',
    description: ''
  });
  const [postSuccess, setPostSuccess] = useState(false);

  // --- Selected Active Chat Channel ---
  const [selectedChatChannel, setSelectedChatChannel] = useState<string>('chat-alex');
  const [typedMessage, setTypedMessage] = useState('');

  // --- Profile state editor (Freelancer) ---
  const [profileBio, setProfileBio] = useState(user.bio || 'Harnessing PyTorch and HuggingFace to construct scalable AI neural endpoints.');
  const [profileRate, setProfileRate] = useState(user.hourlyRate || 85);
  const [profileSkills, setProfileSkills] = useState<string[]>(user.skills || ['PyTorch', 'LangChain', 'NLP', 'TensorFlow']);
  const [newSkillText, setNewSkillText] = useState('');
  const [profileSuccess, setProfileSuccess] = useState(false);

  // --- Submissions and Contract Escrow releases ---
  const [submissionDeliverable, setSubmissionDeliverable] = useState('');
  const [activeMilestoneSubmitId, setActiveMilestoneSubmitId] = useState<string | null>(null);
  const [milestoneDeliverableText, setMilestoneDeliverableText] = useState('');

  // --- Compliance Check List state (Company) ---
  const [complianceList, setComplianceList] = useState([
    { id: 'c-1', name: 'SOC-2 Type II Certification active', checked: true },
    { id: 'c-2', name: 'GDPR / HIPAA secure storage standard', checked: true },
    { id: 'c-3', name: 'Smart contract escrow audits passed', checked: false },
    { id: 'c-4', name: 'Identity verification (KYC) audit matches profiles', checked: true },
    { id: 'c-5', name: 'Secure Sandbox model evaluation gateway configured', checked: false }
  ]);

  // --- Actions ---
  const handleApplyToJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    const newApp: Application = {
      id: `app-${Date.now()}`,
      jobId: selectedJob.id,
      jobTitle: selectedJob.title,
      freelancerId: 'free-me',
      freelancerName: user.name || 'You (AI Specialist)',
      freelancerTitle: user.title || 'Lead Generative AI Architect',
      freelancerRating: 5.0,
      freelancerAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      bidAmount: bidAmount,
      coverLetter: coverLetter,
      status: 'pending',
      date: new Date().toISOString().split('T')[0]
    };

    setApplications((prev) => [newApp, ...prev]);

    // Update job application counter
    setJobs((prevJobs) =>
      prevJobs.map((j) => (j.id === selectedJob.id ? { ...j, applicationsCount: j.applicationsCount + 1 } : j))
    );

    setIsApplying(false);
    setCoverLetter('');
    setSelectedJob(null);
  };

  const handlePostJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJob.title || !newJob.description) return;

    const formattedJob: Job = {
      id: `job-${Date.now()}`,
      title: newJob.title,
      description: newJob.description,
      budget: Number(newJob.budget),
      budgetType: newJob.budgetType,
      duration: newJob.duration,
      category: newJob.category,
      skills: newJob.skills.split(',').map((s) => s.trim()).filter((s) => s !== ''),
      postedBy: user.name || 'Client Organizer',
      companyName: role === 'company' ? 'Enterprise AI Partner' : 'Solo Operations',
      postedDate: new Date().toISOString().split('T')[0],
      level: newJob.level,
      applicationsCount: 0,
      status: 'open'
    };

    setJobs((prev) => [formattedJob, ...prev]);
    setPostSuccess(true);
    setTimeout(() => {
      setPostSuccess(false);
      setNewJob({
        title: '',
        category: 'Generative AI',
        budget: 5000,
        budgetType: 'fixed',
        duration: '1 Month',
        level: 'Expert',
        skills: '',
        description: ''
      });
      setActiveTab(role === 'client' ? 'my-posts' : 'enterprise-overview');
    }, 1500);
  };

  const handleHireFreelancer = (app: Application) => {
    // 1. Mark Application as hired
    setApplications((prev) =>
      prev.map((a) => (a.id === app.id ? { ...a, status: 'hired' } : a))
    );

    // 2. Create standard escrow contract
    const newContract: Contract = {
      id: `contract-${Date.now()}`,
      jobId: app.jobId,
      jobTitle: app.jobTitle,
      clientId: 'client-me',
      clientName: user.name || 'Hiring Manager',
      freelancerId: app.freelancerId,
      freelancerName: app.freelancerName,
      budget: app.bidAmount,
      status: 'active',
      milestones: [
        { id: `milestone-1-${Date.now()}`, title: 'Setup & Core API Integration', amount: Math.floor(app.bidAmount * 0.4), status: 'escrow' },
        { id: `milestone-2-${Date.now()}`, title: 'Refining Weights & Evaluation Reports', amount: Math.floor(app.bidAmount * 0.6), status: 'pending' }
      ],
      deliverablesSubmitted: [],
      createdDate: new Date().toISOString().split('T')[0]
    };

    setContracts((prev) => [newContract, ...prev]);

    // 3. Mark job as closed or in-progress
    setJobs((prevJobs) =>
      prevJobs.map((j) => (j.id === app.jobId ? { ...j, status: 'in-progress' } : j))
    );

    // 4. Set active workspace channel
    const newChannelId = `chat-hire-${app.id}`;
    setSelectedChatChannel(newChannelId);

    // Create a greeting welcome message in inbox
    const systemGreeting: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId: newChannelId,
      senderId: 'client-me',
      senderName: user.name || 'Hiring Manager',
      text: `Hello ${app.freelancerName}! I have reviewed your proposal and officially hired you for "${app.jobTitle}". The smart escrow funding is now locked. Let's schedule a call!`,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, systemGreeting]);

    // 5. Dispatch real-time notification to the freelancer
    const hireNotification: AppNotification = {
      id: `hire-notif-${Date.now()}`,
      type: 'milestone',
      title: '🎯 Bid Proposal Accepted!',
      message: `Congratulations! ${user.name || 'Hiring Manager'} accepted your bid and hired you for "${app.jobTitle}".`,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: 'active-contracts',
      meta: { contractId: newContract.id }
    };
    setNotifications((prev) => [hireNotification, ...prev]);

    setActiveTab('active-contracts');
  };

  const handleReleaseEscrow = (contractId: string, milestoneId: string, amount: number) => {
    setContracts((prevContracts) =>
      prevContracts.map((c) => {
        if (c.id !== contractId) return c;
        const updatedMilestones = c.milestones.map((m) =>
          m.id === milestoneId ? { ...m, status: 'released' as const } : m
        );
        // If all are released, contract is completed
        const isAllReleased = updatedMilestones.every((m) => m.status === 'released');
        return {
          ...c,
          milestones: updatedMilestones,
          status: isAllReleased ? ('completed' as const) : c.status
        };
      })
    );

    // If freelancer is "You (AI Specialist)", update your earnings!
    const targetContract = contracts.find((c) => c.id === contractId);
    if (targetContract && targetContract.freelancerId === 'free-me') {
      setEarnings((prev) => prev + amount);
    }

    // Dispatch real-time notification
    const milestoneMatch = targetContract?.milestones.find((m) => m.id === milestoneId);
    const releaseNotification: AppNotification = {
      id: `release-notif-${Date.now()}`,
      type: 'milestone',
      title: '💸 Escrow Milestone Released!',
      message: `The client released $${amount.toLocaleString()} for milestone "${milestoneMatch?.title || 'Deliverable Completion'}".`,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: 'escrow-payouts',
      meta: { contractId }
    };
    setNotifications((prev) => [releaseNotification, ...prev]);
  };

  const handleConfirmDelivery = (contractId: string, milestoneId: string, details: string) => {
    setContracts((prevContracts) =>
      prevContracts.map((c) => {
        if (c.id !== contractId) return c;
        const updatedMilestones = c.milestones.map((m) =>
          m.id === milestoneId
            ? {
                ...m,
                freelancerDelivered: true,
                deliveryDetails: details,
                deliveryDate: new Date().toISOString()
              }
            : m
        );
        return {
          ...c,
          milestones: updatedMilestones
        };
      })
    );

    // Add a notification!
    const newNotif: AppNotification = {
      id: `notif-delivery-${Date.now()}`,
      type: 'milestone',
      title: '📁 Milestone Delivery Submitted',
      message: `A milestone delivery proof has been submitted. Review and verify to release funds.`,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: 'active-contracts',
      meta: { contractId }
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Push a message in system workspace chat too
    const deliverableMsg: ChatMessage = {
      id: `msg-submit-${Date.now()}`,
      channelId: selectedChatChannel || `room-job-${contractId}`,
      senderId: role === 'freelancer' ? 'free-me' : 'freelancer-other',
      senderName: role === 'freelancer' ? 'You (AI Specialist)' : 'Alex Rivera (Senior AI Specialist)',
      text: `📁 CONFIRMED DELIVERY for milestone. Details: "${details}". Awaiting Escrow Verification Checklist review.`,
      timestamp: new Date().toISOString()
    };
    setMessages((prev) => [...prev, deliverableMsg]);
  };

  const handleSubmitDeliverable = (contractId: string) => {
    if (!submissionDeliverable.trim()) return;

    setContracts((prevContracts) =>
      prevContracts.map((c) => {
        if (c.id !== contractId) return c;
        return {
          ...c,
          deliverablesSubmitted: [...c.deliverablesSubmitted, submissionDeliverable]
        };
      })
    );

    // Post a mock developer log into the messaging system
    const deliverableMsg: ChatMessage = {
      id: `msg-submit-${Date.now()}`,
      channelId: selectedChatChannel,
      senderId: 'free-me',
      senderName: 'You (AI Specialist)',
      text: `📁 SUBMITTED DELIVERABLE: "${submissionDeliverable}". Requesting milestone review.`,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, deliverableMsg]);
    setSubmissionDeliverable('');

    // Trigger AI response after 2.5 seconds reviewing the code and releasing fund!
    setTimeout(() => {
      const activeCon = contracts.find((c) => c.id === contractId);
      if (!activeCon) return;

      const aiResponse: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        channelId: selectedChatChannel,
        senderId: 'client-ai-sim',
        senderName: activeCon.clientName,
        text: `🤖 AI CLIENT AGENT: Deliverable received. Running auto-validation script on the neural endpoints... Verification PASSED! Excellent work on the API wrapper. I have released the escrow milestone payment!`,
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, aiResponse]);

      // Release first pending milestone automatically as simulation!
      const nextPending = activeCon.milestones.find((m) => m.status === 'escrow' || m.status === 'pending');
      if (nextPending) {
        handleReleaseEscrow(activeCon.id, nextPending.id, nextPending.amount);
      }
    }, 2500);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId: selectedChatChannel,
      senderId: 'free-me',
      senderName: 'You (AI Specialist)',
      text: typedMessage,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, newMsg]);
    setTypedMessage('');

    // Simulated Auto AI Bot Client agent answer!
    setTimeout(() => {
      let responseText = "Thanks for your prompt response! Let's schedule our standup meeting.";
      if (typedMessage.toLowerCase().includes('llama') || typedMessage.toLowerCase().includes('model')) {
        responseText = "Sounds interesting. Have you tested this adapter architecture with quantized 4-bit weights to optimize inference latency?";
      } else if (typedMessage.toLowerCase().includes('code') || typedMessage.toLowerCase().includes('github')) {
        responseText = "I will inspect the repository tonight and run the automated test suite. If the docker-compose launches cleanly, I will approve the payout.";
      } else if (typedMessage.toLowerCase().includes('milestone') || typedMessage.toLowerCase().includes('escrow') || typedMessage.toLowerCase().includes('payout')) {
        responseText = "Escrow funded. As soon as the custom validation reports are pushed to the board, I will trigger immediate contract release.";
      }

      const clientResponse: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        channelId: selectedChatChannel,
        senderId: 'client-reply-id',
        senderName: selectedChatChannel === 'chat-alex' ? 'Alex Chen (LexisAI)' : 'Sarah Jenkins (NextFlow)',
        text: `🤖 AI AUTOMATED FEEDBACK: ${responseText}`,
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, clientResponse]);
    }, 1500);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(true);
    setTimeout(() => setProfileSuccess(false), 2000);
  };

  const handleAddSkill = () => {
    if (newSkillText.trim() && !profileSkills.includes(newSkillText.trim())) {
      setProfileSkills((prev) => [...prev, newSkillText.trim()]);
      setNewSkillText('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setProfileSkills((prev) => prev.filter((s) => s !== skill));
  };

  const activeMessages = messages.filter((m) => m.channelId === selectedChatChannel);

  return (
    <div className="w-full min-h-screen bg-[#050505] text-white flex flex-col md:flex-row border-t border-white/10" id="dashboards-layout">
      {/* Dynamic Sidebar Control panel */}
      <aside className="w-full md:w-64 bg-black border-b md:border-b-0 md:border-r-2 border-white/10 p-6 flex flex-col justify-between shrink-0" id="sidebar-panel">
        <div className="space-y-6">
          {/* User Profile Summary card */}
          <div className="p-4 rounded-none bg-white/[0.02] border border-white/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-white/5 border border-white/10 flex items-center justify-center text-neon-green font-bold shrink-0 shadow-lg text-sm uppercase relative">
              {user.name ? user.name[0] : 'U'}
              {user.isVerified && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-none bg-neon-green border-2 border-[#050505] flex items-center justify-center text-[7px] text-black font-bold" title="KYC Verified">
                  ✓
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-black text-white truncate uppercase tracking-tight">{user.name || 'Anonymous Specialist'}</h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                <span className="text-[8px] font-mono font-bold text-neon-green uppercase tracking-widest bg-neon-green/10 px-2 py-0.5 rounded-none inline-block border border-neon-green/30">
                  {role}
                </span>
                {role === 'freelancer' && (
                  <div className="flex items-center gap-1 bg-white/[0.03] border border-white/5 px-1.5 py-0.5 rounded-none">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      user.availabilityStatus === 'on-session' ? 'bg-amber-400 animate-pulse' :
                      user.availabilityStatus === 'busy' ? 'bg-rose-500' :
                      user.availabilityStatus === 'offline' ? 'bg-white/30' : 'bg-neon-green'
                    }`}></span>
                    <span className="text-[7px] font-mono font-black text-white/55 uppercase tracking-widest">
                      {user.availabilityStatus === 'on-session' ? 'Session' :
                       user.availabilityStatus === 'busy' ? 'Busy' :
                       user.availabilityStatus === 'offline' ? 'Offline' : 'Active'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Role specific Navigation Link tabs */}
          <nav className="flex flex-col gap-1 max-h-[68vh] overflow-y-auto pr-1 scrollbar-thin" id="sidebar-navigation">
            {role === 'freelancer' && (
              <>
                {/* 1. Dashboard */}
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'dashboard' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>

                {/* 2. Profile */}
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'profile' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Profile
                </button>

                {/* 3. Resume */}
                <button
                  onClick={() => setActiveTab('resume')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'resume' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Resume
                  <span className="ml-auto bg-neon-green/10 text-neon-green border border-neon-green/30 text-[7px] px-1 py-0.5 uppercase">AI Vetted</span>
                </button>

                {/* 4. Portfolio */}
                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'portfolio' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <FolderGit2 className="w-4 h-4" />
                  Portfolio
                </button>

                {/* 5. Certificates */}
                <button
                  onClick={() => setActiveTab('certificates')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'certificates' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  Certificates
                </button>

                {/* 6. Skills */}
                <button
                  onClick={() => setActiveTab('skills')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'skills' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  Skills
                </button>

                {/* 7. Experience */}
                <button
                  onClick={() => setActiveTab('experience')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'experience' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  Experience
                </button>

                {/* 8. Availability */}
                <button
                  onClick={() => setActiveTab('availability')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'availability' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  Availability
                </button>

                {/* 9. AI Skill Score */}
                <button
                  onClick={() => setActiveTab('ai-skill-score')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'ai-skill-score' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Cpu className="w-4 h-4" />
                  AI Skill Score
                  <span className="ml-auto bg-neon-green text-black font-black text-[8px] px-1.5 py-0.5 rounded-none">
                    98%
                  </span>
                </button>

                {/* 10. Earnings */}
                <button
                  onClick={() => setActiveTab('earnings')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'earnings' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Earnings
                </button>

                {/* 11. Wallet */}
                <button
                  onClick={() => setActiveTab('wallet')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'wallet' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Wallet className="w-4 h-4 text-neon-green" />
                  Wallet
                </button>

                {/* 12. Withdraw */}
                <button
                  onClick={() => setActiveTab('withdraw')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'withdraw' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4 text-rose-500" />
                  Withdraw
                </button>

                {/* 13. Reviews */}
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'reviews' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Star className="w-4 h-4 text-amber-400" />
                  Reviews
                </button>

                {/* 14. Notifications */}
                <button
                  onClick={() => setActiveTab('notifications')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'notifications' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  Notifications
                  {notifications.filter(n => !n.isRead).length > 0 && (
                    <span className="ml-auto bg-neon-green text-black font-mono font-black text-[8px] px-1.5 py-0.5 rounded-none animate-pulse">
                      {notifications.filter(n => !n.isRead).length}
                    </span>
                  )}
                </button>

                {/* 15. Calendar */}
                <button
                  onClick={() => setActiveTab('calendar')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'calendar' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Calendar className="w-4 h-4" />
                  Calendar
                </button>

                {/* 16. AI Recommendations */}
                <button
                  onClick={() => setActiveTab('ai-recommendations')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'ai-recommendations' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-neon-green animate-pulse" />
                  AI Recommendations
                </button>

                {/* 17. Settings */}
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-3 py-2 rounded-[12px] text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition-all duration-300 ${
                    activeTab === 'settings' ? 'bg-neon-green/10 text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.02] hover:text-white'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </button>

                {/* Keep Browse & Escrow Milestones easily accessible within dashboard or via compact shortcuts if they are active */}
                <div className="h-[1px] bg-white/10 my-1"></div>
                
                <button
                  onClick={() => setActiveTab('browse')}
                  className={`px-3 py-1.5 rounded-[8px] text-[9px] font-bold font-mono tracking-widest uppercase flex items-center gap-2 transition ${
                    activeTab === 'browse' ? 'text-neon-green font-black' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  Browse Gigs
                </button>
                <button
                  onClick={() => setActiveTab('my-applications')}
                  className={`px-3 py-1.5 rounded-[8px] text-[9px] font-bold font-mono tracking-widest uppercase flex items-center gap-2 transition ${
                    activeTab === 'my-applications' ? 'text-neon-green font-black' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  My Applied Bids
                </button>
                <button
                  onClick={() => setActiveTab('active-contracts')}
                  className={`px-3 py-1.5 rounded-[8px] text-[9px] font-bold font-mono tracking-widest uppercase flex items-center gap-2 transition ${
                    activeTab === 'active-contracts' ? 'text-neon-green font-black' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  Escrow Milestones
                </button>
                <button
                  onClick={() => setActiveTab('workspace-chat')}
                  className={`px-3 py-1.5 rounded-[8px] text-[9px] font-bold font-mono tracking-widest uppercase flex items-center gap-2 transition ${
                    activeTab === 'workspace-chat' ? 'text-neon-green font-black' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Workspace Chat
                </button>
                <button
                  onClick={() => setActiveTab('kyc-verification')}
                  className={`px-3 py-1.5 rounded-[8px] text-[9px] font-bold font-mono tracking-widest uppercase flex items-center gap-2 transition ${
                    activeTab === 'kyc-verification' ? 'text-neon-green font-black' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  KYC Verification
                </button>
                <button
                  onClick={() => setActiveTab('satellite-intelligence')}
                  className={`px-3 py-1.5 rounded-[8px] text-[9px] font-bold font-mono tracking-widest uppercase flex items-center gap-2 transition ${
                    activeTab === 'satellite-intelligence' ? 'text-cyan-400 font-black' : 'text-white/30 hover:text-white'
                  }`}
                >
                  <Satellite className="w-3.5 h-3.5 text-cyan-400" />
                  Satellite & Earth Obs
                  <span className="ml-auto bg-cyan-500/20 text-cyan-300 font-mono text-[8px] px-1.5 py-0.5 rounded">
                    LIVE
                  </span>
                </button>
              </>
            )}

            {role === 'client' && (
              <>
                <button
                  onClick={() => setActiveTab('ai-pipeline')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'ai-pipeline' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-neon-green" />
                  AI Project Pipeline
                  <span className="ml-auto bg-neon-green text-black font-black uppercase text-[8px] font-mono px-1.5 py-0.5 rounded-none animate-pulse">
                    Active
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('escrow-payouts')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'escrow-payouts' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <DollarSign className="w-4 h-4 text-neon-green" />
                  AI Escrow Payouts
                  <span className="ml-auto bg-neon-green text-black font-black uppercase text-[8px] font-mono px-1.5 py-0.5 rounded-none animate-pulse">
                    New
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('my-posts')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'my-posts' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  My Job Postings
                  <span className="ml-auto bg-white/10 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-none border border-white/10">
                    {jobs.filter((j) => j.postedBy === user.name).length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('post-job')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'post-job' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  Post a New Gig
                </button>
                <button
                  onClick={() => setActiveTab('active-contracts')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'active-contracts' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  Active Contracts
                  <span className="ml-auto bg-neon-green/10 text-neon-green border border-neon-green/30 text-[9px] font-bold px-1.5 py-0.5 rounded-none font-mono">
                    {contracts.filter((c) => c.clientId === 'client-me').length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('workspace-chat')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'workspace-chat' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-4 h-4 text-neon-green" />
                  Workspace Chat
                  <span className="ml-auto bg-neon-green text-black font-black uppercase text-[8px] font-mono px-1.5 py-0.5 rounded-none">
                    Live
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('project-blueprints')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'project-blueprints' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                  id="client-blueprints-btn"
                >
                  <FolderGit2 className="w-4 h-4 text-neon-green" />
                  Project Blueprints
                </button>
                <button
                  onClick={() => setActiveTab('billing-history')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'billing-history' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                  id="client-billing-history-btn"
                >
                  <FileText className="w-4 h-4 text-neon-green" />
                  Billing History
                </button>
                <button
                  onClick={() => setActiveTab('satellite-intelligence')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'satellite-intelligence' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400 font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Satellite className="w-4 h-4 text-cyan-400" />
                  Satellite & Earth Obs
                  <span className="ml-auto bg-cyan-500/20 text-cyan-300 font-mono text-[8px] px-1.5 py-0.5 rounded">
                    LIVE
                  </span>
                </button>
              </>
            )}

            {role === 'company' && (
              <>
                <button
                  onClick={() => setActiveTab('enterprise-overview')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'enterprise-overview' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  Enterprise Board
                </button>
                <button
                  onClick={() => setActiveTab('escrow-payouts')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'escrow-payouts' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <DollarSign className="w-4 h-4 text-neon-green" />
                  AI Escrow Payouts
                  <span className="ml-auto bg-neon-green text-black font-black uppercase text-[8px] font-mono px-1.5 py-0.5 rounded-none animate-pulse">
                    New
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('post-job')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'post-job' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Enterprise Gig
                </button>
                <button
                  onClick={() => setActiveTab('compliance')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'compliance' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  SOC-2 / Compliance
                </button>
                <button
                  onClick={() => setActiveTab('team')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'team' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Team Assignment
                  <span className="ml-auto bg-white/10 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-none border border-white/10">
                    {teamMembers.length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('active-contracts')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'active-contracts' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Layers className="w-4 h-4" />
                  Active Contracts
                  <span className="ml-auto bg-neon-green/10 text-neon-green border border-neon-green/30 text-[9px] font-bold px-1.5 py-0.5 rounded-none font-mono">
                    {contracts.filter((c) => c.clientId === 'client-me').length}
                  </span>
                </button>
                <button
                  onClick={() => setActiveTab('project-blueprints')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'project-blueprints' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                  id="enterprise-blueprints-btn"
                >
                  <FolderGit2 className="w-4 h-4 text-neon-green" />
                  Project Blueprints
                </button>
                <button
                  onClick={() => setActiveTab('billing-history')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'billing-history' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                  id="enterprise-billing-history-btn"
                >
                  <FileText className="w-4 h-4 text-neon-green" />
                  Billing History
                </button>
                <button
                  onClick={() => setActiveTab('satellite-intelligence')}
                  className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                    activeTab === 'satellite-intelligence' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400 font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                  }`}
                >
                  <Satellite className="w-4 h-4 text-cyan-400" />
                  Satellite & Earth Obs
                  <span className="ml-auto bg-cyan-500/20 text-cyan-300 font-mono text-[8px] px-1.5 py-0.5 rounded">
                    LIVE
                  </span>
                </button>
              </>
            )}

            {/* General Chat channel shortcut for everyone */}
            <button
              onClick={() => setActiveTab('inbox')}
              className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                activeTab === 'inbox' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              Secure Inbox
              <span className="ml-auto bg-neon-green text-black font-black uppercase text-[8px] font-mono px-1.5 py-0.5 rounded-none animate-pulse">
                New
              </span>
            </button>
          </nav>
        </div>

        {/* Bottom Actions: Role Switch and Logout */}
        <div className="space-y-4 pt-6 border-t border-white/10" id="sidebar-footer">
          <div className="p-3 bg-black rounded-none border border-white/10 text-center">
            <span className="block text-[8px] font-mono text-white/40 uppercase tracking-widest font-bold mb-2">
              Change Active Role
            </span>
            <div className="flex gap-1 justify-center">
              <button
                onClick={() => onSwitchRole('freelancer')}
                className={`py-1 px-2 text-[9px] font-mono font-bold rounded-none border ${
                  role === 'freelancer' ? 'bg-neon-green text-black border-neon-green' : 'bg-[#050505] border-white/10 text-white/40 hover:text-white'
                }`}
              >
                FREE
              </button>
              <button
                onClick={() => onSwitchRole('client')}
                className={`py-1 px-2 text-[9px] font-mono font-bold rounded-none border ${
                  role === 'client' ? 'bg-neon-green text-black border-neon-green' : 'bg-[#050505] border-white/10 text-white/40 hover:text-white'
                }`}
              >
                CLNT
              </button>
              <button
                onClick={() => onSwitchRole('company')}
                className={`py-1 px-2 text-[9px] font-mono font-bold rounded-none border ${
                  role === 'company' ? 'bg-neon-green text-black border-neon-green' : 'bg-[#050505] border-white/10 text-white/40 hover:text-white'
                }`}
              >
                COMP
              </button>
              <button
                onClick={() => onSwitchRole('admin')}
                className="py-1 px-2 text-[9px] font-mono font-bold rounded-none border bg-[#050505] border-white/10 text-white/40 hover:text-white"
              >
                ADMN
              </button>
            </div>
          </div>

          <button
            onClick={onLogout}
            className="w-full py-2.5 rounded-none border border-rose-500/50 hover:bg-rose-950/20 text-rose-500 font-bold font-mono tracking-widest uppercase text-[10px] transition text-center"
            id="logout-btn"
          >
            Disconnect Wallet / Key
          </button>
        </div>
      </aside>

      {/* Main Panel Content Window */}
      <main className="flex-1 overflow-y-auto w-full flex flex-col bg-[#050505] relative" id="workspace-main">
        {/* Real-time Toast Overlay Container */}
        <div className="fixed top-24 right-6 z-50 space-y-3 max-w-sm w-full pointer-events-none" id="realtime-toast-container">
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: 100, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 100, scale: 0.9, transition: { duration: 0.15 } }}
                transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                className="bg-black/95 backdrop-blur-md border border-neon-green/40 hover:border-neon-green text-white p-4 shadow-[0_0_20px_rgba(57,255,20,0.15)] flex gap-3 relative pointer-events-auto cursor-pointer select-none rounded-none overflow-hidden"
                onClick={() => {
                  if (t.linkTab) {
                    handleNavigateTab(t.linkTab, t.meta);
                  }
                  removeToast(t.id);
                }}
              >
                {/* Green highlight bar */}
                <div className="absolute top-0 left-0 w-1 h-full bg-neon-green"></div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[8px] font-mono font-black tracking-widest text-neon-green uppercase inline-block">
                      ⚡ {t.type.toUpperCase()}_ALERT
                    </span>
                    <span className="text-[8px] font-mono text-white/30 uppercase">
                      JUST NOW
                    </span>
                  </div>
                  <h4 className="text-xs font-bold uppercase tracking-tight text-white mt-1 truncate">
                    {t.title}
                  </h4>
                  <p className="text-[10px] text-white/60 font-mono mt-1 leading-relaxed">
                    {t.message}
                  </p>
                  {t.linkTab && (
                    <span className="text-[8.5px] font-mono text-neon-green font-bold uppercase mt-2 inline-flex items-center gap-1 hover:underline">
                      VIEW PORTAL <ExternalLink className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeToast(t.id);
                  }}
                  className="text-white/40 hover:text-white transition text-sm font-bold font-mono self-start"
                >
                  ×
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Persistent Top Navigation Bar containing breadcrumbs and notification center */}
        <div className="w-full bg-black border-b border-white/10 px-6 md:px-8 py-4 flex items-center justify-between sticky top-0 z-30" id="workspace-topbar">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-neon-green font-bold tracking-widest uppercase">
              SYS_ROUTE:
            </span>
            <span className="text-xs font-mono text-white/70 uppercase tracking-widest font-black flex items-center gap-1.5">
              {role} <ChevronRight className="w-3 h-3 text-white/30" /> {activeTab.replace('-', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {role === 'freelancer' && (
              <button
                onClick={() => setIsAiChatSidebarOpen(true)}
                className="py-1.5 px-3 bg-neon-green/10 hover:bg-neon-green/20 border border-neon-green/30 text-neon-green font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-neon-green animate-pulse" /> AI Architect
              </button>
            )}
            {/* Notification Center */}
            <NotificationCenter
              user={user}
              notifications={notifications}
              setNotifications={setNotifications}
              onNavigateTab={handleNavigateTab}
            />
          </div>
        </div>

        {/* Scrollable inner container */}
        <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full">
        {/* Tab: Satellite & Earth Observation */}
        {activeTab === 'satellite-intelligence' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            <SatelliteIntelligence />
          </motion.div>
        )}

        {/* Tab 1: Browse Jobs */}
        {activeTab === 'browse' && (
          <div className="space-y-6" id="freelancer-browse-panel">
            {/* Statistics Banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="freelancer-stats-bar">
              <div className="bg-black p-5 rounded-none border-l-2 border-white/10 hover:border-neon-green/30 border-y border-r border-white/10 flex items-center justify-between transition-colors">
                <div>
                  <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block">
                    Available AI Budget
                  </span>
                  <h4 className="text-xl font-black text-white font-mono mt-1">$142,500+</h4>
                </div>
                <div className="w-10 h-10 rounded-none bg-white/5 border border-white/10 flex items-center justify-center text-neon-green">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-black p-5 rounded-none border-l-2 border-white/10 hover:border-neon-green/30 border-y border-r border-white/10 flex items-center justify-between transition-colors">
                <div>
                  <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block">
                    Wallet Earnings
                  </span>
                  <h4 className="text-xl font-black text-neon-green font-mono mt-1">${earnings.toLocaleString()}</h4>
                </div>
                <div className="w-10 h-10 rounded-none bg-neon-green/10 border border-neon-green/20 flex items-center justify-center text-neon-green">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-black p-5 rounded-none border-l-2 border-white/10 hover:border-neon-green/30 border-y border-r border-white/10 flex items-center justify-between transition-colors">
                <div>
                  <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block">
                    Specialist Level
                  </span>
                  <h4 className="text-xl font-black text-white font-mono mt-1 flex items-center gap-1.5 uppercase tracking-tight">
                    Expert <Award className="w-4 h-4 text-amber-400" />
                  </h4>
                </div>
                <div className="w-10 h-10 rounded-none bg-white/5 border border-white/10 flex items-center justify-center text-neon-green">
                  <Layers className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* AI Job Matcher Widget */}
            <AIJobMatcher
              user={user}
              jobs={jobs}
              onApplyJob={(job) => {
                setSelectedJob(job);
                setBidAmount(job.budget);
                setIsApplying(true);
              }}
            />

            {/* Filter controls */}
            <div className="bg-black p-5 rounded-none border border-white/10 flex flex-col md:flex-row gap-4 justify-between items-center" id="filter-controls-layout">
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  placeholder="Search NLP, LLMs, fine-tuning..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none pl-10 pr-4 py-3 text-xs text-white outline-none transition font-mono"
                />
              </div>

              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-black border border-white/20 text-xs font-mono text-neon-green px-3 py-3 rounded-none outline-none focus:border-neon-green"
                >
                  {categories.map((c) => (
                    <option key={c} value={c} className="bg-black text-white">{c}</option>
                  ))}
                </select>

                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="bg-black border border-white/20 text-xs font-mono text-neon-green px-3 py-3 rounded-none outline-none focus:border-neon-green"
                >
                  <option value="All" className="bg-black text-white">All Levels</option>
                  <option value="Expert" className="bg-black text-white">Expert</option>
                  <option value="Intermediate" className="bg-black text-white">Intermediate</option>
                  <option value="Entry" className="bg-black text-white">Entry</option>
                </select>
              </div>
            </div>

            {/* Jobs List Grid */}
            <div className="space-y-4" id="jobs-listing-grid">
              <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
                RECOMMENDED AI CONTRACTS ({filteredJobs.length})
              </h3>

              {filteredJobs.length === 0 ? (
                <div className="bg-black rounded-none border border-white/10 p-12 text-center text-white/50 font-mono text-xs uppercase tracking-wider">
                  No gigs match your search parameters. Try clearing filters.
                </div>
              ) : (
                filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-[#050505] hover:bg-black border-l-2 border-white/10 hover:border-neon-green border-y border-r border-white/10 p-6 transition duration-300 flex flex-col md:flex-row justify-between gap-6"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[8px] font-mono font-bold text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 rounded-none uppercase tracking-widest">
                          {job.category}
                        </span>
                        <span className="text-[8px] font-mono font-bold text-white bg-white/5 border border-white/15 px-2 py-0.5 rounded-none uppercase tracking-widest">
                          {job.level}
                        </span>
                        <span className="text-white/45 text-[9px] font-bold font-mono ml-auto md:ml-0 uppercase tracking-wider">
                          Posted {job.postedDate}
                        </span>
                      </div>

                      <h4 className="text-base font-black text-white uppercase tracking-tight">{job.title}</h4>
                      <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">{job.description}</p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="bg-black text-white/70 border border-white/10 px-2.5 py-0.5 text-[9px] font-mono tracking-wider uppercase rounded-none"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col justify-between items-center md:items-end gap-3 min-w-[140px] shrink-0 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6">
                      <div className="text-left md:text-right">
                        <span className="text-[9px] font-mono text-white/40 block tracking-widest font-bold uppercase">BUDGET PROTOCOL</span>
                        <span className="text-lg font-black text-neon-green mt-1 block font-mono">
                          ${job.budget.toLocaleString()}
                          <span className="text-xs text-white/40 font-normal">
                            {job.budgetType === 'hourly' ? '/hr' : ''}
                          </span>
                        </span>
                        <span className="text-[9px] font-mono text-white/50 block mt-0.5 uppercase tracking-wider">{job.duration}</span>
                      </div>

                      {job.status !== 'open' ? (
                        <span className="text-[9px] font-mono font-bold uppercase text-white/40 bg-white/5 border border-white/10 px-2.5 py-1 rounded-none tracking-wider">
                          In-Progress
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedJob(job);
                            setBidAmount(job.budget);
                            setIsApplying(true);
                          }}
                          className="py-2 px-4 rounded-none bg-neon-green hover:bg-emerald-400 text-black text-[10px] font-bold uppercase tracking-widest transition"
                          id={`apply-job-btn-${job.id}`}
                        >
                          Pitch Bid
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 2: My Applications */}
        {activeTab === 'my-applications' && (
          <div className="space-y-6" id="freelancer-applications-panel">
            <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
              ACTIVE SUBMITTED GIG PROPOSALS
            </h3>

            {applications.filter((a) => a.freelancerId === 'free-me').length === 0 ? (
              <div className="bg-black rounded-none border border-white/10 p-12 text-center text-white/50 font-mono text-xs uppercase tracking-widest">
                You haven't submitted any bids yet. Head to "Browse AI Gigs" to send custom pitches.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4" id="applications-grid-layout">
                {applications
                  .filter((a) => a.freelancerId === 'free-me')
                  .map((app) => (
                    <div key={app.id} className="bg-black border border-white/10 p-6 rounded-none flex flex-col gap-4">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">PROPOSAL FOR</span>
                          <h4 className="text-sm font-black text-white uppercase tracking-tight mt-1">{app.jobTitle}</h4>
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">PROPOSED BUDGET</span>
                          <span className="text-sm font-black text-neon-green mt-1 block font-mono">${app.bidAmount.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="p-4 bg-[#050505] border border-white/10 rounded-none">
                        <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block mb-2 font-bold">Your cover pitch</span>
                        <p className="text-xs text-white/70 leading-relaxed font-mono">"{app.coverLetter}"</p>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-3 border-t border-white/10">
                        <span className="text-white/45 font-mono text-[10px] uppercase">Submitted: {app.date}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">STATUS:</span>
                          <span
                            className={`text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded-none border ${
                              app.status === 'hired'
                                ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
                                : app.status === 'interviewing'
                                ? 'bg-white/10 border-white/20 text-white'
                                : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                            }`}
                          >
                            {app.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Active Contracts & Escrow Releases */}
        {activeTab === 'active-contracts' && (
          <div className="space-y-6" id="contracts-milestones-panel">
            <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
              SMART-ESCROW CONTRACT WORKSPACES
            </h3>

            {contracts.filter((c) => (role === 'freelancer' ? c.freelancerId === 'free-me' : c.clientId === 'client-me')).length === 0 ? (
              <div className="bg-black rounded-none border border-white/10 p-12 text-center text-white/50 font-mono text-xs uppercase tracking-widest">
                No active escrows configured. Hire freelancers or get hired to trigger the smart funding channels.
              </div>
            ) : (
              <div className="space-y-6" id="contracts-active-grid">
                {contracts
                  .filter((c) => (role === 'freelancer' ? c.freelancerId === 'free-me' : c.clientId === 'client-me'))
                  .map((contract) => (
                    <div key={contract.id} className="bg-black border-2 border-white/10 rounded-none overflow-hidden shadow-xl">
                      {/* Contract Header */}
                      <div className="p-6 bg-white/[0.01] border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <span className="text-[9px] font-mono text-neon-green font-bold uppercase tracking-widest block">
                            CONTRACT #{contract.id.slice(-5).toUpperCase()}
                          </span>
                          <h4 className="text-lg font-black text-white uppercase tracking-tight mt-1">{contract.jobTitle}</h4>
                          <span className="text-xs text-white/50 block mt-1">
                            {role === 'freelancer' ? `Client: ${contract.clientName}` : `AI Specialist: ${contract.freelancerName}`}
                          </span>
                          <div className="flex flex-wrap gap-2 mt-3.5">
                            <button
                              onClick={() => {
                                setInitialChatRoomId(`room-job-${contract.jobId}`);
                                setActiveTab('workspace-chat');
                              }}
                              className="flex items-center gap-2 py-1 px-3 bg-[#080808] hover:bg-[#111] border border-neon-green/30 hover:border-neon-green text-neon-green font-mono font-bold text-[9px] uppercase tracking-wider rounded-none transition"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> Open Chat Workspace
                            </button>
                            <button
                              onClick={() => {
                                setActiveWhiteboardContractId(
                                  activeWhiteboardContractId === contract.id ? null : contract.id
                                );
                              }}
                              className="flex items-center gap-2 py-1 px-3 bg-[#080808] hover:bg-[#111] border border-neon-green/30 hover:border-neon-green text-neon-green font-mono font-bold text-[9px] uppercase tracking-wider rounded-none transition"
                            >
                              <FolderGit2 className="w-3.5 h-3.5" />
                              {activeWhiteboardContractId === contract.id ? 'Close Roadmap Whiteboard' : 'Open Roadmap Whiteboard'}
                            </button>
                          </div>
                        </div>

                        <div className="text-left md:text-right">
                          <span className="text-[9px] font-mono text-white/40 block tracking-widest font-bold uppercase">ESCROW CAPITAL LOCKED</span>
                          <span className="text-xl font-black text-neon-green block mt-1 font-mono">${contract.budget.toLocaleString()}</span>
                          <span
                            className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-none border inline-block mt-1.5 tracking-wider ${
                              contract.status === 'completed'
                                ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
                                : 'bg-white/10 border-white/25 text-white'
                            }`}
                          >
                            {contract.status}
                          </span>
                        </div>
                      </div>

                      {/* Milestones Escrow breakdown */}
                      <div className="p-6 space-y-4">
                        {activeWhiteboardContractId === contract.id && (
                          <div className="border border-white/10 p-1 bg-black mb-6">
                            <SharedWhiteboard
                              contractId={contract.id}
                              projectName={contract.jobTitle}
                              user={user}
                              role={role}
                              onClose={() => setActiveWhiteboardContractId(null)}
                            />
                          </div>
                        )}

                        <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-bold">
                          Secured Milestone Channels:
                        </span>

                        <div className="grid grid-cols-1 gap-4">
                          {contract.milestones.map((milestone) => {
                            const isEscrow = milestone.status === 'escrow';
                            const isClientOrCompany = role === 'client' || role === 'company';
                            const isFreelancer = role === 'freelancer';

                            return (
                              <div key={milestone.id} className="space-y-2">
                                <div
                                  className="p-4 bg-black border border-white/10 flex items-center justify-between flex-wrap gap-4 rounded-none"
                                >
                                  <div>
                                    <h5 className="text-xs font-bold text-white uppercase tracking-tight">{milestone.title}</h5>
                                    <span className="text-xs text-neon-green font-mono mt-1 block">${milestone.amount.toLocaleString()}</span>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded-none border tracking-wider ${
                                        milestone.status === 'released'
                                          ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
                                          : milestone.status === 'escrow'
                                          ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                                          : 'bg-black border-white/10 text-white/40'
                                      }`}
                                    >
                                      {milestone.status === 'released'
                                        ? 'Released to Wallet'
                                        : milestone.status === 'escrow'
                                        ? 'Locked in Escrow'
                                        : 'Awaiting Fund'}
                                    </span>

                                    {/* Freelancer Action: Submit deliverable for this milestone */}
                                    {isFreelancer && isEscrow && !milestone.freelancerDelivered && (
                                      <button
                                        onClick={() => {
                                          setActiveMilestoneSubmitId(
                                            activeMilestoneSubmitId === milestone.id ? null : milestone.id
                                          );
                                          setMilestoneDeliverableText('Completed neural checkpoint alignment and ran local tests. All weights comply with project requirements.');
                                        }}
                                        className="py-1 px-2.5 bg-neon-green hover:bg-emerald-400 text-black font-mono font-bold text-[8px] uppercase tracking-wider rounded-none transition"
                                      >
                                        {activeMilestoneSubmitId === milestone.id ? 'Cancel Submit' : 'Declare Delivery'}
                                      </button>
                                    )}

                                    {/* Freelancer Status: Already submitted, awaiting client */}
                                    {isFreelancer && isEscrow && milestone.freelancerDelivered && (
                                      <span className="text-[9px] font-mono text-neon-green uppercase font-bold tracking-wide">
                                        ✓ Pending Release Approval
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Freelancer expanded form */}
                                {isFreelancer && isEscrow && activeMilestoneSubmitId === milestone.id && (
                                  <div className="p-4 bg-[#050505] border border-white/10 space-y-3 font-mono text-xs">
                                    <span className="block text-[9px] font-bold text-white uppercase tracking-wider">
                                      Submit Deliverable for "{milestone.title}"
                                    </span>
                                    <textarea
                                      rows={3}
                                      value={milestoneDeliverableText}
                                      onChange={(e) => setMilestoneDeliverableText(e.target.value)}
                                      placeholder="Describe code artifacts, repositories, or documentation links..."
                                      className="w-full bg-black border border-white/10 p-2 text-xs text-white rounded-none focus:border-neon-green outline-none"
                                    />
                                    <div className="flex justify-end gap-2">
                                      <button
                                        onClick={() => {
                                          handleConfirmDelivery(contract.id, milestone.id, milestoneDeliverableText);
                                          setActiveMilestoneSubmitId(null);
                                        }}
                                        className="py-1.5 px-3 bg-neon-green hover:bg-emerald-400 text-black font-bold uppercase text-[9px] rounded-none tracking-widest transition"
                                      >
                                        Submit Delivery & Request Payout
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Client or Enterprise verification center */}
                                {isClientOrCompany && isEscrow && (
                                  <div className="mt-2">
                                    <EscrowVerification
                                      contractId={contract.id}
                                      milestone={milestone}
                                      role={role}
                                      user={user}
                                      onConfirmDelivery={handleConfirmDelivery}
                                      onReleaseFunds={handleReleaseEscrow}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Deliverables submit (Only freelancer) */}
                        {role === 'freelancer' && contract.status === 'active' && (
                          <div className="pt-4 border-t border-white/10 mt-4 space-y-3">
                            <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-bold">
                              SUBMIT DEV DELIVERABLES
                            </span>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Paste GitHub release tag or code artifact details..."
                                value={submissionDeliverable}
                                onChange={(e) => setSubmissionDeliverable(e.target.value)}
                                className="flex-1 bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono"
                              />
                              <button
                                onClick={() => handleSubmitDeliverable(contract.id)}
                                className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black text-[10px] font-bold uppercase tracking-widest rounded-none transition"
                              >
                                Submit Artifact
                              </button>
                            </div>
                            <span className="block text-[9px] font-mono text-white/30 uppercase tracking-wide leading-relaxed">
                              Tip: Submitting triggers the Automated Client Biometrics to verify and auto-release escrow payouts!
                            </span>
                          </div>
                        )}

                        {/* History of deliverables */}
                        {contract.deliverablesSubmitted.length > 0 && (
                          <div className="pt-4 border-t border-white/10 text-xs">
                            <span className="block font-mono text-[9px] font-bold uppercase tracking-widest text-white/45 mb-2">Submitted Artifacts log:</span>
                            <div className="space-y-1 font-mono text-[10px] text-neon-green">
                              {contract.deliverablesSubmitted.map((d, index) => (
                                <div key={index} className="flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 bg-neon-green"></span>
                                  {d}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Profile Editor (Freelancer) */}
        {activeTab === 'profile' && (
          <div className="space-y-6" id="freelancer-profile-panel">
            <div className="bg-black border border-white/10 rounded-none p-6 md:p-8">
              <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase mb-4">
                MANAGE AI SPECIALIST REGISTRY DETAILS
              </h3>

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                {/* Expert Badges Row */}
                {user.expertBadges && user.expertBadges.length > 0 && (
                  <div className="p-4 bg-neon-green/5 border border-neon-green/20 rounded-none mb-4">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-neon-green mb-2 font-bold">
                      VERIFIED EXPERT CREDENTIALS ACTIVE
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {user.expertBadges.map((badge) => (
                        <div
                          key={badge}
                          className="bg-[#050505] border border-neon-green/30 text-neon-green px-3 py-1.5 text-[9px] font-mono tracking-widest uppercase flex items-center gap-1.5 rounded-none"
                        >
                          <Award className="w-3.5 h-3.5 text-neon-green animate-pulse" />
                          {badge}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Legal Registry Name</label>
                    <input
                      type="text"
                      defaultValue={user.name || ''}
                      disabled
                      className="w-full bg-black border border-white/10 text-white/50 cursor-not-allowed rounded-none px-4 py-3 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Hourly Rate Budget ($ USD)</label>
                    <div className="flex rounded-none bg-black border border-white/20 focus-within:border-neon-green transition">
                      <span className="bg-white/5 px-3 py-2 text-xs font-mono text-neon-green border-r border-white/10 flex items-center">$</span>
                      <input
                        type="number"
                        value={profileRate}
                        onChange={(e) => setProfileRate(Number(e.target.value))}
                        className="flex-1 bg-transparent px-3 py-2 text-xs text-white outline-none rounded-none font-mono"
                      />
                      <span className="bg-white/5 px-3 py-2 text-xs font-mono text-white/45 flex items-center">/ hr</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Biographical pitch statement</label>
                  <textarea
                    rows={4}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    className="w-full bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none p-4 text-xs text-white outline-none transition font-mono"
                  />
                </div>

                {/* Skill tag manager */}
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Verified Technical Skills Matrix</label>
                  <div className="flex flex-wrap gap-2 p-3 bg-black border border-white/10 rounded-none mb-3 min-h-[48px]">
                    {profileSkills.map((s) => (
                      <span
                        key={s}
                        className="bg-neon-green/10 text-neon-green border border-neon-green/30 px-2.5 py-1 text-[9px] font-mono tracking-widest uppercase flex items-center gap-1.5 rounded-none"
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(s)}
                          className="hover:text-rose-450 text-white/40 transition text-xs font-bold font-mono"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a skill e.g. Fine-Tuning, CUDA, Triton..."
                      value={newSkillText}
                      onChange={(e) => setNewSkillText(e.target.value)}
                      className="flex-1 bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="py-2.5 px-4 rounded-none bg-transparent border border-white/15 hover:border-neon-green text-neon-green hover:text-white text-[10px] font-mono font-bold uppercase tracking-widest transition"
                    >
                      Add Skill
                    </button>
                  </div>
                </div>

                {profileSuccess && (
                  <p className="text-xs font-mono text-neon-green uppercase tracking-wide">✓ Profile modifications successfully synchronized to blockchain ledger.</p>
                )}

                <button
                  type="submit"
                  className="py-3.5 px-6 rounded-none bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition"
                >
                  Save Profile Configuration
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'kyc-verification' && (
          <KycVerification
            user={user}
            onUpdateUser={onUpdateUser}
            onSwitchRole={onSwitchRole}
          />
        )}

        {activeTab === 'assessments' && (
          <SkillAssessments
            user={user}
            onUpdateUser={onUpdateUser}
          />
        )}

        {activeTab === 'time-tracker' && (
          <ProjectTimeTracker
            user={user}
            contracts={contracts}
            onUpdateUser={onUpdateUser}
          />
        )}

        {activeTab === 'dashboard' && (
          <motion.div 
            key="dashboard-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-6"
          >
            <FreelancerDashboard
              user={user}
              contracts={contracts}
              earnings={earnings}
              onNavigateTab={handleNavigateTab}
              onToggleAiChat={() => setIsAiChatSidebarOpen(true)}
            />

            {/* Premium Cyber Telemetry / Real-time Notification Controller */}
            <div className="bg-black/95 border-2 border-white/10 hover:border-neon-green/30 p-6 md:p-8 rounded-[24px] transition-all duration-300 relative overflow-hidden" id="telemetry-sim-panel">
              {/* Corner Cyber-Brackets Deco */}
              <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-white/20"></div>
              <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-white/20"></div>
              <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-white/20"></div>
              <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-white/20"></div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-4 border-b border-white/10">
                <div>
                  <span className="text-[9px] font-mono font-bold tracking-widest text-neon-green bg-neon-green/10 border border-neon-green/30 px-3 py-1 rounded-full uppercase inline-flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${isSimEnabled ? 'bg-neon-green animate-ping' : 'bg-white/40'}`}></span>
                    Telemetry Stream Status // {isSimEnabled ? 'ACTIVE_DISPATCH' : 'SUSPENDED'}
                  </span>
                  <h3 className="text-sm font-black text-white uppercase tracking-tight mt-3 flex items-center gap-2">
                    <Zap className="w-4 h-4 text-neon-green animate-pulse" /> REAL-TIME NOTIFICATION SIMULATION ENGINE
                  </h3>
                  <p className="text-[10px] text-white/50 font-mono mt-1">
                    Evaluates the system's real-time responsive notification chimes, alert logs, and on-screen slide-in toasts.
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => setIsSimEnabled(!isSimEnabled)}
                    className={`py-2 px-4 rounded-[14px] text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 cursor-pointer border ${
                      isSimEnabled 
                        ? 'bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 border-rose-500/30' 
                        : 'bg-neon-green hover:bg-emerald-400 text-black border-neon-green hover:glow-green'
                    }`}
                  >
                    {isSimEnabled ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> STOP STREAM
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> START STREAM
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Column 1: Speed Interval Selection */}
                <div className="space-y-3">
                  <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-black">
                    ⏱️ STREAM DISPATCH INTERVAL
                  </span>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { label: 'FAST (10s)', value: 10000 },
                      { label: 'MEDIUM (25s)', value: 25000 },
                      { label: 'REALISTIC (60s)', value: 60000 }
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setSimInterval(opt.value)}
                        className={`w-full py-2 px-3 rounded-none text-[9px] font-mono font-bold uppercase tracking-wider text-left border transition-all duration-200 ${
                          simInterval === opt.value
                            ? 'bg-neon-green/10 border-neon-green text-neon-green font-black'
                            : 'bg-white/[0.02] border-white/10 hover:border-white/30 text-white/60 hover:text-white'
                        }`}
                      >
                        {opt.label} {simInterval === opt.value && '✔'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Column 2: Immediate Manual Dispatches */}
                <div className="space-y-3">
                  <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-black">
                    ⚡ IMMEDIATE FORCE DISPATCH
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => {
                        const notif: AppNotification = {
                          id: `manual-invite-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                          type: 'invitation',
                          title: '🤖 Neural Swarm Project Invite',
                          message: 'NextFlow AI invited you to bid on "Triton Kernels Execution & Routing Layout". Est. Budget: $22,000.',
                          timestamp: new Date().toISOString(),
                          isRead: false,
                          linkTab: 'browse',
                          meta: { jobId: 'job-1' }
                        };
                        setNotifications((prev) => [notif, ...prev]);
                      }}
                      className="py-2 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white/80 border border-white/10 hover:border-neon-green transition text-left font-mono text-[9px] font-bold uppercase tracking-wider flex justify-between items-center"
                    >
                      <span>+ Project Invitation</span>
                      <Briefcase className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        const notif: AppNotification = {
                          id: `manual-msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                          type: 'message',
                          title: '💬 New Message: Marcus Vance',
                          message: '"Our telemetry endpoints are running fully validated. Please issue escrow milestone release."',
                          timestamp: new Date().toISOString(),
                          isRead: false,
                          linkTab: 'workspace-chat',
                          meta: { channelId: 'room-job-1' }
                        };
                        setNotifications((prev) => [notif, ...prev]);
                      }}
                      className="py-2 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white/80 border border-white/10 hover:border-neon-green transition text-left font-mono text-[9px] font-bold uppercase tracking-wider flex justify-between items-center"
                    >
                      <span>+ Chat Message</span>
                      <MessageSquare className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        const notif: AppNotification = {
                          id: `manual-milestone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                          type: 'milestone',
                          title: '💸 Escrow Payment Approved',
                          message: 'Milestone 2: "Assemble & Train Decoder Pipeline" ($6,500) has been approved. Funds released to wallet.',
                          timestamp: new Date().toISOString(),
                          isRead: false,
                          linkTab: 'escrow-payouts',
                          meta: {}
                        };
                        setNotifications((prev) => [notif, ...prev]);
                      }}
                      className="py-2 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white/80 border border-white/10 hover:border-neon-green transition text-left font-mono text-[9px] font-bold uppercase tracking-wider flex justify-between items-center"
                    >
                      <span>+ Milestone Approval</span>
                      <Layers className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Column 3: Live Telemetry Audit logs */}
                <div className="space-y-3">
                  <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-black">
                    📊 LIVE TELEMETRY AUDIT LEDGER
                  </span>
                  <div className="h-[96px] overflow-y-auto bg-[#030303] border border-white/10 p-3 font-mono text-[8.5px] text-white/50 space-y-2">
                    {notifications.slice(0, 5).map((n) => (
                      <div key={n.id} className="flex justify-between items-start gap-1 border-b border-white/5 pb-1">
                        <span className="truncate pr-1">
                          <strong className="text-neon-green">[{n.type.toUpperCase()}]</strong> {n.title}
                        </span>
                        <span className="shrink-0 text-white/30 text-[7px]">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="text-center text-white/20 py-6 uppercase text-[8px] tracking-wider">
                        No telemetry logs recorded.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'resume' && (
          <FreelancerResume />
        )}

        {activeTab === 'portfolio' && (
          <FreelancerPortfolio />
        )}

        {activeTab === 'certificates' && (
          <FreelancerCertificates />
        )}

        {activeTab === 'skills' && (
          <FreelancerSkills user={user} onUpdateUser={onUpdateUser} />
        )}

        {activeTab === 'experience' && (
          <FreelancerExperience />
        )}

        {activeTab === 'availability' && (
          <FreelancerAvailability />
        )}

        {activeTab === 'ai-skill-score' && (
          <SkillAssessments
            user={user}
            onUpdateUser={onUpdateUser}
          />
        )}

        {activeTab === 'earnings' && (
          <FreelancerEarnings 
            contracts={contracts}
            applications={applications}
            user={user}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'wallet' && (
          <FreelancerWallet />
        )}

        {activeTab === 'withdraw' && (
          <FreelancerWithdraw />
        )}

        {activeTab === 'reviews' && (
          <FreelancerReviews />
        )}

        {activeTab === 'calendar' && (
          <FreelancerCalendar />
        )}

        {activeTab === 'ai-recommendations' && (
          <FreelancerRecommendations
            jobs={jobs}
            user={user}
            contracts={contracts}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'settings' && (
          <FreelancerSettings />
        )}

        {activeTab === 'notifications' && (
          <div className="space-y-6" id="freelancer-notifications-panel">
            <div className="flex justify-between items-center pb-4 border-b border-white/10 flex-wrap gap-4">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-tight">System Notification Center</h3>
                <p className="text-xs text-white/50 font-mono mt-0.5">Real-time telemetry and project invitations linked to active pipelines.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                  }}
                  className="py-1.5 px-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-[10px] uppercase font-bold tracking-wider rounded-[12px] transition"
                >
                  Mark All Read
                </button>
                <button
                  onClick={() => {
                    setNotifications([]);
                  }}
                  className="py-1.5 px-3 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-mono text-[10px] uppercase font-bold tracking-wider rounded-[12px] transition"
                >
                  Clear All
                </button>
              </div>
            </div>

            {notifications.length === 0 ? (
              <div className="bg-black border border-white/10 p-12 text-center text-white/50 font-mono text-xs uppercase tracking-widest rounded-[24px]">
                No new telemetry alerts or notifications registered.
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-5 rounded-[24px] border transition duration-300 flex justify-between items-start gap-4 ${
                      n.isRead ? 'bg-black border-white/5' : 'bg-neon-green/5 border-neon-green/30'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-neon-green"></span>}
                        <h4 className="text-sm font-bold text-white uppercase tracking-tight">{n.title}</h4>
                      </div>
                      <p className="text-xs text-white/70 font-mono leading-relaxed">{n.message}</p>
                      <span className="text-[9px] text-white/40 font-mono block">
                        {new Date(n.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setNotifications(prev =>
                            prev.map(item => (item.id === n.id ? { ...item, isRead: !item.isRead } : item))
                          );
                        }}
                        className="py-1 px-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-[9px] font-mono uppercase rounded-[8px] text-white/70 hover:text-white transition"
                      >
                        {n.isRead ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      {n.linkTab && (
                        <button
                          onClick={() => {
                            handleNavigateTab(n.linkTab, n.meta);
                          }}
                          className="py-1 px-2.5 bg-neon-green text-black font-mono font-bold text-[9px] uppercase rounded-[8px] hover:bg-emerald-400 transition"
                        >
                          Navigate
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- CLIENT TABS --- */}
        
        {/* Tab: AI Escrow Payment Flow */}
        {activeTab === 'escrow-payouts' && (
          <ClientPaymentFlow
            user={user}
            contracts={contracts}
            setContracts={setContracts}
          />
        )}

        {/* Tab: AI Project Lifecycle Pipeline */}
        {activeTab === 'ai-pipeline' && (
          <ClientProjectPipeline
            user={user}
            jobs={jobs}
            setJobs={setJobs}
            applications={applications}
            setApplications={setApplications}
            contracts={contracts}
            setContracts={setContracts}
            messages={messages}
            setMessages={setMessages}
          />
        )}

        {/* Tab 5: My Job Postings */}
        {activeTab === 'my-posts' && (
          <div className="space-y-6" id="client-posts-panel">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
                YOUR MARKETPLACE GIG LISTINGS
              </h3>
              <button
                onClick={() => setActiveTab('post-job')}
                className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-none uppercase tracking-widest flex items-center gap-1.5 transition"
              >
                <PlusCircle className="w-4 h-4" /> Post a New Job
              </button>
            </div>

            {jobs.filter((j) => j.postedBy === user.name).length === 0 ? (
              <div className="bg-black rounded-none border border-white/10 p-12 text-center text-white/50 font-mono text-xs uppercase tracking-widest">
                You haven't posted any job listings yet. Click "Post a New Job" to recruit AI talent.
              </div>
            ) : (
              <div className="space-y-6" id="client-posts-list">
                {jobs
                  .filter((j) => j.postedBy === user.name)
                  .map((job) => (
                    <div key={job.id} className="bg-[#050505] border border-white/10 rounded-none overflow-hidden shadow">
                      {/* Job header */}
                      <div className="p-5 bg-white/[0.01] border-b border-white/10 flex justify-between items-center flex-wrap gap-4">
                        <div>
                          <h4 className="text-base font-black text-white uppercase tracking-tight">{job.title}</h4>
                          <div className="flex gap-2 mt-2">
                            <span className="text-[8px] font-mono font-bold text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 rounded-none uppercase tracking-widest">
                              {job.category}
                            </span>
                            <span className="text-[8px] font-mono font-bold text-white bg-white/5 border border-white/15 px-2 py-0.5 rounded-none uppercase tracking-widest">
                              Budget: ${job.budget}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded-none border tracking-widest ${
                            job.status === 'open'
                              ? 'bg-neon-green/10 border-neon-green/30 text-neon-green'
                              : 'bg-black border-white/10 text-white/40'
                          }`}
                        >
                          {job.status}
                        </span>
                      </div>

                      {/* Applications for this job */}
                      <div className="p-5 space-y-4">
                        <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-bold">
                          Received Applications ({applications.filter((a) => a.jobId === job.id).length})
                        </span>

                        {applications.filter((a) => a.jobId === job.id).length === 0 ? (
                          <p className="text-xs text-white/50 italic font-mono">No submissions received yet. Our AI models are routing candidates.</p>
                        ) : (
                          <div className="grid grid-cols-1 gap-3">
                            {applications
                              .filter((a) => a.jobId === job.id)
                              .map((app) => (
                                <div
                                  key={app.id}
                                  className="p-4 rounded-none bg-black border border-white/10 flex flex-col gap-3"
                                >
                                  <div className="flex justify-between items-start flex-wrap gap-3">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-none bg-white/5 border border-white/10 text-neon-green flex items-center justify-center font-bold text-xs uppercase font-mono">
                                        {app.freelancerName[0]}
                                      </div>
                                      <div>
                                        <h5 className="text-xs font-bold text-white uppercase tracking-tight">{app.freelancerName}</h5>
                                        <span className="text-[10px] text-white/50 font-mono mt-0.5 block">{app.freelancerTitle}</span>
                                        
                                        {/* Display Verified Expert Badges */}
                                        <div className="flex flex-wrap gap-1 mt-1.5">
                                          {(app.freelancerId === 'free-me' ? (user.expertBadges || []) : ['Generative AI Expert', 'Agentic Systems Architect']).map((badge) => (
                                            <span key={badge} className="bg-neon-green/10 text-neon-green border border-neon-green/30 text-[7px] font-mono font-bold px-1.5 py-0.5 rounded-none uppercase tracking-widest flex items-center gap-1 shrink-0">
                                              <Award className="w-2.5 h-2.5" />
                                              {badge}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="text-left md:text-right">
                                      <span className="text-[9px] font-mono text-white/40 block tracking-widest font-bold uppercase">BID PROPOSAL</span>
                                      <span className="text-sm font-bold text-neon-green block mt-1 font-mono">${app.bidAmount.toLocaleString()}</span>
                                    </div>
                                  </div>

                                  <p className="text-[11px] text-white/70 leading-relaxed font-mono bg-white/[0.01] p-3 rounded-none border border-white/10">
                                    "{app.coverLetter}"
                                  </p>

                                  <div className="flex justify-end gap-2 pt-1 border-t border-white/10">
                                    {app.status === 'hired' ? (
                                      <span className="text-[8px] font-mono font-bold text-neon-green uppercase bg-neon-green/10 border border-neon-green/30 px-2 py-1 rounded-none tracking-widest">
                                        ✓ Contract Hired & Active
                                      </span>
                                    ) : (
                                      <>
                                        <button
                                          onClick={() => {
                                            setInitialChatRoomId(`room-job-${job.id}`);
                                            setActiveTab('workspace-chat');
                                          }}
                                          className="py-1 px-3 bg-[#080808] hover:bg-[#111] border border-neon-green/30 hover:border-neon-green text-neon-green font-mono font-bold text-[9px] uppercase tracking-wider rounded-none transition"
                                        >
                                          Interview Candidate
                                        </button>
                                        <button
                                          onClick={() => handleHireFreelancer(app)}
                                          className="py-1 px-3 bg-neon-green hover:bg-emerald-400 text-black font-mono font-bold text-[9px] uppercase tracking-widest rounded-none transition"
                                          id={`hire-specialist-btn-${app.id}`}
                                        >
                                          Approve & Hire
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 6: Post a Job Wizard */}
        {activeTab === 'post-job' && (
          <div className="space-y-6" id="client-post-wizard-panel">
            <div className="bg-black border border-white/10 rounded-none p-6 md:p-8">
              <div className="flex justify-between items-center flex-wrap gap-4 mb-6 border-b border-white/10 pb-4">
                <h3 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
                  LAUNCH NEW AI GIG PIPELINE
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('project-blueprints')}
                  className="py-1.5 px-3 bg-neon-green/10 border border-neon-green/30 hover:border-neon-green text-neon-green hover:text-white font-mono font-bold text-[9px] uppercase tracking-wider rounded-none transition flex items-center gap-1.5"
                >
                  <FolderGit2 className="w-3.5 h-3.5" /> Use Project Blueprint Template
                </button>
              </div>

              <form onSubmit={handlePostJobSubmit} className="space-y-5">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Project Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fine-tune LLaMA-3.1-70B on Legal Contracts"
                    value={newJob.title}
                    onChange={(e) => setNewJob((p) => ({ ...p, title: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">AI Domain Category</label>
                    <select
                      value={newJob.category}
                      onChange={(e) => setNewJob((p) => ({ ...p, category: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/20 text-xs font-mono text-neon-green p-3 rounded-none outline-none focus:border-neon-green"
                    >
                      <option className="bg-black text-white">Generative AI</option>
                      <option className="bg-black text-white">Agentic AI</option>
                      <option className="bg-black text-white">Computer Vision</option>
                      <option className="bg-black text-white">NLP</option>
                      <option className="bg-black text-white">MLOps</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Freelancer Expertise Tier</label>
                    <select
                      value={newJob.level}
                      onChange={(e) => setNewJob((p) => ({ ...p, level: e.target.value as any }))}
                      className="w-full bg-[#050505] border border-white/20 text-xs font-mono text-neon-green p-3 rounded-none outline-none focus:border-neon-green"
                    >
                      <option className="bg-black text-white">Expert</option>
                      <option className="bg-black text-white">Intermediate</option>
                      <option className="bg-black text-white">Entry</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Capital Budget ($ USD)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 5000"
                      value={newJob.budget}
                      onChange={(e) => setNewJob((p) => ({ ...p, budget: Number(e.target.value) }))}
                      className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Budget Type</label>
                    <select
                      value={newJob.budgetType}
                      onChange={(e) => setNewJob((p) => ({ ...p, budgetType: e.target.value as any }))}
                      className="w-full bg-[#050505] border border-white/20 text-xs font-mono text-neon-green p-3 rounded-none outline-none focus:border-neon-green"
                    >
                      <option value="fixed" className="bg-black text-white">Fixed Price Milestone</option>
                      <option value="hourly" className="bg-black text-white">Hourly Contract Rate</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Estimated Duration</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1 Month"
                      value={newJob.duration}
                      onChange={(e) => setNewJob((p) => ({ ...p, duration: e.target.value }))}
                      className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Technical Skills Requirements (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. PyTorch, QLoRA, LangChain, Kubernetes"
                    value={newJob.skills}
                    onChange={(e) => setNewJob((p) => ({ ...p, skills: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Project Detailed Scope & Deliverables</label>
                  <textarea
                    rows={5}
                    required
                    placeholder="Clearly outline the architecture requirements, dataset scales, evaluation standards, and code delivery guidelines..."
                    value={newJob.description}
                    onChange={(e) => setNewJob((p) => ({ ...p, description: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none p-4 text-xs text-white outline-none transition font-mono"
                  />
                </div>

                {postSuccess && (
                  <p className="text-xs font-mono text-neon-green uppercase tracking-wide">✓ AI Gig successfully posted and propagated across matching developer feeds.</p>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    className="py-3.5 px-6 rounded-none bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition"
                    id="submit-post-job-btn"
                  >
                    Publish Gig & Fund Escrow
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newJob.title || !newJob.description) {
                        alert('Please fill out the Project Title and Scope of Work description first to save a blueprint template.');
                        return;
                      }
                      const blueprintName = prompt('Enter a name for this reusable Project Blueprint template:', `${newJob.title} Custom Template`);
                      if (blueprintName) {
                        try {
                          const storageKey = 'ai_marketplace_project_blueprints';
                          const saved = localStorage.getItem(storageKey);
                          let currentBlueprints = [];
                          if (saved) {
                            try {
                              currentBlueprints = JSON.parse(saved);
                            } catch (e) {
                              currentBlueprints = [];
                            }
                          }
                          const newBlueprint = {
                            id: `bp-custom-${Date.now()}`,
                            blueprintName: blueprintName.trim(),
                            title: newJob.title,
                            category: newJob.category,
                            budget: newJob.budget,
                            budgetType: newJob.budgetType,
                            duration: newJob.duration,
                            level: newJob.level,
                            skills: newJob.skills,
                            description: newJob.description,
                            isSystem: false
                          };
                          localStorage.setItem(storageKey, JSON.stringify([newBlueprint, ...currentBlueprints]));
                          alert(`Successfully saved "${blueprintName}" to your Project Blueprint Repository!`);
                        } catch (e) {
                          console.error('Failed to save blueprint template.', e);
                        }
                      }
                    }}
                    className="py-3.5 px-6 rounded-none bg-transparent hover:bg-white/[0.02] border border-white/20 hover:border-neon-green text-white hover:text-neon-green text-xs font-bold uppercase tracking-widest transition"
                  >
                    Save as Blueprint Template
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* --- ENTERPRISE COMPANY TABS --- */}

        {/* Tab 7: Enterprise Overview Board */}
        {activeTab === 'enterprise-overview' && (
          <div className="space-y-6" id="enterprise-board-panel">
            {/* Enterprise welcome */}
            <div className="p-6 rounded-none bg-white/[0.01] border-l-2 border-neon-green border-y border-r border-white/10 flex items-center justify-between flex-wrap gap-4">
              <div>
                <span className="text-[8px] font-mono text-neon-green font-bold tracking-widest bg-neon-green/10 px-2 py-0.5 border border-neon-green/30 uppercase">
                  ENTERPRISE HUB ACTIVE
                </span>
                <h3 className="text-lg font-black text-white uppercase tracking-tight mt-2">Autonomous Systems Inc.</h3>
                <p className="text-xs text-white/60 mt-1">
                  Manage certified compliance, collaborative team hiring grids, and secure multiple concurrent AI contracts.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('post-job')}
                className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-none uppercase tracking-widest transition"
              >
                <PlusCircle className="w-4 h-4" /> Add Enterprise Job
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black p-5 rounded-none border-l border-white/15 border-y border-r border-white/10">
                <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block font-bold">Active Gigs Board</span>
                <h4 className="text-xl font-black text-white font-mono mt-1">
                  {jobs.filter((j) => j.companyName === 'LexisAI Solutions' || j.postedBy === user.name).length + 3} Posted
                </h4>
              </div>

              <div className="bg-black p-5 rounded-none border-l border-white/15 border-y border-r border-white/10">
                <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block font-bold">Enterprise Escrows</span>
                <h4 className="text-xl font-black text-neon-green font-mono mt-1">$450,000 Locked</h4>
              </div>

              <div className="bg-black p-5 rounded-none border-l border-white/15 border-y border-r border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest block font-bold">Trust Rating</span>
                  <h4 className="text-xl font-black text-white font-mono mt-1 uppercase">AAA Grade</h4>
                </div>
                <div className="w-9 h-9 rounded-none bg-neon-green/10 border border-neon-green/30 text-neon-green flex items-center justify-center text-xs font-bold font-mono">
                  100%
                </div>
              </div>
            </div>

            {/* Recharts Milestone Completion Telemetry */}
            <MilestoneCompletionChart contracts={contracts} title="Enterprise Projects Milestone Telemetry" />

            {/* List of high value collaborative jobs */}
            <div className="space-y-4" id="enterprise-gigs-grid">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">
                ENTERPRISE GRADE HIGH-BUDGET CONTRACTS
              </h4>

              {jobs.map((job) => (
                <div key={job.id} className="bg-black border border-white/10 p-5 rounded-none flex justify-between items-center flex-wrap gap-4">
                  <div className="space-y-2">
                    <span className="text-[8px] font-mono text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 rounded-none tracking-widest uppercase font-bold">
                      {job.category}
                    </span>
                    <h5 className="text-sm font-bold text-white uppercase tracking-tight">{job.title}</h5>
                    <p className="text-[11px] text-white/60 max-w-xl font-mono">
                      Requires vetted security clearance and biometric-matched specialists. Escrow active.
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <span className="text-[9px] font-mono text-white/40 block font-bold uppercase tracking-widest">BUDGET PROTOCOL</span>
                    <span className="text-base font-black text-neon-green block mt-1 font-mono">${(job.budget * 2).toLocaleString()}</span>
                    <button
                      onClick={() => {
                        setSelectedChatChannel('chat-alex');
                        setActiveTab('inbox');
                      }}
                      className="text-[9px] font-mono text-neon-green hover:underline mt-1.5 uppercase tracking-wider font-bold block"
                    >
                      Audit Applicants ({job.applicationsCount + 2})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 8: Compliance Checklists */}
        {activeTab === 'compliance' && (
          <div className="space-y-6" id="enterprise-compliance-panel">
            <div className="bg-black border border-white/10 rounded-none p-6 md:p-8">
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-10 h-10 rounded-none bg-white/5 border border-white/10 text-neon-green flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-tight">Smart Escrow & GDPR Compliance Auditing</h3>
                  <p className="text-xs text-white/50 font-mono mt-0.5">SOC-2 Type II standards and identity validation telemetry parameters.</p>
                </div>
              </div>

              <div className="space-y-3 my-6">
                {complianceList.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setComplianceList((prev) =>
                        prev.map((item) => (item.id === c.id ? { ...item, checked: !item.checked } : item))
                      );
                    }}
                    className="p-4 bg-white/[0.01] border border-white/10 rounded-none flex items-center gap-4 cursor-pointer hover:bg-white/[0.03] transition-colors"
                  >
                    <div className={`w-5 h-5 rounded-none border flex items-center justify-center transition ${
                      c.checked ? 'bg-neon-green border-neon-green text-black font-black' : 'border-white/30'
                    }`}>
                      {c.checked && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-mono text-white/90 uppercase tracking-wide">{c.name}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-none bg-[#050505] border border-white/10 text-xs text-white/60 leading-relaxed font-mono">
                <span className="font-bold text-white flex items-center gap-1.5 mb-1.5 text-neon-green uppercase tracking-wider">
                  <Info className="w-4 h-4 text-neon-green" /> Enterprise Escrow Protocol
                </span>
                Our platform enforces high-budget milestones to be held automatically in cryptographic escrows. Release can be triggered either manually after technical review or automatically by our integrated biometrics evaluation pipeline.
              </div>
            </div>
          </div>
        )}

        {/* Tab 9: Team Assignments */}
        {activeTab === 'team' && (
          <div className="space-y-6" id="enterprise-team-panel">
            <div className="bg-black border border-white/10 rounded-none p-6 md:p-8">
              <div className="flex justify-between items-center mb-5 flex-wrap gap-4">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-tight">Enterprise Agency Seat Assignments</h3>
                  <p className="text-xs text-white/50 font-mono mt-0.5">Authorised members eligible to audit code artifacts and release escrows.</p>
                </div>
                <button
                  onClick={() => {
                    const name = prompt('Enter team member name:');
                    const roleName = prompt('Enter role (e.g. Lead ML Engineer):');
                    if (name && roleName) {
                      setTeamMembers((prev) => [
                        ...prev,
                        {
                          id: `tm-${Date.now()}`,
                          name,
                          role: roleName,
                          email: `${name.toLowerCase().replace(' ', '')}@enterprise.com`,
                          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'
                        }
                      ]);
                    }
                  }}
                  className="py-2 px-4 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-none uppercase tracking-widest transition"
                >
                  Add Seat +
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6" id="team-seats-layout">
                {teamMembers.map((tm) => (
                  <div key={tm.id} className="p-4 bg-white/[0.01] border border-white/10 rounded-none flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-none bg-white/5 border border-white/10 flex items-center justify-center font-bold text-neon-green text-xs font-mono">
                        {tm.name[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-tight">{tm.name}</h4>
                        <span className="text-[10px] text-white/50 font-mono mt-0.5 block">{tm.role}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setTeamMembers((prev) => prev.filter((item) => item.id !== tm.id))}
                      className="text-[10px] font-mono tracking-widest uppercase font-bold text-rose-500 hover:text-rose-400 transition"
                    >
                      Revoke
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'billing-history' && (
          <BillingHistory
            user={user}
            role={role === 'company' ? 'company' : 'client'}
          />
        )}

        {activeTab === 'project-blueprints' && (
          <ProjectBlueprints
            onSelectBlueprint={(bp) => {
              setNewJob({
                title: bp.title,
                category: bp.category,
                budget: bp.budget,
                budgetType: bp.budgetType,
                duration: bp.duration,
                level: bp.level,
                skills: bp.skills,
                description: bp.description
              });
              setActiveTab('post-job');
            }}
            currentFormValues={newJob}
            onSaveCurrentAsBlueprint={(name) => {
              // Show quick feedback
              console.log('Blueprint saved:', name);
            }}
          />
        )}

        {/* --- GENERAL SECURE INBOX (Everyone) --- */}
        {activeTab === 'inbox' && (
          <SecureWorkspace user={user} />
        )}

        {/* --- REAL-TIME SECURE COMMUNICATIONS (Everyone) --- */}
        {activeTab === 'workspace-chat' && (
          <WorkspaceChat
            user={user}
            role={role === 'client' ? 'client' : 'freelancer'}
            jobs={jobs}
            initialActiveRoomId={initialChatRoomId}
          />
        )}
        </div>
      </main>

      {/* --- CONTEXTUAL GEMINI AI CHAT SIDEBAR (Freelancer Only) --- */}
      <ContextualChatSidebar
        isOpen={isAiChatSidebarOpen}
        onClose={() => setIsAiChatSidebarOpen(false)}
        user={user}
        contracts={contracts}
      />

      {/* --- FLOATING DETAILED BID PITCH MODAL (Freelancer Only) --- */}
      <AnimatePresence>
        {isApplying && selectedJob && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-none">
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.98, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="bg-black border border-white/10 p-6 md:p-8 rounded-none w-full max-w-xl shadow-[0_8px_32px_rgba(0,255,148,0.15)] relative"
            >
              <h3 className="text-sm font-black text-white uppercase tracking-tight mb-2">Submit your Gig proposal</h3>
              <p className="text-xs text-neon-green font-mono font-bold uppercase tracking-wider mb-5 block">Contract: "{selectedJob.title}"</p>

              <form onSubmit={handleApplyToJobSubmit} className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50">Your Proposed Budget Pitch</label>
                    <span className="text-sm font-black font-mono text-neon-green">${bidAmount.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min={Math.floor(selectedJob.budget * 0.5)}
                    max={Math.floor(selectedJob.budget * 1.5)}
                    step={100}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(Number(e.target.value))}
                    className="w-full accent-neon-green bg-white/10 h-1 rounded-none outline-none cursor-pointer"
                  />
                  <span className="block text-[9px] font-mono text-white/40 text-center mt-2 uppercase tracking-widest">
                    Sliding scale recommendation: ${Math.floor(selectedJob.budget * 0.5).toLocaleString()} - ${Math.floor(selectedJob.budget * 1.5).toLocaleString()}
                  </span>
                </div>

                {/* --- PORTFOLIO ITEM SELECTOR FOR PROPOSAL GENERATOR --- */}
                <div className="border-t border-b border-white/10 py-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold flex items-center gap-1">
                      <FolderGit2 className="w-3.5 h-3.5 text-neon-green" /> Include Portfolio Reference
                    </label>
                    <span className="text-[8px] font-mono text-white/30 uppercase">
                      Select project cards to ground neural drafting
                    </span>
                  </div>
                  
                  <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1 scrollbar-thin">
                    {getModalPortfolioProjects().map((project: any) => {
                      const isChecked = selectedPortfolioIds.includes(project.id);
                      return (
                        <div 
                          key={project.id} 
                          onClick={() => {
                            setSelectedPortfolioIds(prev => 
                              prev.includes(project.id) 
                                ? prev.filter(id => id !== project.id) 
                                : [...prev, project.id]
                            );
                          }}
                          className={`p-2 border transition duration-150 cursor-pointer flex items-start gap-2.5 ${
                            isChecked 
                              ? 'bg-neon-green/5 border-neon-green/30 text-white' 
                              : 'bg-black border-white/10 hover:border-white/20 text-white/60 hover:text-white'
                          }`}
                        >
                          <input 
                            type="checkbox"
                            checked={isChecked}
                            readOnly
                            className="mt-0.5 accent-neon-green shrink-0"
                          />
                          <div className="space-y-0.5 min-w-0">
                            <span className="block text-[10px] font-bold uppercase tracking-tight truncate text-white">{project.title}</span>
                            <span className="block text-[8px] font-mono opacity-80 uppercase tracking-wider text-white/50">{project.category} • {project.technologies.slice(0, 3).join(', ')}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleAutoGenerateProposal}
                    disabled={isGeneratingProposal}
                    className="w-full py-2.5 px-3 bg-white/5 hover:bg-neon-green/10 border border-white/15 hover:border-neon-green/50 text-neon-green hover:text-white text-[9px] font-mono font-bold uppercase tracking-widest transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Sparkles className={`w-3.5 h-3.5 text-neon-green ${isGeneratingProposal ? 'animate-spin' : ''}`} />
                    {isGeneratingProposal ? 'Synthesizing cover letter...' : 'Auto-Generate Tailored Proposal'}
                  </button>

                  {proposalGenError && (
                    <div className="p-2 bg-rose-950/20 border border-rose-500/20 text-rose-400 text-[9px] font-mono uppercase">
                      Error: {proposalGenError}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 font-bold">Your Proposal Cover Letter</label>
                    <span className="text-[8px] font-mono text-white/30 uppercase">editable neural draft</span>
                  </div>
                  <textarea
                    rows={6}
                    required
                    placeholder="Briefly state your technical plan, past foundational fine-tuning records, and pipeline tools you will configure..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none p-4 text-xs text-white outline-none transition font-mono leading-relaxed"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsApplying(false);
                      setSelectedJob(null);
                      setSelectedPortfolioIds([]);
                      setProposalGenError(null);
                    }}
                    className="flex-1 py-3 bg-transparent border border-white/15 hover:border-white/40 text-white rounded-none text-xs font-bold uppercase font-mono tracking-widest transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-neon-green hover:bg-emerald-400 text-black rounded-none text-xs font-bold uppercase font-mono tracking-widest transition shadow-[0_4px_14px_rgba(0,255,148,0.2)] cursor-pointer"
                    id="confirm-submit-bid-btn"
                  >
                    Lock Proposal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
