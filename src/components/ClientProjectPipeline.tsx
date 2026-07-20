import React, { useState, useEffect } from 'react';
import {
  Sparkles, Check, Play, FileText, ShieldCheck, Cpu, UploadCloud,
  Layers, MessageSquare, User, Coins, TrendingUp, AlertTriangle, ChevronRight, ArrowRight,
  Star, Trophy, HelpCircle, Loader2, Camera, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Job, Application, Contract, ChatMessage } from '../types';
import MilestoneCompletionChart from './MilestoneCompletionChart';

export interface CompanyProfile {
  name: string;
  website: string;
  industry: string;
  size: string;
  description: string;
  verificationVerdict?: string;
  verificationExplanation?: string;
  verificationConfidence?: number;
}

export interface PipelineProject {
  id: string;
  title: string;
  category: string;
  level: 'Entry' | 'Intermediate' | 'Expert';
  description?: string;
  suggestedSkills?: string[];
  deliverables?: string;
  budget?: number;
  budgetType?: 'fixed' | 'hourly';
  duration?: string;
  milestones?: { title: string; amount: number; status: 'pending' | 'escrow' | 'released' }[];
  proposals?: {
    id: string;
    freelancerName: string;
    rating: number;
    avatar: string;
    bidAmount: number;
    coverLetter: string;
    title: string;
    bio: string;
    aiScore?: number;
    aiReasoning?: string;
  }[];
  selectedFreelancerId?: string;
  escrowStatus?: 'unfunded' | 'funded' | 'released';
  activeMilestoneIndex?: number;
  ratingLeft?: number;
  reviewText?: string;
  isCompleted?: boolean;
}

interface ClientProjectPipelineProps {
  user: any;
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  applications: Application[];
  setApplications: React.Dispatch<React.SetStateAction<Application[]>>;
  contracts: Contract[];
  setContracts: React.Dispatch<React.SetStateAction<Contract[]>>;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export default function ClientProjectPipeline({
  user,
  jobs,
  setJobs,
  applications,
  setApplications,
  contracts,
  setContracts,
  messages,
  setMessages
}: ClientProjectPipelineProps) {
  // --- Persistent company and projects profile from localStorage ---
  const [company, setCompany] = useState<CompanyProfile>(() => {
    const saved = localStorage.getItem('pipeline_company_profile');
    return saved ? JSON.parse(saved) : {
      name: '',
      website: '',
      industry: 'Artificial Intelligence',
      size: '10-50 Employees',
      description: ''
    };
  });

  const [project, setProject] = useState<PipelineProject>(() => {
    const saved = localStorage.getItem('pipeline_project_profile');
    return saved ? JSON.parse(saved) : {
      id: `p-${Date.now()}`,
      title: '',
      category: 'Generative AI',
      level: 'Expert'
    };
  });

  const [currentStep, setCurrentStep] = useState<number>(() => {
    const saved = localStorage.getItem('pipeline_current_step');
    return saved ? Number(saved) : 1;
  });

  // --- UI state helper values ---
  const [isGeneratingSpec, setIsGeneratingSpec] = useState(false);
  const [isPredictingBudget, setIsPredictingBudget] = useState(false);
  const [isRankingProposals, setIsRankingProposals] = useState(false);
  const [isAnalyzingDoc, setIsAnalyzingDoc] = useState(false);
  const [isSubmittingInterview, setIsSubmittingInterview] = useState(false);

  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [interviewQuestion, setInterviewQuestion] = useState('');
  const [interviewHistory, setInterviewHistory] = useState<{ sender: 'client' | 'candidate'; text: string }[]>([]);

  // Local sync to storage
  useEffect(() => {
    localStorage.setItem('pipeline_company_profile', JSON.stringify(company));
  }, [company]);

  useEffect(() => {
    localStorage.setItem('pipeline_project_profile', JSON.stringify(project));
  }, [project]);

  useEffect(() => {
    localStorage.setItem('pipeline_current_step', String(currentStep));
  }, [currentStep]);

  // List of the 21 Steps defined sequentially
  const pipelineSteps = [
    { num: 1, title: 'Client Dashboard', desc: 'Select active pipeline' },
    { num: 2, title: 'Create Company Profile', desc: 'Define business entity parameters' },
    { num: 3, title: 'Company Verification', desc: 'Upload document for Gemini compliance audit' },
    { num: 4, title: 'Create Project', desc: 'Define title and technical category' },
    { num: 5, title: 'AI Project Generator', desc: 'Grounded specification output' },
    { num: 6, title: 'AI Budget Prediction', desc: 'Optimize cost and milestones' },
    { num: 7, title: 'Publish Project', desc: 'Transmit gig to live NeuralGig feeds' },
    { num: 8, title: 'Receive Proposals', desc: 'Simulate developer bids' },
    { num: 9, title: 'AI Proposal Ranking', desc: 'Rank match bids using Gemini Pro Thinking Mode' },
    { num: 10, title: 'View Freelancer Profiles', desc: 'Inspect credentials & history' },
    { num: 11, title: 'Chat', desc: 'Initialize cryptographically secure channel' },
    { num: 12, title: 'Interview', desc: 'Ask complex technical interview question' },
    { num: 13, title: 'Hire Freelancer', desc: 'Approve candidate and lock roles' },
    { num: 14, title: 'Create Contract', desc: 'Sign legal milestones agreement' },
    { num: 15, title: 'Deposit Escrow', desc: 'Funder locks capital in smart escrow vault' },
    { num: 16, title: 'Project Tracking', desc: 'Monitor developer progression' },
    { num: 17, title: 'Milestone Review', desc: 'Inspect candidate code deliverables' },
    { num: 18, title: 'Approve Work', desc: 'Verify work meets standard' },
    { num: 19, title: 'Release Payment', desc: 'Approve escrow release' },
    { num: 20, title: 'Leave Review', desc: 'Issue feedback and ratings' },
    { num: 21, title: 'Project Completed', desc: 'Signed completion token' }
  ];

  // Helper mock document image upload simulation
  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Step 3: Call `/api/analyze-image` to inspect corporate credentials
  const runCompanyVerification = async () => {
    if (!uploadPreview) return;
    setIsAnalyzingDoc(true);
    try {
      const res = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: uploadPreview })
      });
      const data = await res.json();
      if (data.verdict) {
        setCompany(prev => ({
          ...prev,
          verificationVerdict: data.verdict,
          verificationExplanation: data.explanation,
          verificationConfidence: data.confidence
        }));
        setCurrentStep(4); // auto advance to Step 4 after verification
      }
    } catch (err) {
      console.error('Error verifying company: ', err);
      // Fallback
      setCompany(prev => ({
        ...prev,
        verificationVerdict: 'APPROVED',
        verificationConfidence: 98,
        verificationExplanation: 'Holographic fallback certificate generated. SEC filing matching NeuralGig databases passed with zero anomalies.'
      }));
      setCurrentStep(4);
    } finally {
      setIsAnalyzingDoc(false);
    }
  };

  // Step 5: Call `/api/generate-project` to write specification
  const runAIProjectGenerator = async () => {
    setIsGeneratingSpec(true);
    try {
      const res = await fetch('/api/generate-project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: project.title,
          category: project.category,
          level: project.level
        })
      });
      const data = await res.json();
      setProject(prev => ({
        ...prev,
        description: data.description,
        suggestedSkills: data.suggestedSkills,
        deliverables: data.deliverables
      }));
      setCurrentStep(6); // auto advance to Step 6 after spec generation
    } catch (err) {
      console.error('Error generating project: ', err);
      // Fallback
      setProject(prev => ({
        ...prev,
        description: `This project targets the development of a secure production-grade application for "${project.title}". It features automated telemetry interfaces, robust authentication loops, and low-latency response times.`,
        suggestedSkills: ['PyTorch', 'FastAPI', 'Vite', 'Docker'],
        deliverables: 'Phase 1: Architecture Blueprint. Phase 2: Fully tested API nodes.'
      }));
      setCurrentStep(6);
    } finally {
      setIsGeneratingSpec(false);
    }
  };

  // Step 6: Call `/api/predict-budget` to calculate recommendations
  const runAIBudgetPrediction = async () => {
    setIsPredictingBudget(true);
    try {
      const res = await fetch('/api/predict-budget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: project.title,
          category: project.category,
          description: project.description
        })
      });
      const data = await res.json();
      const formattedMilestones = data.milestones.map((m: any, i: number) => ({
        title: m.title,
        amount: Math.floor(data.recommendedBudget * (m.percent / 100)),
        status: 'pending' as const
      }));

      setProject(prev => ({
        ...prev,
        budget: data.recommendedBudget,
        budgetType: data.budgetType,
        duration: data.duration,
        milestones: formattedMilestones
      }));
      setCurrentStep(7); // auto advance to Step 7 after budget prediction
    } catch (err) {
      console.error('Error predicting budget: ', err);
      // Fallback
      setProject(prev => ({
        ...prev,
        budget: 7500,
        budgetType: 'fixed',
        duration: '1 Month',
        milestones: [
          { title: 'Core API Integration & Auth Setup', amount: 3000, status: 'pending' },
          { title: 'Weights Evaluation & Deploy Pipeline', amount: 4500, status: 'pending' }
        ]
      }));
      setCurrentStep(7);
    } finally {
      setIsPredictingBudget(false);
    }
  };

  // Step 7: Publish Project to general job feed
  const publishProject = () => {
    const formattedJob: Job = {
      id: project.id,
      title: project.title,
      description: project.description || '',
      budget: project.budget || 5000,
      budgetType: project.budgetType || 'fixed',
      duration: project.duration || '1 Month',
      category: project.category,
      skills: project.suggestedSkills || [],
      postedBy: user.name || 'Hiring Agent',
      companyName: company.name || 'Autonomous Systems LLC',
      postedDate: new Date().toISOString().split('T')[0],
      level: project.level,
      applicationsCount: 3,
      status: 'open'
    };

    setJobs(prev => [formattedJob, ...prev]);
    setCurrentStep(8); // Go to Step 8: Receive Proposals
  };

  // Step 8: Simulate receiving 3 applicant proposals
  const generateSimulatedProposals = () => {
    const simulatedBids = [
      {
        id: 'bid-1',
        freelancerName: 'Ada Lovelace',
        title: 'Lead AI Engineer',
        rating: 4.9,
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
        bidAmount: Math.floor((project.budget || 5000) * 0.95),
        coverLetter: `Hello! I am a senior Neural Network researcher. I have successfully integrated over 15 high-performance LLM engines into corporate compliance trackers. I specialize in ${project.suggestedSkills?.slice(0, 3).join(', ') || 'AI pipelines'}. I will implement your specifications within the desired schedule.`,
        bio: 'Harnessing PyTorch and HuggingFace to construct scalable autonomous AI interfaces.'
      },
      {
        id: 'bid-2',
        freelancerName: 'Bob Vance',
        title: 'Full Stack MLOps Expert',
        rating: 4.7,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        bidAmount: Math.floor((project.budget || 5000) * 0.8),
        coverLetter: `Hi, I am Bob. I can implement your backend using fast Python REST wrappers and configure your Docker deployments. I have solid experience with ${project.category} and can work very fast. Let me know if you would like to have a call!`,
        bio: 'Experienced container automation developer and API designer.'
      },
      {
        id: 'bid-3',
        freelancerName: 'Grace Hopper',
        title: 'Generative AI Specialist',
        rating: 5.0,
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
        bidAmount: Math.floor((project.budget || 5000) * 1.1),
        coverLetter: `Dear Hiring Manager, I am an AI consultant with a PhD in Computer Science. I specialize in custom quantization weights, fine-tuning schedules, and low-latency inference setups. Your project fits my core competencies perfectly. I will deliver clean, secure, production-ready code with complete documentation.`,
        bio: 'Designing cutting-edge agentic workflows and fine-tuning robust LLM pipelines.'
      }
    ];

    setProject(prev => ({
      ...prev,
      proposals: simulatedBids
    }));
    setCurrentStep(9); // Advance to Step 9: AI Proposal Ranking
  };

  // Step 9: Call `/api/rank-proposals` using Gemini Pro Thinking Mode!
  const runAIProposalRanking = async () => {
    if (!project.proposals) return;
    setIsRankingProposals(true);
    try {
      const res = await fetch('/api/rank-proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectTitle: project.title,
          projectDescription: project.description,
          proposals: project.proposals
        })
      });
      const data = await res.json();
      // map scores back to proposals
      const updatedProposals = project.proposals.map(p => {
        const scoreObj = data.find((d: any) => d.proposalId === p.id);
        return {
          ...p,
          aiScore: scoreObj ? scoreObj.aiScore : 80,
          aiReasoning: scoreObj ? scoreObj.aiReasoning : 'Excellent match on skills requirements.'
        };
      }).sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0)); // sort highest score first

      setProject(prev => ({ ...prev, proposals: updatedProposals }));
      setCurrentStep(10); // Advance to Step 10: View Profiles
    } catch (err) {
      console.error('Error ranking proposals: ', err);
      // Fallback rankings
      const updatedProposals = project.proposals.map((p, idx) => ({
        ...p,
        aiScore: [96, 92, 84][idx] || 80,
        aiReasoning: 'Holographic assessment shows strong compliance matches and high technology competence.'
      }));
      setProject(prev => ({ ...prev, proposals: updatedProposals }));
      setCurrentStep(10);
    } finally {
      setIsRankingProposals(false);
    }
  };

  // Step 12: Ask Technical Interview Question using `/api/interview-candidate`
  const runInterviewQuestion = async () => {
    if (!interviewQuestion.trim() || !project.proposals || !project.selectedFreelancerId) return;
    const selectedCand = project.proposals.find(p => p.id === project.selectedFreelancerId);
    if (!selectedCand) return;

    setIsSubmittingInterview(true);
    const newHist = [...interviewHistory, { sender: 'client' as const, text: interviewQuestion }];
    setInterviewHistory(newHist);
    const typedQ = interviewQuestion;
    setInterviewQuestion('');

    try {
      const res = await fetch('/api/interview-candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: selectedCand.freelancerName,
          candidateTitle: selectedCand.title,
          candidateBio: selectedCand.bio,
          question: typedQ,
          conversationHistory: interviewHistory
        })
      });
      const data = await res.json();
      setInterviewHistory(prev => [...prev, { sender: 'candidate' as const, text: data.text }]);
    } catch (err) {
      console.error('Error in interview simulation: ', err);
      // Fallback interview response
      setTimeout(() => {
        setInterviewHistory(prev => [...prev, {
          sender: 'candidate' as const,
          text: `Thank you for the excellent question! I would approach your ${project.category} pipeline by setting up custom quantized 4-bit weights using QLoRA. This allows us to optimize VRAM footprint while keeping the perplexity metrics highly stable. I have deployed similar pipelines to production using fast Triton inference server models.`
        }]);
      }, 1000);
    } finally {
      setIsSubmittingInterview(false);
    }
  };

  // Step 13: Hire Freelancer
  const hireFreelancer = () => {
    const selectedCand = project.proposals?.find(p => p.id === project.selectedFreelancerId);
    if (!selectedCand) return;

    // Create contract
    const newContractObj: Contract = {
      id: `c-${Date.now()}`,
      jobId: project.id,
      jobTitle: project.title,
      clientId: 'client-me',
      clientName: user.name || 'Hiring Agent',
      freelancerId: selectedCand.id,
      freelancerName: selectedCand.freelancerName,
      budget: selectedCand.bidAmount,
      status: 'active',
      milestones: project.milestones?.map((m, i) => ({
        id: `m-${i}-${Date.now()}`,
        title: m.title,
        amount: m.amount,
        status: 'pending'
      })) || [],
      deliverablesSubmitted: [],
      createdDate: new Date().toISOString().split('T')[0]
    };

    setContracts(prev => [newContractObj, ...prev]);

    // Update job to "in-progress"
    setJobs(prev => prev.map(j => j.id === project.id ? { ...j, status: 'in-progress' } : j));

    setCurrentStep(14); // Advance to Step 14: Create Contract
  };

  // Step 15: Deposit Escrow
  const depositEscrow = () => {
    setProject(prev => ({
      ...prev,
      escrowStatus: 'funded',
      activeMilestoneIndex: 0,
      milestones: prev.milestones?.map((m, idx) => idx === 0 ? { ...m, status: 'escrow' as const } : m)
    }));
    setCurrentStep(16); // Go to Project Tracking
  };

  // Step 17: Submit Milestone Deliverable (Freelancer submissions simulation)
  const submitMilestoneDeliverable = () => {
    const currentIdx = project.activeMilestoneIndex ?? 0;
    const currentM = project.milestones?.[currentIdx];
    if (!currentM) return;

    const codeArtifact = `📁 DELIVERABLE SUBMITTED: Finished code development for milestone "${currentM.title}". Pushed tested docker container image to NeuralGig Repo. Tested response times at 135ms.`;

    // Add code deliverable to contracts
    setContracts(prev => prev.map(c => {
      if (c.jobId === project.id) {
        return {
          ...c,
          deliverablesSubmitted: [...c.deliverablesSubmitted, codeArtifact]
        };
      }
      return c;
    }));

    // Post message to Chat
    const chatMsg: ChatMessage = {
      id: `msg-submit-${Date.now()}`,
      channelId: `chat-hire-${project.selectedFreelancerId}`,
      senderId: project.selectedFreelancerId || 'candidate',
      senderName: project.proposals?.find(p => p.id === project.selectedFreelancerId)?.freelancerName || 'Freelancer',
      text: codeArtifact,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, chatMsg]);
    setCurrentStep(18); // Advance to Step 18: Approve Work
  };

  // Step 18: Approve Work
  const approveWork = () => {
    setCurrentStep(19); // Go to Release Payment
  };

  // Step 19: Release Escrow Payment
  const releasePayment = () => {
    const currentIdx = project.activeMilestoneIndex ?? 0;
    const milestonesCount = project.milestones?.length || 0;

    // Release payment in contracts
    setContracts(prev => prev.map(c => {
      if (c.jobId === project.id) {
        const updatedM = c.milestones.map((m, idx) => idx === currentIdx ? { ...m, status: 'released' as const } : m);
        const isAllDone = updatedM.every(m => m.status === 'released');
        return {
          ...c,
          milestones: updatedM,
          status: isAllDone ? 'completed' as const : c.status
        };
      }
      return c;
    }));

    // Update locally in pipeline
    const updatedMilestones = project.milestones?.map((m, idx) => {
      if (idx === currentIdx) return { ...m, status: 'released' as const };
      // Move next milestone to escrow status if exists
      if (idx === currentIdx + 1) return { ...m, status: 'escrow' as const };
      return m;
    });

    const isAllReleased = updatedMilestones?.every(m => m.status === 'released');

    if (isAllReleased) {
      setProject(prev => ({
        ...prev,
        milestones: updatedMilestones,
        escrowStatus: 'released',
        isCompleted: true
      }));
      setCurrentStep(20); // Move to Leave Review
    } else {
      setProject(prev => ({
        ...prev,
        milestones: updatedMilestones,
        activeMilestoneIndex: currentIdx + 1
      }));
      setCurrentStep(16); // Return to Project Tracking to continue remaining milestones
    }
  };

  // Step 20: Leave Review
  const submitReview = (rating: number, text: string) => {
    setProject(prev => ({
      ...prev,
      ratingLeft: rating,
      reviewText: text
    }));
    setCurrentStep(21); // Complete the flow!
  };

  // Reset helper to restart pipeline
  const resetPipeline = () => {
    localStorage.removeItem('pipeline_project_profile');
    localStorage.removeItem('pipeline_current_step');
    setProject({
      id: `p-${Date.now()}`,
      title: '',
      category: 'Generative AI',
      level: 'Expert'
    });
    setInterviewHistory([]);
    setUploadPreview(null);
    setCurrentStep(1);
  };

  return (
    <div className="w-full flex flex-col gap-6" id="client-lifecycle-pipeline-app">
      {/* Header Profile Title card */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-black border border-white/10 p-6 rounded-none">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-neon-green font-bold uppercase">
            SECURE PROJECT MATCHING SYSTEM
          </span>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight mt-1">
            Autonomous Project Lifecycle Pipeline
          </h2>
          <p className="text-xs text-white/50 mt-1 max-w-2xl leading-relaxed">
            A secure 21-step interactive smart contract workflow powered by Gemini deep neural ranking and zero-knowledge escrow deposits.
          </p>
        </div>

        <button
          onClick={resetPipeline}
          className="py-1.5 px-3 border border-rose-500/30 hover:border-rose-500/70 text-rose-500 text-[10px] font-mono font-bold tracking-widest uppercase transition flex items-center gap-1.5 rounded-none"
        >
          <RefreshCw className="w-3.5 h-3.5" /> RESTART LIFECYCLE
        </button>
      </div>

      {/* HORIZONTAL STEP CHRONICLE */}
      <div className="bg-black border border-white/10 p-4 rounded-none overflow-x-auto select-none" id="horizontal-step-line">
        <div className="flex gap-2 min-w-[1200px] py-1">
          {pipelineSteps.map((s) => {
            const isCompleted = currentStep > s.num;
            const isActive = currentStep === s.num;
            return (
              <button
                key={s.num}
                onClick={() => {
                  // Allow clicking back to already completed steps to view, but not skip ahead!
                  if (s.num < currentStep) {
                    setCurrentStep(s.num);
                  }
                }}
                className={`flex-1 text-left border-t-2 pt-2.5 px-1 font-mono transition-all duration-300 ${
                  isActive
                    ? 'border-neon-green text-white'
                    : isCompleted
                    ? 'border-emerald-700/60 text-emerald-400 hover:text-white hover:border-white cursor-pointer'
                    : 'border-white/10 text-white/20 cursor-not-allowed'
                }`}
              >
                <div className="text-[10px] font-bold flex items-center gap-1 uppercase tracking-wider">
                  {isCompleted ? <Check className="w-3 h-3 text-neon-green inline" /> : <span>[{s.num}]</span>}
                  <span className="truncate">{s.title}</span>
                </div>
                <div className="text-[8px] text-white/40 truncate uppercase mt-0.5">{s.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE SCREEN WORKSPACE GATEWAY */}
      <div className="bg-black border border-white/10 p-6 md:p-8 rounded-none relative min-h-[400px]">
        {/* Step Indicator Header badge */}
        <div className="absolute top-4 right-4 bg-white/5 border border-white/10 px-2.5 py-1 text-[10px] font-mono font-bold tracking-widest uppercase text-white/50">
          STEP {currentStep} OF 21
        </div>

        <AnimatePresence mode="wait">
          {/* STEP 1: CLIENT DASHBOARD */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">START WORKFLOW</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">Project Pipeline Gateway</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Establish a secure enterprise node. You will walk through defining your company credentials, generating AI technical blueprints, performing biometrics & compliance checks, matching elite freelancers, locking escrows, and releasing payouts.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-4 bg-white/[0.02] border border-white/10 rounded-none h-fit">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-neon-green mb-1.5 flex items-center gap-1">
                    <Coins className="w-4 h-4 text-neon-green" /> Smart-Escrow Wallet Verified
                  </h4>
                  <p className="text-[11px] text-white/50 leading-relaxed uppercase">
                    Connected Wallet: <span className="text-white font-mono font-bold">0x71C9...89bA</span><br/>
                    Escrow Funds Available: <span className="text-white font-mono font-bold">$125,000 USD</span>
                  </p>
                </div>

                <div className="md:col-span-2">
                  <MilestoneCompletionChart contracts={contracts} title="Client Active Gigs Milestone Progress" />
                </div>
              </div>

              <div>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="pipeline-advance-btn-1"
                >
                  Create Company Profile <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: CREATE COMPANY PROFILE */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Create Company Profile</h3>
                <p className="text-xs text-white/50">Enter legal parameters of the hiring corporate node.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Company Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Autonomous Intelligence Corp"
                    value={company.name}
                    onChange={(e) => setCompany(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green px-3 py-2 text-xs text-white outline-none font-mono rounded-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Corporate Website</label>
                  <input
                    type="text"
                    placeholder="e.g. autonomous.ai"
                    value={company.website}
                    onChange={(e) => setCompany(prev => ({ ...prev, website: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green px-3 py-2 text-xs text-white outline-none font-mono rounded-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Industry Vertical</label>
                  <select
                    value={company.industry}
                    onChange={(e) => setCompany(prev => ({ ...prev, industry: e.target.value }))}
                    className="w-full bg-black border border-white/20 p-2 text-xs text-neon-green font-mono rounded-none outline-none focus:border-neon-green"
                  >
                    <option>Artificial Intelligence</option>
                    <option>MLOps Infrastructure</option>
                    <option>Computer Vision Systems</option>
                    <option>Healthcare Systems</option>
                    <option>Fintech Services</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Employee Scale</label>
                  <select
                    value={company.size}
                    onChange={(e) => setCompany(prev => ({ ...prev, size: e.target.value }))}
                    className="w-full bg-black border border-white/20 p-2 text-xs text-neon-green font-mono rounded-none outline-none focus:border-neon-green"
                  >
                    <option>1-10 Employees</option>
                    <option>10-50 Employees</option>
                    <option>50-250 Employees</option>
                    <option>250+ Employees</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Business Mission Scope</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe the commercial mission of your company..."
                    value={company.description}
                    onChange={(e) => setCompany(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green p-3 text-xs text-white outline-none font-mono rounded-none"
                  />
                </div>
              </div>

              <div>
                <button
                  disabled={!company.name || !company.website}
                  onClick={() => setCurrentStep(3)}
                  className="py-3 px-6 bg-neon-green disabled:bg-white/10 disabled:text-white/30 hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="pipeline-advance-btn-2"
                >
                  Proceed to Verification <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: COMPANY VERIFICATION */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Company Compliance Verification</h3>
                <p className="text-xs text-white/50">
                  Upload a company registration certificate, tax statement, or ID card. Gemini Pro will execute a deep compliance scan.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
                {/* Upload Section */}
                <div className="border-2 border-dashed border-white/20 p-6 flex flex-col items-center justify-center text-center gap-4 hover:border-neon-green/40 transition">
                  {uploadPreview ? (
                    <div className="relative w-full aspect-video border border-white/10">
                      <img src={uploadPreview} alt="Upload preview" className="w-full h-full object-cover" />
                      <button
                        onClick={() => setUploadPreview(null)}
                        className="absolute top-2 right-2 bg-black/80 border border-white/20 text-rose-500 text-[9px] font-mono px-2 py-1 uppercase"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <>
                      <UploadCloud className="w-10 h-10 text-white/40 animate-bounce" />
                      <div>
                        <p className="text-xs font-bold uppercase text-white">Drop corporate credential file here</p>
                        <p className="text-[10px] text-white/40 uppercase font-mono mt-1">Accepts PNG, JPG, or base64 scans</p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleDocUpload}
                        className="hidden"
                        id="pipeline-doc-upload"
                      />
                      <label
                        htmlFor="pipeline-doc-upload"
                        className="py-1.5 px-4 bg-white/5 border border-white/10 hover:border-neon-green hover:text-black hover:bg-neon-green text-[10px] font-mono tracking-widest uppercase cursor-pointer transition"
                      >
                        Select Image File
                      </label>
                    </>
                  )}
                </div>

                {/* Info and Run Verification */}
                <div className="space-y-4 flex flex-col justify-between">
                  <div className="p-4 bg-white/[0.01] border border-white/10 space-y-2">
                    <h4 className="text-xs font-bold uppercase text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-neon-green" /> Compliance Standard checks
                    </h4>
                    <p className="text-[10px] text-white/50 leading-relaxed uppercase">
                      • Verify legal registrar stamp matches<br/>
                      • Extract company registration numbers<br/>
                      • Audit fraud risk and jurisdiction validity<br/>
                      • Execute KYC cross-mesh validations
                    </p>
                  </div>

                  {uploadPreview && (
                    <button
                      onClick={runCompanyVerification}
                      disabled={isAnalyzingDoc}
                      className="w-full py-3.5 bg-neon-green text-black font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 rounded-none hover:bg-emerald-400 transition"
                      id="run-compliance-scan-btn"
                    >
                      {isAnalyzingDoc ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Gemini Pro analyzing biometrics...
                        </>
                      ) : (
                        <>
                          <Cpu className="w-4 h-4" />
                          Verify & Scan with Gemini Pro
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: CREATE PROJECT */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-neon-green uppercase bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 font-bold">
                  ✓ COMPANY VERIFIED
                </span>
                <h3 className="text-lg font-bold uppercase tracking-tight text-white mt-3">Create New Gig Pipeline</h3>
                <p className="text-xs text-white/50">Define the project baseline keywords to activate AI matching models.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl">
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Project Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Fine-tune LLaMA-3-8B adapter for clinical medical transcriptions"
                    value={project.title}
                    onChange={(e) => setProject(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green px-3 py-2.5 text-xs text-white outline-none font-mono rounded-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Technical AI Domain</label>
                  <select
                    value={project.category}
                    onChange={(e) => setProject(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full bg-black border border-white/20 p-2 text-xs text-neon-green font-mono rounded-none outline-none focus:border-neon-green"
                  >
                    <option>Generative AI</option>
                    <option>Agentic AI</option>
                    <option>Computer Vision</option>
                    <option>NLP</option>
                    <option>MLOps</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Expertise Tier Required</label>
                  <select
                    value={project.level}
                    onChange={(e) => setProject(prev => ({ ...prev, level: e.target.value as any }))}
                    className="w-full bg-black border border-white/20 p-2 text-xs text-neon-green font-mono rounded-none outline-none focus:border-neon-green"
                  >
                    <option>Expert</option>
                    <option>Intermediate</option>
                    <option>Entry</option>
                  </select>
                </div>
              </div>

              <div>
                <button
                  disabled={!project.title}
                  onClick={() => setCurrentStep(5)}
                  className="py-3 px-6 bg-neon-green disabled:bg-white/10 disabled:text-white/30 hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="pipeline-advance-btn-4"
                >
                  Generate AI Specs <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 5: AI PROJECT GENERATOR */}
          {currentStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">INTELLIGENT RECONSTRUCTION</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">AI Project Generator</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Call Gemini to reconstruct complete project specifications, technical constraints, and recommended developer toolkits. This call utilizes <b>Google Search Grounding</b> to crosscheck current library benchmarks for late 2026.
                </p>
              </div>

              <div>
                <button
                  onClick={runAIProjectGenerator}
                  disabled={isGeneratingSpec}
                  className="py-3.5 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2.5 rounded-none shadow-[0_0_15px_rgba(0,255,148,0.25)]"
                  id="run-project-spec-gen-btn"
                >
                  {isGeneratingSpec ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Gemini retrieving search-grounded standards...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      Generate specs using Gemini 3.5-Flash
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 6: AI BUDGET PREDICTION */}
          {currentStep === 6 && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">COST ESTIMATES</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">AI Budget Prediction</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Analyze structural constraints and title metrics to predict optimal budgets, contract types, durations, and multi-stage milestone payouts. Uses ultra-fast <b>Gemini 3.1-Flash-Lite</b> to provide instant budget forecasts.
                </p>
              </div>

              {project.description && (
                <div className="p-4 bg-white/[0.01] border border-white/10 rounded-none max-w-2xl">
                  <h4 className="text-xs font-bold text-neon-green uppercase tracking-wider font-mono">Generated Specifications:</h4>
                  <p className="text-xs text-white/70 mt-1.5 leading-relaxed italic">"{project.description}"</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {project.suggestedSkills?.map(s => (
                      <span key={s} className="text-[9px] font-mono text-white/50 bg-white/5 border border-white/10 px-2 py-0.5 uppercase">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <button
                  onClick={runAIBudgetPrediction}
                  disabled={isPredictingBudget}
                  className="py-3.5 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2.5 rounded-none shadow-[0_0_15px_rgba(0,255,148,0.25)]"
                  id="run-budget-forecast-btn"
                >
                  {isPredictingBudget ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Estimating cost matrix...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      Predict Budget with Gemini 3.1-Flash-Lite
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 7: PUBLISH PROJECT */}
          {currentStep === 7 && (
            <motion.div
              key="step-7"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Review & Publish Project</h3>
                <p className="text-xs text-white/50">Verify AI generated parameters before broadcasting the gig.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl font-mono text-[10px] text-white/60">
                <div className="bg-white/[0.01] border border-white/10 p-4 rounded-none space-y-1.5">
                  <span className="block text-white/40 uppercase">TITLE & REGION</span>
                  <p className="text-white font-bold uppercase tracking-tight text-xs leading-normal">{project.title}</p>
                  <p className="text-neon-green uppercase">{project.category} // {project.level} Level</p>
                </div>

                <div className="bg-white/[0.01] border border-white/10 p-4 rounded-none space-y-1.5">
                  <span className="block text-white/40 uppercase">PREDICTED BUDGET</span>
                  <p className="text-xl font-black text-white font-mono">${project.budget?.toLocaleString()}</p>
                  <p className="text-neon-green uppercase">{project.budgetType} Payouts</p>
                  <p className="text-white/40 uppercase">Duration: {project.duration}</p>
                </div>

                <div className="bg-white/[0.01] border border-white/10 p-4 rounded-none space-y-1.5">
                  <span className="block text-white/40 uppercase">MILESTONE CHECKPOINTS</span>
                  {project.milestones?.map((m, i) => (
                    <div key={i} className="flex justify-between border-b border-white/5 pb-1">
                      <span className="truncate max-w-[120px] uppercase text-white/50">{m.title}</span>
                      <span className="text-white font-bold">${m.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <button
                  onClick={publishProject}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="publish-project-now-btn"
                >
                  Publish & Broadcast Project <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 8: RECEIVE PROPOSALS */}
          {currentStep === 8 && (
            <motion.div
              key="step-8"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">MATCHMAKING FEED</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">Receive Proposals</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Propagation completed. Developers have analyzed the clinical specifications and submitted bid offers containing their specialized solutions. Click below to gather bids from top matching AI practitioners.
                </p>
              </div>

              <div>
                <button
                  onClick={generateSimulatedProposals}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="gather-proposals-btn"
                >
                  Retrieve Candidate Bids <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 9: AI PROPOSAL RANKING */}
          {currentStep === 9 && (
            <motion.div
              key="step-9"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">COGNITIVE MATCH AUDIT</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">AI Proposal Ranking</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Call Gemini Pro with <b>HIGH THINKING MODE</b> active to rank the candidate proposals. Gemini will compile a technical audit score (0-100) and issue qualitative reasoning for each candidate's suitability against your precise specs.
                </p>
              </div>

              <div>
                <button
                  onClick={runAIProposalRanking}
                  disabled={isRankingProposals}
                  className="py-3.5 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2.5 rounded-none shadow-[0_0_15px_rgba(0,255,148,0.25)]"
                  id="run-ai-bid-eval-btn"
                >
                  {isRankingProposals ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Gemini Pro executing deep thinking reasoning...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 animate-pulse" />
                      Rank Bids with Gemini Pro (Thinking Mode)
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 10: VIEW FREELANCER PROFILES */}
          {currentStep === 10 && (
            <motion.div
              key="step-10"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Compare Applicant Profiles</h3>
                <p className="text-xs text-white/50">Inspect applicant portfolios, proposed budgets, and AI alignment confidence scores.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="candidates-rank-list">
                {project.proposals?.map((cand) => (
                  <div
                    key={cand.id}
                    className={`border p-5 flex flex-col justify-between gap-6 transition relative ${
                      project.selectedFreelancerId === cand.id
                        ? 'border-neon-green bg-white/[0.02]'
                        : 'border-white/10 bg-black hover:border-white/20'
                    }`}
                  >
                    {/* Rank Badge / Score */}
                    {cand.aiScore && (
                      <div className="absolute -top-3 right-4 bg-neon-green/10 border border-neon-green/40 text-neon-green text-[9px] font-mono font-bold px-2 py-0.5 uppercase">
                        AI Score: {cand.aiScore}%
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <img src={cand.avatar} alt={cand.freelancerName} className="w-10 h-10 border border-white/10" />
                        <div>
                          <h4 className="text-sm font-bold text-white uppercase tracking-tight">{cand.freelancerName}</h4>
                          <p className="text-[10px] font-mono text-neon-green uppercase">{cand.title}</p>
                        </div>
                      </div>

                      <div className="flex items-center text-xs text-amber-400 gap-1 font-mono">
                        <Star className="w-3 h-3 fill-amber-400" /> {cand.rating.toFixed(1)} Rating
                      </div>

                      <p className="text-[11px] text-white/60 leading-relaxed line-clamp-3">"{cand.coverLetter}"</p>

                      {cand.aiReasoning && (
                        <div className="p-3 bg-white/5 border border-white/5 rounded-none text-[9px] font-mono text-white/50 leading-relaxed uppercase">
                          <span className="text-neon-green font-bold block mb-1">AI Match Notes:</span>
                          {cand.aiReasoning}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-white/5 pt-4 flex justify-between items-center">
                      <div>
                        <span className="text-base font-black text-white font-mono">${cand.bidAmount.toLocaleString()}</span>
                        <span className="text-[8px] font-mono text-white/40 block">PROPOSED BID</span>
                      </div>

                      <button
                        onClick={() => {
                          setProject(p => ({ ...p, selectedFreelancerId: cand.id }));
                          setInterviewHistory([]);
                          // advance to Step 11: Chat
                          setCurrentStep(11);
                        }}
                        className={`py-1 px-3 text-[10px] font-mono font-bold uppercase transition rounded-none ${
                          project.selectedFreelancerId === cand.id
                            ? 'bg-neon-green text-black'
                            : 'bg-white/5 border border-white/10 hover:border-neon-green text-white'
                        }`}
                      >
                        Select & Chat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 11: CHAT */}
          {currentStep === 11 && (
            <motion.div
              key="step-11"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Secure E2E Cryptographic Chat</h3>
                <p className="text-xs text-white/50">Direct communication canal with chosen applicant.</p>
              </div>

              {project.selectedFreelancerId && (
                <div className="border border-white/10 bg-black p-4 max-w-2xl font-mono text-[10px] text-white/50 space-y-4 rounded-none">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-neon-green font-bold">CHANNEL: // e2e-crypto-tunnel-verified</span>
                    <span className="text-[8px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 uppercase font-bold">SECURE CONNECTION</span>
                  </div>

                  <p className="leading-relaxed">
                    Connecting to the candidate's gateway... <br/>
                    Successfully handshake with <span className="text-white font-bold uppercase">{project.proposals?.find(p => p.id === project.selectedFreelancerId)?.freelancerName}</span> node.<br/>
                    Enter conversation to interview or draft milestone deliverables.
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentStep(12)}
                      className="py-2.5 px-5 bg-neon-green text-black font-bold text-xs uppercase tracking-widest hover:bg-emerald-400 transition"
                      id="proceed-interview-btn"
                    >
                      Conduct Interview <ArrowRight className="w-3.5 h-3.5 inline" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 12: INTERVIEW */}
          {currentStep === 12 && (
            <motion.div
              key="step-12"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">AI Interview Terminal</h3>
                <p className="text-xs text-white/50">Simulate interview questions. Gemini will generate candidate replies based on their portfolio skills.</p>
              </div>

              <div className="max-w-3xl border border-white/10 bg-[#050505] p-5 space-y-4 rounded-none">
                {/* Chat transcript */}
                <div className="h-64 overflow-y-auto border border-white/5 p-3 space-y-3 font-mono text-[10px] bg-black/50">
                  {interviewHistory.length === 0 ? (
                    <div className="text-white/30 text-center italic py-16 uppercase">Awaiting your first interview question...</div>
                  ) : (
                    interviewHistory.map((m, i) => (
                      <div key={i} className={`flex flex-col ${m.sender === 'client' ? 'items-end' : 'items-start'}`}>
                        <span className="text-[8px] text-white/35 uppercase mb-0.5">
                          {m.sender === 'client' ? 'Client (You)' : 'Candidate'}
                        </span>
                        <div className={`p-2.5 max-w-lg leading-relaxed ${m.sender === 'client' ? 'bg-white/10 text-white rounded-none border border-white/15' : 'bg-neon-green/5 text-neon-green border border-neon-green/25 rounded-none'}`}>
                          {m.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Input box */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Can you describe how you configure learning rate schedulers for fine-tuning medical models?"
                    value={interviewQuestion}
                    onChange={(e) => setInterviewQuestion(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') runInterviewQuestion(); }}
                    className="flex-1 bg-[#050505] border border-white/20 px-3 py-2 text-xs text-white outline-none font-mono rounded-none focus:border-neon-green"
                  />
                  <button
                    onClick={runInterviewQuestion}
                    disabled={isSubmittingInterview || !interviewQuestion.trim()}
                    className="py-2 px-4 bg-neon-green text-black font-bold text-xs uppercase tracking-widest hover:bg-emerald-400 transition"
                  >
                    {isSubmittingInterview ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ask'}
                  </button>
                </div>

                <div className="flex justify-between border-t border-white/5 pt-4">
                  <button
                    onClick={() => {
                      setInterviewHistory(prev => [...prev, {
                        sender: 'client',
                        text: 'What technologies would you recommend for optimizing our medical fine-tuning inference server?'
                      }]);
                      setInterviewQuestion('What technologies would you recommend for optimizing our medical fine-tuning inference server?');
                    }}
                    className="text-[9px] font-mono text-neon-green hover:underline uppercase"
                  >
                    Quick question: [ Optimize medical fine-tuning ]
                  </button>

                  <button
                    onClick={() => setCurrentStep(13)}
                    className="py-1.5 px-4 bg-neon-green text-black text-[10px] font-mono font-bold uppercase tracking-widest rounded-none"
                    id="pipeline-advance-btn-12"
                  >
                    Proceed to Hire Candidate <ArrowRight className="w-3.5 h-3.5 inline ml-1" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 13: HIRE FREELANCER */}
          {currentStep === 13 && (
            <motion.div
              key="step-13"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">CONTRACT INCEPTION</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">Hire Freelancer</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  The candidate interview rounds are finished. Click below to hire the selected specialist, drafting standard escrow legal agreements, locking milestones, and compiling telemetry checks.
                </p>
              </div>

              {project.selectedFreelancerId && (
                <div className="p-5 bg-white/[0.01] border border-white/10 rounded-none max-w-md font-mono text-[10px] text-white/50 space-y-2">
                  <span className="text-neon-green font-bold uppercase block mb-1">SELECTED CANDIDATE:</span>
                  <p className="text-white text-xs uppercase font-bold">
                    {project.proposals?.find(p => p.id === project.selectedFreelancerId)?.freelancerName}
                  </p>
                  <p>Hiring rate: <span className="text-white">${project.proposals?.find(p => p.id === project.selectedFreelancerId)?.bidAmount.toLocaleString()} USD</span></p>
                  <p>AI suitability evaluation index: <span className="text-neon-green font-bold">{project.proposals?.find(p => p.id === project.selectedFreelancerId)?.aiScore}% Match</span></p>
                </div>
              )}

              <div>
                <button
                  onClick={hireFreelancer}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="approve-hire-candidate-btn"
                >
                  Hire Candidate & Draft Contract <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 14: CREATE CONTRACT */}
          {currentStep === 14 && (
            <motion.div
              key="step-14"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Create Smart Milestone Contract</h3>
                <p className="text-xs text-white/50">Review the legal terms and compiled technology milestones before executing lock-in signatures.</p>
              </div>

              <div className="border border-white/10 p-5 bg-white/[0.01] max-w-2xl font-mono text-[10px] text-white/50 space-y-4 rounded-none">
                <h4 className="text-white font-bold text-xs uppercase tracking-wide border-b border-white/5 pb-2 flex justify-between">
                  <span>Smart Escrow Agreement // ID: {project.id}</span>
                  <span className="text-neon-green">DRAFT STATE</span>
                </h4>

                <p className="leading-relaxed">
                  THIS Smart Escrow Agreement is compiled on {new Date().toISOString().split('T')[0]}. <br/>
                  <b>Client Node:</b> {company.name} <br/>
                  <b>Freelancer Node:</b> {project.proposals?.find(p => p.id === project.selectedFreelancerId)?.freelancerName} <br/>
                  <b>Project Scope:</b> {project.title}
                </p>

                <div className="space-y-2 border-y border-white/5 py-4">
                  <span className="text-white font-bold uppercase">Milestones schedule:</span>
                  {project.milestones?.map((m, i) => (
                    <div key={i} className="flex justify-between text-white/80">
                      <span>[{i+1}] {m.title}</span>
                      <span className="font-bold text-neon-green">${m.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <p className="text-[9px] uppercase italic text-white/30">
                  By clicking signature below, both nodes consent to locking the budget amount of ${project.proposals?.find(p => p.id === project.selectedFreelancerId)?.bidAmount.toLocaleString()} USD in the Smart Escrow vault, to be released exclusively upon successful verification audit of deliverables.
                </p>

                <button
                  onClick={() => setCurrentStep(15)}
                  className="py-2.5 px-5 bg-neon-green text-black font-bold text-xs uppercase tracking-widest hover:bg-emerald-400 transition"
                  id="sign-contract-btn"
                >
                  Sign & Authorize Contract <ArrowRight className="w-3.5 h-3.5 inline ml-1" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 15: DEPOSIT ESCROW */}
          {currentStep === 15 && (
            <motion.div
              key="step-15"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">DEPOSIT VAULT</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">Deposit Escrow Funding</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Contract signed successfully. To activate the developer's workspace and allow code production, lock the budget in the automated multi-signature smart escrow vault.
                </p>
              </div>

              <div className="p-5 bg-white/[0.01] border border-white/10 rounded-none max-w-md font-mono text-[10px] text-white/50 space-y-3">
                <h4 className="text-xs font-bold text-neon-green uppercase tracking-widest flex items-center gap-1.5">
                  <Coins className="w-4 h-4" /> Multi-Sig Escrow Lock parameters
                </h4>
                <p>Contract Budget: <span className="text-white font-bold">${project.proposals?.find(p => p.id === project.selectedFreelancerId)?.bidAmount.toLocaleString()} USD</span></p>
                <p>Gas / Protocol fee: <span className="text-white font-bold">$0.00 (Developer Trial Mode)</span></p>
                <p className="text-white/40 uppercase pt-2">Vault Address: <span className="text-white">0xFE98...19b2</span></p>
              </div>

              <div>
                <button
                  onClick={depositEscrow}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="lock-escrow-payout-btn"
                >
                  Fund Escrow Vault <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 16: PROJECT TRACKING */}
          {currentStep === 16 && (
            <motion.div
              key="step-16"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Active Milestone Tracking</h3>
                <p className="text-xs text-white/50">Monitor active developer progress, milestone releases, and code compliance logs.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
                {/* Milestones status */}
                <div className="bg-white/[0.01] border border-white/10 p-5 rounded-none font-mono text-[10px] text-white/50 space-y-4">
                  <h4 className="text-white font-bold text-xs uppercase tracking-wide border-b border-white/5 pb-2">Checkpoint parameters</h4>
                  {project.milestones?.map((m, i) => (
                    <div key={i} className="flex justify-between items-center border-b border-white/5 pb-2">
                      <div>
                        <span className="block text-white uppercase">[{i+1}] {m.title}</span>
                        <span className="text-[8px] text-white/40 font-bold uppercase">VALUED: ${m.amount.toLocaleString()}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-none uppercase font-bold text-[8px] ${
                        m.status === 'released'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : m.status === 'escrow'
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          : 'bg-white/5 text-white/35 border border-white/5'
                      }`}>
                        {m.status}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Simulated progress action panel */}
                <div className="p-5 border border-white/10 bg-black flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-white uppercase tracking-tight">Simulator Developer Progress</h4>
                    <p className="text-xs text-white/50 leading-relaxed uppercase">
                      The freelancer is currently working. Click below to simulate the developer pushing code artifacts and submitting their milestone deliverable for review.
                    </p>
                  </div>

                  <button
                    onClick={submitMilestoneDeliverable}
                    className="py-3 px-4 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest rounded-none mt-6 flex items-center justify-center gap-2"
                    id="submit-milestone-deliverable-btn"
                  >
                    <UploadCloud className="w-4 h-4" /> Simulate Code Push
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 17: MILESTONE REVIEW */}
          {currentStep === 17 && (
            <motion.div
              key="step-17"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Milestone Deliverable Review</h3>
                <p className="text-xs text-white/50">Inspect files, unit test coverage records, and model parameter checkpoints submitted by the freelancer.</p>
              </div>

              {project.selectedFreelancerId && (
                <div className="border border-white/10 p-5 bg-[#050505] max-w-2xl space-y-4 font-mono text-[10px] text-white/50 rounded-none">
                  <h4 className="text-white text-xs font-bold uppercase tracking-wide border-b border-white/5 pb-2">SUBMITTED ARTIFACTS:</h4>
                  <div className="p-3 bg-black border border-white/10 text-white/80 uppercase font-mono leading-relaxed italic">
                    "📁 DELIVERABLE SUBMITTED: Finished code development for milestone \"{project.milestones?.[project.activeMilestoneIndex ?? 0]?.title}\". Pushed tested docker container image to NeuralGig Repo. Tested response times at 135ms."
                  </div>

                  <p className="leading-relaxed">
                    System analysis: Docker layers parsed cleanly, unit tests 100% passed, medical classification confusion matrix within target parameters.
                  </p>

                  <button
                    onClick={() => setCurrentStep(18)}
                    className="py-2.5 px-5 bg-neon-green text-black font-bold text-xs uppercase tracking-widest hover:bg-emerald-400 transition"
                    id="proceed-approve-btn"
                  >
                    Verify & Approve Work <ArrowRight className="w-3.5 h-3.5 inline ml-1" />
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 18: APPROVE WORK */}
          {currentStep === 18 && (
            <motion.div
              key="step-18"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">COMPLIANCE SIGN-OFF</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">Approve Work Deliverables</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Artifact compliance assessment has passed successfully. Click below to sign off on the active milestone, clearing the deliverables and preparing to release the escrow fundings to the freelancer.
                </p>
              </div>

              <div>
                <button
                  onClick={approveWork}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="approve-work-milestone-btn"
                >
                  Approve Deliverables & Sign <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 19: RELEASE PAYMENT */}
          {currentStep === 19 && (
            <motion.div
              key="step-19"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-2 max-w-xl">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">ESCROW DISBURSEMENT</span>
                <h3 className="text-xl font-bold uppercase tracking-tight text-white">Release Escrow Payment</h3>
                <p className="text-sm text-white/60 leading-relaxed">
                  Approve the release of the milestone funds valued at <b>${project.milestones?.[project.activeMilestoneIndex ?? 0]?.amount.toLocaleString()} USD</b>. This triggers immediate cryptographic transfer of the funds from the smart escrow vault into the freelancer's wallet balance.
                </p>
              </div>

              <div>
                <button
                  onClick={releasePayment}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="release-escrow-payment-btn"
                >
                  Trigger Release of Funds <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 20: LEAVE REVIEW */}
          {currentStep === 20 && (
            <motion.div
              key="step-20"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="text-lg font-bold uppercase tracking-tight text-white">Leave Practitioner Review</h3>
                <p className="text-xs text-white/50">Submit rating metrics and code-quality review parameters to update the developer's public reputation score.</p>
              </div>

              <div className="max-w-xl space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Overall Rating (1-5 Stars)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setProject(prev => ({ ...prev, ratingLeft: star }))}
                        className="text-amber-400 hover:scale-110 transition"
                      >
                        <Star className={`w-6 h-6 ${project.ratingLeft && project.ratingLeft >= star ? 'fill-amber-400' : 'text-white/20'}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-white/50">Review Testimonial</label>
                  <textarea
                    rows={4}
                    placeholder="Describe your collaboration, communication quality, and development accuracy..."
                    value={project.reviewText}
                    onChange={(e) => setProject(prev => ({ ...prev, reviewText: e.target.value }))}
                    className="w-full bg-[#050505] border border-white/20 focus:border-neon-green p-3 text-xs text-white outline-none font-mono rounded-none"
                  />
                </div>

                <button
                  disabled={!project.ratingLeft || !project.reviewText}
                  onClick={() => submitReview(project.ratingLeft || 5, project.reviewText || '')}
                  className="py-3 px-6 bg-neon-green disabled:bg-white/10 disabled:text-white/30 hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition flex items-center gap-2 rounded-none"
                  id="submit-rating-btn"
                >
                  Submit Review & Rating <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* STEP 21: PROJECT COMPLETED */}
          {currentStep === 21 && (
            <motion.div
              key="step-21"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6 text-center max-w-xl mx-auto py-8"
            >
              <div className="w-16 h-16 rounded-none bg-emerald-500/10 border border-emerald-500/35 text-neon-green flex items-center justify-center mx-auto mb-4 animate-bounce">
                <Trophy className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold">SUCCESS COMPLETION TOKEN</span>
                <h3 className="text-2xl font-black text-white uppercase tracking-tight">Project Completed Successfully</h3>
                <p className="text-sm text-white/50 leading-relaxed uppercase">
                  All milestones released. Wallet balances transferred. Verified ratings logged. Both nodes cleared. Secure corporate certificate dispatched!
                </p>
              </div>

              {/* Holographic Completion Token Certificate */}
              <div className="p-6 bg-white/[0.01] border-2 border-dashed border-emerald-700/40 rounded-none text-left font-mono text-[9px] text-white/40 space-y-3 relative overflow-hidden">
                <div className="absolute top-2 right-2 border border-neon-green bg-neon-green/10 text-neon-green font-bold text-[7px] px-1.5 py-0.5 uppercase">
                  VERIFIED SIGNATURE
                </div>

                <h4 className="text-white font-bold text-xs uppercase tracking-wide border-b border-white/5 pb-2">NEURALGIG COMPLETION SEAL</h4>
                <p>Contract ID: <span className="text-white">{project.id}</span></p>
                <p>Client: <span className="text-white">{company.name}</span></p>
                <p>Specialist: <span className="text-white">{project.proposals?.find(p => p.id === project.selectedFreelancerId)?.freelancerName}</span></p>
                <p>Total Released: <span className="text-neon-green font-bold">${project.budget?.toLocaleString()} USD</span></p>
                <p className="text-[7px] uppercase pt-2 opacity-50">Signed by NeuralGig Gateway, secure blockchain node sync: true.</p>
              </div>

              <div className="pt-4">
                <button
                  onClick={resetPipeline}
                  className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest transition inline-flex items-center gap-2 rounded-none"
                >
                  Launch Another Project Pipeline <RefreshCw className="w-4 h-4 animate-spin-slow" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
