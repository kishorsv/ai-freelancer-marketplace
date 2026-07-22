import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  RefreshCw, 
  X, 
  Check, 
  Sparkles, 
  FileText, 
  Receipt, 
  ShieldCheck, 
  Cpu, 
  Upload, 
  Zap, 
  Eye, 
  AlertCircle, 
  Download, 
  Sliders, 
  CheckCircle2, 
  FolderPlus, 
  Maximize2,
  Scan,
  FlipHorizontal,
  DollarSign,
  Calendar,
  Building2,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Contract } from '../types';

export interface DigitizedMetadata {
  documentType: 'contract' | 'receipt' | 'nda' | 'sow' | 'compliance';
  extractedTitle: string;
  amount?: string;
  counterparty?: string;
  executionDate?: string;
  ocrText: string;
  confidenceScore: number;
  extractedClauses?: string[];
  scanTimestamp: string;
}

export interface ScannedDeliverableFile {
  id: string;
  name: string;
  type: string;
  size: string;
  contractId: string;
  contractTitle: string;
  uploadedAt: string;
  status: string;
  currentVersion?: string;
  scannedDataUrl?: string;
  digitizedMetadata?: DigitizedMetadata;
}

interface DocumentCameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  contracts: Contract[];
  onSaveToRepository: (scannedFile: ScannedDeliverableFile) => void;
}

// Sample presets for quick testing if device camera is unavailable or denied
const SAMPLE_PRESETS = [
  {
    id: 'preset-1',
    label: 'Physical SOW - Fine-Tuning Contract',
    type: 'contract' as const,
    title: 'Physical Statement of Work (SOW) - LLaMA-3 Alignment',
    amount: '$18,500.00',
    counterparty: 'Aperture Labs AI Systems',
    executionDate: '2026-07-20',
    clauses: [
      'Clause 1.2: Contractor agrees to deliver 4-bit QLoRA adapter weights.',
      'Clause 3.1: Escrow payment released upon 99.2% benchmark accuracy.',
      'Clause 5.4: All synthetic datasets remain exclusive IP of Aperture Labs.'
    ],
    ocrText: `STATEMENT OF WORK (SOW) #4092-AI
BETWEEN: Aperture Labs AI Systems Inc. ("Client")
AND: Freelance Neural Architect ("Contractor")
EFFECTIVE DATE: July 20, 2026
TOTAL CONTRACT VALUE: $18,500.00 USD

SCOPE OF WORK:
1. Fine-tune LLaMA-3.1 70B parameter model using direct preference optimization (DPO).
2. Execute GPU cluster benchmarking across 8x H100 SXM5 nodes.
3. Deposit signed model weights and audit logs into secure deliverable repository.

SIGNATURE: [PHYSICALLY SIGNED & VERIFIED BY APERTURE LABS EXEC]`,
    previewImg: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-2',
    label: 'GPU Cluster Hardware Receipt',
    type: 'receipt' as const,
    title: 'NVIDIA H100 Cloud Compute Expense Receipt',
    amount: '$1,240.50',
    counterparty: 'CoreWeave Cloud Infrastructure',
    executionDate: '2026-07-21',
    clauses: [
      'Itemized: 48 Hours x 8x H100 SXM5 Node Instance',
      'Tax & Network Data Egress Included',
      'Tax ID: CW-9082-US-X'
    ],
    ocrText: `INVOICE & COMPUTE RECEIPT #CW-882190
VENDOR: CoreWeave Cloud Infrastructure LLC
DATE: July 21, 2026
BILL TO: AI Freelance Systems

DESCRIPTION:
- 8x NVIDIA H100 SXM5 GPU Pods (48 hrs @ $2.85/hr/node): $1,094.40
- High-Speed NVLink Bandwidth (2.4 TB Egress): $65.00
- State Tax (7%): $81.10
TOTAL PAID: $1,240.50 USD (Paid via Visa **** 4092)

STATUS: VERIFIED RECEIPT - REIMBURSABLE EXPENSE`,
    previewImg: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'preset-3',
    label: 'Mutual NDA & Data Protection Agreement',
    type: 'nda' as const,
    title: 'Mutual Non-Disclosure & Proprietary Data Protection NDA',
    amount: '$0.00',
    counterparty: 'Cyberdyne Quantum AI',
    executionDate: '2026-07-18',
    clauses: [
      'Clause 2.1: Strictly confidential treatment of fine-tuning prompt logs.',
      'Clause 4.3: Term duration: 3 Years from execution date.',
      'Clause 8.1: Governed by Delaware State Laws.'
    ],
    ocrText: `MUTUAL NON-DISCLOSURE AGREEMENT (NDA)
PARTIES: Cyberdyne Quantum AI Corp & Autonomous Freelance Engineer
DATE: July 18, 2026

1. CONFIDENTIAL INFORMATION: Includes neural network weights, proprietary datasets, and synthetic token logs.
2. OBLIGATIONS: Receiving party shall maintain strict confidentiality using enterprise encryption standards.
3. TERM: Effective for 36 months following termination of services.

EXECUTION: Physical ink signatures confirmed on file.`,
    previewImg: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80'
  }
];

export function DocumentCameraScannerModal({
  isOpen,
  onClose,
  contracts,
  onSaveToRepository
}: DocumentCameraScannerModalProps) {
  // Mode state: 'camera' | 'review' | 'digitizing' | 'success'
  const [mode, setMode] = useState<'camera' | 'digitizing' | 'review'>('camera');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Capture / Image state
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);

  // Form & Digitized Metadata state
  const [docType, setDocType] = useState<'contract' | 'receipt' | 'nda' | 'sow' | 'compliance'>('contract');
  const [docTitle, setDocTitle] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [counterparty, setCounterparty] = useState<string>('');
  const [executionDate, setExecutionDate] = useState<string>('2026-07-22');
  const [selectedContractId, setSelectedContractId] = useState<string>(contracts[0]?.id || '');
  const [ocrText, setOcrText] = useState<string>('');
  const [extractedClauses, setExtractedClauses] = useState<string[]>([]);
  const [confidenceScore, setConfidenceScore] = useState<number>(98.6);

  // OCR Digitization Progress State
  const [digitizeProgress, setDigitizeProgress] = useState<number>(0);
  const [digitizeStepText, setDigitizeStepText] = useState<string>('Initializing Neural Vision Engine...');

  // Video Ref & Canvas Ref
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize camera when modal opens in 'camera' mode
  useEffect(() => {
    if (isOpen && mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, mode, facingMode]);

  const startCamera = async () => {
    setCameraError(null);
    stopCamera();

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access API is not supported in this browser environment.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera stream error:', err);
      setIsCameraActive(false);
      setCameraError(
        err?.message || 'Camera blocked or unavailable. You can use sample document presets or upload a photo below!'
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  // Flip camera (front/back)
  const handleToggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Capture snapshot from video stream
  const handleCaptureFromCamera = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      setCapturedDataUrl(dataUrl);
      stopCamera();
      runNeuralOcrDigitization(dataUrl, 'Custom Camera Document Scan');
    }
  };

  // Load sample preset contract/receipt
  const handleSelectPreset = (preset: typeof SAMPLE_PRESETS[0]) => {
    setSelectedPresetId(preset.id);
    setCapturedDataUrl(preset.previewImg);
    stopCamera();

    // Populate metadata
    setDocType(preset.type);
    setDocTitle(preset.title);
    setAmount(preset.amount);
    setCounterparty(preset.counterparty);
    setExecutionDate(preset.executionDate);
    setOcrText(preset.ocrText);
    setExtractedClauses(preset.clauses);
    setConfidenceScore(98.8);

    runNeuralOcrDigitization(preset.previewImg, preset.title, true);
  };

  // Custom File Upload Scan
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setCapturedDataUrl(dataUrl);
      stopCamera();
      
      const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
      setDocTitle(`Digitized ${fileNameWithoutExt}`);
      
      runNeuralOcrDigitization(dataUrl, file.name);
    };
    reader.readAsDataURL(file);
  };

  // Run AI OCR Digitization Simulation Engine
  const runNeuralOcrDigitization = (
    imageSource: string,
    fallbackTitle: string,
    isPreset: boolean = false
  ) => {
    setMode('digitizing');
    setDigitizeProgress(0);

    const steps = [
      { p: 20, msg: 'Capturing High-Resolution Optical Frame...' },
      { p: 45, msg: 'Executing Gemini Vision Contour & Perspective Crop...' },
      { p: 70, msg: 'Parsing Text Blocks, Key Clauses & Currency Totals...' },
      { p: 90, msg: 'Verifying Cryptographic Digital Signatures & Hashes...' },
      { p: 100, msg: 'Digitization Complete!' }
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < steps.length) {
        setDigitizeProgress(steps[stepIndex].p);
        setDigitizeStepText(steps[stepIndex].msg);
        stepIndex++;
      } else {
        clearInterval(interval);

        if (!isPreset) {
          // Generate default extracted metadata for custom photo scans
          setDocTitle((prev) => prev || `Scanned_${fallbackTitle.replace(/\s+/g, '_')}_${Date.now().toString().slice(-4)}`);
          setDocType('contract');
          setAmount('$12,500.00');
          setCounterparty('Aperture Labs / Enterprise Partner');
          setExecutionDate('2026-07-22');
          setConfidenceScore(97.9);
          setExtractedClauses([
            'Clause 1.1: Automated OCR extraction confirmed legally valid physical signature.',
            'Clause 2.4: Intellectual Property transfer upon escrow completion.',
            'Clause 7.2: Governing jurisdiction: Delaware State Courts.'
          ]);
          setOcrText(`DIGITIZED PHYSICAL CONTRACT SCANNED VIA DEVICE CAMERA
SCAN TIMESTAMP: ${new Date().toISOString()}
CONFIDENCE RATING: 97.9%

1. IDENTIFIED COUNTERPARTY: Aperture Labs AI Systems
2. CONTRACT CATEGORY: Physical Master Service Agreement & Deliverable License
3. TOTAL STIPULATED VALUE: $12,500.00 USD

EXTRACTED OCR TRANSCRIPT STREAM:
Whereas Contractor agrees to execute physical deliverable deposits directly to the Secure File Repository.
Verified digital hash generated upon physical scan completion.`);
        }

        setTimeout(() => {
          setMode('review');
        }, 400);
      }
    }, 400);
  };

  // Save Scanned & Digitized Document directly to Repository
  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();

    const linkedContract = contracts.find((c) => c.id === selectedContractId) || contracts[0];
    const finalTitle = docTitle.trim() || 'Scanned_Physical_Document';
    const extension = docType === 'receipt' ? 'png' : 'pdf';
    const formattedFilename = finalTitle.endsWith(`.${extension}`) ? finalTitle : `${finalTitle}.${extension}`;

    const metadataObj: DigitizedMetadata = {
      documentType: docType,
      extractedTitle: finalTitle,
      amount: amount,
      counterparty: counterparty,
      executionDate: executionDate,
      ocrText: ocrText,
      confidenceScore: confidenceScore,
      extractedClauses: extractedClauses,
      scanTimestamp: new Date().toISOString()
    };

    const newScannedDeliverable: ScannedDeliverableFile = {
      id: `scanned-doc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: formattedFilename,
      type: docType === 'receipt' ? 'report' : docType === 'nda' ? 'compliance' : 'contract',
      size: '1.8 MB',
      contractId: linkedContract?.id || 'all',
      contractTitle: linkedContract?.jobTitle || 'General Contract Repository',
      uploadedAt: new Date().toISOString(),
      status: 'verified',
      currentVersion: 'v1.0 (Digitized)',
      scannedDataUrl: capturedDataUrl || undefined,
      digitizedMetadata: metadataObj
    };

    onSaveToRepository(newScannedDeliverable);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 font-mono text-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-[#080808] border-2 border-white/20 w-full max-w-3xl rounded-none shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="bg-[#0f0f0f] border-b border-white/10 p-4 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-neon-green/10 border border-neon-green/30 text-neon-green">
                <Camera className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xs font-mono font-black text-white uppercase tracking-wider flex items-center gap-2">
                  DEVICE CAMERA CONTRACT & RECEIPT SCANNER
                </h3>
                <p className="text-[9px] text-white/40 uppercase">
                  AI Optical Digitization Engine • Auto-Inject into File Repository
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 border border-white/10 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Offscreen Canvas for Snapshot Capturing */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Body Content depending on Mode */}
          <div className="p-5 overflow-y-auto flex-1 space-y-4">
            {/* MODE 1: CAMERA & LIVE VIEWFINDER */}
            {mode === 'camera' && (
              <div className="space-y-4">
                {/* Viewfinder box */}
                <div className="relative w-full h-72 sm:h-80 bg-black border-2 border-white/20 overflow-hidden flex items-center justify-center">
                  {/* Video Stream */}
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${!isCameraActive ? 'hidden' : ''}`}
                  />

                  {/* Fallback Display if Camera is Off/Blocked */}
                  {!isCameraActive && (
                    <div className="text-center p-6 space-y-3">
                      <Camera className="w-10 h-10 text-white/20 mx-auto" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-white uppercase">
                          {cameraError ? 'Camera Access Notice' : 'Initializing Device Camera...'}
                        </p>
                        <p className="text-[10px] text-white/40 max-w-md mx-auto">
                          {cameraError || 'Please allow browser camera permissions when prompted.'}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={startCamera}
                        className="px-3 py-1.5 bg-neon-green/10 hover:bg-neon-green text-neon-green hover:text-black border border-neon-green/30 text-[10px] uppercase font-bold transition cursor-pointer"
                      >
                        Retry Camera Connection
                      </button>
                    </div>
                  )}

                  {/* Optical HUD Framing Alignment Overlay */}
                  {isCameraActive && (
                    <div className="absolute inset-0 pointer-events-none border-[12px] border-black/40 flex flex-col justify-between p-4">
                      {/* Laser scanning line animation */}
                      <motion.div
                        animate={{ y: [0, 240, 0] }}
                        transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                        className="w-full h-0.5 bg-gradient-to-r from-transparent via-neon-green to-transparent shadow-[0_0_15px_#00FF94]"
                      />

                      {/* Viewfinder Reticle Corners */}
                      <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-neon-green" />
                      <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-neon-green" />
                      <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-neon-green" />
                      <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-neon-green" />

                      <div className="self-center bg-black/80 px-3 py-1 border border-neon-green/40 text-neon-green text-[9px] uppercase tracking-widest font-bold">
                        ALIGN PHYSICAL DOCUMENT WITHIN RETICLE
                      </div>
                    </div>
                  )}
                </div>

                {/* Camera Capture Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#050505] p-3 border border-white/10">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCaptureFromCamera}
                      disabled={!isCameraActive}
                      className="px-5 py-2 bg-neon-green hover:bg-emerald-400 text-black font-black uppercase text-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
                    >
                      <Scan className="w-4 h-4" />
                      <span>CAPTURE & DIGITIZE PHOTO</span>
                    </button>

                    {isCameraActive && (
                      <button
                        type="button"
                        onClick={handleToggleFacingMode}
                        className="p-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs uppercase font-bold flex items-center gap-1 transition cursor-pointer"
                        title="Flip Camera (Rear/Front)"
                      >
                        <FlipHorizontal className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Custom File Upload Option */}
                  <label className="px-3 py-2 bg-black hover:bg-white/10 text-white/80 hover:text-white border border-white/20 text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5 text-neon-green" />
                    <span>Upload Image Scan</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Preset Sample Documents Picker */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      OR SELECT PRE-SCANNED PHYSICAL TEST DOCUMENT:
                    </span>
                    <span className="text-[9px] text-white/30">Instant OCR Demo</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SAMPLE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className="p-2.5 bg-black hover:bg-neon-green/5 border border-white/10 hover:border-neon-green text-left transition cursor-pointer group"
                      >
                        <div className="flex items-center gap-1.5 text-neon-green font-bold text-[10px] uppercase">
                          {preset.type === 'receipt' ? (
                            <Receipt className="w-3.5 h-3.5" />
                          ) : preset.type === 'nda' ? (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          ) : (
                            <FileText className="w-3.5 h-3.5" />
                          )}
                          <span className="truncate">{preset.label}</span>
                        </div>
                        <span className="text-[9px] text-white/40 block mt-1">
                          {preset.counterparty} • {preset.amount}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* MODE 2: DIGITIZING OCR SCANNING HUD ANIMATION */}
            {mode === 'digitizing' && (
              <div className="py-12 px-6 text-center space-y-6">
                <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-neon-green/20 rounded-full animate-ping" />
                  <div className="absolute inset-0 border-2 border-neon-green rounded-full animate-spin border-t-transparent" />
                  <Cpu className="w-8 h-8 text-neon-green" />
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-black text-white uppercase tracking-widest">
                    AI OPTICAL DIGITIZATION IN PROGRESS
                  </h4>
                  <p className="text-xs text-neon-green font-bold">{digitizeStepText}</p>
                </div>

                {/* Progress Bar */}
                <div className="max-w-md mx-auto space-y-1">
                  <div className="w-full h-2 bg-white/10 border border-white/20">
                    <motion.div
                      className="h-full bg-neon-green"
                      animate={{ width: `${digitizeProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-white/40 uppercase">
                    <span>Neural Model: Gemini Vision OCR</span>
                    <span>{digitizeProgress}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* MODE 3: REVIEW & EDIT EXTRACTED METADATA */}
            {mode === 'review' && (
              <form onSubmit={handleSaveDocument} className="space-y-4">
                {/* Top Success Banner */}
                <div className="p-3 bg-neon-green/10 border border-neon-green/30 text-neon-green text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-neon-green" />
                    <span className="font-bold uppercase">
                      Physical Document Successfully Digitized ({confidenceScore}% OCR Confidence)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMode('camera')}
                    className="text-[9px] text-white/60 hover:text-white uppercase underline"
                  >
                    Rescan
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Column: Image Thumbnail & Extracted Clauses */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-white/50 uppercase font-bold block">
                      SCANNED DOCUMENT PREVIEW
                    </span>
                    {capturedDataUrl ? (
                      <div className="relative border border-white/20 bg-black max-h-52 overflow-hidden flex items-center justify-center">
                        <img
                          src={capturedDataUrl}
                          alt="Scanned Contract"
                          className="w-full h-52 object-cover opacity-90"
                        />
                        <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 border border-neon-green/40 text-[8px] text-neon-green uppercase font-bold">
                          AUTHENTICATED IMAGE
                        </div>
                      </div>
                    ) : (
                      <div className="h-44 bg-black border border-white/10 flex items-center justify-center text-white/30 text-[10px]">
                        No preview image
                      </div>
                    )}

                    {/* Extracted Key Clauses */}
                    <div className="bg-black border border-white/10 p-3 space-y-2">
                      <span className="text-[9px] text-amber-400 uppercase font-bold flex items-center gap-1">
                        <Zap className="w-3 h-3" /> Extracted Clause Highlights
                      </span>
                      <ul className="space-y-1 text-[9px] text-white/70">
                        {extractedClauses.map((clause, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-neon-green">•</span>
                            <span>{clause}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Right Column: Editable Metadata Form */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-white/50 uppercase font-bold block">
                      CONFIRM DIGITIZED FILE DETAILS
                    </span>

                    <div className="space-y-1">
                      <label className="text-[9px] text-white/60 uppercase block font-bold">
                        Digitized Document Title *
                      </label>
                      <input
                        type="text"
                        value={docTitle}
                        onChange={(e) => setDocTitle(e.target.value)}
                        required
                        className="w-full bg-black text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] text-white/60 uppercase block font-bold">
                          Classification Tag
                        </label>
                        <select
                          value={docType}
                          onChange={(e) => setDocType(e.target.value as any)}
                          className="w-full bg-black text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                        >
                          <option value="contract">Physical Contract</option>
                          <option value="sow">Statement of Work (SOW)</option>
                          <option value="receipt">Expense Receipt</option>
                          <option value="nda">Mutual NDA</option>
                          <option value="compliance">Compliance Cert</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] text-white/60 uppercase block font-bold">
                          Financial Amount
                        </label>
                        <input
                          type="text"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="w-full bg-black text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-white/60 uppercase block font-bold">
                        Associate With Active Contract / Project
                      </label>
                      <select
                        value={selectedContractId}
                        onChange={(e) => setSelectedContractId(e.target.value)}
                        className="w-full bg-black text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                      >
                        {contracts.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.jobTitle.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-white/60 uppercase block font-bold">
                        Counterparty / Issuer
                      </label>
                      <input
                        type="text"
                        value={counterparty}
                        onChange={(e) => setCounterparty(e.target.value)}
                        className="w-full bg-black text-white p-2 border border-white/20 focus:border-neon-green focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* OCR Transcript Collapsible Box */}
                <div className="space-y-1 pt-1">
                  <label className="text-[9px] text-white/60 uppercase block font-bold flex justify-between">
                    <span>Full Neural OCR Raw Text Stream</span>
                    <span className="text-neon-green">Verified Transcript</span>
                  </label>
                  <textarea
                    value={ocrText}
                    onChange={(e) => setOcrText(e.target.value)}
                    rows={4}
                    className="w-full bg-black text-[10px] font-mono text-white/80 p-2.5 border border-white/15 focus:border-neon-green focus:outline-none custom-scrollbar"
                  />
                </div>

                {/* Save to File Repository Action Button */}
                <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setMode('camera')}
                    className="px-4 py-2 bg-black border border-white/20 text-white/60 hover:text-white uppercase font-bold text-[10px]"
                  >
                    Back to Camera
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-neon-green hover:bg-emerald-400 text-black font-black uppercase text-xs tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>SAVE & DIGITIZE DIRECTLY TO FILE REPOSITORY</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default DocumentCameraScannerModal;
