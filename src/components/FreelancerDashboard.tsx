import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  DollarSign, 
  TrendingUp, 
  Award, 
  Layers, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Cpu, 
  MessageSquare,
  Calendar,
  AlertCircle,
  Sliders,
  Activity,
  Briefcase,
  FolderOpen,
  UploadCloud,
  FileText,
  Trash2,
  Download,
  Plus,
  FileCode,
  Check,
  History,
  GitCommit,
  RotateCcw,
  X,
  Star,
  Tag,
  HeartPulse,
  Gauge,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Camera,
  Scan,
  Eye,
  Receipt,
  PieChart as PieChartIcon
} from 'lucide-react';
import DocumentCameraScannerModal, { ScannedDeliverableFile } from './DocumentCameraScannerModal';
import { FileRepositoryAlertsOverlay, AlertAnalysisResult } from './FileRepositoryAlertsOverlay';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
  PieChart,
  Pie
} from 'recharts';
import { UserProfile, Contract } from '../types';

interface FreelancerDashboardProps {
  user: UserProfile;
  contracts: Contract[];
  earnings: number;
  onNavigateTab: (tabId: string) => void;
  onToggleAiChat: () => void;
}

const mockActivityLog = [
  { id: '1', event: 'Escrow funded for "LLaMA-3.1 Fine-Tuning"', date: 'Today, 10:42 AM', value: '+$3,500', type: 'escrow' },
  { id: '2', event: 'Milestone 2 approved by Aperture Systems', date: 'Yesterday', value: '+$4,500', type: 'release' },
  { id: '3', event: 'AI Proctor System Vetted: Swarm Robotics test', date: '2 days ago', value: '98% Pass', type: 'assessment' },
  { id: '4', event: 'Technical interview scheduled with OmniDoc', date: '3 days ago', value: 'Pending', type: 'calendar' },
];

const mockEarningsTrend = [
  { month: 'Jan', amount: 12000 },
  { month: 'Feb', amount: 18500 },
  { month: 'Mar', amount: 24000 },
  { month: 'Apr', amount: 22000 },
  { month: 'May', amount: 31000 },
  { month: 'Jun', amount: 45000 },
];

const mockSkillStrengths = [
  { name: 'Generative AI', val: 96 },
  { name: 'Agentic Workflows', val: 92 },
  { name: 'MLOps & CI/CD', val: 88 },
  { name: 'CUDA / Triton', val: 78 },
  { name: 'NLP & Tokenizers', val: 94 },
];

const CustomFinancialTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const paid = payload.find((p: any) => p.dataKey === 'earnings')?.value || 0;
    const pending = payload.find((p: any) => p.dataKey === 'pending')?.value || 0;
    const total = paid + pending;
    
    return (
      <div className="bg-black/95 backdrop-blur-md border border-white/20 p-4 shadow-[0_0_20px_rgba(0,0,0,0.8)] font-mono text-[10px] text-white space-y-2 rounded-none max-w-xs">
        <p className="text-neon-green font-bold text-xs uppercase tracking-tight truncate">
          {data.fullName}
        </p>
        <div className="h-px bg-white/10 my-1" />
        <div className="flex justify-between gap-4">
          <span className="text-white/60">💰 RELEASED (PAID):</span>
          <span className="text-neon-green font-bold">${paid.toLocaleString()}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-white/60">⏳ ESCROW (PENDING):</span>
          <span className="text-blue-400 font-bold">${pending.toLocaleString()}</span>
        </div>
        <div className="h-px bg-white/10 my-1" />
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-white/80 font-bold">🎯 TOTAL GIG VALUE:</span>
          <span className="text-white font-black">${total.toLocaleString()}</span>
        </div>
      </div>
    );
  }
  return null;
};

interface FileVersion {
  id: string;
  version: string;
  label: string;
  uploadedAt: string;
  size: string;
  status: string;
  hash: string;
}

interface DeliverableFile {
  id: string;
  name: string;
  type: string;
  size: string;
  contractId: string;
  contractTitle: string;
  uploadedAt: string;
  status: string;
  currentVersion?: string;
  versions?: FileVersion[];
}

export function FreelancerDashboard({ user, contracts, earnings, onNavigateTab, onToggleAiChat }: FreelancerDashboardProps) {
  const activeContracts = contracts.filter(c => c.status === 'active');
  const pendingEscrowTotal = activeContracts.reduce((sum, c) => {
    const esc = c.milestones.filter(m => m.status === 'escrow').reduce((acc, m) => acc + m.amount, 0);
    return sum + esc;
  }, 0);

  const [deliverableFiles, setDeliverableFiles] = useState<DeliverableFile[]>(() => {
    const saved = localStorage.getItem('ai_marketplace_deliverable_files');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(f => ({
            ...f,
            currentVersion: f.currentVersion || 'v1.0',
            versions: f.versions && f.versions.length > 0 ? f.versions : [
              {
                id: `v-${f.id}-1`,
                version: f.currentVersion || 'v1.0',
                label: 'Initial deliverable submission',
                uploadedAt: f.uploadedAt || new Date().toISOString(),
                size: f.size || '1.0 MB',
                status: f.status || 'approved',
                hash: `sha256:${f.id}8a7b6c5d4e3f`
              }
            ]
          }));
        }
      } catch (e) {
        // Fallback below
      }
    }
    return [
      {
        id: 'file-1',
        name: 'llama3_legal_qlora_adapter.bin',
        type: 'weights',
        size: '7.2 GB',
        contractId: 'contract-1',
        contractTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
        uploadedAt: '2026-07-18T14:22:00.000Z',
        status: 'approved',
        currentVersion: 'v2.0',
        versions: [
          {
            id: 'v-1-3',
            version: 'v2.0',
            label: 'Final 16-bit LoRA adapter weights after 3 epochs on legal corpus',
            uploadedAt: '2026-07-18T14:22:00.000Z',
            size: '7.2 GB',
            status: 'approved',
            hash: 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
          },
          {
            id: 'v-1-2',
            version: 'v1.1',
            label: 'Intermediate 8-bit quantized checkpoint with vocabulary expansion',
            uploadedAt: '2026-07-16T10:15:00.000Z',
            size: '3.8 GB',
            status: 'superseded',
            hash: 'sha256:a591a6d40bf420404a011733cfb7b190d62c65bf0bcda32b57b277d9ad9f146e'
          },
          {
            id: 'v-1-1',
            version: 'v1.0',
            label: 'Initial trial run adapter weights baseline',
            uploadedAt: '2026-07-14T08:30:00.000Z',
            size: '3.6 GB',
            status: 'superseded',
            hash: 'sha256:7c4a8d09ca3762af61e59520943dc26494f8941b'
          }
        ]
      },
      {
        id: 'file-2',
        name: 'semantic_chunking_eval.pdf',
        type: 'report',
        size: '1.4 MB',
        contractId: 'contract-1',
        contractTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
        uploadedAt: '2026-07-19T09:15:00.000Z',
        status: 'verified',
        currentVersion: 'v1.2',
        versions: [
          {
            id: 'v-2-2',
            version: 'v1.2',
            label: 'Added Cohere Rerank v3 benchmark score comparison table',
            uploadedAt: '2026-07-19T09:15:00.000Z',
            size: '1.4 MB',
            status: 'verified',
            hash: 'sha256:9b2d8e7f10a34567bc89d012ef345678'
          },
          {
            id: 'v-2-1',
            version: 'v1.1',
            label: 'Updated latency telemetry chart for 500ms SLA target',
            uploadedAt: '2026-07-17T16:40:00.000Z',
            size: '1.2 MB',
            status: 'superseded',
            hash: 'sha256:8a1c7d6e5f4b3a2910c8d7e6f5a4b3c2'
          },
          {
            id: 'v-2-0',
            version: 'v1.0',
            label: 'Initial evaluation report outline & metric baseline',
            uploadedAt: '2026-07-15T11:20:00.000Z',
            size: '0.9 MB',
            status: 'superseded',
            hash: 'sha256:1234567890abcdef1234567890abcdef'
          }
        ]
      },
      {
        id: 'file-3',
        name: 'qdrant_indexing_flow.py',
        type: 'script',
        size: '42 KB',
        contractId: 'contract-1',
        contractTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
        uploadedAt: '2026-07-20T11:05:00.000Z',
        status: 'pending_review',
        currentVersion: 'v1.0',
        versions: [
          {
            id: 'v-3-1',
            version: 'v1.0',
            label: 'Production Qdrant HNSW vector indexing script with payload filtering',
            uploadedAt: '2026-07-20T11:05:00.000Z',
            size: '42 KB',
            status: 'pending_review',
            hash: 'sha256:4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c'
          }
        ]
      },
      {
        id: 'file-scanned-1',
        name: 'master_services_agreement_unexecuted.pdf',
        type: 'report',
        size: '2.8 MB',
        contractId: 'contract-1',
        contractTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
        uploadedAt: '2026-07-21T14:10:00.000Z',
        status: 'pending_review',
        currentVersion: 'v1.0',
        scannedDataUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80',
        digitizedMetadata: {
          documentType: 'contract',
          extractedTitle: 'Master Freelance Services & Statement of Work Agreement',
          amount: '$18,500.00 USD',
          counterparty: 'Aperture AI Labs Inc.',
          executionDate: '2026-07-20',
          confidenceScore: 98.4,
          extractedClauses: [
            'Clause 1.2: Fine-tune 4-bit QLoRA adapter weights for legal domain RAG.',
            'Clause 3.1: Escrow payment released upon 99.2% benchmark accuracy.',
            'Clause 5.4: Synthetic dataset licensing terms.'
          ],
          ocrText: `MASTER SERVICES & STATEMENT OF WORK AGREEMENT
Client: Aperture AI Labs Inc. ("Client")
Specialist: Freelance AI Solutions Architect ("Contractor")
Contract Value: $18,500.00 USD in Escrow

1. SCOPE OF WORK: Contractor agrees to deliver optimized RAG semantic chunking and Qdrant vector search routing.
2. CONFIDENTIALITY: Both parties agree to 3-year mutual non-disclosure.
3. ACCEPTANCE: Client shall inspect deliverables within 10 business days.

[SIGNATURE BLOCK]
Contractor Signature: [EXECUTED ELECTRONICALLY - SHA-256 VERIFIED]
Client Authorized Representative: _______________________ (MISSING INK SIGNATURE)
Date: ____________________ (EXECUTION DATE BLANK)`
        },
        versions: [
          {
            id: 'v-s-1',
            version: 'v1.0',
            label: 'Camera scanned physical SOW contract agreement draft',
            uploadedAt: '2026-07-21T14:10:00.000Z',
            size: '2.8 MB',
            status: 'pending_review',
            hash: 'sha256:7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d'
          }
        ]
      }
    ];
  });

  const saveFilesToStorage = (updatedFiles: DeliverableFile[]) => {
    setDeliverableFiles(updatedFiles);
    localStorage.setItem('ai_marketplace_deliverable_files', JSON.stringify(updatedFiles));
  };

  const [selectedContractId, setSelectedContractId] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'gantt' | 'cards'>('gantt');

  // File Repository Interactive States
  const [uploadProgress, setUploadProgress] = useState<number>(-1); // -1 means idle
  const [newFileName, setNewFileName] = useState<string>('');
  const [newFileType, setNewFileType] = useState<string>('report');
  const [newFileContractId, setNewFileContractId] = useState<string>(contracts[0]?.id || '');
  const [repoFilterContractId, setRepoFilterContractId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [repositoryStatus, setRepositoryStatus] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Camera Document Scanner & Preview Modal States
  const [isScannerModalOpen, setIsScannerModalOpen] = useState<boolean>(false);
  const [selectedScannedFileForPreview, setSelectedScannedFileForPreview] = useState<DeliverableFile | null>(null);

  // Real-Time Legal & Signature Alerts Overlay States
  const [isAlertsOverlayOpen, setIsAlertsOverlayOpen] = useState<boolean>(false);
  const [alertsFileId, setAlertsFileId] = useState<string>('file-scanned-1');
  const [fileAlertsSummaryMap, setFileAlertsSummaryMap] = useState<Record<string, AlertAnalysisResult>>({});

  // Version History Modal State
  const [selectedFileForHistory, setSelectedFileForHistory] = useState<DeliverableFile | null>(null);
  const [newVersionLabelInput, setNewVersionLabelInput] = useState<string>('');

  const handleSaveScannedDocument = (scannedFile: ScannedDeliverableFile) => {
    setDeliverableFiles(prev => {
      const updated = [scannedFile as unknown as DeliverableFile, ...prev];
      localStorage.setItem('ai_marketplace_deliverable_files', JSON.stringify(updated));
      return updated;
    });
    setAlertsFileId(scannedFile.id);
    setIsAlertsOverlayOpen(true);
    setRepositoryStatus({
      text: `Digitized physical document "${scannedFile.name}" & launched real-time Gemini legal audit!`,
      type: 'success'
    });
    setTimeout(() => setRepositoryStatus(null), 5000);
  };

  const handleMockUpload = (fileNameOverride?: string, fileSizeOverride?: string, customVersionLabel?: string, targetFileIdForVersion?: string) => {
    const finalName = (fileNameOverride || newFileName).trim();
    if (!finalName && !targetFileIdForVersion) {
      setRepositoryStatus({ text: 'Error: File name cannot be blank', type: 'error' });
      return;
    }

    const linkedContract = contracts.find(c => c.id === newFileContractId) || contracts[0];
    if (!linkedContract && !targetFileIdForVersion) {
      setRepositoryStatus({ text: 'Error: No associated project selected', type: 'error' });
      return;
    }

    // Start progress animation
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          
          const sizes = ['4.5 MB', '12.8 MB', '32.1 KB', '140 KB', '1.2 GB', '784 KB'];
          const randomSize = fileSizeOverride || sizes[Math.floor(Math.random() * sizes.length)];
          const nowIso = new Date().toISOString();
          const randomHash = `sha256:${Math.random().toString(36).substring(2, 10)}${Math.random().toString(36).substring(2, 10)}`;

          setDeliverableFiles(prevFiles => {
            let updated: DeliverableFile[];
            let existingIndex = targetFileIdForVersion 
              ? prevFiles.findIndex(f => f.id === targetFileIdForVersion)
              : prevFiles.findIndex(f => f.name.toLowerCase() === finalName.toLowerCase());

            if (existingIndex >= 0) {
              const existingFile = prevFiles[existingIndex];
              const prevVersions = existingFile.versions || [];
              const lastVersionNum = prevVersions.length + 1;
              const newVerString = `v1.${lastVersionNum - 1}`;
              
              const newVersionObj: FileVersion = {
                id: `v-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                version: newVerString,
                label: customVersionLabel || newVersionLabelInput || 'Updated artifact deliverable submission',
                uploadedAt: nowIso,
                size: randomSize,
                status: 'pending_review',
                hash: randomHash
              };

              const updatedVersions = prevVersions.map(v => ({
                ...v,
                status: v.status === 'pending_review' ? 'superseded' : v.status
              }));

              const updatedFile: DeliverableFile = {
                ...existingFile,
                size: randomSize,
                uploadedAt: nowIso,
                status: 'pending_review',
                currentVersion: newVerString,
                versions: [newVersionObj, ...updatedVersions]
              };

              updated = [...prevFiles];
              updated[existingIndex] = updatedFile;

              if (selectedFileForHistory && selectedFileForHistory.id === updatedFile.id) {
                setSelectedFileForHistory(updatedFile);
              }
            } else {
              const initialVerString = 'v1.0';
              const initialVerObj: FileVersion = {
                id: `v-${Date.now()}-1`,
                version: initialVerString,
                label: customVersionLabel || newVersionLabelInput || 'Initial artifact deposit',
                uploadedAt: nowIso,
                size: randomSize,
                status: 'pending_review',
                hash: randomHash
              };

              const newFileObj: DeliverableFile = {
                id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                name: finalName,
                type: fileNameOverride ? guessedFileTypeFromName(finalName) : newFileType,
                size: randomSize,
                contractId: linkedContract.id,
                contractTitle: linkedContract.jobTitle,
                uploadedAt: nowIso,
                status: 'pending_review',
                currentVersion: initialVerString,
                versions: [initialVerObj]
              };

              updated = [newFileObj, ...prevFiles];
            }

            localStorage.setItem('ai_marketplace_deliverable_files', JSON.stringify(updated));
            return updated;
          });

          setUploadProgress(-1);
          setNewFileName('');
          setNewVersionLabelInput('');
          setRepositoryStatus({ text: `Uploaded new artifact version for "${finalName || 'deliverable'}" (${randomSize})!`, type: 'success' });
          setTimeout(() => setRepositoryStatus(null), 5000);
          return -1;
        }
        return prev + 10;
      });
    }, 120);
  };

  const handleRestoreVersion = (fileId: string, versionToRestore: FileVersion) => {
    setDeliverableFiles(prevFiles => {
      const updated = prevFiles.map(f => {
        if (f.id === fileId) {
          const newFileState = {
            ...f,
            currentVersion: versionToRestore.version,
            size: versionToRestore.size,
            status: versionToRestore.status
          };
          if (selectedFileForHistory && selectedFileForHistory.id === fileId) {
            setSelectedFileForHistory(newFileState);
          }
          return newFileState;
        }
        return f;
      });
      localStorage.setItem('ai_marketplace_deliverable_files', JSON.stringify(updated));
      return updated;
    });
    setRepositoryStatus({ text: `Set "${versionToRestore.version}" as active version for file`, type: 'success' });
    setTimeout(() => setRepositoryStatus(null), 4000);
  };

  const guessedFileTypeFromName = (name: string): string => {
    const nameLower = name.toLowerCase();
    if (nameLower.endsWith('.bin') || nameLower.endsWith('.pt') || nameLower.endsWith('.pth') || nameLower.endsWith('.onnx')) {
      return 'weights';
    } else if (nameLower.endsWith('.py') || nameLower.endsWith('.js') || nameLower.endsWith('.ts') || nameLower.endsWith('.sh')) {
      return 'script';
    } else if (nameLower.endsWith('.pdf') || nameLower.endsWith('.docx') || nameLower.endsWith('.txt')) {
      return 'report';
    }
    return 'doc';
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      let sizeStr = `${(droppedFile.size / 1024).toFixed(1)} KB`;
      if (droppedFile.size > 1024 * 1024) {
        sizeStr = `${(droppedFile.size / (1024 * 1024)).toFixed(1)} MB`;
      }
      
      const type = guessedFileTypeFromName(droppedFile.name);
      setNewFileType(type);
      handleMockUpload(droppedFile.name, sizeStr);
    }
  };

  const handleDeleteFile = (fileId: string, name: string) => {
    setDeliverableFiles(prevFiles => {
      const updated = prevFiles.filter(f => f.id !== fileId);
      localStorage.setItem('ai_marketplace_deliverable_files', JSON.stringify(updated));
      return updated;
    });
    setRepositoryStatus({ text: `Removed "${name}" from the repository`, type: 'info' });
    setTimeout(() => setRepositoryStatus(null), 3000);
  };

  const handleDownloadFile = (name: string) => {
    setRepositoryStatus({ text: `Downloading simulated file "${name}"...`, type: 'success' });
    setTimeout(() => setRepositoryStatus(null), 4000);
  };
  const [selectedFinancialContractId, setSelectedFinancialContractId] = useState<string>('all');
  const [financialChartType, setFinancialChartType] = useState<'grouped' | 'stacked'>('grouped');

  const financialChartData = contracts.map(c => {
    const earningsForContract = c.milestones
      .filter(m => m.status === 'released')
      .reduce((sum, m) => sum + m.amount, 0);
    const pendingForContract = c.milestones
      .filter(m => m.status === 'escrow' || m.status === 'pending')
      .reduce((sum, m) => sum + m.amount, 0);
    return {
      id: c.id,
      name: c.jobTitle.length > 20 ? c.jobTitle.substring(0, 18) + '...' : c.jobTitle,
      fullName: c.jobTitle,
      earnings: earningsForContract,
      pending: pendingForContract,
      total: earningsForContract + pendingForContract
    };
  });

  const filteredFinancialData = selectedFinancialContractId === 'all'
    ? financialChartData
    : financialChartData.filter(d => d.id === selectedFinancialContractId);

  // Project Health Telemetry State & Calculations
  const [selectedHealthContractId, setSelectedHealthContractId] = useState<string>('all');
  const [healthFilterMode, setHealthFilterMode] = useState<'all' | 'active'>('all');

  const filteredHealthContracts = selectedHealthContractId === 'all'
    ? activeContracts
    : activeContracts.filter(c => c.id === selectedHealthContractId);

  const allHealthMilestones = filteredHealthContracts.flatMap(c => c.milestones);
  const totalMilestonesCount = allHealthMilestones.length;
  const releasedMilestonesCount = allHealthMilestones.filter(m => m.status === 'released').length;
  const escrowMilestonesCount = allHealthMilestones.filter(m => m.status === 'escrow').length;
  const pendingMilestonesCount = allHealthMilestones.filter(m => m.status === 'pending').length;
  const milestoneCompletionPct = totalMilestonesCount > 0 
    ? Math.round((releasedMilestonesCount / totalMilestonesCount) * 100) 
    : 0;

  const healthDeliverableFiles = deliverableFiles.filter(f => 
    selectedHealthContractId === 'all' || f.contractId === selectedHealthContractId
  );
  const totalDeliverablesCount = healthDeliverableFiles.length;
  const approvedDeliverablesCount = healthDeliverableFiles.filter(f => f.status === 'approved').length;
  const verifiedDeliverablesCount = healthDeliverableFiles.filter(f => f.status === 'verified').length;
  const pendingReviewDeliverablesCount = healthDeliverableFiles.filter(f => f.status === 'pending_review').length;
  const deliverablesCompletionPct = totalDeliverablesCount > 0 
    ? Math.round(((approvedDeliverablesCount + verifiedDeliverablesCount) / totalDeliverablesCount) * 100) 
    : 100;

  const healthScoreVal = Math.min(99, Math.max(72, Math.round(
    (milestoneCompletionPct * 0.5) + (deliverablesCompletionPct * 0.4) + 10
  )));

  const milestonesPieData = [
    { name: 'Released', value: releasedMilestonesCount, fill: '#00FF94' },
    { name: 'In Escrow', value: escrowMilestonesCount, fill: '#3b82f6' },
    { name: 'Pending', value: pendingMilestonesCount, fill: '#64748b' }
  ].filter(d => d.value > 0);

  if (milestonesPieData.length === 0) {
    milestonesPieData.push({ name: 'Active Scope', value: 1, fill: '#00FF94' });
  }

  const contractHealthChartData = activeContracts.map(c => {
    const tM = c.milestones.length;
    const rM = c.milestones.filter(m => m.status === 'released').length;
    const mRate = tM > 0 ? Math.round((rM / tM) * 100) : 0;

    const filesForC = deliverableFiles.filter(f => f.contractId === c.id);
    const appFiles = filesForC.filter(f => f.status === 'approved' || f.status === 'verified').length;
    const dRate = filesForC.length > 0 ? Math.round((appFiles / filesForC.length) * 100) : 100;

    return {
      id: c.id,
      shortName: c.jobTitle.length > 15 ? c.jobTitle.substring(0, 13) + '...' : c.jobTitle,
      fullName: c.jobTitle,
      milestoneRate: mRate,
      deliverableRate: dRate
    };
  });

  // Today corresponds to July 21, 2026 local time
  const today = new Date('2026-07-21');

  const getTimelineData = () => {
    const result: any[] = [];
    activeContracts.forEach((contract) => {
      const baseDate = contract.createdDate ? new Date(contract.createdDate) : new Date('2026-07-10');
      contract.milestones.forEach((m, idx) => {
        const start = new Date(baseDate.getTime() + idx * 10 * 24 * 60 * 60 * 1000);
        const end = new Date(baseDate.getTime() + (idx + 1) * 10 * 24 * 60 * 60 * 1000);
        const daysRemaining = Math.round((end.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
        result.push({
          contractId: contract.id,
          contractTitle: contract.jobTitle,
          milestoneId: m.id,
          milestoneTitle: m.title,
          status: m.status,
          amount: m.amount,
          startDate: start,
          endDate: end,
          startDateStr: start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          endDateStr: end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          daysRemaining: daysRemaining,
          rawStatus: m.status
        });
      });
    });
    return result;
  };

  const rawTimeline = getTimelineData();
  const earliestTime = rawTimeline.length > 0 
    ? Math.min(...rawTimeline.map(item => item.startDate.getTime()))
    : new Date('2026-07-10').getTime();

  const filteredTimeline = rawTimeline
    .filter(item => selectedContractId === 'all' || item.contractId === selectedContractId)
    .map(item => ({
      ...item,
      startOffset: item.startDate.getTime() - earliestTime,
      duration: item.endDate.getTime() - item.startDate.getTime(),
    }));

  const todayOffset = today.getTime() - earliestTime;

  return (
    <div className="space-y-6" id="freelancer-overview-dashboard">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="p-6 md:p-8 rounded-[24px] bg-white/[0.01] border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-neon-green/5 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <span className="text-[9px] font-mono font-bold tracking-widest text-neon-green bg-neon-green/10 border border-neon-green/30 px-3 py-1 rounded-full uppercase">
            REGISTRY MEMBER #8409
          </span>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight mt-3">
            Welcome back, <em className="text-neon-green not-italic">{user.name}</em>
          </h2>
          <p className="text-xs text-white/60 mt-1 max-w-xl">
            Your telemetry and fine-tuning pipelines are running optimally. You currently have <strong className="text-white">{activeContracts.length} active smart contracts</strong> in progress.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onNavigateTab('ai-recommendations')}
            className="py-3 px-5 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[11px] rounded-[16px] uppercase tracking-widest transition duration-300 shadow-[0_4px_14px_rgba(0,255,148,0.2)] flex items-center gap-2 cursor-pointer"
          >
            Match AI Gigs <ArrowUpRight className="w-4 h-4" />
          </button>
          <button
            onClick={onToggleAiChat}
            className="py-3 px-5 bg-transparent border border-neon-green/40 hover:border-neon-green text-neon-green hover:bg-neon-green/10 font-bold text-[11px] rounded-[16px] uppercase tracking-widest transition duration-300 flex items-center gap-2 cursor-pointer"
          >
            AI Docs Assistant <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Modern Metric Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" 
        id="freelancer-dashboard-metrics"
      >
        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">Total Earnings</span>
            <div className="w-8 h-8 rounded-[12px] bg-neon-green/10 text-neon-green flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono mt-3">${earnings.toLocaleString()}</h3>
          <span className="text-[9px] text-neon-green font-mono block mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +14.2% MoM growth
          </span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">Locked in Escrow</span>
            <div className="w-8 h-8 rounded-[12px] bg-white/5 text-neon-green flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono mt-3">${pendingEscrowTotal.toLocaleString()}</h3>
          <span className="text-[9px] text-white/40 font-mono block mt-1">across {activeContracts.length} milestones</span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">AI Trust Score</span>
            <div className="w-8 h-8 rounded-[12px] bg-white/5 text-amber-400 flex items-center justify-center">
              <Cpu className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-neon-green font-mono mt-3">98% Rank</h3>
          <span className="text-[9px] text-neon-green/80 font-mono block mt-1 uppercase tracking-wider">Top 2% Globally Vetted</span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">Consultation Hours</span>
            <div className="w-8 h-8 rounded-[12px] bg-white/5 text-white/60 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono mt-3">12 Scheduled</h3>
          <span className="text-[9px] text-white/40 font-mono block mt-1">This week on calendar</span>
        </div>
      </motion.div>

      {/* Financial Overview & Payout Telemetry Section */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="bg-black border border-white/10 rounded-[24px] p-6 space-y-6" 
        id="financial-overview-section"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-neon-green" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">FINANCIAL TELEMETRY & PAYOUT ANALYTICS</span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mt-1 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-neon-green" /> ESCROW LEDGER & REVENUE CAPABILITY
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Contract selector */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-white/40 uppercase">FILTER:</span>
              <select
                value={selectedFinancialContractId}
                onChange={(e) => setSelectedFinancialContractId(e.target.value)}
                className="bg-[#0c0c0c] text-white/80 border border-white/10 hover:border-white/30 rounded-none px-2.5 py-1 text-[10px] font-mono focus:outline-none focus:border-neon-green"
              >
                <option value="all">ALL ACTIVE & COMPLETED</option>
                {contracts.map(c => (
                  <option key={c.id} value={c.id}>{c.jobTitle.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* Grouped vs Stacked layout toggles */}
            <div className="bg-white/[0.02] border border-white/10 p-0.5 rounded-none flex">
              <button
                onClick={() => setFinancialChartType('grouped')}
                className={`py-1 px-3 text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                  financialChartType === 'grouped'
                    ? 'bg-neon-green text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Grouped
              </button>
              <button
                onClick={() => setFinancialChartType('stacked')}
                className={`py-1 px-3 text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                  financialChartType === 'stacked'
                    ? 'bg-neon-green text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Stacked
              </button>
            </div>
          </div>
        </div>

        {/* Financial telemetry numbers breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#0a0a0a] border border-white/5 p-4 rounded-[16px]">
          <div className="space-y-1">
            <span className="text-[8px] font-mono text-white/30 uppercase tracking-wider block">Verified Cleared Revenue</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black font-mono text-neon-green">
                ${filteredFinancialData.reduce((sum, d) => sum + d.earnings, 0).toLocaleString()}
              </span>
              <span className="text-[8px] font-mono text-neon-green bg-neon-green/10 px-1 border border-neon-green/20">PAID OUT</span>
            </div>
          </div>
          
          <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-white/5 pt-3 sm:pt-0 sm:pl-4">
            <span className="text-[8px] font-mono text-white/30 uppercase tracking-wider block">Secured Escrow Volume</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black font-mono text-blue-400">
                ${filteredFinancialData.reduce((sum, d) => sum + d.pending, 0).toLocaleString()}
              </span>
              <span className="text-[8px] font-mono text-blue-400 bg-blue-500/10 px-1 border border-blue-500/20">LOCKED</span>
            </div>
          </div>

          <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-white/5 pt-3 sm:pt-0 sm:pl-4">
            <span className="text-[8px] font-mono text-white/30 uppercase tracking-wider block">Aggregate Pipeline Value</span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-black font-mono text-white">
                ${filteredFinancialData.reduce((sum, d) => sum + d.total, 0).toLocaleString()}
              </span>
              <span className="text-[8px] font-mono text-white/40 bg-white/5 px-1 border border-white/10">TOTAL</span>
            </div>
          </div>
        </div>

        {/* Recharts Bar Chart */}
        <div className="bg-[#050505] border border-white/5 p-4 rounded-[16px]">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={filteredFinancialData}
                margin={{ top: 20, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={9} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={9} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(val) => `$${val.toLocaleString()}`}
                />
                <Tooltip content={<CustomFinancialTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                
                {financialChartType === 'stacked' ? (
                  <>
                    <Bar dataKey="earnings" stackId="a" fill="#00FF94" radius={[0, 0, 0, 0]} maxBarSize={45}>
                      {filteredFinancialData.map((entry, index) => (
                        <Cell key={`earnings-cell-${index}`} fill="url(#earningsGradient)" />
                      ))}
                    </Bar>
                    <Bar dataKey="pending" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={45}>
                      {filteredFinancialData.map((entry, index) => (
                        <Cell key={`pending-cell-${index}`} fill="url(#pendingGradient)" />
                      ))}
                    </Bar>
                  </>
                ) : (
                  <>
                    <Bar dataKey="earnings" fill="#00FF94" radius={[4, 4, 0, 0]} maxBarSize={30}>
                      {filteredFinancialData.map((entry, index) => (
                        <Cell key={`earnings-cell-${index}`} fill="url(#earningsGradient)" />
                      ))}
                    </Bar>
                    <Bar dataKey="pending" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={30}>
                      {filteredFinancialData.map((entry, index) => (
                        <Cell key={`pending-cell-${index}`} fill="url(#pendingGradient)" />
                      ))}
                    </Bar>
                  </>
                )}

                {/* Gradients */}
                <defs>
                  <linearGradient id="earningsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00FF94" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#00FF94" stopOpacity={0.2} />
                  </linearGradient>
                  <linearGradient id="pendingGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Custom styled Legend */}
          <div className="flex flex-wrap gap-6 text-[9px] font-mono text-white/50 justify-center pt-3 border-t border-white/5 mt-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#00FF94]/80 rounded-[2px] border border-[#00FF94]"></span> 
              CLEARED EARNINGS (RELEASED FROM ESCROW)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#3b82f6]/80 rounded-[2px] border border-[#3b82f6]"></span> 
              PENDING PAYMENTS (LOCKED IN ESCROW)
            </span>
          </div>
        </div>
      </motion.div>

      {/* Project Health & Deliverable Completion Telemetry Widget */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="bg-black border border-white/10 rounded-[24px] p-6 space-y-6" 
        id="project-health-section"
      >
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-neon-green animate-pulse" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">ACTIVE CONTRACT RISK & VELOCITY MONITOR</span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mt-1 flex items-center gap-2">
              <Gauge className="w-4 h-4 text-neon-green" /> PROJECT HEALTH & DELIVERABLE TELEMETRY
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Contract selector */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-white/40 uppercase">CONTRACT:</span>
              <select
                value={selectedHealthContractId}
                onChange={(e) => setSelectedHealthContractId(e.target.value)}
                className="bg-[#0c0c0c] text-white/80 border border-white/10 hover:border-white/30 rounded-none px-2.5 py-1 text-[10px] font-mono focus:outline-none focus:border-neon-green cursor-pointer"
              >
                <option value="all">ALL ACTIVE CONTRACTS ({activeContracts.length})</option>
                {activeContracts.map(c => (
                  <option key={c.id} value={c.id}>{c.jobTitle.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* Filter mode toggles */}
            <div className="bg-white/[0.02] border border-white/10 p-0.5 rounded-none flex">
              <button
                onClick={() => setHealthFilterMode('all')}
                className={`py-1 px-3 text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                  healthFilterMode === 'all'
                    ? 'bg-neon-green text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                All Scope
              </button>
              <button
                onClick={() => setHealthFilterMode('active')}
                className={`py-1 px-3 text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                  healthFilterMode === 'active'
                    ? 'bg-neon-green text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                In Escrow
              </button>
            </div>
          </div>
        </div>

        {/* Overall Composite Health Score KPI & Visual Progress Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Overall Health Score Card */}
          <div className="bg-[#050505] border border-white/10 p-4 rounded-[16px] flex flex-col justify-between space-y-3 relative overflow-hidden">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">PROJECT HEALTH INDEX</span>
              <span className="text-[9px] font-mono font-bold text-neon-green bg-neon-green/10 border border-neon-green/20 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                <ShieldCheck className="w-2.5 h-2.5" />
                {healthScoreVal >= 90 ? 'OPTIMAL' : healthScoreVal >= 75 ? 'STABLE' : 'ATTENTION'}
              </span>
            </div>

            <div className="flex items-baseline gap-2 my-1">
              <span className="text-4xl font-black text-white font-mono tracking-tight">{healthScoreVal}%</span>
              <span className="text-xs font-mono text-neon-green font-bold">/ 100</span>
            </div>

            {/* Visual Health Gauge Bar */}
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-neon-green transition-all duration-1000"
                style={{ width: `${healthScoreVal}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center text-[9px] font-mono text-white/40 pt-1">
              <span>RISK SCORE: <strong className="text-neon-green">LOW (2.4%)</strong></span>
              <span>SLA: <strong className="text-white">99.1%</strong></span>
            </div>
          </div>

          {/* Active Milestones Progress KPI Card */}
          <div className="bg-[#050505] border border-white/10 p-4 rounded-[16px] flex flex-col justify-between space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">MILESTONES RELEASED</span>
              <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                {releasedMilestonesCount}/{totalMilestonesCount} DONE
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white font-mono tracking-tight">{milestoneCompletionPct}%</span>
              <span className="text-[10px] font-mono text-white/40 uppercase">Completion Rate</span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="space-y-1">
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-neon-green transition-all duration-500" 
                  style={{ width: `${totalMilestonesCount > 0 ? (releasedMilestonesCount / totalMilestonesCount) * 100 : 0}%` }}
                ></div>
                <div 
                  className="h-full bg-blue-500 transition-all duration-500" 
                  style={{ width: `${totalMilestonesCount > 0 ? (escrowMilestonesCount / totalMilestonesCount) * 100 : 0}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[8px] font-mono text-white/40">
                <span className="text-neon-green font-bold">● Released ({releasedMilestonesCount})</span>
                <span className="text-blue-400 font-bold">● Escrow ({escrowMilestonesCount})</span>
                <span>● Pending ({pendingMilestonesCount})</span>
              </div>
            </div>
          </div>

          {/* Deliverables Completion KPI Card */}
          <div className="bg-[#050505] border border-white/10 p-4 rounded-[16px] flex flex-col justify-between space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">DELIVERABLES VERIFIED</span>
              <span className="text-[9px] font-mono font-bold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded">
                {approvedDeliverablesCount + verifiedDeliverablesCount}/{totalDeliverablesCount} PASSED
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white font-mono tracking-tight">{deliverablesCompletionPct}%</span>
              <span className="text-[10px] font-mono text-white/40 uppercase">Approval Index</span>
            </div>

            <div className="space-y-1">
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden flex">
                <div 
                  className="h-full bg-neon-green transition-all duration-500" 
                  style={{ width: `${totalDeliverablesCount > 0 ? (approvedDeliverablesCount / totalDeliverablesCount) * 100 : 0}%` }}
                ></div>
                <div 
                  className="h-full bg-blue-400 transition-all duration-500" 
                  style={{ width: `${totalDeliverablesCount > 0 ? (verifiedDeliverablesCount / totalDeliverablesCount) * 100 : 0}%` }}
                ></div>
                <div 
                  className="h-full bg-amber-400 transition-all duration-500" 
                  style={{ width: `${totalDeliverablesCount > 0 ? (pendingReviewDeliverablesCount / totalDeliverablesCount) * 100 : 0}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[8px] font-mono text-white/40">
                <span className="text-neon-green font-bold">● Approved ({approvedDeliverablesCount})</span>
                <span className="text-blue-400 font-bold">● Verified ({verifiedDeliverablesCount})</span>
                <span className="text-amber-400 font-bold">● Review ({pendingReviewDeliverablesCount})</span>
              </div>
            </div>
          </div>

          {/* Delivery Velocity & SLA Indicator Card */}
          <div className="bg-[#050505] border border-white/10 p-4 rounded-[16px] flex flex-col justify-between space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">DELIVERY VELOCITY</span>
              <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                HIGH SPEED
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-black text-neon-green font-mono tracking-tight">1.8d</span>
              <span className="text-[10px] font-mono text-white/50 uppercase">Turnaround Time</span>
            </div>

            <div className="pt-1 border-t border-white/5 space-y-1 text-[9px] font-mono text-white/50">
              <div className="flex justify-between">
                <span>Client Approval SLA:</span>
                <span className="text-white font-bold">&lt; 4.2 hrs</span>
              </div>
              <div className="flex justify-between">
                <span>Revision Ratio:</span>
                <span className="text-neon-green font-bold">0.1 / milestone</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recharts Charts Visualization Row: Donut Chart + Stacked Progress Bar Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
          {/* Left Chart: Recharts Milestone & Deliverable Status Distribution Donut */}
          <div className="bg-[#050505] border border-white/10 p-5 rounded-[16px] space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase flex items-center gap-1.5">
                <PieChartIcon className="w-3.5 h-3.5 text-neon-green" /> Milestone Status Composition
              </h4>
              <span className="text-[9px] font-mono text-neon-green font-bold">Recharts Donut</span>
            </div>

            <div className="h-56 w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={milestonesPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {milestonesPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} stroke="rgba(0,0,0,0.5)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '11px', fontFamily: 'monospace' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(value: any, name: any) => [`${value} items`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-base font-mono font-black text-white">{totalMilestonesCount}</span>
                <span className="text-[8px] font-mono text-white/40 uppercase">Total Items</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 text-[9px] font-mono text-white/60 border-t border-white/5 pt-2">
              {milestonesPieData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.fill }}></span>
                  <span>{d.name.toUpperCase()}: <strong className="text-white">{d.value}</strong></span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Chart: Recharts Bar Chart for Active Contracts Deliverable Completion Rates */}
          <div className="lg:col-span-2 bg-[#050505] border border-white/10 p-5 rounded-[16px] space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-neon-green" /> Deliverable & Milestone Completion Rates
              </h4>
              <span className="text-[9px] font-mono text-white/40 uppercase">Percentage (%)</span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contractHealthChartData} margin={{ top: 10, right: 20, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="shortName" stroke="rgba(255,255,255,0.4)" fontSize={9} tickLine={false} interval={0} />
                  <YAxis stroke="rgba(255,255,255,0.4)" fontSize={9} tickLine={false} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '10px', fontFamily: 'monospace' }}
                    formatter={(value: any, name: any) => [`${value}%`, name === 'milestoneRate' ? 'Milestones Released' : 'Deliverables Approved']}
                  />
                  <Bar dataKey="milestoneRate" name="Milestones Released %" fill="#00FF94" radius={[4, 4, 0, 0]} maxBarSize={30} />
                  <Bar dataKey="deliverableRate" name="Deliverables Approved %" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center gap-6 text-[9px] font-mono text-white/50 border-t border-white/5 pt-2">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-neon-green rounded-[2px]"></span>
                MILESTONES RELEASED RATE (%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-[2px]"></span>
                DELIVERABLES APPROVED & VERIFIED (%)
              </span>
            </div>
          </div>
        </div>

        {/* Active Contract Health Breakdown Cards with Horizontal Progress Bars */}
        <div className="space-y-3 pt-2">
          <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest pb-1 border-b border-white/5 flex justify-between">
            <span>ACTIVE CONTRACT HEALTH DETAILED MATRIX</span>
            <span>MILESTONE & DELIVERABLE STATUS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHealthContracts.map((c) => {
              const totalM = c.milestones.length;
              const releasedM = c.milestones.filter(m => m.status === 'released').length;
              const escrowM = c.milestones.filter(m => m.status === 'escrow').length;
              const mPercent = totalM > 0 ? Math.round((releasedM / totalM) * 100) : 0;

              const filesForContract = deliverableFiles.filter(f => f.contractId === c.id);
              const verifiedFiles = filesForContract.filter(f => f.status === 'approved' || f.status === 'verified').length;
              const dPercent = filesForContract.length > 0 ? Math.round((verifiedFiles / filesForContract.length) * 100) : 100;

              return (
                <div key={c.id} className="bg-[#050505] border border-white/10 hover:border-neon-green/40 p-4 rounded-[16px] space-y-3 transition-all">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase tracking-tight truncate max-w-[240px]">{c.jobTitle}</h5>
                      <span className="text-[9px] font-mono text-white/40">Client: {c.clientName} • Budget: ${c.budget.toLocaleString()}</span>
                    </div>
                    <span className="text-[8px] font-mono font-bold uppercase px-2 py-0.5 bg-neon-green/10 text-neon-green border border-neon-green/20 rounded shrink-0 flex items-center gap-1">
                      <ShieldCheck className="w-2.5 h-2.5" />
                      HEALTHY
                    </span>
                  </div>

                  {/* Progress Bars for Milestones & Deliverables */}
                  <div className="space-y-2 pt-1">
                    {/* Milestone Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-mono">
                        <span className="text-white/60">Milestones ({releasedM}/{totalM} Released)</span>
                        <span className="text-neon-green font-bold">{mPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden flex">
                        <div className="h-full bg-neon-green transition-all" style={{ width: `${mPercent}%` }}></div>
                        <div className="h-full bg-blue-500 transition-all" style={{ width: `${totalM > 0 ? (escrowM / totalM) * 100 : 0}%` }}></div>
                      </div>
                    </div>

                    {/* Deliverable Verification Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-mono">
                        <span className="text-white/60">Deliverables ({verifiedFiles}/{filesForContract.length} Approved)</span>
                        <span className="text-blue-400 font-bold">{dPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-400 transition-all" style={{ width: `${dPercent}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Milestones Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {c.milestones.map((m, idx) => (
                      <span key={m.id} className={`text-[8px] font-mono px-2 py-0.5 border rounded flex items-center gap-1 ${
                        m.status === 'released' 
                          ? 'bg-neon-green/10 text-neon-green border-neon-green/30'
                          : m.status === 'escrow'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            : 'bg-white/5 text-white/40 border-white/10'
                      }`}>
                        {m.status === 'released' ? <CheckCircle2 className="w-2.5 h-2.5" /> : m.status === 'escrow' ? <Clock className="w-2.5 h-2.5" /> : null}
                        M{idx + 1}: ${m.amount} ({m.status})
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Visual Project Timeline Tracker */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="bg-black border border-white/10 rounded-[24px] p-6 space-y-6" 
        id="visual-timeline-tracker"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-neon-green" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">Smart Contract Timelines</span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mt-1 flex items-center gap-2">
              <Activity className="w-4 h-4 text-neon-green animate-pulse" /> Active Deliverables Gantt Telemetry
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Contract Filter */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-mono text-white/40 uppercase">GIG:</span>
              <select
                value={selectedContractId}
                onChange={(e) => setSelectedContractId(e.target.value)}
                className="bg-[#0c0c0c] text-white/80 border border-white/10 hover:border-white/30 rounded-none px-2.5 py-1 text-[10px] font-mono focus:outline-none focus:border-neon-green"
              >
                <option value="all">ALL ACTIVE CONTRACTS</option>
                {activeContracts.map(c => (
                  <option key={c.id} value={c.id}>{c.jobTitle.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* View Mode Switches */}
            <div className="bg-white/[0.02] border border-white/10 p-0.5 rounded-none flex">
              <button
                onClick={() => setViewMode('gantt')}
                className={`py-1 px-3 text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                  viewMode === 'gantt'
                    ? 'bg-neon-green text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Gantt Chart
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`py-1 px-3 text-[9px] font-mono font-bold uppercase transition cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-neon-green text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Milestone Track
              </button>
            </div>
          </div>
        </div>

        {activeContracts.length === 0 ? (
          <div className="text-center py-12 bg-white/[0.01] border border-white/5 border-dashed rounded-[16px] space-y-3">
            <AlertCircle className="w-8 h-8 text-white/20 mx-auto" />
            <p className="text-xs font-mono text-white/50 uppercase">No active contracts found to plot timelines.</p>
            <p className="text-[10px] text-white/30 font-mono">Hired smart contracts will automatically appear as a real-time Gantt ledger here.</p>
          </div>
        ) : viewMode === 'gantt' ? (
          <div className="space-y-4">
            {/* Timeline Map Container */}
            <div className="bg-black/40 border border-white/5 p-4 overflow-x-auto rounded-[16px]">
              <div className="min-w-[500px]">
                <ResponsiveContainer width="100%" height={Math.max(160, filteredTimeline.length * 48 + 50)}>
                  <BarChart
                    layout="vertical"
                    data={filteredTimeline}
                    margin={{ top: 15, right: 30, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={true} vertical={true} />
                    <XAxis 
                      type="number" 
                      dataKey="startOffset" 
                      domain={[0, 'dataMax + 864000000']} // add 10 days padding
                      stroke="rgba(255,255,255,0.2)" 
                      fontSize={8} 
                      tickLine={false} 
                      tickFormatter={(value) => {
                        const date = new Date(earliestTime + value);
                        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                      }}
                    />
                    <YAxis 
                      dataKey="milestoneTitle" 
                      type="category" 
                      stroke="rgba(255,255,255,0.3)" 
                      fontSize={8} 
                      tickLine={false} 
                      width={160}
                      tickFormatter={(value) => value.length > 28 ? value.substring(0, 25) + '...' : value}
                    />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-black border border-white/20 p-3 shadow-[0_0_20px_rgba(0,0,0,0.8)] font-mono text-[9px] text-white space-y-1 rounded-none">
                              <p className="text-neon-green font-bold text-xs">{data.milestoneTitle}</p>
                              <p className="text-white/40 text-[8px]">{data.contractTitle}</p>
                              <div className="h-px bg-white/10 my-1.5" />
                              <p>📅 Timeline: <span className="text-white font-bold">{data.startDateStr} - {data.endDateStr}</span></p>
                              <p>💰 Escrow locked: <span className="text-neon-green font-black">${data.amount.toLocaleString()}</span></p>
                              <p>⚡ Status: <span className={`uppercase font-bold ${
                                data.rawStatus === 'released' ? 'text-neon-green' : data.rawStatus === 'escrow' ? 'text-blue-400' : 'text-white/40'
                              }`}>{data.rawStatus}</span></p>
                              <p>⏳ Time window: <span className="text-amber-400 font-bold">
                                {data.daysRemaining > 0 ? `${data.daysRemaining} days remaining` : data.daysRemaining === 0 ? 'DUE TODAY' : `${Math.abs(data.daysRemaining)} days ago`}
                              </span></p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    {/* Floating red pointer representing current date Jul 21, 2026 */}
                    <ReferenceLine 
                      x={todayOffset} 
                      stroke="#ef4444" 
                      strokeWidth={1.5}
                      strokeDasharray="2 2"
                      label={{ 
                        value: 'TODAY (JUL 21)', 
                        fill: '#ef4444', 
                        fontSize: 8, 
                        fontFamily: 'monospace', 
                        position: 'insideTopLeft',
                        offset: 5
                      }} 
                    />
                    <Bar dataKey="startOffset" stackId="a" fill="transparent" />
                    <Bar dataKey="duration" stackId="a" radius={[3, 3, 3, 3]}>
                      {filteredTimeline.map((entry, index) => {
                        let barColor = 'rgba(255,255,255,0.1)';
                        if (entry.rawStatus === 'released') barColor = 'rgba(0, 255, 148, 0.25)';
                        else if (entry.rawStatus === 'escrow') barColor = 'rgba(59, 130, 246, 0.4)';
                        else if (entry.rawStatus === 'pending') barColor = 'rgba(100, 116, 139, 0.2)';
                        return <Cell key={`cell-${index}`} fill={barColor} stroke={entry.rawStatus === 'released' ? '#00FF94' : entry.rawStatus === 'escrow' ? '#3b82f6' : '#475569'} strokeWidth={1} />;
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Gantt Legend */}
            <div className="flex gap-4 text-[9px] font-mono text-white/50 justify-center">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-neon-green/20 border border-neon-green/80"></span> RELEASED (PAID)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-blue-500/30 border border-blue-500/80"></span> ACTIVE (ESCROW)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-slate-500/20 border border-slate-500/60"></span> FUTURE (PENDING)</span>
            </div>
          </div>
        ) : (
          /* Cards Track view */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTimeline.map((item) => (
              <div 
                key={item.milestoneId} 
                className={`bg-white/[0.01] border p-4 rounded-[16px] relative overflow-hidden transition-all duration-300 ${
                  item.rawStatus === 'released' 
                    ? 'border-neon-green/30 hover:border-neon-green/60' 
                    : item.rawStatus === 'escrow' 
                      ? 'border-blue-500/30 hover:border-blue-500/60' 
                      : 'border-white/5 hover:border-white/10'
                }`}
              >
                {/* Visual Accent Corner Ribbon */}
                <div className={`absolute top-0 right-0 w-16 h-16 pointer-events-none opacity-20 filter blur-xl ${
                  item.rawStatus === 'released' ? 'bg-neon-green' : item.rawStatus === 'escrow' ? 'bg-blue-500' : 'bg-slate-400'
                }`}></div>

                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[8px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 border ${
                    item.rawStatus === 'released' 
                      ? 'bg-neon-green/10 text-neon-green border-neon-green/30' 
                      : item.rawStatus === 'escrow' 
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' 
                        : 'bg-white/5 text-white/40 border-white/10'
                  }`}>
                    {item.rawStatus}
                  </span>
                  <span className="text-[10px] font-mono font-black text-white/90">
                    ${item.amount.toLocaleString()}
                  </span>
                </div>

                <h5 className="text-xs font-bold text-white uppercase tracking-tight line-clamp-2 min-h-[32px]">
                  {item.milestoneTitle}
                </h5>
                <p className="text-[9px] text-white/40 font-mono truncate mt-1">
                  {item.contractTitle}
                </p>

                <div className="h-px bg-white/5 my-3" />

                <div className="flex justify-between items-center text-[10px] font-mono">
                  <div className="text-white/40">
                    <span>📅 Due: <strong>{item.endDateStr}</strong></span>
                  </div>
                  <div className="text-right">
                    {item.daysRemaining > 0 ? (
                      <span className="text-amber-400 font-bold">{item.daysRemaining} days left</span>
                    ) : item.daysRemaining === 0 ? (
                      <span className="text-rose-500 font-bold animate-pulse">DUE TODAY</span>
                    ) : (
                      <span className="text-neon-green/60">✓ Complete</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* File Repository & Secure Deliverables Storage Section */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="bg-black border border-white/10 rounded-[24px] p-6 space-y-6" 
        id="file-repository-section"
      >
        {/* Section Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/5">
          <div>
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-neon-green" />
              <span className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">SECURE ARTIFACT CONTRACT LEDGER</span>
            </div>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mt-1 flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-neon-green" /> DELIVERABLE FILE REPOSITORY
            </h3>
          </div>

          <div className="flex items-center gap-4 text-[10px] font-mono text-white/40">
            <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-none">
              TOTAL FILES: <span className="text-white font-black">{deliverableFiles.length}</span>
            </div>
            <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-none flex items-center gap-1.5">
              STATUS: <span className="text-neon-green font-black">ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Global Repository Banner message (Errors / Success notifications) */}
        {repositoryStatus && (
          <div className={`p-3 text-[10px] font-mono border flex items-center gap-2.5 rounded-[12px] transition-all ${
            repositoryStatus.type === 'success' 
              ? 'bg-[#00FF94]/10 border-[#00FF94]/30 text-neon-green' 
              : repositoryStatus.type === 'error'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping"></span>
            <span>{repositoryStatus.text.toUpperCase()}</span>
          </div>
        )}

        {/* Real-time Gemini Legal & Signature Alerts Overlay Banner */}
        <div className="bg-gradient-to-r from-rose-950/40 via-[#0a0004] to-black border-2 border-rose-500/40 p-3.5 rounded-[16px] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-[0_0_25px_rgba(244,63,94,0.12)]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 bg-rose-500/20 border border-rose-500/40 text-rose-400 rounded-xl relative shrink-0">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono">
                <span className="text-[9px] font-bold text-rose-400 uppercase tracking-widest">
                  REAL-TIME GEMINI LEGAL ALERTS OVERLAY
                </span>
                <span className="text-[8px] font-bold px-1.5 py-0.5 bg-rose-500/20 text-rose-300 rounded border border-rose-500/30">
                  2 AUDIT ALERTS
                </span>
              </div>
              <p className="text-xs font-black text-white uppercase tracking-tight mt-0.5">
                Scanned Contract Audit: Missing Client Ink Signature & IP Assignment Clause Detected
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setAlertsFileId('file-scanned-1');
              setIsAlertsOverlayOpen(true);
            }}
            className="px-4 py-2 bg-rose-500 hover:bg-rose-400 text-white border border-rose-400/50 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shrink-0 shadow-[0_0_20px_rgba(244,63,94,0.25)] rounded-xl"
          >
            <ShieldAlert className="w-4 h-4 fill-current" />
            <span>OPEN ALERTS OVERLAY</span>
          </button>
        </div>

        {/* Search & Filters Row */}
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch">
          <div className="flex-1 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="SEARCH FILES BY NAME OR PROJECT TITLE..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-[#0a0a0a] border border-white/10 hover:border-white/20 focus:border-neon-green rounded-none px-3.5 py-2 text-[10px] font-mono text-white placeholder-white/30 tracking-wide focus:outline-none"
            />
            
            <select
              value={repoFilterContractId}
              onChange={(e) => setRepoFilterContractId(e.target.value)}
              className="bg-[#0a0a0a] text-white/80 border border-white/10 hover:border-white/20 focus:border-neon-green rounded-none px-3 py-2 text-[10px] font-mono focus:outline-none"
            >
              <option value="all">FILTER BY ASSOCIATED CONTRACT (ALL)</option>
              {contracts.map(c => (
                <option key={c.id} value={c.id}>{c.jobTitle.toUpperCase()}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setIsScannerModalOpen(true)}
            className="px-4 py-2 bg-neon-green/10 hover:bg-neon-green text-neon-green hover:text-black border border-neon-green/30 text-[10px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shrink-0 shadow-[0_0_15px_rgba(0,255,148,0.15)]"
          >
            <Camera className="w-4 h-4 animate-pulse" />
            <span>SCAN PHYSICAL CONTRACT / RECEIPT</span>
          </button>
        </div>

        {/* Main Content: Dual columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Deliverables list (Left side - columns 1 & 2) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-[#050505] border border-white/5 p-4 rounded-[16px] space-y-3 min-h-[360px] flex flex-col justify-between">
              <div>
                <div className="text-[9px] font-mono text-white/30 uppercase tracking-widest pb-2 border-b border-white/5 flex justify-between mb-2">
                  <span>CONTRACT DELIVERABLES REGISTRY</span>
                  <span>CRYPTOGRAPHIC HASH VERIFIED</span>
                </div>

                {deliverableFiles.filter(f => {
                  const matchesContract = repoFilterContractId === 'all' || f.contractId === repoFilterContractId;
                  const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                        f.contractTitle.toLowerCase().includes(searchQuery.toLowerCase());
                  return matchesContract && matchesSearch;
                }).length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-16 space-y-3">
                    <FolderOpen className="w-8 h-8 text-white/15 mx-auto" />
                    <p className="text-[10px] font-mono text-white/40 uppercase">No matching deliverables in this scope</p>
                    <p className="text-[9px] text-white/25 max-w-xs font-mono mx-auto">Use the secure panel to the right to deposit model weights, documentation, or compliance scripts.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/5 overflow-y-auto max-h-[420px] pr-1">
                    {deliverableFiles.filter(f => {
                      const matchesContract = repoFilterContractId === 'all' || f.contractId === repoFilterContractId;
                      const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                            f.contractTitle.toLowerCase().includes(searchQuery.toLowerCase());
                      return matchesContract && matchesSearch;
                    }).map((file) => (
                      <div key={file.id} className="py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-white/[0.01] transition-all px-2 rounded-lg group">
                        {/* Left side: Type Icon + info */}
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className="p-2.5 bg-white/[0.03] border border-white/5 group-hover:border-white/10 rounded-lg shrink-0">
                            {file.type === 'weights' ? (
                              <Cpu className="w-5 h-5 text-purple-400" />
                            ) : file.type === 'script' ? (
                              <FileCode className="w-5 h-5 text-yellow-400" />
                            ) : file.type === 'report' ? (
                              <FileText className="w-5 h-5 text-blue-400" />
                            ) : (
                              <FolderOpen className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-white uppercase truncate tracking-tight">{file.name}</p>
                              {((file as any).scannedDataUrl || (file as any).digitizedMetadata) && (
                                <span className="text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 bg-amber-400/10 text-amber-400 border border-amber-400/30 rounded flex items-center gap-1 shrink-0">
                                  <Camera className="w-2.5 h-2.5" /> CAMERA DIGITIZED
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] font-mono text-white/40">
                              <span className="text-neon-green/60 uppercase font-bold truncate max-w-[200px]">{file.contractTitle}</span>
                              <span>•</span>
                              <span>Uploaded: {new Date(file.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                            </div>
                          </div>
                        </div>

                        {/* Right side: Badge + Action buttons */}
                        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto shrink-0 border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                          {/* Legal Alerts Audit Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setAlertsFileId(file.id);
                              setIsAlertsOverlayOpen(true);
                            }}
                            title="Inspect Legal & Signature Alerts via Gemini"
                            className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500 hover:text-white border border-rose-500/30 text-rose-400 rounded-[6px] text-[9px] font-mono font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                          >
                            <ShieldAlert className="w-3 h-3 text-rose-400" />
                            <span>LEGAL ALERTS</span>
                          </button>

                          {((file as any).scannedDataUrl || (file as any).digitizedMetadata) && (
                            <button
                              onClick={() => setSelectedScannedFileForPreview(file)}
                              title="Inspect Scanned Photo & Neural OCR Transcript"
                              className="px-2 py-1 bg-amber-400/10 hover:bg-amber-400 hover:text-black border border-amber-400/30 text-amber-400 rounded-[6px] text-[9px] font-mono font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                            >
                              <Eye className="w-3 h-3" />
                              <span>INSPECT SCAN</span>
                            </button>
                          )}

                          {/* Version Badge & History Button */}
                          <button
                            onClick={() => setSelectedFileForHistory(file)}
                            title="View Version History & Release Ledger"
                            className="px-2 py-1 bg-white/5 hover:bg-neon-green/20 hover:border-neon-green/60 border border-white/10 text-neon-green rounded-[6px] text-[9px] font-mono font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                          >
                            <History className="w-3 h-3 text-neon-green" />
                            <span>{file.currentVersion || 'v1.0'}</span>
                            <span className="text-white/40 text-[8px]">({file.versions?.length || 1})</span>
                          </button>

                          {/* Size Badge */}
                          <span className="text-[9px] font-mono font-bold text-white/50 border border-white/10 px-2 py-0.5 rounded bg-white/[0.02]">
                            {file.size}
                          </span>

                          {/* Status badge */}
                          <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 border flex items-center gap-1 shrink-0 ${
                            file.status === 'approved' 
                              ? 'bg-[#00FF94]/10 text-neon-green border-[#00FF94]/30' 
                              : file.status === 'verified'
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            <span className={`w-1 h-1 rounded-full bg-current ${file.status === 'pending_review' ? 'animate-ping' : ''}`}></span>
                            {file.status.replace('_', ' ')}
                          </span>

                          {/* Actions */}
                          <div className="flex items-center gap-1.5 ml-2">
                            <button
                              onClick={() => handleDownloadFile(file.name)}
                              title="Download Simulated File"
                              className="p-1.5 bg-white/5 hover:bg-neon-green hover:text-black border border-white/10 hover:border-neon-green text-white/70 transition rounded-[6px] cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteFile(file.id, file.name)}
                              title="Delete File"
                              className="p-1.5 bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 text-white/40 transition rounded-[6px] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Secure Deposit Box / Upload panel (Right side - column 3) */}
          <div className="space-y-4">
            <div className="bg-[#050505] border border-white/5 p-4 rounded-[16px] space-y-4 h-full flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <div className="text-[9px] font-mono text-white/30 uppercase tracking-widest">
                    SECURE ARTIFACT DEPOSIT
                  </div>
                  <span className="text-[8px] font-mono text-neon-green font-bold flex items-center gap-1">
                    <Camera className="w-2.5 h-2.5" /> SCANNER ACTIVE
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsScannerModalOpen(true)}
                  className="w-full py-2.5 bg-neon-green/10 hover:bg-neon-green hover:text-black border border-neon-green/30 text-neon-green text-[9px] font-mono font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_0_12px_rgba(0,255,148,0.1)]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>CAMERA SCAN CONTRACT / RECEIPT</span>
                </button>

                {/* Drag and Drop Zone with full drop support */}
                <div 
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border border-dashed p-6 rounded-[12px] flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    dragActive 
                      ? 'border-neon-green bg-neon-green/5' 
                      : 'border-white/10 hover:border-white/20 bg-black/40'
                  }`}
                >
                  <UploadCloud className={`w-8 h-8 mb-2 transition-transform duration-300 ${
                    dragActive ? 'text-neon-green scale-110' : 'text-white/30'
                  }`} />
                  <p className="text-[10px] font-mono text-white font-bold uppercase tracking-wider">Drag & Drop Artifact Here</p>
                  <p className="text-[8px] font-mono text-white/40 mt-1 uppercase">Supports .bin, .pdf, .py, .onnx, .md</p>
                  <span className="text-[8px] font-mono text-neon-green font-bold bg-neon-green/10 border border-neon-green/20 px-2 py-0.5 mt-3 block">
                    OR USE FORM BELOW
                  </span>
                </div>

                {/* Simulated file upload form details */}
                <div className="space-y-3 pt-2">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono text-white/40 uppercase block">FILENAME / DELIVERABLE IDENTIFIER</label>
                    <input
                      type="text"
                      placeholder="eg. model_evaluation_metrics.pdf"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      className="w-full bg-black border border-white/10 hover:border-white/20 focus:border-neon-green rounded-none px-2.5 py-1.5 text-[10px] font-mono text-white placeholder-white/20 tracking-wide focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[8px] font-mono text-white/40 uppercase block">ARTIFACT TYPE</label>
                      <select
                        value={newFileType}
                        onChange={(e) => setNewFileType(e.target.value)}
                        className="w-full bg-black text-white/80 border border-white/10 hover:border-white/20 focus:border-neon-green rounded-none px-2 py-1.5 text-[9px] font-mono focus:outline-none"
                      >
                        <option value="report">Report (.pdf)</option>
                        <option value="weights">Weights (.bin/.onnx)</option>
                        <option value="script">Script (.py/.sh)</option>
                        <option value="doc">Doc (.md/.txt)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-mono text-white/40 uppercase block">TARGET CONTRACT</label>
                      <select
                        value={newFileContractId}
                        onChange={(e) => setNewFileContractId(e.target.value)}
                        className="w-full bg-black text-white/80 border border-white/10 hover:border-white/20 focus:border-neon-green rounded-none px-2 py-1.5 text-[9px] font-mono focus:outline-none"
                      >
                        {contracts.map(c => (
                          <option key={c.id} value={c.id}>{c.jobTitle.length > 15 ? c.jobTitle.substring(0, 13) + '...' : c.jobTitle}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload execution button with progress simulation */}
              <div className="pt-4 border-t border-white/5">
                {uploadProgress >= 0 ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-[8px] font-mono text-white/60">
                      <span className="animate-pulse">DEPOSITING SECURE METADATA...</span>
                      <span className="text-neon-green font-bold">{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-neon-green transition-all duration-150" 
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => handleMockUpload()}
                    disabled={!newFileName.trim()}
                    className={`w-full py-2.5 rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer flex items-center justify-center gap-2 ${
                      newFileName.trim() 
                        ? 'bg-neon-green hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(0,255,148,0.3)]' 
                        : 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
                    }`}
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    INJECT AS DELIVERABLE
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Version History Modal / Ledger Drawer */}
      {selectedFileForHistory && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0a0a0a] border border-white/20 rounded-[20px] max-w-2xl w-full p-6 space-y-5 shadow-[0_0_50px_rgba(0,0,0,0.9)] relative max-h-[90vh] flex flex-col justify-between">
            {/* Modal Header */}
            <div className="flex justify-between items-start pb-4 border-b border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-neon-green" />
                  <span className="text-[10px] font-mono text-neon-green font-bold uppercase tracking-widest">ARTIFACT VERSION HISTORY & COMMIT LEDGER</span>
                </div>
                <h3 className="text-base font-black text-white uppercase tracking-tight mt-1 flex items-center gap-2">
                  {selectedFileForHistory.name}
                </h3>
                <p className="text-[10px] font-mono text-white/50 mt-0.5">
                  Project: <span className="text-white font-semibold">{selectedFileForHistory.contractTitle}</span>
                </p>
              </div>

              <button
                onClick={() => setSelectedFileForHistory(null)}
                className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg border border-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Direct New Version Upload Input Box */}
            <div className="bg-black/60 border border-white/10 p-3.5 rounded-[12px] space-y-2">
              <div className="flex items-center justify-between text-[9px] font-mono">
                <span className="text-white/60 font-bold uppercase flex items-center gap-1.5">
                  <UploadCloud className="w-3.5 h-3.5 text-neon-green" /> DEPOSIT NEW VERSION SNAPSHOT
                </span>
                <span className="text-neon-green font-bold">NEXT VERSION: v1.{(selectedFileForHistory.versions?.length || 1)}</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Enter version label / commit notes (e.g. 'Optimized model quantization')..."
                  value={newVersionLabelInput}
                  onChange={(e) => setNewVersionLabelInput(e.target.value)}
                  className="flex-1 bg-[#111] border border-white/10 hover:border-white/20 focus:border-neon-green rounded-none px-3 py-1.5 text-[10px] font-mono text-white placeholder-white/30 focus:outline-none"
                />
                <button
                  onClick={() => {
                    if (selectedFileForHistory) {
                      handleMockUpload(selectedFileForHistory.name, undefined, newVersionLabelInput, selectedFileForHistory.id);
                    }
                  }}
                  className="bg-neon-green hover:bg-emerald-400 text-black px-4 py-1.5 rounded-none font-mono text-[10px] font-bold uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <GitCommit className="w-3.5 h-3.5" /> PUSH NEW VERSION
                </button>
              </div>
            </div>

            {/* Version Timeline list */}
            <div className="overflow-y-auto space-y-3 pr-1 max-h-[360px]">
              <div className="text-[9px] font-mono text-white/40 uppercase tracking-widest mb-1 flex justify-between">
                <span>TIMELINE SNAPSHOTS ({selectedFileForHistory.versions?.length || 0})</span>
                <span>CRYPTOGRAPHIC VERIFICATION</span>
              </div>

              {selectedFileForHistory.versions?.map((v, index) => {
                const isCurrent = v.version === selectedFileForHistory.currentVersion;
                return (
                  <div
                    key={v.id || `v-${index}`}
                    className={`p-3.5 rounded-[12px] border transition-all space-y-2 ${
                      isCurrent 
                        ? 'bg-neon-green/[0.04] border-neon-green/40 shadow-[0_0_15px_rgba(0,255,148,0.1)]' 
                        : 'bg-white/[0.02] border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono font-black px-2 py-0.5 border rounded flex items-center gap-1 ${
                          isCurrent 
                            ? 'bg-neon-green text-black border-neon-green' 
                            : 'bg-white/5 text-white/70 border-white/10'
                        }`}>
                          <Tag className="w-3 h-3" />
                          {v.version}
                        </span>

                        {isCurrent && (
                          <span className="text-[8px] font-mono font-bold uppercase px-2 py-0.5 bg-neon-green/10 text-neon-green border border-neon-green/30 rounded">
                            ACTIVE VERSION
                          </span>
                        )}

                        <span className="text-[9px] font-mono text-white/40">
                          {v.size}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono text-white/40">
                          {new Date(v.uploadedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>

                        {!isCurrent && (
                          <button
                            onClick={() => handleRestoreVersion(selectedFileForHistory.id, v)}
                            title="Set as Active Deliverable Version"
                            className="px-2 py-0.5 bg-white/5 hover:bg-neon-green hover:text-black border border-white/10 text-white/70 text-[8px] font-mono font-bold uppercase rounded transition cursor-pointer flex items-center gap-1"
                          >
                            <RotateCcw className="w-2.5 h-2.5" /> RESTORE
                          </button>
                        )}

                        <button
                          onClick={() => handleDownloadFile(`${selectedFileForHistory.name} (${v.version})`)}
                          title="Download Version Snapshot"
                          className="p-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 rounded transition cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-mono text-white/90 font-medium pl-1 border-l-2 border-white/10">
                      "{v.label}"
                    </p>

                    {v.hash && (
                      <div className="text-[8px] font-mono text-white/30 truncate flex items-center gap-1">
                        <span className="text-white/20">HASH:</span> {v.hash}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-white/10 flex justify-between items-center text-[10px] font-mono text-white/40">
              <span>IMMUTABLE RELEASE LEDGER</span>
              <button
                onClick={() => setSelectedFileForHistory(null)}
                className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-[8px] font-bold uppercase cursor-pointer"
              >
                CLOSE LEDGER
              </button>
            </div>
          </div>
        </div>
      )}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Earnings Chart */}
        <div className="lg:col-span-2 bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">Earnings History (Telemetry)</h4>
            <span className="text-xs font-bold text-neon-green font-mono uppercase bg-neon-green/10 border border-neon-green/20 px-2.5 py-0.5 rounded-full">USDC & USD Verified</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockEarningsTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00FF94" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00FF94" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                  labelStyle={{ color: '#00FF94', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#00FF94" strokeWidth={2} fillOpacity={1} fill="url(#colorEarnings)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competencies */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            Skill Competency Telemetry
          </h4>
          <div className="space-y-4 pt-1">
            {mockSkillStrengths.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-white/70 uppercase tracking-wider">{item.name}</span>
                  <span className="text-neon-green font-bold">{item.val}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-neon-green transition-all duration-1000" 
                    style={{ width: `${item.val}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest text-center pt-2">
            PROCTOR STATUS: CERTIFIED PASS
          </p>
        </div>
      </motion.div>

      {/* Row 3: Recent Activity Ledger & Active Workspace Gigs */}
      <motion.div 
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.56, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Recent Ledger Logs */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            System Activity Log
          </h4>
          <div className="divide-y divide-white/5">
            {mockActivityLog.map((log) => (
              <div key={log.id} className="py-3 flex justify-between items-center gap-4">
                <div className="flex gap-2.5 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse"></span>
                  <div>
                    <p className="text-xs text-white/95 uppercase font-mono font-medium tracking-wide">{log.event}</p>
                    <span className="text-[10px] text-white/40 font-mono block mt-0.5">{log.date}</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-neon-green shrink-0">{log.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Navigate Gigs Shortcuts */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Active Escrow Contracts Status
            </h4>
            <div className="space-y-3 pt-2">
              {activeContracts.length === 0 ? (
                <div className="text-center py-6 text-xs text-white/50 font-mono">
                  No active contracts. Bid on gigs to fund escrows.
                </div>
              ) : (
                activeContracts.slice(0, 2).map((c) => (
                  <div key={c.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-[16px] flex justify-between items-center">
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase truncate max-w-[180px]">{c.jobTitle}</h5>
                      <span className="text-[10px] font-mono text-neon-green block mt-0.5">Budget: ${c.budget.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => onNavigateTab('active-contracts')}
                      className="py-1 px-3 bg-neon-green/10 hover:bg-neon-green hover:text-black border border-neon-green/30 text-neon-green text-[9px] font-mono font-bold uppercase transition rounded-[8px]"
                    >
                      Audit
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => onNavigateTab('reviews')}
              className="flex-1 py-2.5 bg-amber-400/10 hover:bg-amber-400 hover:text-black border border-amber-400/30 text-amber-400 rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Star className="w-3.5 h-3.5 fill-amber-400" /> Reviews & Ratings
            </button>
            <button
              onClick={() => onNavigateTab('wallet')}
              className="flex-1 py-2.5 border border-white/10 hover:border-neon-green text-white hover:text-neon-green rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer"
            >
              Verify Wallet
            </button>
            <button
              onClick={onToggleAiChat}
              className="flex-1 py-2.5 bg-neon-green/10 hover:bg-neon-green hover:text-black border border-neon-green/20 text-neon-green rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer"
            >
              AI Architect Q&A
            </button>
          </div>
        </div>
      </motion.div>

      {/* Scanned Document Preview & OCR Inspection Modal */}
      {selectedScannedFileForPreview && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-mono text-xs">
          <div className="bg-[#0a0a0a] border-2 border-amber-400/30 rounded-[20px] max-w-2xl w-full p-6 space-y-4 shadow-[0_0_60px_rgba(251,191,36,0.15)] relative max-h-[90vh] flex flex-col overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-start pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-400/10 border border-amber-400/30 text-amber-400 rounded-lg">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest block">
                    CAMERA SCANNED & DIGITIZED ARTIFACT
                  </span>
                  <h3 className="text-sm font-black text-white uppercase tracking-tight">
                    {selectedScannedFileForPreview.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedScannedFileForPreview(null)}
                className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg border border-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Image & Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Scanned Image */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-white/40 uppercase font-bold block">Physical Frame Snapshot</span>
                {(selectedScannedFileForPreview as any).scannedDataUrl ? (
                  <div className="border border-white/15 bg-black rounded-lg overflow-hidden max-h-52 flex items-center justify-center">
                    <img
                      src={(selectedScannedFileForPreview as any).scannedDataUrl}
                      alt="Scanned Frame"
                      className="w-full h-52 object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-44 bg-black/60 border border-white/10 rounded-lg flex items-center justify-center text-white/30 text-[10px]">
                    Image Snapshot Encrypted
                  </div>
                )}
              </div>

              {/* Extracted Details */}
              <div className="space-y-2.5 bg-black/50 p-3.5 border border-white/10 rounded-lg">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-white/40 uppercase font-bold">OCR Confidence</span>
                  <span className="text-neon-green font-bold">
                    {(selectedScannedFileForPreview as any).digitizedMetadata?.confidenceScore || 98.6}%
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-white/40 uppercase font-bold">Category</span>
                  <span className="text-white uppercase font-bold">
                    {(selectedScannedFileForPreview as any).digitizedMetadata?.documentType || 'Contract'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-white/40 uppercase font-bold">Stipulated Amount</span>
                  <span className="text-amber-400 font-bold">
                    {(selectedScannedFileForPreview as any).digitizedMetadata?.amount || 'N/A'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-white/40 uppercase font-bold">Counterparty</span>
                  <span className="text-white font-medium truncate max-w-[130px]">
                    {(selectedScannedFileForPreview as any).digitizedMetadata?.counterparty || 'Enterprise Partner'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-white/40 uppercase font-bold">Linked Contract</span>
                  <span className="text-neon-green font-medium truncate max-w-[130px]">
                    {selectedScannedFileForPreview.contractTitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Extracted Clauses */}
            {(selectedScannedFileForPreview as any).digitizedMetadata?.extractedClauses && (
              <div className="bg-black p-3 border border-white/10 rounded-lg space-y-1">
                <span className="text-[9px] text-amber-400 uppercase font-bold block">
                  Extracted Clause Highlights
                </span>
                <ul className="space-y-1 text-[9px] text-white/80">
                  {(selectedScannedFileForPreview as any).digitizedMetadata.extractedClauses.map((c: string, i: number) => (
                    <li key={i} className="flex items-start gap-1">
                      <span className="text-neon-green">•</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Full Neural OCR Transcript */}
            {(selectedScannedFileForPreview as any).digitizedMetadata?.ocrText && (
              <div className="space-y-1">
                <span className="text-[9px] text-white/40 uppercase font-bold block">
                  Neural Vision OCR Raw Text Stream
                </span>
                <div className="bg-black p-3 border border-white/15 text-[9px] font-mono text-white/70 max-h-32 overflow-y-auto whitespace-pre-wrap rounded">
                  {(selectedScannedFileForPreview as any).digitizedMetadata.ocrText}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-2 border-t border-white/10 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedScannedFileForPreview(null)}
                className="px-4 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-[10px] uppercase rounded transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Scanner Modal Component */}
      <DocumentCameraScannerModal
        isOpen={isScannerModalOpen}
        onClose={() => setIsScannerModalOpen(false)}
        contracts={contracts}
        onSaveToRepository={handleSaveScannedDocument}
      />

      {/* Real-Time Legal & Signature Alerts Overlay Modal Component */}
      <FileRepositoryAlertsOverlay
        isOpen={isAlertsOverlayOpen}
        onClose={() => setIsAlertsOverlayOpen(false)}
        files={deliverableFiles}
        selectedFileId={alertsFileId}
        onUpdateFileStatus={(fileId, updatedAlerts) => {
          setFileAlertsSummaryMap(prev => ({ ...prev, [fileId]: updatedAlerts }));
        }}
      />
    </div>
  );
}
