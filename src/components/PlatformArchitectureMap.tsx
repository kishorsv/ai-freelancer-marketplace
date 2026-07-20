import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Users,
  Server,
  Database,
  Cpu,
  Activity,
  CheckCircle,
  Network,
  GitBranch,
  Terminal,
  Zap,
  Globe,
  Lock,
  Play,
  RotateCw,
  Sparkles,
  Info,
  Layers,
  HardDrive,
  Search,
  Key,
  ChevronRight
} from 'lucide-react';

interface TechNode {
  id: string;
  name: string;
  category: 'users' | 'frontend' | 'gateway' | 'services' | 'aigateway' | 'databases' | 'infra';
  description: string;
  status: 'operational' | 'busy' | 'testing';
  latency?: string;
  details: {
    techStack: string;
    endpointCount?: number;
    activeModels?: string[];
    currentLoad?: string;
    throughput?: string;
  };
}

interface DBTableColumn {
  name: string;
  type: string;
  key?: 'PK' | 'FK' | 'UNIQUE';
  references?: string;
}

interface DBTable {
  name: string;
  description: string;
  columns: DBTableColumn[];
}

const databaseTables: DBTable[] = [
  {
    name: 'User',
    description: 'Core credentials and authentication records governing platform ingress and login logs.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'email', type: 'VARCHAR(255)', key: 'UNIQUE' },
      { name: 'password_hash', type: 'VARCHAR(512)' },
      { name: 'created_at', type: 'TIMESTAMP' },
      { name: 'role', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Freelancer',
    description: 'Freelancer developer profiles and active workspace specifications.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'billing_rate', type: 'DECIMAL(10,2)' },
      { name: 'hourly_rate', type: 'DECIMAL(10,2)' },
      { name: 'verified_badge', type: 'BOOLEAN' }
    ]
  },
  {
    name: 'Client',
    description: 'Employer profiles managing active job board allocations.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'organization_name', type: 'VARCHAR(255)' },
      { name: 'budget_spent', type: 'DECIMAL(15,2)' }
    ]
  },
  {
    name: 'Admin',
    description: 'System regulatory operators managing support escalations and compliance audits.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'permission_level', type: 'INTEGER' }
    ]
  },
  {
    name: 'Company',
    description: 'Registered businesses and corporate hiring brands.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'client_id', type: 'UUID', key: 'FK', references: 'Client.id' },
      { name: 'legal_name', type: 'VARCHAR(255)' },
      { name: 'tax_id', type: 'VARCHAR(100)' }
    ]
  },
  {
    name: 'Skills',
    description: 'Dynamic capability tags used by matching microservices algorithms.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'name', type: 'VARCHAR(100)', key: 'UNIQUE' },
      { name: 'skill_type', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Portfolio',
    description: 'Freelancer developer uploaded project and showcase portfolio records.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'freelancer_id', type: 'UUID', key: 'FK', references: 'Freelancer.id' },
      { name: 'title', type: 'VARCHAR(255)' },
      { name: 'url', type: 'VARCHAR(512)' },
      { name: 'description', type: 'TEXT' }
    ]
  },
  {
    name: 'Resume',
    description: 'Parsed CV and profile resume information indexed for AI matching evaluations.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'freelancer_id', type: 'UUID', key: 'FK', references: 'Freelancer.id' },
      { name: 'parsed_text', type: 'TEXT' },
      { name: 'gcs_path', type: 'VARCHAR(512)' }
    ]
  },
  {
    name: 'Projects',
    description: 'Hiring contracts posted on active system boards.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'client_id', type: 'UUID', key: 'FK', references: 'Client.id' },
      { name: 'title', type: 'VARCHAR(255)' },
      { name: 'description', type: 'TEXT' },
      { name: 'category_id', type: 'UUID', key: 'FK', references: 'Categories.id' },
      { name: 'budget', type: 'DECIMAL(12,2)' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Categories',
    description: 'Hierarchical marketplace service classification tags.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'name', type: 'VARCHAR(100)', key: 'UNIQUE' },
      { name: 'parent_id', type: 'UUID', key: 'FK', references: 'Categories.id' }
    ]
  },
  {
    name: 'Proposal',
    description: 'Freelancer applications and pricing bids filed against active projects.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'project_id', type: 'UUID', key: 'FK', references: 'Projects.id' },
      { name: 'freelancer_id', type: 'UUID', key: 'FK', references: 'Freelancer.id' },
      { name: 'cover_letter', type: 'TEXT' },
      { name: 'bid_amount', type: 'DECIMAL(12,2)' }
    ]
  },
  {
    name: 'Contracts',
    description: 'Bespoke hiring contracts binding clients and freelancers.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'project_id', type: 'UUID', key: 'FK', references: 'Projects.id' },
      { name: 'client_id', type: 'UUID', key: 'FK', references: 'Client.id' },
      { name: 'freelancer_id', type: 'UUID', key: 'FK', references: 'Freelancer.id' },
      { name: 'terms', type: 'TEXT' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Milestones',
    description: 'Contract workflow steps linking specific deliverable amounts.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'contract_id', type: 'UUID', key: 'FK', references: 'Contracts.id' },
      { name: 'title', type: 'VARCHAR(255)' },
      { name: 'amount', type: 'DECIMAL(12,2)' },
      { name: 'due_date', type: 'TIMESTAMP' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Messages',
    description: 'Encrypted direct messenger log files synchronized via socket channels.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'sender_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'receiver_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'content', type: 'TEXT' },
      { name: 'read_at', type: 'TIMESTAMP' }
    ]
  },
  {
    name: 'Meetings',
    description: 'Platform video workspace call slots and calendar logs.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'project_id', type: 'UUID', key: 'FK', references: 'Projects.id' },
      { name: 'host_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'guest_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'schedule_time', type: 'TIMESTAMP' },
      { name: 'meeting_link', type: 'VARCHAR(512)' }
    ]
  },
  {
    name: 'Notifications',
    description: 'Real-time alert queues pushing live activity updates to users.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'message', type: 'TEXT' },
      { name: 'is_read', type: 'BOOLEAN' },
      { name: 'notification_type', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Payments',
    description: 'Invoices confirming external credit/debit transaction collections.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'milestone_id', type: 'UUID', key: 'FK', references: 'Milestones.id' },
      { name: 'transaction_id', type: 'VARCHAR(255)' },
      { name: 'method', type: 'VARCHAR(50)' },
      { name: 'amount', type: 'DECIMAL(12,2)' }
    ]
  },
  {
    name: 'Escrow',
    description: 'Secure platform escrow accounts isolating deposited project budget funds.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'contract_id', type: 'UUID', key: 'FK', references: 'Contracts.id' },
      { name: 'held_amount', type: 'DECIMAL(15,2)' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Wallet',
    description: 'Virtual ledger tracking immediate user wallet balances and currencies.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'balance', type: 'DECIMAL(15,2)' },
      { name: 'currency', type: 'VARCHAR(10)' }
    ]
  },
  {
    name: 'Transactions',
    description: 'Double-entry cash flow ledgers securing absolute system accountability.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'wallet_id', type: 'UUID', key: 'FK', references: 'Wallet.id' },
      { name: 'type', type: 'VARCHAR(50)' },
      { name: 'amount', type: 'DECIMAL(15,2)' },
      { name: 'reference_id', type: 'UUID' }
    ]
  },
  {
    name: 'Reviews',
    description: 'Double-blind rating and feedback registers generated post project completion.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'contract_id', type: 'UUID', key: 'FK', references: 'Contracts.id' },
      { name: 'reviewer_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'reviewee_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'rating', type: 'INTEGER' },
      { name: 'comments', type: 'TEXT' }
    ]
  },
  {
    name: 'Reports',
    description: 'Tax certificates and analytical document sheets produced by administrators.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'report_type', type: 'VARCHAR(50)' },
      { name: 'gcs_file_path', type: 'VARCHAR(512)' },
      { name: 'generated_at', type: 'TIMESTAMP' }
    ]
  },
  {
    name: 'AI History',
    description: 'Detailed traces cataloging cognitive Gemini matching requests details.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'model_name', type: 'VARCHAR(100)' },
      { name: 'prompt_tokens', type: 'INTEGER' },
      { name: 'status', type: 'VARCHAR(50)' }
    ]
  },
  {
    name: 'Search History',
    description: 'Anonymized string traces cataloging user query histories.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'query', type: 'VARCHAR(512)' },
      { name: 'timestamp', type: 'TIMESTAMP' }
    ]
  },
  {
    name: 'Login History',
    description: 'System security audit trials logging geographical login coordinates.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'ip_address', type: 'VARCHAR(100)' },
      { name: 'device_info', type: 'VARCHAR(255)' },
      { name: 'timestamp', type: 'TIMESTAMP' }
    ]
  },
  {
    name: 'Audit Logs',
    description: 'Cryptographically protected admin bypass and regulatory actions logs.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'admin_id', type: 'UUID', key: 'FK', references: 'Admin.id' },
      { name: 'action_taken', type: 'VARCHAR(255)' },
      { name: 'target_id', type: 'UUID' },
      { name: 'timestamp', type: 'TIMESTAMP' }
    ]
  },
  {
    name: 'Settings',
    description: 'System-wide client/freelancer dashboard customized profiles and notification toggles.',
    columns: [
      { name: 'id', type: 'UUID', key: 'PK' },
      { name: 'user_id', type: 'UUID', key: 'FK', references: 'User.id' },
      { name: 'notify_emails', type: 'BOOLEAN' },
      { name: 'notifications_enabled', type: 'BOOLEAN' },
      { name: 'theme', type: 'VARCHAR(50)' }
    ]
  }
];

const tableGroups = [
  {
    name: 'Identity & Profiles',
    tables: ['User', 'Freelancer', 'Client', 'Admin', 'Company']
  },
  {
    name: 'Core Market & Hiring',
    tables: ['Skills', 'Portfolio', 'Resume', 'Projects', 'Categories', 'Proposal', 'Contracts']
  },
  {
    name: 'Workspace & Deliverables',
    tables: ['Milestones', 'Messages', 'Meetings', 'Notifications', 'Reviews']
  },
  {
    name: 'Escrow & Wallet',
    tables: ['Payments', 'Escrow', 'Wallet', 'Transactions']
  },
  {
    name: 'Reporting & Security Logs',
    tables: ['Reports', 'AI History', 'Search History', 'Login History', 'Audit Logs', 'Settings']
  }
];

export interface AIPipelineStep {
  id: string;
  name: string;
  description: string;
  activeModel: string;
  status: 'idle' | 'processing' | 'verified';
  telemetry: string;
}

export const aiPipelineSteps: AIPipelineStep[] = [
  {
    id: 'api-gateway',
    name: 'API Gateway',
    description: 'Intercepts client calls, decodes and validates access tokens, and enforces rate limit parameters.',
    activeModel: 'Express Gateway Proxy',
    status: 'idle',
    telemetry: 'Rate: 15k req/min | CORS Enabled | Auth verified'
  },
  {
    id: 'prompt-builder',
    name: 'Prompt Builder',
    description: 'Ingests user requirements and structures them into system cognitive prompts and strict templates.',
    activeModel: 'Dynamic Semantic Templater',
    status: 'idle',
    telemetry: 'JSON schema matching | System templates loaded'
  },
  {
    id: 'ai-model',
    name: 'AI Model',
    description: 'Spawns the cognitive request using high-reasoning Gemini models to establish candidate matching profiles.',
    activeModel: 'gemini-3.1-pro-preview',
    status: 'idle',
    telemetry: 'ThinkingLevel.HIGH | Max tokens: 8,192'
  },
  {
    id: 'knowledge-base',
    name: 'Knowledge Base',
    description: 'Merges external compliance specifications, standard contracts, and template contexts.',
    activeModel: 'Document Context Chunking',
    status: 'idle',
    telemetry: '14 PDF files referenced | Grounding active'
  },
  {
    id: 'vector-db',
    name: 'Vector Database',
    description: 'Runs vector math matching queries against portfolio and resume embeddings with cosine similarity checks.',
    activeModel: 'Qdrant distributed HNSW index',
    status: 'idle',
    telemetry: 'Cosine matching threshold: >0.82 | Latency: 11ms'
  },
  {
    id: 'ai-processing',
    name: 'AI Processing',
    description: 'Synthesizes logical candidate fits, weights skills tags, and compiles structured matching summaries.',
    activeModel: 'Deep Reasoning Loop Engine',
    status: 'idle',
    telemetry: 'Iterative reasoning active | Staggered validation'
  },
  {
    id: 'quality-check',
    name: 'Quality Check',
    description: 'Validates structure formats, runs security filters, and ensures zero leakage or injection.',
    activeModel: 'Guardrails Evaluation Suite',
    status: 'idle',
    telemetry: 'Zero prompt-injection detected | JSON schema validated'
  },
  {
    id: 'response',
    name: 'Response',
    description: 'Streams final results back to the frontend in standard Markdown and structured match percentages.',
    activeModel: 'Server-Sent Events (SSE) Stream',
    status: 'idle',
    telemetry: 'Stream bandwidth: 120kb/s | Latency: 42ms'
  },
  {
    id: 'database-storage',
    name: 'Database Storage',
    description: 'Commits prompt logs, match analytics, transaction records, and audit events to durable databases.',
    activeModel: 'PostgreSQL 16 & MongoDB Atlas',
    status: 'idle',
    telemetry: 'ACID transaction verified | Log index synchronized'
  }
];

export default function PlatformArchitectureMap() {
  const [selectedNode, setSelectedNode] = useState<string>('srv-ai');
  const [simulationActive, setSimulationActive] = useState(false);
  const [simStep, setSimStep] = useState(0);
  const [simLogs, setSimLogs] = useState<string[]>([]);

  // Telemetry updates
  const [systemLoad, setSystemLoad] = useState('42%');
  const [activeRequests, setActiveRequests] = useState(128);

  // DB Table Explorer state
  const [selectedTable, setSelectedTable] = useState<string>('User');
  const [tableSearch, setTableSearch] = useState<string>('');
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    'Identity & Profiles': true,
    'Core Market & Hiring': true,
    'Workspace & Deliverables': true,
    'Escrow & Wallet': true,
    'Reporting & Security Logs': true
  });

  // New views and simulation states
  const [topologyView, setTopologyView] = useState<'microservices' | 'aipipeline'>('microservices');
  const [selectedPipelineStep, setSelectedPipelineStep] = useState<string>('api-gateway');
  const [pipelineSimulationActive, setPipelineSimulationActive] = useState(false);
  const [pipelineSimStep, setPipelineSimStep] = useState(0);

  const handleSimulatePipeline = () => {
    setPipelineSimulationActive(true);
    setPipelineSimStep(1);
    setSelectedPipelineStep('api-gateway');
    setSimLogs([`[${new Date().toLocaleTimeString()}] INITIATING SEQUENTIAL AI PIPELINE RUN.`]);

    const stepsLog = [
      { step: 1, text: 'API Gateway: Ingress request parsed, JWT token validated, rate limit check passed.' },
      { step: 2, text: 'Prompt Builder: Context parsed. Dynamic system instructions and structured prompt variables built.' },
      { step: 3, text: 'AI Model: Invoked gemini-3.1-pro-preview with HIGH thinking level for deep matching reasoning.' },
      { step: 4, text: 'Knowledge Base: Loaded contract compliance rules and workspace files context.' },
      { step: 5, text: 'Vector Database: Ran cosine similarity search in Qdrant; retrieved top matches.' },
      { step: 6, text: 'AI Processing: Processed reasoning blocks and structured target JSON outputs.' },
      { step: 7, text: 'Quality Check: Guardrails validation completed. Verified 100% compliant with zero prompt injections.' },
      { step: 8, text: 'Response: Streamed final markdown structures and matching payload to client app.' },
      { step: 9, text: 'Database Storage: Saved query transaction details and audit logs to PostgreSQL & MongoDB.' }
    ];

    stepsLog.forEach((s, idx) => {
      setTimeout(() => {
        setPipelineSimStep(s.step);
        // Find corresponding step object to inspect
        const stepObj = aiPipelineSteps[s.step - 1];
        if (stepObj) {
          setSelectedPipelineStep(stepObj.id);
        }
        setSimLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${s.text}`]);
        if (idx === stepsLog.length - 1) {
          setTimeout(() => {
            setPipelineSimulationActive(false);
          }, 1500);
        }
      }, (idx + 1) * 1000);
    });
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setSystemLoad(`${Math.floor(35 + Math.random() * 20)}%`);
      setActiveRequests(prev => prev + Math.floor(Math.random() * 11) - 5);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const architectureNodes: TechNode[] = [
    // --- FRONTEND SUB-FOLDERS TIER ---
    {
      id: 'fe-landing',
      name: 'frontend/Landing',
      category: 'frontend',
      description: 'Public landing page directory containing marketing assets, community spotlights, and client entry pages.',
      status: 'operational',
      latency: '12ms',
      details: { techStack: 'Vite, React 18, Tailwind CSS, SEO optimizers', currentLoad: '18,400 active visitor sessions' }
    },
    {
      id: 'fe-client',
      name: 'frontend/Client',
      category: 'frontend',
      description: 'Client dashboard application module governing project uploads, bids screening, and milestone reviews.',
      status: 'operational',
      latency: '15ms',
      details: { techStack: 'React Context, Recharts widgets, Escrow controller panels', currentLoad: '4,200 active clients' }
    },
    {
      id: 'fe-freelancer',
      name: 'frontend/Freelancer',
      category: 'frontend',
      description: 'Freelancer app workspace managing job applications, skill validation checkmarks, and active task progress.',
      status: 'operational',
      latency: '14ms',
      details: { techStack: 'Lucide Icons, Framer Motion, Bid compilers', currentLoad: '9,850 active freelancers' }
    },
    {
      id: 'fe-admin',
      name: 'frontend/Admin',
      category: 'frontend',
      description: 'Internal administrator portal showing dispute escalations, platform configs, and metric logs.',
      status: 'operational',
      latency: '8ms',
      details: { techStack: 'Admin controls, Biometric overrides, telemetry feeds', currentLoad: '14 active administrators' }
    },
    {
      id: 'fe-dashboard',
      name: 'frontend/Dashboard',
      category: 'frontend',
      description: 'Aggregated client and developer workspace dashboard serving customized productivity and financial indices.',
      status: 'operational',
      latency: '19ms',
      details: { techStack: 'Tailwind CSS, SVG dynamic canvases, real-time sync', currentLoad: '15,200 dashboard panels' }
    },

    // --- GATEWAY TIER ---
    {
      id: 'net-internet',
      name: 'Internet (WAF Edge)',
      category: 'gateway',
      description: 'Inbound public DNS resolver routing traffic via global Cloudflare WAF DDoS filtering.',
      status: 'operational',
      latency: '2ms',
      details: { techStack: 'Cloudflare Anycast, GeoDNS, DDoS Protection filters', throughput: '9.4 Gbps bandwidth' }
    },
    {
      id: 'net-nginx',
      name: 'Load Balancer (Nginx)',
      category: 'gateway',
      description: 'High-availability reverse proxy load balancer dispersing requests across unified gateways.',
      status: 'operational',
      latency: '1ms',
      details: { techStack: 'Nginx upstream routing, Keepalive tuning, TLS termination', throughput: '220,000 requests/sec' }
    },
    {
      id: 'api-gateway',
      name: 'gateway (API Gateway)',
      category: 'gateway',
      description: 'Central microservices proxy gate translating unified REST queries and enforcing rate limit protections.',
      status: 'operational',
      latency: '4ms',
      details: { techStack: 'Express Routing Proxy, Rate Limiter hooks, Helmet security', throughput: '98% cache bypass' }
    },

    // --- 21 CORE BACKEND MICROSERVICES ---
    {
      id: 'srv-auth',
      name: 'auth-service',
      category: 'services',
      description: 'Coordinates encrypted session credentials, OAuth 2.0 social endpoints, and MFA security.',
      status: 'operational',
      latency: '11ms',
      details: { techStack: 'JWT Tokens, OAuth 2.0 protocol, Firebase Auth, Google Sign-In', endpointCount: 12 }
    },
    {
      id: 'srv-user',
      name: 'user-service',
      category: 'services',
      description: 'Governs master account database fields, role authorization definitions, and registration hooks.',
      status: 'operational',
      latency: '8ms',
      details: { techStack: 'OIDC Claims databases, multi-tenant schemas, registration registers', endpointCount: 16 }
    },
    {
      id: 'srv-profile',
      name: 'profile-service',
      category: 'services',
      description: 'Aggregates developer portfolio listings, certified resume fields, and expertise metadata.',
      status: 'operational',
      latency: '14ms',
      details: { techStack: 'Freelancer Experience, Company profiles, Biometric avatar paths, Badge metadata', endpointCount: 22 }
    },
    {
      id: 'srv-project',
      name: 'project-service',
      category: 'services',
      description: 'Powers gig job boards, contract specifications, task lists, and catalog filters.',
      status: 'operational',
      latency: '15ms',
      details: { techStack: 'Project states machines, custom category routing, bidding structures', endpointCount: 30 }
    },
    {
      id: 'srv-proposal',
      name: 'proposal-service',
      category: 'services',
      description: 'Tracks developer proposal bids, pricing bids, cover letters, and client review timelines.',
      status: 'operational',
      latency: '16ms',
      details: { techStack: 'Bid queue managers, cover-letter metrics, compliance checkers', endpointCount: 18 }
    },
    {
      id: 'srv-ai',
      name: 'ai-service',
      category: 'services',
      description: 'Harnesses Gemini cognitive pipelines to parse portfolio files and conduct automatic smart matchmaking.',
      status: 'operational',
      latency: '140ms',
      details: { techStack: 'gemini-3.1-pro-preview, gemini-3.5-flash, cognitive semantic embedding', activeModels: ['gemini-3.1-pro-preview', 'gemini-3.5-flash'] }
    },
    {
      id: 'srv-interview',
      name: 'interview-service',
      category: 'services',
      description: 'Automates webcam identity checks and processes voice-to-text liveness evaluations during hiring.',
      status: 'operational',
      latency: '240ms',
      details: { techStack: 'WebRTC stream buffers, Gemini speech analysis hooks, face mesh checkpoints', endpointCount: 8 }
    },
    {
      id: 'srv-contract',
      name: 'contract-service',
      category: 'services',
      description: 'Validates task milestone requirements, generates dispute drafts, and signs electronic contract signatures.',
      status: 'operational',
      latency: '18ms',
      details: { techStack: 'E-signing cryptographic models, milestone rules validator, legal PDF templates', endpointCount: 14 }
    },
    {
      id: 'srv-payment',
      name: 'payment-service',
      category: 'services',
      description: 'Handles external card processors, Stripe billing callbacks, and official receipt indices.',
      status: 'operational',
      latency: '52ms',
      details: { techStack: 'Stripe API controllers, billing webhooks, refund calculators', endpointCount: 20 }
    },
    {
      id: 'srv-escrow',
      name: 'escrow-service',
      category: 'services',
      description: 'Preserves deposited contract funds in safe isolation until milestone tasks approve.',
      status: 'operational',
      latency: '22ms',
      details: { techStack: 'Multi-sig release locks, audit ledger registers, legal compliance flags', endpointCount: 12 }
    },
    {
      id: 'srv-wallet',
      name: 'wallet-service',
      category: 'services',
      description: 'Virtual platform balance ledgers tracking deposits, credits, and withdrawal queues.',
      status: 'operational',
      latency: '10ms',
      details: { techStack: 'Double-entry platform ledgers, currency convertors, cashout history caches', endpointCount: 25 }
    },
    {
      id: 'srv-notification',
      name: 'notification-service',
      category: 'services',
      description: 'Dispatches real-time client alerts, project bid status changes, and transactional messages.',
      status: 'operational',
      latency: '14ms',
      details: { techStack: 'SendGrid email engines, Twilio SMS interfaces, web-push triggers, WhatsApp webhooks', endpointCount: 15 }
    },
    {
      id: 'srv-chat',
      name: 'chat-service',
      category: 'services',
      description: 'Provides encrypted message forums, dynamic developer discussions, and file sharing channels.',
      status: 'operational',
      latency: '9ms',
      details: { techStack: 'WebSocket servers, WebRTC signal routers, AES file encryption keys', endpointCount: 26 }
    },
    {
      id: 'srv-search',
      name: 'search-service',
      category: 'services',
      description: 'Indexes active job positions and freelancer records using semantic search matching filters.',
      status: 'operational',
      latency: '13ms',
      details: { techStack: 'Elasticsearch clusters, keyword weight parameters, neural match caches', endpointCount: 11 }
    },
    {
      id: 'srv-analytics',
      name: 'analytics-service',
      category: 'services',
      description: 'Tracks workspace statistics, user milestones metrics, and administrator performance figures.',
      status: 'operational',
      latency: '95ms',
      details: { techStack: 'Analytical report engines, background metrics aggregators, CSV/Excel generators', endpointCount: 16 }
    },
    {
      id: 'srv-review',
      name: 'review-service',
      category: 'services',
      description: 'Compiles developer work quality ratings and double-blind hiring reviews feedback queues.',
      status: 'operational',
      latency: '11ms',
      details: { techStack: 'Double-blind feedback registers, performance index multipliers, rating calculators', endpointCount: 10 }
    },
    {
      id: 'srv-admin',
      name: 'admin-service',
      category: 'services',
      description: 'Internal backend administration service managing ticket allocations, compliance states, and user freezes.',
      status: 'operational',
      latency: '12ms',
      details: { techStack: 'Admin bypass hooks, system configuration parameters, access control lists', endpointCount: 32 }
    },
    {
      id: 'srv-support',
      name: 'support-service',
      category: 'services',
      description: 'Governs client ticketing help desks, escalation timers, and admin route assignments.',
      status: 'operational',
      latency: '15ms',
      details: { techStack: 'Ticket registers, live admin support chat routing, support escalation schedules', endpointCount: 15 }
    },
    {
      id: 'srv-report',
      name: 'report-service',
      category: 'services',
      description: 'Builds analytical charts, taxing transcripts, and milestone transaction history files.',
      status: 'operational',
      latency: '40ms',
      details: { techStack: 'PDF compilation workers, AWS/GCS file download streams', endpointCount: 8 }
    },
    {
      id: 'srv-file',
      name: 'file-service',
      category: 'services',
      description: 'Stores user uploaded credentials, portfolio sheets, contract docs, and verifies virus protections.',
      status: 'operational',
      latency: '25ms',
      details: { techStack: 'ClamAV scanners, GCS multi-part upload handlers, metadata databases', endpointCount: 22 }
    },
    {
      id: 'srv-monitoring',
      name: 'monitoring-service',
      category: 'services',
      description: 'Gathers real-time performance tracers, error reporting metrics, and alert triggers.',
      status: 'operational',
      latency: '8ms',
      details: { techStack: 'Sentry API ingestors, Prometheus custom collectors, trace streams', endpointCount: 12 }
    },

    // --- DATABASE TIER ---
    {
      id: 'db-postgres',
      name: 'PostgreSQL Relational DB',
      category: 'databases',
      description: 'Primary relational storage for user credentials, contracts, and core escrows.',
      status: 'operational',
      latency: '2ms',
      details: { techStack: 'PostgreSQL 16, Google Cloud SQL, ACID transaction schemas' }
    },
    {
      id: 'db-redis',
      name: 'Redis Cache',
      category: 'databases',
      description: 'Key-value cache storing immediate WebSockets socket sessions and API rate-limiting pools.',
      status: 'operational',
      latency: '1ms',
      details: { techStack: 'Redis Cluster, memory indexes, session hashes' }
    },
    {
      id: 'db-mongo',
      name: 'MongoDB Document DB',
      category: 'databases',
      description: 'NoSQL document storage preserving custom JSON chat histories and audit logging records.',
      status: 'operational',
      latency: '4ms',
      details: { techStack: 'MongoDB Atlas, document indexes, BSON chat blobs' }
    },
    {
      id: 'db-elasticsearch',
      name: 'Elasticsearch Search DB',
      category: 'databases',
      description: 'Full-text query index maps containing cached tags and profile keyword markers.',
      status: 'operational',
      latency: '5ms',
      details: { techStack: 'Elasticsearch, Inverted index collections, fuzzy string queries' }
    },
    {
      id: 'db-vector',
      name: 'Vector Database (Qdrant)',
      category: 'databases',
      description: 'Stores high-density neural talent embeddings for matching algorithms.',
      status: 'operational',
      latency: '11ms',
      details: { techStack: 'Qdrant distributed HNSW indexing, cosine matching metrics' }
    },
    {
      id: 'db-storage',
      name: 'Object Storage (S3 / GCS)',
      category: 'databases',
      description: 'Cold and warm cloud file storage preserving uploaded passport selfies, files, and templates.',
      status: 'operational',
      latency: '22ms',
      details: { techStack: 'Google Cloud Storage, encrypted vaults' }
    },

    // --- DEVOPS INFRASTRUCTURE ---
    {
      id: 'inf-docker',
      name: 'Docker Isolation',
      category: 'infra',
      description: 'Wraps microservices in secure sandbox containers for zero-dependency consistency.',
      status: 'operational',
      details: { techStack: 'Docker Hub, alpine multi-stage base builds' }
    },
    {
      id: 'inf-k8s',
      name: 'Kubernetes Orchestrator',
      category: 'infra',
      description: 'Maintains running pod replicates, load auto scaling, and node crash failover sweeps.',
      status: 'operational',
      details: { techStack: 'Google Kubernetes Engine (GKE), HPA, Multi-zone clusters' }
    },
    {
      id: 'inf-github',
      name: 'GitHub Actions',
      category: 'infra',
      description: 'Automated continuous integration pipeline testing code syntax on every push request.',
      status: 'operational',
      details: { techStack: 'CI/CD workflows, automatic lint checks, Docker image registry' }
    },
    {
      id: 'inf-monitoring',
      name: 'Monitoring (Prometheus/Grafana)',
      category: 'infra',
      description: 'Gathers live CPU parameters, memory usage, and custom alert alarms.',
      status: 'operational',
      details: { techStack: 'Grafana dashboards, Prometheus scrapers' }
    },
    {
      id: 'inf-logging',
      name: 'Logging Stack',
      category: 'infra',
      description: 'Centralized streaming logs parser collecting microservice standard output traces.',
      status: 'operational',
      details: { techStack: 'Elastic Logging system, Logstash queues, Kibana indexes' }
    },
    {
      id: 'inf-scaling',
      name: 'Auto Scaling',
      category: 'infra',
      description: 'Scales microservices pods up or down automatically in response to peak load spikes.',
      status: 'operational',
      details: { techStack: 'GKE Cluster Autoscaler, dynamic CPU throttling' }
    },
    {
      id: 'inf-backup',
      name: 'Backup Engine',
      category: 'infra',
      description: 'Daily automated snapshot backup schedules for absolute database recovery insurance.',
      status: 'operational',
      details: { techStack: 'Google Cloud SQL backups lifecycle, cold GCS files storage' }
    }
  ];

  const handleSimulateRequest = () => {
    setSimulationActive(true);
    setSimStep(1);
    setSimLogs([`[${new Date().toLocaleTimeString()}] INITIATING CLIENT METRY OVER ENTERPRISE ROUTER.`]);

    const steps = [
      { step: 1, text: 'CLIENT BUNDLE: Request triggers from user workspace frontend/Client.' },
      { step: 2, text: 'INGRESS WAF: Request enters Internet (WAF Edge), verifying Cloudflare TLS certificate.' },
      { step: 3, text: 'REVERSE PROXY: Nginx Load Balancer intercepts packet, redirecting to the gateway router.' },
      { step: 4, text: 'API GATEWAY: gateway router intercepts request, verifying authorization headers with auth-service.' },
      { step: 5, text: 'MICROSERVICES DISPATCH: Parallelized dispatch to project-service, profile-service & ai-service.' },
      { step: 6, text: 'DATABASE SYNCHRONIZATION: Accessing PostgreSQL Relational DB records and Qdrant Vector embeddings.' },
      { step: 7, text: 'MONITORING TRACK: monitoring-service checks performance metrics. Status: HTTP 200 OK.' }
    ];

    steps.forEach((s, idx) => {
      setTimeout(() => {
        setSimStep(s.step);
        setSimLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${s.text}`]);
        if (idx === steps.length - 1) {
          setTimeout(() => {
            setSimulationActive(false);
          }, 1500);
        }
      }, (idx + 1) * 800);
    });
  };

  const getActiveNode = (): TechNode => {
    return architectureNodes.find(n => n.id === selectedNode) || architectureNodes[0];
  };

  const activeNode = getActiveNode();

  return (
    <div className="bg-[#050505] border-2 border-white/10 p-6 md:p-8 font-mono text-xs text-white relative overflow-hidden" id="architecture-topology-component">
      {/* Background cyber details */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-neon-green/5 blur-[120px] rounded-full -z-10" />
      <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full -z-10" />

      {/* Title Header with telemetry indices */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/10 pb-5 mb-6 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-neon-green animate-pulse" />
            <h2 className="text-base font-black tracking-wider uppercase text-white">Cryptographic Infrastructure & AI Topology Map</h2>
          </div>
          <p className="text-[10px] text-white/50 uppercase tracking-widest mt-1">
            Production microservices layout, AI model routing, database schemas, and DevOps pipelines
          </p>
        </div>

        {/* Telemetry quick stats */}
        <div className="flex gap-4 bg-black/60 border border-white/10 p-3 select-none">
          <div className="space-y-0.5">
            <span className="text-[7px] text-white/40 uppercase block">Cluster load</span>
            <span className="text-neon-green font-bold font-mono text-xs">{systemLoad}</span>
          </div>
          <div className="w-px bg-white/10" />
          <div className="space-y-0.5">
            <span className="text-[7px] text-white/40 uppercase block">Sim active requests</span>
            <span className="text-white font-bold font-mono text-xs">{activeRequests}</span>
          </div>
          <div className="w-px bg-white/10" />
          {topologyView === 'microservices' ? (
            <button
              onClick={handleSimulateRequest}
              disabled={simulationActive}
              className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest border transition ${
                simulationActive 
                  ? 'bg-white/5 border-white/10 text-white/40 cursor-not-allowed'
                  : 'bg-neon-green text-black border-neon-green hover:bg-emerald-400'
              }`}
            >
              {simulationActive ? 'SIMULATING...' : 'RUN LIVE FLOW'}
            </button>
          ) : (
            <button
              onClick={handleSimulatePipeline}
              disabled={pipelineSimulationActive}
              className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest border transition ${
                pipelineSimulationActive 
                  ? 'bg-white/5 border-white/10 text-white/40 cursor-not-allowed'
                  : 'bg-neon-green text-black border-neon-green hover:bg-emerald-400'
              }`}
            >
              {pipelineSimulationActive ? 'SIMULATING...' : 'TRIGGER PIPELINE RUN'}
            </button>
          )}
        </div>
      </div>

      {/* Sub-tab view selector */}
      <div className="flex border-b border-white/10 mb-6 gap-2">
        <button
          onClick={() => setTopologyView('microservices')}
          className={`pb-3 px-4 text-[10px] font-bold tracking-widest uppercase border-b-2 transition-all ${
            topologyView === 'microservices'
              ? 'border-neon-green text-neon-green font-black'
              : 'border-transparent text-white/40 hover:text-white/70'
          }`}
        >
          [ 21-Services Container Topology ]
        </button>
        <button
          onClick={() => setTopologyView('aipipeline')}
          className={`pb-3 px-4 text-[10px] font-bold tracking-widest uppercase border-b-2 transition-all ${
            topologyView === 'aipipeline'
              ? 'border-neon-green text-neon-green font-black'
              : 'border-transparent text-white/40 hover:text-white/70'
          }`}
        >
          [ Integrated AI Cognitive Pipeline ]
        </button>
      </div>

      {/* Main layout container split in Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Interactive Interactive Visual Architecture Map (7 Columns) */}
        <div className="lg:col-span-8 space-y-6">
          {topologyView === 'microservices' ? (
            <div className="bg-black/40 border border-white/10 p-5 space-y-6 relative">
              <div className="absolute top-2 right-2 text-[8px] text-white/30 uppercase tracking-widest select-none">SYSTEM GRAPH</div>

              {/* TIER 1: FRONTEND MODULES (WORKSPACE BUNDLES) */}
              <div className="space-y-2">
                <span className="text-[8px] text-white/40 tracking-widest uppercase font-bold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-neon-green" /> 1. frontend/ Workspace Applications
                </span>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
                  {architectureNodes.filter(n => n.category === 'frontend').map(node => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`p-2.5 text-left border relative transition ${
                        selectedNode === node.id 
                          ? 'border-neon-green bg-neon-green/5 shadow-[0_0_8px_rgba(0,255,148,0.1)]' 
                          : 'border-white/10 bg-black/60 hover:border-white/25'
                      } ${simulationActive && simStep === 1 ? 'border-amber-400 bg-amber-500/10' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[9px] uppercase truncate tracking-tight text-white">{node.name.replace('frontend/', '')}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
                      </div>
                      <p className="text-[8px] text-white/40 uppercase font-mono">{node.latency}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* FLOW INDICATOR DOWN */}
              <div className="flex justify-center -my-3 h-4 select-none">
                <div className="w-0.5 h-full bg-gradient-to-b from-neon-green/30 to-neon-green/70 relative">
                  <div className="absolute -bottom-1 -left-[3px] w-2 h-2 rotate-45 border-b border-r border-neon-green" />
                </div>
              </div>

              {/* TIER 2: GATEWAY & ROUTER LAYER */}
              <div className="space-y-2">
                <span className="text-[8px] text-white/40 tracking-widest uppercase font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-neon-green" /> 2. Gateway Router & Ingress
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {architectureNodes.filter(n => n.category === 'gateway').map(node => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`p-3 text-left border relative transition ${
                        selectedNode === node.id 
                          ? 'border-neon-green bg-neon-green/5 shadow-[0_0_8px_rgba(0,255,148,0.1)]' 
                          : 'border-white/10 bg-black/60 hover:border-white/25'
                      } ${simulationActive && (simStep === 2 || simStep === 3 || simStep === 4) ? 'border-amber-400 bg-amber-500/10' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[9px] uppercase truncate tracking-tight text-white">{node.name}</span>
                        <span className="text-[8px] text-neon-green font-bold">{node.latency || '1ms'}</span>
                      </div>
                      <p className="text-[8px] text-white/50 line-clamp-1 uppercase leading-snug">{node.details.throughput || 'Operational'}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* FLOW INDICATOR DOWN */}
              <div className="flex justify-center -my-3 h-4 select-none">
                <div className="w-0.5 h-full bg-gradient-to-b from-neon-green/30 to-neon-green/70 relative">
                  <div className="absolute -bottom-1 -left-[3px] w-2 h-2 rotate-45 border-b border-r border-neon-green" />
                </div>
              </div>

              {/* TIER 3: MICROSERVICES (21 TOTAL) */}
              <div className="space-y-2">
                <span className="text-[8px] text-white/40 tracking-widest uppercase font-bold flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-neon-green" /> 3. Modular Backend Microservices (21 Core Services)
                </span>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                  {architectureNodes.filter(n => n.category === 'services').map(node => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`p-2.5 text-left border relative transition ${
                        selectedNode === node.id 
                          ? 'border-neon-green bg-neon-green/5 shadow-[0_0_8px_rgba(0,255,148,0.1)]' 
                          : 'border-white/10 bg-black/60 hover:border-white/25'
                      } ${simulationActive && simStep === 5 ? 'border-amber-400 bg-amber-500/10 animate-pulse' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-[9px] uppercase tracking-tight text-white truncate max-w-[110px]">{node.name}</span>
                        <span className="text-[7.5px] text-neon-green font-bold">{node.latency}</span>
                      </div>
                      <span className="text-[7px] text-white/40 block truncate uppercase font-mono">
                        {node.details.techStack.split(',')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* FLOW INDICATOR DOWN */}
              <div className="flex justify-center -my-3 h-4 select-none">
                <div className="w-0.5 h-full bg-gradient-to-b from-neon-green/30 to-neon-green/70 relative">
                  <div className="absolute -bottom-1 -left-[3px] w-2 h-2 rotate-45 border-b border-r border-neon-green" />
                </div>
              </div>

              {/* TIER 4: DATABASES */}
              <div className="space-y-2">
                <span className="text-[8px] text-white/40 tracking-widest uppercase font-bold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-neon-green" /> 4. Data Storage & Search Tier
                </span>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                  {architectureNodes.filter(n => n.category === 'databases').map(node => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`p-2.5 text-left border relative transition ${
                        selectedNode === node.id 
                          ? 'border-neon-green bg-neon-green/5 shadow-[0_0_8px_rgba(0,255,148,0.1)]' 
                          : 'border-white/10 bg-black/60 hover:border-white/25'
                      } ${simulationActive && simStep === 6 ? 'border-amber-400 bg-amber-500/10' : ''}`}
                    >
                      <span className="font-bold text-[8.5px] uppercase tracking-tight text-white block truncate">{node.name}</span>
                      <span className="text-[7px] text-white/40 uppercase block mt-1">Latency: {node.latency || 'N/A'}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* FLOW INDICATOR DOWN */}
              <div className="flex justify-center -my-3 h-4 select-none">
                <div className="w-0.5 h-full bg-gradient-to-b from-neon-green/30 to-neon-green/70 relative">
                  <div className="absolute -bottom-1 -left-[3px] w-2 h-2 rotate-45 border-b border-r border-neon-green" />
                </div>
              </div>

              {/* TIER 5: DEVOPS & INFRASTRUCTURE */}
              <div className="space-y-2">
                <span className="text-[8px] text-white/40 tracking-widest uppercase font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-neon-green" /> 5. Cloud Native Infrastructure
                </span>
                <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
                  {architectureNodes.filter(n => n.category === 'infra').map(node => (
                    <button
                      key={node.id}
                      onClick={() => setSelectedNode(node.id)}
                      className={`p-2 text-left border relative transition ${
                        selectedNode === node.id 
                          ? 'border-neon-green bg-neon-green/5 shadow-[0_0_8px_rgba(0,255,148,0.1)]' 
                          : 'border-white/10 bg-black/60 hover:border-white/25'
                      } ${simulationActive && simStep === 7 ? 'border-amber-400 bg-amber-500/10' : ''}`}
                    >
                      <span className="font-bold text-[8px] uppercase tracking-tight text-white block truncate">{node.name}</span>
                      <span className="text-[7px] text-neon-green uppercase block mt-1">Ready</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            // Sequential AI Pipeline flowchart
            <div className="bg-black/40 border border-white/10 p-5 space-y-4 relative">
              <div className="absolute top-2 right-2 text-[8px] text-white/30 uppercase tracking-widest select-none">COGNITIVE PIPELINE</div>
              
              <div className="space-y-3">
                <span className="text-[10px] text-white/40 tracking-widest uppercase font-bold flex items-center gap-1.5 border-b border-white/5 pb-2">
                  <Sparkles className="w-3.5 h-3.5 text-neon-green" /> 9-Stage Sequential Neural Pipeline Flowchart
                </span>

                <div className="flex flex-col gap-2.5 relative pt-2">
                  {aiPipelineSteps.map((step, index) => {
                    const isStepActive = pipelineSimulationActive && pipelineSimStep === index + 1;
                    const isStepCompleted = pipelineSimulationActive && pipelineSimStep > index + 1;
                    const isStepSelected = selectedPipelineStep === step.id;

                    return (
                      <div key={step.id} className="flex flex-col items-center w-full">
                        <button
                          onClick={() => setSelectedPipelineStep(step.id)}
                          className={`w-full p-3.5 text-left border relative transition-all duration-300 flex items-center justify-between group rounded-none ${
                            isStepSelected
                              ? 'border-neon-green bg-neon-green/5 shadow-[0_0_12px_rgba(0,255,148,0.15)]'
                              : isStepActive
                              ? 'border-yellow-400 bg-yellow-400/5 shadow-[0_0_12px_rgba(250,204,21,0.15)] animate-pulse'
                              : 'border-white/10 bg-black/60 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            {/* Step number badge */}
                            <div className={`w-6 h-6 rounded-none flex items-center justify-center font-bold text-[9px] border transition-all ${
                              isStepSelected
                                ? 'bg-neon-green text-black border-neon-green'
                                : isStepActive
                                ? 'bg-yellow-400 text-black border-yellow-400'
                                : 'bg-black text-white/50 border-white/10'
                            }`}>
                              {String(index + 1).padStart(2, '0')}
                            </div>

                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[10px] uppercase tracking-wider text-white group-hover:text-neon-green transition-colors">
                                  {step.name}
                                </span>
                                <span className="text-[8px] text-white/30 uppercase font-mono">
                                  // {step.activeModel}
                                </span>
                              </div>
                              <p className="text-[9px] text-white/50 line-clamp-1 mt-0.5 uppercase tracking-wide">
                                {step.description}
                              </p>
                            </div>
                          </div>

                          {/* Status indicators */}
                          <div className="flex items-center gap-3 font-mono text-[9px]">
                            <span className="text-[8px] text-white/35 uppercase hidden md:inline">
                              {step.telemetry.split('|')[0]}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${
                                isStepActive
                                  ? 'bg-yellow-400 animate-ping'
                                  : isStepCompleted
                                  ? 'bg-neon-green'
                                  : isStepSelected
                                  ? 'bg-neon-green/60'
                                  : 'bg-white/10'
                              }`} />
                              <span className={`uppercase font-bold text-[8px] ${
                                isStepActive
                                  ? 'text-yellow-400 font-black'
                                  : isStepCompleted
                                  ? 'text-neon-green font-black'
                                  : 'text-white/30'
                              }`}>
                                {isStepActive ? 'PROCESSING' : isStepCompleted ? 'VERIFIED' : 'IDLE'}
                              </span>
                            </div>
                          </div>
                        </button>

                        {/* Timeline connecting arrow */}
                        {index < aiPipelineSteps.length - 1 && (
                          <div className="my-1 h-3.5 select-none flex flex-col items-center">
                            <div className={`w-0.5 h-full relative transition-all ${
                              isStepCompleted ? 'bg-neon-green/60' : 'bg-white/10'
                            }`}>
                              <div className={`absolute -bottom-1 -left-[3px] w-2 h-2 rotate-45 border-b border-r transition-all ${
                                isStepCompleted ? 'border-neon-green/60' : 'border-white/10'
                              }`} />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Node Inspector & Live Telemetry Stream (4 Columns) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Active Node Inspector panel */}
          <div className="bg-black border border-white/10 p-5 space-y-4">
            {topologyView === 'aipipeline' ? (
              // AI Pipeline details panel
              (() => {
                const activeStep = aiPipelineSteps.find(s => s.id === selectedPipelineStep) || aiPipelineSteps[0];
                let StepIcon = Cpu;
                if (activeStep.id === 'api-gateway') StepIcon = Lock;
                else if (activeStep.id === 'prompt-builder') StepIcon = Terminal;
                else if (activeStep.id === 'ai-model') StepIcon = Sparkles;
                else if (activeStep.id === 'knowledge-base') StepIcon = Layers;
                else if (activeStep.id === 'vector-db') StepIcon = Database;
                else if (activeStep.id === 'ai-processing') StepIcon = Cpu;
                else if (activeStep.id === 'quality-check') StepIcon = CheckCircle;
                else if (activeStep.id === 'response') StepIcon = Globe;
                else if (activeStep.id === 'database-storage') StepIcon = HardDrive;

                return (
                  <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                      <div>
                        <span className="text-[8px] text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 uppercase font-bold">
                          PIPELINE_STG_INSPECTOR
                        </span>
                        <h3 className="text-sm font-black text-white uppercase mt-2 flex items-center gap-1.5">
                          <StepIcon className="w-4 h-4 text-neon-green" /> {activeStep.name}
                        </h3>
                        <span className="text-[8px] text-white/40 font-mono uppercase">Stage Status: operational</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <span className="text-[8px] text-white/40 uppercase block mb-1">Functional Description</span>
                        <p className="text-[10px] text-white/85 leading-relaxed uppercase">{activeStep.description}</p>
                      </div>

                      <div className="p-3 bg-[#050505] border border-white/5 space-y-2.5">
                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Active Process / Model</span>
                          <span className="text-[9.5px] text-neon-green font-bold font-mono block mt-0.5">
                            {activeStep.activeModel}
                          </span>
                        </div>

                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Telemetry Metadata</span>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {activeStep.telemetry.split('|').map((t, idx) => (
                              <span key={idx} className="text-[7.5px] font-mono text-white/70 bg-white/5 px-2 py-0.5 border border-white/10 uppercase">
                                {t.trim()}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Routing Pipeline Context</span>
                          <p className="text-[8px] text-white/40 font-mono leading-relaxed mt-1 uppercase">
                            {activeStep.id === 'api-gateway' && 'Input: HTTP REST/WS Client packet -> Output: Sanitized HTTP stream'}
                            {activeStep.id === 'prompt-builder' && 'Input: Sanitized stream -> Output: Dynamic Prompt Template'}
                            {activeStep.id === 'ai-model' && 'Input: Dynamic Prompt -> Output: Text matching reasoning'}
                            {activeStep.id === 'knowledge-base' && 'Input: Text reasoning -> Output: Grounded document frames'}
                            {activeStep.id === 'vector-db' && 'Input: Document frames -> Output: Top cosine matched vectors'}
                            {activeStep.id === 'ai-processing' && 'Input: Vector matches -> Output: Compiled profiles matching scores'}
                            {activeStep.id === 'quality-check' && 'Input: Compiled scores -> Output: Validated JSON results'}
                            {activeStep.id === 'response' && 'Input: Validated JSON -> Output: Formatted Markdown to Client'}
                            {activeStep.id === 'database-storage' && 'Input: Log matching event -> Output: PostgreSQL & MongoDB persistent index'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              // Original multi-tier microservices activeNode details panel
              <>
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div>
                    <span className="text-[8px] text-neon-green bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 uppercase font-bold">
                      NODE_SYS_INSPECTOR
                    </span>
                    <h3 className="text-sm font-black text-white uppercase mt-2">{activeNode.name}</h3>
                    <span className="text-[8px] text-white/40 font-mono uppercase">Category: {activeNode.category}</span>
                  </div>
                  {activeNode.id === 'db-postgres' && (
                    <span className="text-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 font-mono uppercase">
                      27 TABLES INDEXED
                    </span>
                  )}
                </div>

                {activeNode.id === 'db-postgres' ? (
                  // STUNNING PG SCHEMAS EXPLORER PANEL
                  <div className="space-y-4">
                    <div>
                      <span className="text-[8px] text-white/40 uppercase block mb-1.5">Relational DB Schemas search</span>
                      <div className="relative">
                        <input
                          type="text"
                          value={tableSearch}
                          onChange={(e) => setTableSearch(e.target.value)}
                          placeholder="Filter active database tables (e.g. Escrow, Wallet, Milestones)..."
                          className="w-full bg-[#050505] border border-white/10 text-[9px] font-mono text-white placeholder-white/30 pl-8 pr-3 py-1.5 focus:border-neon-green/50 focus:outline-none uppercase"
                        />
                        <Search className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-2" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Left Column: Tables Tree Structure (5 cols) */}
                      <div className="md:col-span-5 bg-[#050505] border border-white/5 p-2 h-[260px] overflow-y-auto space-y-2">
                        <span className="text-[8px] text-white/40 tracking-widest uppercase font-bold block px-1 pb-1 border-b border-white/5">
                          SCHEMAS TREE (USERS)
                        </span>
                        
                        {tableGroups.map(group => {
                          const filteredTables = group.tables.filter(t => 
                            t.toLowerCase().includes(tableSearch.toLowerCase())
                          );
                          
                          // Auto-open if search is active and matches exist
                          const isOpen = tableSearch ? filteredTables.length > 0 : !!openFolders[group.name];
                          if (filteredTables.length === 0) return null;

                          return (
                            <div key={group.name} className="space-y-1">
                              <button
                                onClick={() => setOpenFolders(prev => ({ ...prev, [group.name]: !prev[group.name] }))}
                                className="w-full flex items-center justify-between text-left text-[8.5px] uppercase font-bold text-white/75 hover:text-white py-0.5 px-1 bg-white/[0.02] hover:bg-white/[0.05]"
                              >
                                <span className="truncate">{group.name}</span>
                                <span className="text-[8px] text-white/30 font-mono">
                                  ({filteredTables.length})
                                </span>
                              </button>
                              
                              {isOpen && (
                                <div className="pl-2 border-l border-white/10 space-y-0.5">
                                  {filteredTables.map(tableName => {
                                    const isSelected = selectedTable === tableName;
                                    return (
                                      <button
                                        key={tableName}
                                        onClick={() => setSelectedTable(tableName)}
                                        className={`w-full flex items-center justify-between text-left px-1.5 py-1 text-[8.5px] uppercase transition font-mono ${
                                          isSelected
                                            ? 'bg-neon-green/10 text-neon-green border-l border-neon-green'
                                            : 'text-white/60 hover:text-white hover:bg-white/[0.02]'
                                        }`}
                                      >
                                        <span className="truncate">├── {tableName}</span>
                                        {isSelected && <ChevronRight className="w-2.5 h-2.5 text-neon-green" />}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Right Column: Columns & Specifications (7 cols) */}
                      <div className="md:col-span-7 bg-[#050505] border border-white/5 p-3 h-[260px] overflow-y-auto space-y-3 flex flex-col justify-between">
                        {(() => {
                          const tableObj = databaseTables.find(t => t.name === selectedTable) || databaseTables[0];
                          return (
                            <>
                              <div className="space-y-2">
                                <div>
                                  <span className="text-[8px] text-neon-green font-mono uppercase block">SELECTED_TABLE</span>
                                  <h4 className="text-xs font-black text-white uppercase">{tableObj.name}</h4>
                                  <p className="text-[8px] text-white/55 leading-relaxed uppercase mt-0.5">{tableObj.description}</p>
                                </div>

                                <div className="border-t border-white/5 pt-2">
                                  <span className="text-[7.5px] text-white/30 tracking-wider uppercase font-bold block mb-1.5">Columns Configuration</span>
                                  <div className="space-y-1 max-h-[120px] overflow-y-auto">
                                    {tableObj.columns.map(col => (
                                      <div key={col.name} className="flex items-center justify-between py-1 border-b border-white/[0.03] text-[8px] font-mono">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-white font-bold">{col.name}</span>
                                          {col.key && (
                                            <span className={`px-1 text-[6.5px] font-bold rounded ${
                                              col.key === 'PK' ? 'bg-amber-400/20 text-amber-400 border border-amber-400/30' :
                                              col.key === 'FK' ? 'bg-sky-400/20 text-sky-400 border border-sky-400/30' :
                                              'bg-purple-400/20 text-purple-400 border border-purple-400/30'
                                            }`}>
                                              {col.key}
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-right flex items-center gap-1">
                                          <span className="text-white/50">{col.type}</span>
                                          {col.references && (
                                            <span className="text-[7px] text-sky-400 uppercase">
                                              -&gt; {col.references}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              <div className="border-t border-white/5 pt-2">
                                <span className="text-[7px] text-white/30 uppercase block font-mono">Live Sample SELECT query</span>
                                <div className="bg-black/50 border border-white/10 p-1.5 mt-1 font-mono text-[7px] text-neon-green/85 select-all overflow-x-auto truncate">
                                  SELECT {tableObj.columns.slice(0, 3).map(c => c.name).join(', ')} FROM "{tableObj.name}" LIMIT 5;
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ) : (
                  // STANDARD NON-PG NODE DISPLAY
                  <div className="space-y-3">
                    <div>
                      <span className="text-[8px] text-white/40 uppercase block mb-1">Functional Description</span>
                      <p className="text-[10px] text-white/80 leading-relaxed uppercase">{activeNode.description}</p>
                    </div>

                    <div className="p-3 bg-[#050505] border border-white/5 space-y-2">
                      <div>
                        <span className="text-[8px] text-white/40 uppercase block">Underlying Tech Stack</span>
                        <span className="text-[9px] text-neon-green font-bold font-mono block mt-0.5">{activeNode.details.techStack}</span>
                      </div>

                      {activeNode.latency && (
                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Latency Overhead</span>
                          <span className="text-[9px] text-white font-mono block mt-0.5">{activeNode.latency}</span>
                        </div>
                      )}

                      {activeNode.details.activeModels && activeNode.details.activeModels.length > 0 && (
                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Cognitive Routing model</span>
                          <span className="text-[9px] text-purple-400 font-bold font-mono block mt-0.5">{activeNode.details.activeModels.join(', ')}</span>
                        </div>
                      )}

                      {activeNode.details.throughput && (
                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Throughput Volume</span>
                          <span className="text-[9px] text-white font-mono block mt-0.5">{activeNode.details.throughput}</span>
                        </div>
                      )}

                      {activeNode.details.currentLoad && (
                        <div>
                          <span className="text-[8px] text-white/40 uppercase block">Active Node Load</span>
                          <span className="text-[9px] text-white font-mono block mt-0.5">{activeNode.details.currentLoad}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Active Flow Live Simulator Console */}
          <div className="bg-black border border-white/10 p-5 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-white border-b border-white/10 pb-2 flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-neon-green" /> Telemetry Flow Console
            </h3>

            <div className="bg-[#050505] border border-white/5 p-3 h-48 overflow-y-auto space-y-1.5 font-mono text-[9px] leading-relaxed text-white/60">
              {simLogs.map((log, i) => (
                <div key={i} className="flex gap-1.5">
                  <span className="text-neon-green select-none">&gt;&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
              {!simulationActive && !pipelineSimulationActive && simLogs.length === 0 && (
                <div className="text-white/30 italic text-center pt-16 uppercase">
                  Telemetry inactive. Click "Run Live Flow" or "Trigger Pipeline Run" above to stream active telemetry.
                </div>
              )}
              {(simulationActive || pipelineSimulationActive) && (
                <div className="flex gap-1.5 text-yellow-500 animate-pulse">
                  <span className="select-none">&gt;&gt;</span>
                  <span>Awaiting network verification checkpoints...</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Footer System info */}
      <div className="mt-6 flex items-center gap-2.5 bg-white/[0.01] border border-white/10 p-3 text-[9px] text-white/40 leading-relaxed uppercase">
        <Info className="w-4 h-4 text-neon-green shrink-0" />
        <span>This topology corresponds to the active production deployment configurations of the NeuralGig Platform. All microservices reside in isolated sandboxed containers communicating over encrypted virtual proxy networks.</span>
      </div>
    </div>
  );
}
