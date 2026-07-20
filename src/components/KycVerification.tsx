import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  Upload,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  FileText,
  CheckCircle2,
  X,
  UserCheck,
  Terminal,
  Clock,
  Sparkles
} from 'lucide-react';
import { UserProfile } from '../types';

interface KycVerificationProps {
  user: UserProfile;
  onUpdateUser: (fields: Partial<UserProfile>) => void;
  onSwitchRole?: (newRole: 'admin') => void;
}

export default function KycVerification({ user, onUpdateUser, onSwitchRole }: KycVerificationProps) {
  const [documentType, setDocumentType] = useState<'passport' | 'driver_license' | 'national_id'>('passport');
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [documentPreview, setDocumentPreview] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Camera states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedSelfie, setCapturedSelfie] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Analysis states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisLogs, setAnalysisLogs] = useState<string[]>([]);
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    confidence: number;
    ocrName: string;
    watermarkMatched: boolean;
  } | null>(null);

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setCapturedSelfie(null);
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        'Permissions error: Could not access device camera. This is expected inside sandbox browser frames. Please trigger the "Simulator Capture" below to mock face scanning!'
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

  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Horizontal flip for mirror view
        ctx.translate(640, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0, 640, 480);
        const dataUrl = canvas.toDataURL('image/png');
        setCapturedSelfie(dataUrl);
        stopCamera();
      }
    }
  };

  const simulateCameraCapture = () => {
    // Generate a high-quality specialist face image for mock matching
    setCapturedSelfie('https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&fit=crop&q=80');
    setCameraError(null);
    setIsCameraActive(false);
    if (streamRef.current) {
      stopCamera();
    }
  };

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setDocumentFile(file);
      const url = URL.createObjectURL(file);
      setDocumentPreview(url);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDocumentFile(file);
      const url = URL.createObjectURL(file);
      setDocumentPreview(url);
    }
  };

  const removeDocument = () => {
    setDocumentFile(null);
    setDocumentPreview(null);
  };

  // Trigger automated AI Verification scan sequence
  const runAiVerification = () => {
    if (!documentFile && !documentPreview) return;
    if (!capturedSelfie) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisLogs([]);
    setVerificationResult(null);

    const logs = [
      'SYS_INIT // Booting secure Triton Biometric Pipeline...',
      'DOC_OCR // Launching neural-network text extractor...',
      `DOC_OCR // Target user: ${user.name || 'Anonymous Specialist'}`,
      'DOC_OCR // Match confidence threshold set to 95.00%',
      'BIO_MATCH // Initializing facial structural mesh mapper...',
      'BIO_MATCH // Drawing 128-point face coordinate vectors...',
      'BIO_MATCH // Standardizing skin tone luminance and optical noise...',
      'BIO_MATCH // Running Siamese model to compare ID photo and selfie...',
      'TRUST_SCAN // Querying digital watermark metadata...',
      'TRUST_SCAN // Analyzing Government cryptographic signature seal...',
      'SYS_FINAL // Synchronizing results with decentralized consensus key...'
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      setAnalysisProgress((prev) => {
        const next = prev + 10;
        if (next >= 100) {
          clearInterval(interval);
          setIsAnalyzing(false);
          setVerificationResult({
            success: true,
            confidence: 99.4,
            ocrName: user.name || 'Ada Lovelace',
            watermarkMatched: true
          });
          return 100;
        }
        return next;
      });

      if (currentLogIndex < logs.length) {
        setAnalysisLogs((prev) => [...prev, logs[currentLogIndex]]);
        currentLogIndex++;
      }
    }, 450);
  };

  const handleSubmitKyc = (instantApprove = false) => {
    if (instantApprove) {
      onUpdateUser({
        kycStatus: 'verified',
        isVerified: true,
        kycDocumentType: documentType.toUpperCase()
      });
      // Synchronize in admin Users DB too
      const savedUsers = localStorage.getItem('admin_users_db');
      if (savedUsers) {
        try {
          const parsed = JSON.parse(savedUsers);
          const updated = parsed.map((u: any) =>
            u.id === 'free-me' ? { ...u, kycStatus: 'verified', complianceScore: 99 } : u
          );
          localStorage.setItem('admin_users_db', JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
      }
    } else {
      onUpdateUser({
        kycStatus: 'pending',
        isVerified: false,
        kycDocumentType: documentType.toUpperCase()
      });
      // Update in admin DB
      const savedUsers = localStorage.getItem('admin_users_db');
      if (savedUsers) {
        try {
          const parsed = JSON.parse(savedUsers);
          const updated = parsed.map((u: any) =>
            u.id === 'free-me' ? { ...u, kycStatus: 'pending' } : u
          );
          localStorage.setItem('admin_users_db', JSON.stringify(updated));
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  return (
    <div className="space-y-6" id="kyc-verification-module">
      <div className="bg-black border border-white/10 rounded-none p-6 md:p-8 relative">
        <div className="absolute top-0 right-0 p-3 flex gap-2">
          <span className="text-[8px] font-mono font-bold text-neon-green uppercase tracking-widest bg-neon-green/10 border border-neon-green/30 px-2 py-1">
            SECURE MODULE // KYC-v2
          </span>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-none bg-neon-green/10 border border-neon-green/30 flex items-center justify-center text-neon-green">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-tight text-white">Trust &amp; Identity Ledger Registry</h3>
            <p className="text-[10px] font-mono uppercase tracking-widest text-white/50 mt-1">
              Verify your physical credentials to unlock high-budget secure escrow bids
            </p>
          </div>
        </div>

        {/* Current Verification Status Banner */}
        <div className="border border-white/10 p-5 bg-white/[0.01] mb-8" id="kyc-status-header">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-white/40 block">CURRENT TRUST LEVEL</span>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`w-2.5 h-2.5 rounded-none ${
                    user.kycStatus === 'verified'
                      ? 'bg-neon-green'
                      : user.kycStatus === 'pending'
                      ? 'bg-yellow-500 animate-pulse'
                      : 'bg-rose-500'
                  }`}
                />
                <h4 className="text-base font-black uppercase tracking-tight text-white font-mono">
                  {user.kycStatus === 'verified' && 'TIER-1 VERIFIED SPECIALIST'}
                  {user.kycStatus === 'pending' && 'AUDIT PENDING SECURITY OVERVIEW'}
                  {(!user.kycStatus || user.kycStatus === 'unverified') && 'TIER-0 UNVERIFIED GUEST'}
                </h4>
              </div>
              <p className="text-xs text-white/50 mt-1 max-w-xl">
                {user.kycStatus === 'verified'
                  ? 'All verification criteria met. High-security escrow pools and enterprise smart contracts are fully unlocked.'
                  : user.kycStatus === 'pending'
                  ? 'Your biometric profiles are queued. Head of Security Alex Mercer is auditing the digital watermarks.'
                  : 'Requires valid government-issued photographic identification alongside a biometric liveness selfie match.'}
              </p>
            </div>

            {user.kycStatus === 'pending' && (
              <div className="shrink-0 flex flex-col gap-2">
                <span className="text-[8px] font-mono text-yellow-500 uppercase tracking-widest block font-bold">
                  Bypass Waiting Period:
                </span>
                <button
                  onClick={() => handleSubmitKyc(true)}
                  className="py-2 px-4 rounded-none bg-neon-green hover:bg-emerald-400 text-black text-[10px] font-mono font-bold uppercase tracking-widest transition"
                >
                  ⚡ Auto-Approve with AI-Trust Agent
                </button>
                {onSwitchRole && (
                  <button
                    onClick={() => {
                      if (onSwitchRole) onSwitchRole('admin');
                    }}
                    className="py-2 px-4 rounded-none bg-black border border-white/20 text-white hover:text-neon-green text-[10px] font-mono uppercase tracking-widest transition"
                  >
                    🔍 Switch to ADMN Dashboard
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {user.kycStatus === 'verified' ? (
          <div className="p-12 text-center space-y-4 border border-neon-green/20 bg-neon-green/[0.02]">
            <div className="w-16 h-16 rounded-full bg-neon-green/10 border-2 border-neon-green flex items-center justify-center mx-auto text-neon-green animate-pulse">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-black uppercase text-white">Cryptographic Verification Success</h4>
            <p className="text-xs text-white/60 max-w-md mx-auto leading-relaxed">
              Your biometric face coordinates perfectly match Gov Registry metadata. Cryptographic ledger identity token is signed:
              <span className="block font-mono text-neon-green mt-2 text-[10px] break-all bg-black p-2 border border-white/10 select-all">
                SEC_KYC_JWT_A89F90C9B2E157{user.kycDocumentType || 'PASSPORT'}_NODE_889A
              </span>
            </p>
            <div className="pt-4">
              <button
                onClick={() => {
                  onUpdateUser({ kycStatus: 'unverified', isVerified: false });
                }}
                className="py-2 px-4 bg-transparent border border-rose-500/30 hover:border-rose-500 text-rose-500 text-[10px] font-mono uppercase tracking-widest transition"
              >
                Reset Verification &amp; Re-Upload
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" id="kyc-wizard-sections">
            {/* LEFT COLUMN: DOCUMENT TYPE & UPLOAD */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50">
                  Step 1: Select Govt-Issued Identification
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'passport', label: 'Passport' },
                    { id: 'driver_license', label: 'License' },
                    { id: 'national_id', label: 'Govt ID' }
                  ].map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => setDocumentType(doc.id as any)}
                      className={`py-3 px-3 text-[10px] font-mono font-bold uppercase border tracking-wider transition rounded-none ${
                        documentType === doc.id
                          ? 'bg-neon-green text-black border-neon-green'
                          : 'bg-black border-white/15 text-white/40 hover:text-white hover:border-white/30'
                      }`}
                    >
                      {doc.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Drag and drop upload area */}
              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50">
                  Step 2: Upload Identification Document
                </label>

                {documentPreview ? (
                  <div className="relative border border-white/20 p-4 bg-black rounded-none">
                    <div className="relative aspect-[3/2] w-full max-w-sm mx-auto overflow-hidden bg-zinc-950 border border-white/10 flex items-center justify-center">
                      {/* High tech scanner overlay lines */}
                      <div className="absolute inset-0 border-2 border-dashed border-neon-green/30 pointer-events-none" />
                      <div className="absolute top-2 left-2 text-[8px] font-mono text-neon-green/60 uppercase">
                        {documentType} // DOCUMENT LOCK
                      </div>
                      <img
                        src={documentPreview}
                        alt="ID Preview"
                        className="max-h-full max-w-full object-contain filter grayscale"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-black/60 p-2 text-center text-[9px] font-mono text-white/60">
                        {documentFile ? documentFile.name : 'Simulated_Gov_ID.png'}
                      </div>
                    </div>

                    <button
                      onClick={removeDocument}
                      className="absolute -top-3.5 -right-3.5 w-7 h-7 bg-rose-500 hover:bg-rose-400 text-white rounded-none border border-black/50 flex items-center justify-center transition"
                      title="Remove Document"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed p-8 rounded-none text-center transition ${
                      dragActive
                        ? 'border-neon-green bg-neon-green/[0.02]'
                        : 'border-white/15 hover:border-white/30 bg-black/50'
                    }`}
                  >
                    <Upload className="w-8 h-8 text-white/30 mx-auto mb-3" />
                    <span className="block text-xs font-mono text-white/70 uppercase">Drag &amp; Drop identification photo here</span>
                    <span className="block text-[10px] font-mono text-white/40 mt-1 uppercase">Supports JPEG, PNG, or WebP</span>

                    <div className="mt-4">
                      <label className="py-2 px-4 rounded-none border border-white/20 hover:border-neon-green text-neon-green hover:text-white font-mono text-[10px] font-bold uppercase tracking-widest cursor-pointer transition">
                        Browse Files
                        <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: CAMERA LIVENESS CAPTURE */}
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50">
                  Step 3: Biometric Liveness Photo Scan
                </label>

                {capturedSelfie ? (
                  <div className="relative border border-white/20 p-4 bg-black rounded-none">
                    <div className="relative aspect-[4/3] w-full max-w-sm mx-auto overflow-hidden bg-zinc-950 border border-white/10 flex items-center justify-center">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                      {/* Biometric coordinate matrix overlay on image */}
                      <svg className="absolute inset-0 w-full h-full text-neon-green/30" viewBox="0 0 100 100">
                        <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3,3" />
                        <circle cx="50" cy="45" r="15" fill="none" stroke="currentColor" strokeWidth="0.5" />
                        {/* Fake landmark dots */}
                        <circle cx="43" cy="42" r="1" fill="#00FF94" />
                        <circle cx="57" cy="42" r="1" fill="#00FF94" />
                        <circle cx="50" cy="50" r="1" fill="#00FF94" />
                        <circle cx="45" cy="56" r="1" fill="#00FF94" />
                        <circle cx="55" cy="56" r="1" fill="#00FF94" />
                      </svg>

                      <img
                        src={capturedSelfie}
                        alt="Selfie Snapshot"
                        className="max-h-full max-w-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-2 left-2 text-[8px] font-mono text-neon-green bg-black/60 px-2 py-0.5 border border-neon-green/30 uppercase tracking-widest">
                        LIVENESS CONFIRMED // LIVE_FEED_OK
                      </div>
                    </div>

                    <button
                      onClick={() => setCapturedSelfie(null)}
                      className="absolute -top-3.5 -right-3.5 w-7 h-7 bg-rose-500 hover:bg-rose-400 text-white rounded-none border border-black/50 flex items-center justify-center transition"
                      title="Retake Photo"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="border border-white/10 bg-black/40 p-4 flex flex-col items-center justify-center relative min-h-[220px]">
                    {isCameraActive ? (
                      <div className="w-full max-w-sm flex flex-col items-center space-y-4">
                        <div className="relative aspect-[4/3] w-full bg-black border border-white/15 overflow-hidden">
                          {/* Laser Scanning Bar Animation */}
                          <div className="absolute inset-x-0 h-0.5 bg-neon-green/80 shadow-[0_0_8px_rgba(0,255,148,0.8)] animate-[bounce_2s_infinite] z-20 pointer-events-none" />
                          <video
                            ref={videoRef}
                            className="w-full h-full object-cover scale-x-[-1]"
                            playsInline
                            muted
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={captureSnapshot}
                            className="py-2 px-5 bg-neon-green hover:bg-emerald-400 text-black font-mono text-[10px] font-bold uppercase tracking-widest rounded-none transition"
                          >
                            Capture Frame
                          </button>
                          <button
                            onClick={stopCamera}
                            className="py-2 px-4 bg-transparent border border-white/20 text-white/50 hover:text-white font-mono text-[10px] uppercase tracking-widest rounded-none transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-4 py-6">
                        <Camera className="w-8 h-8 text-white/30 mx-auto" />
                        <p className="text-xs font-mono text-white/50 uppercase leading-relaxed max-w-xs">
                          Launch webcam capture frame to run high-confidence neural facial matching
                        </p>

                        <div className="flex flex-wrap gap-2 justify-center pt-2">
                          <button
                            onClick={startCamera}
                            className="py-2 px-4 bg-transparent border border-neon-green text-neon-green hover:bg-neon-green hover:text-black font-mono text-[10px] font-bold uppercase tracking-widest rounded-none transition"
                          >
                            Start Web Camera
                          </button>
                          <button
                            onClick={simulateCameraCapture}
                            className="py-2 px-4 bg-zinc-900 border border-white/10 text-white hover:text-neon-green font-mono text-[10px] font-bold uppercase tracking-widest rounded-none transition"
                            title="Mock selfie photo stream"
                          >
                            Simulator Capture
                          </button>
                        </div>

                        {cameraError && (
                          <div className="p-3 bg-rose-950/20 border border-rose-500/30 text-rose-450 text-[10px] font-mono leading-relaxed max-w-xs text-left">
                            <AlertTriangle className="w-3.5 h-3.5 inline mr-1 text-rose-500 shrink-0" />
                            {cameraError}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: TRUST ALGORITHM ANALYSIS RUNNER */}
        {documentPreview && capturedSelfie && !user.kycStatus && (
          <div className="mt-8 pt-8 border-t border-white/10 space-y-4" id="kyc-trust-engine-panel">
            <h4 className="text-[10px] font-mono uppercase tracking-widest text-white/50">
              Step 4: AI Biometric Trust-Match Engine
            </h4>

            {isAnalyzing ? (
              <div className="bg-black border border-white/10 p-5 font-mono space-y-4">
                <div className="flex justify-between text-xs text-neon-green">
                  <span className="uppercase tracking-widest">RUNNING NEURAL MATCHING COGNITION...</span>
                  <span>{analysisProgress}%</span>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-white/5 h-2 rounded-none border border-white/10 overflow-hidden">
                  <div style={{ width: `${analysisProgress}%` }} className="h-full bg-neon-green transition-all duration-300" />
                </div>
                {/* Terminal logs */}
                <div className="bg-zinc-950 border border-white/5 p-4 rounded-none h-40 overflow-y-auto text-[9px] text-white/70 space-y-1">
                  {analysisLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-neon-green opacity-50">&gt;&gt;</span>
                      <span>{log}</span>
                    </div>
                  ))}
                  <div className="animate-pulse text-neon-green mt-1">● COMPILING ATTRIBUTE WEIGHT MATRIX...</div>
                </div>
              </div>
            ) : verificationResult ? (
              <div className="border border-neon-green/30 bg-[#050505] p-6 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-neon-green/15 border border-neon-green flex items-center justify-center text-neon-green">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-sm font-black uppercase text-white font-mono tracking-tight">
                      BIOMETRIC SCAN COMPLETE // INTEGRITY EXCELLENT
                    </h5>
                    <p className="text-[9px] font-mono text-neon-green uppercase tracking-widest mt-0.5">
                      Confidence Score: {verificationResult.confidence}% • Watermarks Match: SUCCESS
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="bg-black/50 border border-white/10 p-4">
                    <span className="text-[8px] text-white/40 block uppercase">Extracted Legal Field</span>
                    <span className="text-white font-bold block mt-1 uppercase">{verificationResult.ocrName}</span>
                  </div>
                  <div className="bg-black/50 border border-white/10 p-4">
                    <span className="text-[8px] text-white/40 block uppercase">Matched Document Key</span>
                    <span className="text-white font-bold block mt-1 uppercase">{documentType} SEC-991A</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => handleSubmitKyc(false)}
                    className="py-3 px-6 bg-neon-green hover:bg-emerald-400 text-black font-mono text-xs font-black uppercase tracking-widest rounded-none shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition"
                  >
                    Submit Credentials to Security Admin
                  </button>
                  <button
                    onClick={() => handleSubmitKyc(true)}
                    className="py-3 px-6 bg-black border border-white/20 hover:border-neon-green text-neon-green font-mono text-xs font-bold uppercase tracking-widest rounded-none transition"
                    title="By-pass waiting period for rapid developer evaluation"
                  >
                    🚀 Bypass Audit &amp; Approve Instantly
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-zinc-950 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
                <p className="text-xs font-mono text-white/50 uppercase">
                  Biometrics &amp; identification locked. Ready to engage the cryptographic face match engine.
                </p>
                <button
                  onClick={runAiVerification}
                  className="py-3 px-6 bg-transparent border border-neon-green text-neon-green hover:bg-neon-green hover:text-black font-mono text-xs font-bold uppercase tracking-widest rounded-none transition flex items-center gap-1.5 shrink-0"
                >
                  <Sparkles className="w-4 h-4" /> Engage AI Biometric Engine
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
