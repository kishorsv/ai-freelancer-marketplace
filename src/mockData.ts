import { Job, Application, Contract, ChatMessage, EnterpriseTeamMember } from './types';

export const INITIAL_JOBS: Job[] = [
  {
    id: 'job-1',
    title: 'Fine-Tune LLaMA-3.1-70B with QLoRA on Legal Contracts',
    description: 'We are seeking an expert LLM engineer to fine-tune LLaMA-3.1-70B on a specialized dataset of proprietary commercial contracts. The goal is to build an legal-assistant model that can draft custom clauses and check for compliance with high precision.\n\nRequirements:\n- Proficient in Hugging Face PEFT, TRL, and DeepSpeed\n- Experience with high-memory GPU setups (A100/H100)\n- Strong knowledge of evaluation benchmarks (MMLU, custom legal metrics)\n- Deliverables include a robust model adapter, evaluation report, and local vLLM serving script.',
    budget: 7500,
    budgetType: 'fixed',
    duration: '1 Month',
    category: 'Generative AI',
    skills: ['LLM Fine-Tuning', 'Hugging Face', 'PyTorch', 'QLoRA', 'vLLM'],
    postedBy: 'Alex Chen',
    companyName: 'LexisAI Solutions',
    postedDate: '2026-07-14',
    level: 'Expert',
    applicationsCount: 4,
    status: 'open'
  },
  {
    id: 'job-2',
    title: 'Build Autonomous Multi-Agent Customer Support System',
    description: 'Looking for an AI Workflow Developer to construct a multi-agent system using LangGraph and Claude 3.5 Sonnet. The agents will handle tier-1 and tier-2 customer support inquiries, coordinate with inventory databases, trigger shipping refunds, and escalate to humans when sentiment drops.\n\nMust include:\n- State machine workflows with cyclic routing\n- Human-in-the-loop approval gates for financial transfers\n- Vector database grounding using Pinecone\n- Comprehensive tracer logging via LangSmith.',
    budget: 85,
    budgetType: 'hourly',
    duration: '2-3 Months',
    category: 'Agentic AI',
    skills: ['LangGraph', 'Claude 3.5 Sonnet', 'Agentic Workflows', 'Pinecone', 'LangSmith'],
    postedBy: 'Sarah Jenkins',
    companyName: 'NextFlow Logistics',
    postedDate: '2026-07-13',
    level: 'Expert',
    applicationsCount: 7,
    status: 'open'
  },
  {
    id: 'job-3',
    title: 'Vision Transformer (ViT) Pipeline for Medical Scan Classification',
    description: 'We are developing a cloud-based diagnostic assistant. We need a Computer Vision scientist to optimize and retrain a Vision Transformer (ViT) model on a high-resolution chest X-ray dataset.\n\nDeliverables:\n- Dataset preprocessing and augmentation scripts\n- PyTorch training pipeline with TensorBoard logging\n- Model quantization (INT8) for edge-deployment compatibility\n- ONNX runtime integration helper.',
    budget: 5200,
    budgetType: 'fixed',
    duration: '1-2 Months',
    category: 'Computer Vision',
    skills: ['Computer Vision', 'PyTorch', 'Vision Transformers (ViT)', 'ONNX', 'Data Augmentation'],
    postedBy: 'Dr. Evelyn Carter',
    companyName: 'SanoMed Diagnostics',
    postedDate: '2026-07-12',
    level: 'Expert',
    applicationsCount: 3,
    status: 'open'
  },
  {
    id: 'job-4',
    title: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
    description: 'Our enterprise documentation search is suffering from poor context retrieval. We need an NLP expert to rebuild our Retrieval-Augmented Generation (RAG) backend.\n\nWork includes:\n- Transitioning from fixed-size chunking to layout-aware and semantic chunking\n- Setting up hybrid search (BM25 sparse + Dense vector embedding via Qdrant)\n- Integrating Cohere Rerank v3 to filter context windows\n- Benchmarking accuracy using Ragas.',
    budget: 4000,
    budgetType: 'fixed',
    duration: '3 Weeks',
    category: 'NLP',
    skills: ['RAG', 'Qdrant', 'NLP', 'Cohere Rerank', 'Ragas'],
    postedBy: 'Marcus Vance',
    companyName: 'OmniDoc Corp',
    postedDate: '2026-07-10',
    level: 'Intermediate',
    applicationsCount: 9,
    status: 'open'
  },
  {
    id: 'job-5',
    title: 'Deploy and Scale LLM Inference with Triton and Kubernetes',
    description: 'We have a stable custom LLM but need help moving it from a single server to an elastic cluster. Looking for an MLOps / DevOps specialist to containerize and deploy our models with high throughput and low latency.\n\nTasks:\n- Configure Triton Inference Server with TensorRT-LLM engine backend\n- Package the setup in Helm charts and deploy onto Google Kubernetes Engine (GKE)\n- Implement horizontal pod autoscaling based on GPU duty cycle (using Prometheus metrics)\n- Enable caching mechanisms for frequent prompt patterns.',
    budget: 95,
    budgetType: 'hourly',
    duration: '1-2 Months',
    category: 'MLOps',
    skills: ['MLOps', 'Triton Inference Server', 'Kubernetes', 'TensorRT-LLM', 'GKE'],
    postedBy: 'Liam Henderson',
    companyName: 'Nebula.ai',
    postedDate: '2026-07-08',
    level: 'Expert',
    applicationsCount: 5,
    status: 'open'
  }
];

export const INITIAL_APPLICATIONS: Application[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    jobTitle: 'Fine-Tune LLaMA-3.1-70B with QLoRA on Legal Contracts',
    freelancerId: 'free-1',
    freelancerName: 'Niels Bohr',
    freelancerTitle: 'Principal AI & LLM Engineer',
    freelancerRating: 4.9,
    freelancerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bidAmount: 7000,
    coverLetter: 'Hello Alex, I have extensive experience in fine-tuning massive models (including LLaMA-3-70B and Mixtral-8x22B) using Hugging Face pipelines with QLoRA/LoRA adapters. In my previous contract, I built a highly robust contract-analyzer adapter that improved compliance checking speed by 40%. I can set up a deep speed configuration that minimizes GPU memory consumption while preserving context. Looking forward to discussing this project!',
    status: 'pending',
    date: '2026-07-15'
  },
  {
    id: 'app-2',
    jobId: 'job-2',
    jobTitle: 'Build Autonomous Multi-Agent Customer Support System',
    freelancerId: 'free-2',
    freelancerName: 'Ada Lovelace',
    freelancerTitle: 'Agentic Workflows Architect',
    freelancerRating: 5.0,
    freelancerAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    bidAmount: 90,
    coverLetter: 'Hi Sarah, Agentic workflows are my primary specialty. I have built three multi-agent systems using LangGraph over the last year, integrating complex cycles, state retention, and database schemas. I also configure human-in-the-loop actions specifically for financial payouts and email drafting gates. I am highly familiar with Pinecone for dense memory indexing and LangSmith for tracing telemetry and performance evaluation. Let me know if you would like a brief demo of my previous support agent!',
    status: 'interviewing',
    date: '2026-07-14'
  }
];

export const INITIAL_CONTRACTS: Contract[] = [
  {
    id: 'contract-1',
    jobId: 'job-4',
    jobTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
    clientId: 'client-omnidoc',
    clientName: 'OmniDoc Corp (Marcus Vance)',
    freelancerId: 'free-me',
    freelancerName: 'You (AI Specialist)',
    budget: 4000,
    status: 'active',
    milestones: [
      { id: 'm-1', title: 'Milestone 1: Semantic Chunking and Database Setup', amount: 1500, status: 'released' },
      { id: 'm-2', title: 'Milestone 2: Hybrid Search with Cohere Reranking', amount: 1500, status: 'escrow' },
      { id: 'm-3', title: 'Milestone 3: Final Benchmarks & Production Release', amount: 1000, status: 'pending' }
    ],
    deliverablesSubmitted: ['Semantic Chunking scripts', 'Qdrant collection blueprint'],
    createdDate: '2026-07-10'
  }
];

export const INITIAL_TEAM_MEMBERS: EnterpriseTeamMember[] = [
  { id: 'tm-1', name: 'Sophia Martinez', role: 'Head of AI Integration', email: 'sophia@enterprise.com', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100' },
  { id: 'tm-2', name: 'Richard Kim', role: 'Chief Compliance Officer', email: 'richard@enterprise.com', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100' },
  { id: 'tm-3', name: 'Emily Watson', role: 'Lead ML Platform Engineer', email: 'emily@enterprise.com', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' }
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    channelId: 'chat-alex',
    senderId: 'client-alex',
    senderName: 'Alex Chen (LexisAI)',
    text: 'Hello! Thanks for applying to the LLaMA fine-tuning project. Have you worked with legal datasets before?',
    timestamp: '2026-07-15T03:12:00Z'
  },
  {
    id: 'msg-2',
    channelId: 'chat-alex',
    senderId: 'free-me',
    senderName: 'You (AI Specialist)',
    text: 'Hi Alex! Yes, I have. In my previous role, I fine-tuned LLaMA-2-13B specifically for drafting indemnification clauses and NDA evaluations.',
    timestamp: '2026-07-15T03:15:00Z'
  },
  {
    id: 'msg-3',
    channelId: 'chat-alex',
    senderId: 'client-alex',
    senderName: 'Alex Chen (LexisAI)',
    text: 'Excellent, that fits our requirements perfectly. Do you have access to H100s for training, or do you need us to provision compute resources?',
    timestamp: '2026-07-15T03:17:00Z'
  },
  {
    id: 'msg-4',
    channelId: 'chat-sarah',
    senderId: 'client-sarah',
    senderName: 'Sarah Jenkins (NextFlow)',
    text: 'Hi Ada, we loved your proposal for the LangGraph Support System. When are you available for a technical discussion?',
    timestamp: '2026-07-14T10:45:00Z'
  }
];

// LocalStorage helpers to simulate a persistent database
export function getSavedData<T>(key: string, defaultValue: T): T {
  try {
    const data = localStorage.getItem(`ai_marketplace_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  } catch (e) {
    console.error('Error reading localStorage', e);
    return defaultValue;
  }
}

export function saveData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`ai_marketplace_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('Error writing localStorage', e);
  }
}
