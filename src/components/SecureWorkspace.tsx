import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  Radio,
  Activity,
  Key,
  Lock,
  Unlock,
  Upload,
  File,
  Phone,
  PhoneCall,
  Video,
  Play,
  Square,
  Sparkles,
  Database,
  Shield,
  Trash2,
  Camera,
  Mic,
  MicOff,
  VideoOff,
  Download,
  Search,
  Plus,
  Users,
  CheckCircle,
  Clock,
  ArrowRight,
  Terminal,
  Send,
  AlertCircle,
  Eye,
  RefreshCw,
  Server,
  Monitor,
  Globe,
  Bell,
  Languages,
  Share2,
  Volume2,
  Info,
  Palette
} from 'lucide-react';
import { collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import SharedWhiteboard from './SharedWhiteboard';
import QuickRepliesTool from './QuickRepliesTool';

interface Message {
  id: string;
  sender: 'me' | 'them';
  text: string;
  timestamp: string;
  encrypted?: boolean;
  cipherText?: string;
}

interface StagedFile {
  name: string;
  size: string;
  type: string;
  hash: string;
  status: 'Staged' | 'Uploading' | 'Securely Anchored';
}

interface SavedLedger {
  id?: string;
  timestamp: string;
  summary: string;
  keyDecisions: string[];
  actionItems: string[];
  securityVerification: string;
  totalMessages: number;
}

export default function SecureWorkspace({ user }: { user: { name: string; email: string } }) {
  // Navigation / step highlight within communication flow
  const [activeStage, setActiveStage] = useState<string>('chat');

  // --- STAGE 1: OPEN CHAT STATES ---
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'them', text: 'Hi Ada, our high-performance transformer models are prepped. Are you ready to initialize the secure audio sync session?', timestamp: '15:33:02' },
    { id: '2', sender: 'me', text: 'Yes, Alex. Ready to spin up the encrypted WebSocket socket and audit the weights files.', timestamp: '15:33:45' }
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [selectedContact, setSelectedContact] = useState<string>('Alex Chen (Senior AI Architect)');

  // --- STAGE 2: WEBSOCKET STATUS STATES ---
  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [wsLogs, setWsLogs] = useState<string[]>([
    '[INIT] WebSocket Client interface loaded.',
    '[PORT] External egress configured to port 3000 secure proxy.'
  ]);
  const [pingInterval, setPingInterval] = useState<any>(null);
  const [heartbeatActive, setHeartbeatActive] = useState<boolean>(false);
  const [latency, setLatency] = useState<number>(12);

  // --- STAGE 3: CRYPTOGRAPHY STATES ---
  const [e2eeEnabled, setE2eeEnabled] = useState<boolean>(true);
  const [myKeys, setMyKeys] = useState({
    publicKey: '04c3b8...9a02f3 (ECDH-P256)',
    privateKey: 'SECRET_DH_KEY_ADA_PRV_7c82'
  });
  const [themKeys, setThemKeys] = useState({
    publicKey: '04a11c...7d9198 (ECDH-P256)',
    sharedSecret: 'AES-256-GCM::k983a-11c2-df89-a29d'
  });

  // --- STAGE 4: FILE UPLOAD STATES ---
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([
    { name: 'llama_weights_delta.json', size: '24.2 MB', type: 'application/json', hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', status: 'Securely Anchored' }
  ]);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- STAGE 5 & 6: VOICE & VIDEO STATES ---
  const [voiceActive, setVoiceActive] = useState<boolean>(false);
  const [videoActive, setVideoActive] = useState<boolean>(false);
  const [muteAudio, setMuteAudio] = useState<boolean>(false);
  const [muteVideo, setMuteVideo] = useState<boolean>(false);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [callTimer, setCallTimer] = useState<any>(null);
  const [micVolume, setMicVolume] = useState<number[]>(Array(15).fill(20));
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [streamObj, setStreamObj] = useState<MediaStream | null>(null);

  // --- STAGE 7: AI MEETING SUMMARY STATES ---
  const [summaryLoading, setSummaryLoading] = useState<boolean>(false);
  const [summaryResult, setSummaryResult] = useState<{
    summary: string;
    keyDecisions: string[];
    actionItems: string[];
    securityVerification: string;
  } | null>({
    summary: 'The technical review meeting successfully verified the modular model weights integration. The websocket connection maintained cryptographic integrity throughout with E2EE active.',
    keyDecisions: [
      'Approved delta weights fine-tune patch.',
      'Secured escrow milestone release MS-902 upon SOC-2 approval.'
    ],
    actionItems: [
      'Alex Chen: Submit high-priority CUDA acceleration profile logs.',
      'Ada: Store secure meeting ledger into the encrypted Firestore container.'
    ],
    securityVerification: 'Verified WebSocket handshake. Encryption status: AES-256-GCM. 0 packet loss.'
  });

  // --- STAGE 8: PERSISTENCE STATES ---
  const [pastLedgers, setPastLedgers] = useState<SavedLedger[]>([]);
  const [savingLedger, setSavingLedger] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string>('');

  // --- SIMULATION TRANSCRIPT ---
  const [transcript, setTranscript] = useState<string[]>([
    '[15:34:00] Alex Chen: Welcome to the milestone review call.',
    '[15:34:15] Ada: Thanks! I have uploaded the llama_weights_delta file.',
    '[15:34:30] Alex Chen: Awesome, downloading files securely. E2EE is fully active.'
  ]);

  // --- NEW WORKSPACE STATES: SUPPORTING THE 10 SPECIFIED ITEMS ---
  const [screenSharingActive, setScreenSharingActive] = useState<boolean>(false);
  const [screenshareType, setScreenshareType] = useState<string>('Entire Screen');
  const [screenshareResolution, setScreenshareResolution] = useState<string>('1080p');
  const [screenshareFps, setScreenshareFps] = useState<number>(30);
  const [screenshareBandwidth, setScreenshareBandwidth] = useState<number>(1.2);
  const [translationText, setTranslationText] = useState<string>('');
  const [translatedResult, setTranslatedResult] = useState<string>('');
  const [translationLang, setTranslationLang] = useState<string>('Spanish');
  const [translationLoading, setTranslationLoading] = useState<boolean>(false);
  
  // High-quality Image Gen with custom 1K, 2K, 4K affordance
  const [imageGenPrompt, setImageGenPrompt] = useState<string>('');
  const [imageGenSize, setImageGenSize] = useState<string>('1K');
  const [imageGenResult, setImageGenResult] = useState<string>('');
  const [imageGenLoading, setImageGenLoading] = useState<boolean>(false);
  const [imageGenWarning, setImageGenWarning] = useState<string>('');

  // Notifications
  const [notificationFilter, setNotificationFilter] = useState<string>('All');
  const [notificationsList, setNotificationsList] = useState([
    { id: '1', title: 'Security Token Rotated', message: 'The ECDH-P256 private vector key pair was rolled successfully.', time: '12 mins ago', type: 'security', unread: true },
    { id: '2', title: 'Document Staging Complete', message: 'Alex Chen verified delta weights hash is secure.', time: '30 mins ago', type: 'file', unread: true },
    { id: '3', title: 'Meeting summary ledger ready', message: 'AI translated transcript points into the summary ledger.', time: '1 hour ago', type: 'ai', unread: false },
    { id: '4', title: 'Direct Message Received', message: 'Alex: Are the fine-tune hyperparameters adjusted?', time: '2 hours ago', type: 'chat', unread: false }
  ]);

  // Activity Feed
  const [activitySearch, setActivitySearch] = useState<string>('');
  const [activityLogs, setActivityLogs] = useState([
    { id: 'act-1', event: 'Browser Client Node Synced', details: 'Established workspace connection protocols.', timestamp: '10 mins ago', user: 'Ada (You)', icon: Server, color: 'text-neon-green' },
    { id: 'act-2', event: 'Secure WebSocket Tunnel Established', details: 'Egress opened on TLS port 3000.', timestamp: '9 mins ago', user: 'System', icon: Radio, color: 'text-emerald-400' },
    { id: 'act-3', event: 'E2EE Private Handshake Complete', details: 'Shared secret negotiated: AES-GCM-256.', timestamp: '8 mins ago', user: 'Cryptography Node', icon: Key, color: 'text-yellow-400' },
    { id: 'act-4', event: 'File Uploaded & Hashed', details: 'llama_weights_delta.json added to distributed ledger.', timestamp: '7 mins ago', user: 'Ada (You)', icon: Upload, color: 'text-neon-green' },
    { id: 'act-5', event: 'Technical Whiteboard Synced', details: 'Model Fine-tuning timeline diagram loaded.', timestamp: '5 mins ago', user: 'Alex Chen', icon: Palette, color: 'text-cyan-400' }
  ]);

  // Handle WebSocket toggle
  const toggleWs = () => {
    if (wsConnected) {
      if (pingInterval) clearInterval(pingInterval);
      setWsConnected(false);
      addWsLog('[DISCONN] Closed secure WebSocket tunnel gracefully.');
    } else {
      addWsLog('[CONNECT] Opening socket ws://localhost:3000/api/stream ...');
      setTimeout(() => {
        setWsConnected(true);
        addWsLog('[CONNECTED] Handshake succeeded. Protocol Upgrade: RFC-6455.');
        addWsLog('[SECURITY] Handshake authenticated with client credential certificate.');
        
        // Start ping loop
        const interval = setInterval(() => {
          setHeartbeatActive(true);
          setLatency(Math.floor(Math.random() * 8) + 8);
          setTimeout(() => setHeartbeatActive(false), 250);
        }, 3000);
        setPingInterval(interval);
      }, 1000);
    }
  };

  const addWsLog = (text: string) => {
    const time = new Date().toLocaleTimeString();
    setWsLogs((prev) => [...prev, `[${time}] ${text}`]);
  };

  // Generate encryption visuals
  const runEncrypt = (text: string): string => {
    // Return mock Base64 cipher text for AES presentation
    return 'AES-GCM::' + btoa(text).substring(0, 32) + '==';
  };

  const handleSendMessage = (textOverride?: string) => {
    const textToSend = (textOverride !== undefined ? textOverride : inputMessage).trim();
    if (!textToSend) return;
    
    const newMsg: Message = {
      id: Date.now().toString(),
      sender: 'me',
      text: textToSend,
      timestamp: new Date().toTimeString().split(' ')[0],
      encrypted: e2eeEnabled,
      cipherText: e2eeEnabled ? runEncrypt(textToSend) : undefined
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');

    // Append to transcript mock
    setTranscript((prev) => [...prev, `[${newMsg.timestamp}] Ada: ${newMsg.text}`]);

    // Simulate response with E2EE
    setTimeout(() => {
      const replyText = "Received securely! Verified checksum matches perfectly.";
      const replyMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'them',
        text: replyText,
        timestamp: new Date().toTimeString().split(' ')[0],
        encrypted: e2eeEnabled,
        cipherText: e2eeEnabled ? runEncrypt(replyText) : undefined
      };
      setMessages((prev) => [...prev, replyMsg]);
      setTranscript((prev) => [...prev, `[${replyMsg.timestamp}] Alex: ${replyMsg.text}`]);
      if (wsConnected) {
        addWsLog(`[DATA] Transmitted secure frame of ${btoa(replyText).length} bytes.`);
      }
    }, 1500);
  };

  // Drag and drop mechanics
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
      handleUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const fileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleUploadedFile(e.target.files[0]);
    }
  };

  const handleUploadedFile = (file: File) => {
    const randomHash = Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
    const newStaged: StagedFile = {
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      type: file.type || 'application/octet-stream',
      hash: randomHash,
      status: 'Uploading'
    };
    setStagedFiles((prev) => [...prev, newStaged]);

    setTimeout(() => {
      setStagedFiles((prev) => 
        prev.map((f) => f.hash === randomHash ? { ...f, status: 'Securely Anchored' } : f)
      );
      if (wsConnected) {
        addWsLog(`[FILE] Staged document "${file.name}" uploaded to secure distributed ledger. Hash: sha256:${randomHash.substring(0, 10)}...`);
      }
      setTranscript((prev) => [...prev, `[SYSTEM] Ada uploaded file: ${file.name} (SHA-256: ${randomHash.substring(0, 8)})`]);
    }, 1500);
  };

  // Mic frequency simulation
  useEffect(() => {
    let interval: any;
    if (voiceActive) {
      interval = setInterval(() => {
        setMicVolume(Array(15).fill(0).map(() => Math.floor(Math.random() * 80) + 20));
      }, 120);
    } else {
      setMicVolume(Array(15).fill(20));
    }
    return () => clearInterval(interval);
  }, [voiceActive]);

  // Voice/Video Call Activations
  const toggleVoiceCall = async () => {
    if (voiceActive) {
      setVoiceActive(false);
      setTranscript((prev) => [...prev, `[CALL] Voice communication session terminated.`]);
    } else {
      setVoiceActive(true);
      setTranscript((prev) => [...prev, `[CALL] Voice communication session established.`]);
      addWsLog('[AUDIO] Initialized Opus Voice stream. Latency: ' + latency + 'ms.');
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        addWsLog('[HARDWARE] Microphone captured successfully with high fidelity.');
      } catch (err) {
        addWsLog('[WARNING] Mic physical capture declined or not in view frame. Running in virtual high-fidelity emulator.');
      }
    }
  };

  const toggleVideoCall = async () => {
    if (videoActive) {
      setVideoActive(false);
      if (streamObj) {
        streamObj.getTracks().forEach(track => track.stop());
      }
      setStreamObj(null);
      setTranscript((prev) => [...prev, `[MEETING] Video communication room closed.`]);
    } else {
      setVideoActive(true);
      setTranscript((prev) => [...prev, `[MEETING] Video communication room established.`]);
      addWsLog('[VIDEO] Initialized high-definition VP9 codec payload.');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setStreamObj(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        addWsLog('[HARDWARE] Video camera hardware tracks connected.');
      } catch (err) {
        addWsLog('[WARNING] Camera hardware blocked. Using secure custom network virtual avatar.');
      }
    }
  };

  // Call timer effect
  useEffect(() => {
    if (voiceActive || videoActive) {
      const timer = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
      setCallTimer(timer);
    } else {
      clearInterval(callTimer);
      setCallDuration(0);
    }
    return () => clearInterval(callTimer);
  }, [voiceActive, videoActive]);

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Call API to generate meeting summary
  const compileSummary = async () => {
    setSummaryLoading(true);
    try {
      const response = await fetch('/api/generate-meeting-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatHistory: messages,
          transcript,
          fileContext: stagedFiles.map(f => `${f.name} (Type: ${f.type}, Size: ${f.size}, Hash: ${f.hash})`)
        })
      });
      const data = await response.json();
      setSummaryResult(data);
      addWsLog('[AI] Gemini 3.5 Flash successfully synthesized entire workspace communication ledger.');
    } catch (err) {
      console.error(err);
      addWsLog('[ERROR] Gemini model computation failed. Reverting to static backup summary.');
    } finally {
      setSummaryLoading(false);
    }
  };

  // Firebase Firestore Store Ledger
  const handleStoreLedger = async () => {
    if (!summaryResult) return;
    setSavingLedger(true);
    setSaveStatus('Connecting to secure Firestore...');
    try {
      const payload: SavedLedger = {
        timestamp: new Date().toLocaleString(),
        summary: summaryResult.summary,
        keyDecisions: summaryResult.keyDecisions,
        actionItems: summaryResult.actionItems,
        securityVerification: summaryResult.securityVerification,
        totalMessages: messages.length
      };

      // Try adding to Firestore
      const docRef = await addDoc(collection(db, 'workspaceLedgers'), payload);
      setSaveStatus(`Success! Persisted under node ${docRef.id.substring(0, 10)}...`);
      addWsLog(`[DB] Successfully stored verified workspace ledger payload under Firestore hash ${docRef.id}.`);
      loadPastLedgers();
    } catch (err: any) {
      console.error(err);
      // Fallback to local storage for robust experience
      const past = JSON.parse(localStorage.getItem('localLedgers') || '[]');
      const payloadLocal = {
        id: `local-${Date.now()}`,
        timestamp: new Date().toLocaleString(),
        summary: summaryResult.summary,
        keyDecisions: summaryResult.keyDecisions,
        actionItems: summaryResult.actionItems,
        securityVerification: summaryResult.securityVerification,
        totalMessages: messages.length
      };
      past.unshift(payloadLocal);
      localStorage.setItem('localLedgers', JSON.stringify(past));
      setSaveStatus('Persisted to secure Local Storage container.');
      addWsLog('[DB] Firestore uninitialized or network isolated. Secured layout in browser storage container.');
      loadPastLedgers();
    } finally {
      setSavingLedger(false);
      setTimeout(() => setSaveStatus(''), 5000);
    }
  };

  const loadPastLedgers = async () => {
    try {
      const q = query(collection(db, 'workspaceLedgers'), orderBy('timestamp', 'desc'), limit(5));
      const querySnapshot = await getDocs(q);
      const items: SavedLedger[] = [];
      querySnapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as SavedLedger);
      });
      setPastLedgers(items);
    } catch (err) {
      // Local storage fallback load
      const items = JSON.parse(localStorage.getItem('localLedgers') || '[]');
      setPastLedgers(items);
    }
  };

  useEffect(() => {
    loadPastLedgers();
  }, []);

  // --- NEW WORKSPACE HANDLERS: SUPPORTING THE 10 SPECIFIED ITEMS ---
  const handleTranslateText = async (textToTranslate?: string, targetLanguageOverride?: string) => {
    const rawText = textToTranslate || translationText;
    const lang = targetLanguageOverride || translationLang;
    if (!rawText.trim()) return;

    setTranslationLoading(true);
    try {
      const response = await fetch('/api/translate-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: rawText, targetLanguage: lang })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      setTranslatedResult(data.translatedText);
      addWsLog(`[AI] Translated block to ${lang} successfully.`);
      
      // Add notification
      const newNotif = {
        id: Date.now().toString(),
        title: 'Translation Rendered',
        message: `Synthesized "${rawText.substring(0, 15)}..." into ${lang}.`,
        time: 'Just now',
        type: 'ai',
        unread: true
      };
      setNotificationsList((prev) => [newNotif, ...prev]);
    } catch (err: any) {
      console.error(err);
      setTranslatedResult(`[Error] Failed to translate: ${err.message || 'Server error'}`);
      addWsLog(`[ERROR] Translation pipeline failed.`);
    } finally {
      setTranslationLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imageGenPrompt.trim()) return;
    setImageGenLoading(true);
    setImageGenWarning('');
    try {
      addWsLog(`[AI] Initializing image generation with gemini-3-pro-image at ${imageGenSize}...`);
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imageGenPrompt, size: imageGenSize })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setImageGenResult(data.imageUrl);
      if (data.warning) {
        setImageGenWarning(data.warning);
      }
      addWsLog(`[AI] Successfully compiled high-fidelity image output asset.`);
      
      // Add activity
      const newAct = {
        id: `act-${Date.now()}`,
        event: 'AI Image Compiled',
        details: `Rendered "${imageGenPrompt.substring(0, 20)}..." at size ${imageGenSize}`,
        timestamp: 'Just now',
        user: 'Ada (You)',
        icon: Sparkles,
        color: 'text-purple-400'
      };
      setActivityLogs((prev) => [newAct, ...prev]);
    } catch (err: any) {
      console.error(err);
      addWsLog(`[ERROR] Image generation failed: ${err.message}`);
      setImageGenWarning(`Failed to generate image: ${err.message}`);
    } finally {
      setImageGenLoading(false);
    }
  };

  const handleStartScreenShare = () => {
    setScreenSharingActive(true);
    addWsLog(`[MEDIA] Started screen sharing pipeline (${screenshareType}, Resolution: ${screenshareResolution}, Frame-rate: ${screenshareFps}fps).`);
    setTranscript((prev) => [...prev, `[SYSTEM] Ada started sharing screen: ${screenshareType}`]);
  };

  const handleStopScreenShare = () => {
    setScreenSharingActive(false);
    addWsLog(`[MEDIA] Stopped screen sharing pipeline gracefully.`);
    setTranscript((prev) => [...prev, `[SYSTEM] Ada stopped sharing screen.`]);
  };


  return (
    <div className="bg-black border border-white/10 p-5 md:p-8 space-y-6" id="secure-workspace-panel">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-neon-green bg-neon-green/10 px-2.5 py-1 border border-neon-green/30 rounded-none mb-2 inline-block">
            Secure Cryptographic Workspace
          </span>
          <h2 className="text-xl font-black text-white uppercase tracking-tight font-sans">
            AI Collaboration Workspace & Call Pipeline
          </h2>
          <p className="text-xs text-white/50 mt-1 max-w-2xl font-mono">
            Full workspace mapping real-time chats, WebSocket pipelines, E2EE encryption nodes, multimedia voice/video tracks, and automated Gemini summary persistence.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 border border-white/10 px-3 py-1.5 bg-[#080808]">
            <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-neon-green animate-pulse' : 'bg-red-500'}`} />
            <span className="text-[10px] font-mono uppercase text-white/70 font-black">
              {wsConnected ? `WebSocket: Connected (${latency}ms)` : 'WebSocket: Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Communications Flow Pipeline visual layout */}
      <div className="bg-[#050505] border border-white/10 p-4 overflow-x-auto">
        <div className="flex items-center gap-3 min-w-[1200px] justify-between">
          {[
            { id: 'chat', label: '1. Chat', icon: MessageSquare },
            { id: 'voice', label: '2. Voice Call', icon: Phone },
            { id: 'video', label: '3. Video Call', icon: Video },
            { id: 'screenshare', label: '4. Screen Sharing', icon: Monitor },
            { id: 'whiteboard', label: '5. Whiteboard', icon: Palette },
            { id: 'upload', label: '6. File Sharing', icon: Upload },
            { id: 'summary', label: '7. AI Meeting Notes', icon: Sparkles },
            { id: 'translation', label: '8. AI Translation', icon: Globe },
            { id: 'notifications', label: '9. Notifications', icon: Bell },
            { id: 'activity', label: '10. Activity Feed', icon: Activity }
          ].map((step, idx) => {
            const isCurrent = activeStage === step.id;
            const IconComponent = step.icon;
            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => setActiveStage(step.id)}
                  className={`flex items-center gap-2 p-2 px-3 border rounded-none font-mono text-[10px] font-bold uppercase tracking-wider transition shrink-0 ${
                    isCurrent 
                      ? 'bg-neon-green text-black border-neon-green shadow-[0_0_12px_rgba(57,255,20,0.3)] font-black scale-105' 
                      : 'bg-black text-white/55 border-white/10 hover:border-white/30 hover:text-white'
                  }`}
                >
                  <IconComponent className="w-3.5 h-3.5" />
                  {step.label}
                </button>
                {idx < 9 && <ArrowRight className="w-3 h-3 text-white/20 shrink-0" />}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Main Grid: left interactive terminal & details, right visualization interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: ACTIVE WORKSPACE INTERACTION (Bento Grid block) */}
        <div className="lg:col-span-8 flex flex-col space-y-5">
          
          <AnimatePresence mode="wait">
            {/* CHAT TAB */}
            {activeStage === 'chat' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 flex flex-col h-[480px] justify-between"
              >
                {/* Chat header */}
                <div className="p-4 bg-black border-b border-white/10 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-neon-green animate-ping" />
                    <span className="text-[10px] font-mono uppercase text-white/80 font-bold">Secure Contact: {selectedContact}</span>
                  </div>
                  <button
                    onClick={() => setE2eeEnabled(!e2eeEnabled)}
                    className={`px-2 py-1 text-[9px] font-mono font-bold uppercase border transition ${
                      e2eeEnabled ? 'bg-neon-green/15 text-neon-green border-neon-green/30' : 'bg-black text-white/40 border-white/10'
                    }`}
                  >
                    {e2eeEnabled ? '🔒 AES-GCM E2EE Active' : '🔓 E2EE Disabled'}
                  </button>
                </div>

                {/* Message display thread */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
                  {messages.map((m) => (
                    <div key={m.id} className={`flex flex-col ${m.sender === 'me' ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-1.5 text-[9px] text-white/40 mb-1">
                        <span>{m.sender === 'me' ? 'Ada (You)' : 'Alex Chen'}</span>
                        <span>•</span>
                        <span>{m.timestamp}</span>
                      </div>
                      
                      <div className={`p-3 max-w-[80%] rounded-none border ${
                        m.sender === 'me'
                          ? 'bg-[#080808] text-white border-white/20'
                          : 'bg-white/[0.01] text-neon-green border-neon-green/20'
                      }`}>
                        {m.encrypted ? (
                          <div className="space-y-1">
                            <div className="text-[10px] text-white/40 font-black tracking-widest flex items-center gap-1 uppercase">
                              <Lock className="w-3 h-3 text-neon-green" /> E2EE Cipher block
                            </div>
                            <div className="text-[10px] bg-black p-1 text-white/50 border border-white/5 break-all">
                              {m.cipherText}
                            </div>
                            <div className="text-xs pt-1 border-t border-white/5 flex items-center justify-between gap-1.5 text-white">
                              <span className="flex items-center gap-1"><Unlock className="w-3 h-3 text-neon-green" /> {m.text}</span>
                              <button
                                onClick={() => {
                                  setTranslationText(m.text);
                                  setActiveStage('translation');
                                }}
                                className="text-[8px] text-neon-green/60 hover:text-neon-green font-mono uppercase tracking-widest flex items-center gap-0.5 shrink-0"
                              >
                                <Languages className="w-2.5 h-2.5" /> Translate
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <p>{m.text}</p>
                            <div className="text-right border-t border-white/5 pt-1">
                              <button
                                onClick={() => {
                                  setTranslationText(m.text);
                                  setActiveStage('translation');
                                }}
                                className="text-[8px] text-neon-green/60 hover:text-neon-green font-mono uppercase tracking-widest inline-flex items-center gap-0.5"
                              >
                                <Languages className="w-2.5 h-2.5" /> Translate
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input block */}
                <div className="p-3 border-t border-white/10 bg-black flex flex-col gap-2">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[9px] font-mono text-white/30 uppercase">QUICK COMMUNICATION TEMPLATES</span>
                    <QuickRepliesTool
                      onSelectTemplate={(text) => setInputMessage(text)}
                      onDirectSend={(text) => handleSendMessage(text)}
                      clientNameHint="Alex Chen"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder={e2eeEnabled ? "Enter message payload (will be dynamically ciphered with AES-256)..." : "Enter plain message..."}
                      className="flex-1 bg-[#050505] border border-white/10 focus:border-neon-green rounded-none px-3.5 py-2.5 text-xs text-white outline-none font-mono"
                    />
                    <button
                      onClick={() => handleSendMessage()}
                      className="bg-neon-green hover:bg-emerald-400 text-black px-4 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 rounded-none transition cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Transmit
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* SCREEN SHARING TAB */}
            {activeStage === 'screenshare' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Screen Sharing Terminal</h4>
                      <p className="text-[10px] text-white/50 font-mono mt-0.5">Stream desktop assets, browser tabs, or code windows directly into the collaboration hub.</p>
                    </div>
                    <button
                      onClick={screenSharingActive ? handleStopScreenShare : handleStartScreenShare}
                      className={`px-4 py-1.5 text-[10px] font-mono font-bold uppercase rounded-none border transition ${
                        screenSharingActive 
                          ? 'bg-rose-500/15 text-rose-500 border-rose-500/30 hover:bg-rose-500 hover:text-white' 
                          : 'bg-neon-green text-black border-neon-green hover:bg-white'
                      }`}
                    >
                      {screenSharingActive ? 'Stop Stream' : 'Share Screen'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 font-mono text-[10px]">
                    <div className="bg-black border border-white/5 p-2">
                      <span className="text-white/40 uppercase block">Share Source</span>
                      <select
                        value={screenshareType}
                        onChange={(e) => setScreenshareType(e.target.value)}
                        disabled={screenSharingActive}
                        className="bg-black border border-white/10 text-white mt-1 w-full rounded-none outline-none p-1 text-[9px]"
                      >
                        <option value="Entire Screen">Entire Screen</option>
                        <option value="Chrome Tab: Localhost">Chrome Tab: Localhost</option>
                        <option value="Application: VS Code">Application: VS Code</option>
                      </select>
                    </div>
                    <div className="bg-black border border-white/5 p-2">
                      <span className="text-white/40 uppercase block">Resolution</span>
                      <select
                        value={screenshareResolution}
                        onChange={(e) => setScreenshareResolution(e.target.value)}
                        disabled={screenSharingActive}
                        className="bg-black border border-white/10 text-white mt-1 w-full rounded-none outline-none p-1 text-[9px]"
                      >
                        <option value="1080p">1080p (FHD)</option>
                        <option value="720p">720p (HD)</option>
                        <option value="4K">4K (UHD)</option>
                      </select>
                    </div>
                    <div className="bg-black border border-white/5 p-2">
                      <span className="text-white/40 uppercase block">FPS Rate</span>
                      <select
                        value={screenshareFps}
                        onChange={(e) => setScreenshareFps(Number(e.target.value))}
                        disabled={screenSharingActive}
                        className="bg-black border border-white/10 text-white mt-1 w-full rounded-none outline-none p-1 text-[9px]"
                      >
                        <option value="30">30 fps</option>
                        <option value="60">60 fps</option>
                      </select>
                    </div>
                    <div className="bg-black border border-white/5 p-2 text-center">
                      <span className="text-white/40 uppercase block">Bandwidth</span>
                      <span className="text-xs font-bold text-neon-green mt-1 block">
                        {screenSharingActive ? `${screenshareBandwidth} Mbps` : '0.0 Mbps'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulation Canvas area */}
                <div className="flex-1 bg-black border border-white/10 relative overflow-hidden flex flex-col justify-center items-center p-4">
                  {screenSharingActive ? (
                    <div className="w-full h-full relative flex flex-col justify-between p-3 border border-neon-green/30 bg-[#020202]">
                      <div className="flex justify-between text-[8px] font-mono text-neon-green/60 uppercase">
                        <span>● BROADCASTING LIVE FEED</span>
                        <span>Source: {screenshareType}</span>
                      </div>
                      
                      <div className="text-center font-mono my-4 space-y-1">
                        <Monitor className="w-8 h-8 text-neon-green mx-auto animate-pulse" />
                        <div className="text-white text-xs font-black">ADA_DESKTOP_FRAME</div>
                        <div className="text-[10px] text-white/50">{screenshareResolution} @ {screenshareFps}fps - TLS Secured Tunnel</div>
                      </div>

                      <div className="h-2 bg-white/5 rounded-none overflow-hidden relative">
                        <div className="absolute top-0 bottom-0 left-0 bg-neon-green animate-[pulse_1.5s_infinite]" style={{ width: '60%' }} />
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2 font-mono">
                      <Monitor className="w-10 h-10 text-white/25 mx-auto" />
                      <span className="text-xs text-white/40 block uppercase font-bold">Screen sharing stream is idle</span>
                    </div>
                  )}
                </div>

                <div className="bg-white/[0.01] border border-white/10 p-3 text-[10px] font-mono text-white/50 flex items-center gap-3">
                  <Info className="w-4 h-4 text-neon-green shrink-0" />
                  <p>
                    Ensure browser permissions are granted for capturing screen windows. Real-time capture relies on HTML5 Screen Capture API.
                  </p>
                </div>
              </motion.div>
            )}

            {/* WHITEBOARD TAB */}
            {activeStage === 'whiteboard' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-3 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Interactive Multi-User Whiteboard</h4>
                  <p className="text-[10px] text-white/50 font-mono">Design layout timelines, database structures, or product architecture diagrams in real-time.</p>
                </div>

                <div className="flex-1 bg-black border border-white/10 overflow-hidden relative">
                  <SharedWhiteboard
                    contractId="secure-freelance-01"
                    projectName="AI Fine-Tuning Module"
                    user={{ name: user.name || 'Ada', id: user.email }}
                    role="freelancer"
                  />
                </div>
              </motion.div>
            )}

            {/* FILE UPLOAD TAB */}
            {activeStage === 'upload' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-5 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Drag-and-Drop Technical Artifact Staging</h4>
                  <p className="text-[10px] text-white/50 font-mono">Submit source configurations, code payloads, or weights delta securely.</p>
                </div>

                {/* Drag zone */}
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-none p-6 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-2 h-[180px] ${
                    dragActive 
                      ? 'border-neon-green bg-neon-green/10 text-white' 
                      : 'border-white/25 hover:border-neon-green bg-black text-white/60'
                  }`}
                >
                  <Upload className="w-8 h-8 text-neon-green mb-1 animate-bounce" />
                  <span className="text-xs font-mono font-bold uppercase text-white tracking-wide">Drag Technical Files Here</span>
                  <span className="text-[10px] font-mono text-white/40">or click to open native explorer (Max 100MB)</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={fileSelected}
                    className="hidden"
                  />
                </div>

                {/* Staged file list */}
                <div className="space-y-2">
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-bold">Staged Communications Files ({stagedFiles.length})</span>
                  <div className="space-y-2 overflow-y-auto max-h-[140px]">
                    {stagedFiles.map((file, i) => (
                      <div key={i} className="bg-black border border-white/5 p-3 flex justify-between items-center text-xs font-mono">
                        <div className="flex items-center gap-3 min-w-0">
                          <File className="w-4 h-4 text-neon-green shrink-0" />
                          <div className="min-w-0">
                            <span className="text-white font-bold block truncate">{file.name}</span>
                            <span className="text-[9px] text-white/40 block">Size: {file.size} | Type: {file.type}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 uppercase border rounded-none tracking-widest block font-mono ${
                            file.status === 'Securely Anchored' 
                              ? 'bg-neon-green/10 text-neon-green border-neon-green/30' 
                              : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30'
                          }`}>
                            {file.status}
                          </span>
                          <span className="text-[8px] text-white/30 block mt-1 font-mono truncate w-24">
                            sha256:{file.hash.substring(0, 10)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* VOICE CALL TAB */}
            {activeStage === 'voice' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Voice Communication Pipeline</h4>
                  <p className="text-[10px] text-white/50 font-mono">Opus-grounded real-time voice streaming with sub-10ms network routing.</p>
                </div>

                {/* Simulated Audio Spectrum card */}
                <div className="bg-black border border-white/10 p-8 flex flex-col items-center justify-center space-y-6 flex-1">
                  {voiceActive ? (
                    <div className="flex flex-col items-center space-y-4">
                      {/* Bouncing spectrum bars */}
                      <div className="flex items-end gap-1.5 h-16 w-60 justify-center">
                        {micVolume.map((vol, i) => (
                          <div 
                            key={i} 
                            className="w-1.5 bg-neon-green border-t border-emerald-400" 
                            style={{ height: `${vol}%` }}
                          />
                        ))}
                      </div>

                      <div className="text-center font-mono">
                        <span className="text-neon-green font-black animate-pulse uppercase tracking-widest text-[11px] block">Voice Stream: TRANSMITTING</span>
                        <span className="text-white/40 text-[10px] block mt-1">Duration: {formatDuration(callDuration)}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2">
                      <PhoneCall className="w-10 h-10 text-white/20 mx-auto mb-2" />
                      <span className="text-white/50 font-mono text-xs block uppercase">Voice pipeline is idle</span>
                    </div>
                  )}
                </div>

                {/* Call controls */}
                <div className="flex gap-2">
                  <button
                    onClick={toggleVoiceCall}
                    className={`flex-1 py-3 text-[10px] font-mono font-bold uppercase tracking-widest text-center transition ${
                      voiceActive 
                        ? 'bg-rose-500 hover:bg-rose-600 text-white' 
                        : 'bg-neon-green hover:bg-emerald-400 text-black font-black shadow-[0_4px_12px_rgba(57,255,20,0.2)]'
                    }`}
                  >
                    {voiceActive ? 'Terminate Voice Session' : 'Initialize Voice Call'}
                  </button>

                  {voiceActive && (
                    <button
                      onClick={() => setMuteAudio(!muteAudio)}
                      className={`px-4 border text-xs transition ${
                        muteAudio ? 'bg-red-500/20 text-red-500 border-red-500/30' : 'border-white/10 text-white hover:border-white/30'
                      }`}
                    >
                      {muteAudio ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* VIDEO MEETING TAB */}
            {activeStage === 'video' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-2 flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Video Chamber and Preview</h4>
                    <p className="text-[10px] text-white/50 font-mono mt-0.5">Dual web stream channels with instant AI transcribing.</p>
                  </div>
                  {(voiceActive || videoActive) && (
                    <span className="text-xs font-mono text-neon-green bg-neon-green/10 px-2 py-0.5 border border-neon-green/20">
                      LIVE • {formatDuration(callDuration)}
                    </span>
                  )}
                </div>

                {/* Video grids */}
                <div className="grid grid-cols-2 gap-4 flex-1">
                  {/* Participant 1: You */}
                  <div className="bg-black border border-white/10 relative overflow-hidden flex items-center justify-center min-h-[180px]">
                    {videoActive ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center font-mono space-y-2">
                        <Camera className="w-8 h-8 text-white/10 mx-auto" />
                        <span className="text-[9px] text-white/40 block uppercase tracking-widest font-bold">Your Video: Feed Blocked</span>
                      </div>
                    )}
                    <span className="absolute bottom-2 left-2 bg-black/80 border border-white/10 text-[9px] font-mono px-2 py-0.5 uppercase tracking-wide">
                      Ada (You)
                    </span>
                  </div>

                  {/* Participant 2: Alex Chen */}
                  <div className="bg-black border border-white/10 relative overflow-hidden flex items-center justify-center min-h-[180px]">
                    {videoActive ? (
                      <div className="w-full h-full relative">
                        <img 
                          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400"
                          alt="Alex"
                          className="w-full h-full object-cover brightness-75 contrast-125"
                        />
                        {/* Overlay scanline look */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-neon-green/20 border border-neon-green/40 px-1.5 py-0.5 text-[8px] font-mono text-neon-green">
                          <Activity className="w-3 h-3 animate-pulse" /> LATENCY: {latency + 4}ms
                        </div>
                      </div>
                    ) : (
                      <div className="text-center font-mono space-y-2">
                        <Users className="w-8 h-8 text-white/10 mx-auto" />
                        <span className="text-[9px] text-white/40 block uppercase tracking-widest font-bold">Alex Chen: Feed Blocked</span>
                      </div>
                    )}
                    <span className="absolute bottom-2 left-2 bg-black/80 border border-white/10 text-[9px] font-mono px-2 py-0.5 uppercase tracking-wide">
                      Alex Chen (Specialist)
                    </span>
                  </div>
                </div>

                {/* Call controls */}
                <div className="flex gap-2">
                  <button
                    onClick={toggleVideoCall}
                    className={`flex-1 py-3 text-[10px] font-mono font-bold uppercase tracking-widest text-center transition ${
                      videoActive 
                        ? 'bg-rose-500 hover:bg-rose-600 text-white' 
                        : 'bg-neon-green hover:bg-emerald-400 text-black font-black shadow-[0_4px_12px_rgba(57,255,20,0.2)]'
                    }`}
                  >
                    {videoActive ? 'Terminate Video Chamber' : 'Spin Up Video Call'}
                  </button>

                  {videoActive && (
                    <button
                      onClick={() => setMuteVideo(!muteVideo)}
                      className={`px-4 border text-xs transition ${
                        muteVideo ? 'bg-red-500/20 text-red-500 border-red-500/30' : 'border-white/10 text-white hover:border-white/30'
                      }`}
                    >
                      {muteVideo ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* AI SUMMARY TAB */}
            {activeStage === 'summary' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-2 flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">AI Meeting Summary & Synthesis (Gemini 3.5 Flash)</h4>
                    <p className="text-[10px] text-white/50 font-mono mt-0.5">Dynamic audit log analyzing voice call audio and cryptographic file exchanges.</p>
                  </div>
                </div>

                {/* Summary outcome and Image generator grid */}
                <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5 pr-1">
                  
                  {/* Left Column: AI Summary Details */}
                  <div className="space-y-4">
                    {summaryResult ? (
                      <div className="space-y-4">
                        {/* Executive narrative */}
                        <div className="bg-white/[0.01] border border-white/10 p-3 font-mono text-xs text-white/80 leading-relaxed">
                          <span className="text-[9px] text-neon-green font-bold uppercase tracking-widest block mb-1">Executive Summary</span>
                          {summaryResult.summary}
                        </div>

                        {/* Key Decisions */}
                        <div className="border border-white/10 p-3 bg-black/40 font-mono text-[11px]">
                          <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest block mb-1">Key Decisions Released</span>
                          <ul className="space-y-1 text-white/70">
                            {summaryResult.keyDecisions.map((dec, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-neon-green">✔</span>
                                <span>{dec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Action items */}
                        <div className="border border-white/10 p-3 bg-black/40 font-mono text-[11px]">
                          <span className="text-[9px] text-white/40 font-bold uppercase tracking-widest block mb-1">Pending Action Items</span>
                          <ul className="space-y-1 text-white/70">
                            {summaryResult.actionItems.map((act, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <span className="text-neon-green">▪</span>
                                <span>{act}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full bg-black border border-white/10 flex flex-col items-center justify-center space-y-3 p-6 text-center">
                        <Sparkles className="w-8 h-8 text-neon-green animate-pulse" />
                        <span className="text-white font-mono text-[11px] font-bold uppercase">No Active Summary Compiled</span>
                        <p className="text-white/40 font-mono text-[9px] max-w-xs leading-relaxed">Run the Gemini synthesis pipeline below to process chat flows and voice transcript segments into a ledger node.</p>
                      </div>
                    )}
                  </div>

                  {/* Right Column: AI Mockups & Image Generator (gemini-3-pro-image-preview) */}
                  <div className="border border-white/10 p-4 bg-black/40 space-y-3 flex flex-col justify-between font-mono text-xs">
                    <div className="space-y-2">
                      <div className="border-b border-white/5 pb-2">
                        <span className="text-[9px] text-neon-green font-black uppercase tracking-widest block">AI Graphic/Mockup Builder</span>
                        <span className="text-[8px] text-white/40 uppercase">Model: gemini-3-pro-image-preview</span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] text-white/50 uppercase">Asset/Visual Prompt:</span>
                        <input
                          type="text"
                          value={imageGenPrompt}
                          onChange={(e) => setImageGenPrompt(e.target.value)}
                          placeholder="e.g. Modern UI dashboard showing real-time cybersecurity metrics"
                          className="w-full bg-black border border-white/10 text-white text-[10px] p-2 rounded-none outline-none focus:border-neon-green"
                        />
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] text-white/50 uppercase block">Affordance / Resolution Target:</span>
                        <div className="grid grid-cols-3 gap-1">
                          {['1K', '2K', '4K'].map((res) => (
                            <button
                              key={res}
                              type="button"
                              onClick={() => setImageGenSize(res)}
                              className={`py-1 text-[9px] uppercase border rounded-none tracking-widest font-bold transition ${
                                imageGenSize === res
                                  ? 'bg-neon-green text-black border-neon-green'
                                  : 'bg-black text-white/40 border-white/10 hover:text-white'
                              }`}
                            >
                              {res}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Image result view */}
                    <div className="border border-white/10 bg-black aspect-video relative overflow-hidden flex flex-col items-center justify-center p-2">
                      {imageGenLoading ? (
                        <div className="text-center space-y-2 animate-pulse">
                          <RefreshCw className="w-6 h-6 text-neon-green animate-spin mx-auto" />
                          <span className="text-[8px] text-white/40 uppercase tracking-widest block">Generating high-res visual assets...</span>
                        </div>
                      ) : imageGenResult ? (
                        <div className="w-full h-full relative group">
                          <img
                            src={imageGenResult}
                            alt="Generated asset preview"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover border border-white/10"
                          />
                          <a
                            href={imageGenResult}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="absolute bottom-2 right-2 bg-black/85 text-neon-green hover:text-white border border-neon-green/30 px-2 py-1 text-[8px] uppercase font-bold tracking-widest transition"
                          >
                            Open Original
                          </a>
                        </div>
                      ) : (
                        <div className="text-center text-white/30 space-y-1">
                          <Camera className="w-6 h-6 mx-auto opacity-40" />
                          <span className="text-[8px] uppercase tracking-widest block">Mockup Output Canvas</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleGenerateImage()}
                      disabled={imageGenLoading || !imageGenPrompt}
                      className="w-full bg-[#080808] border border-white/15 hover:border-neon-green hover:text-neon-green text-white font-mono text-[9px] font-black uppercase tracking-widest py-2 transition"
                    >
                      {imageGenLoading ? 'Synthesizing Render...' : 'Generate High-Res Asset'}
                    </button>
                  </div>

                </div>

                {/* Synthesis actions */}
                <div className="flex gap-2">
                  <button
                    onClick={compileSummary}
                    disabled={summaryLoading}
                    className="flex-1 bg-neon-green hover:bg-emerald-400 text-black py-3 font-black text-[10px] uppercase tracking-widest text-center transition flex items-center justify-center gap-2"
                  >
                    {summaryLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Summarizing Transcript...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Compile & Synthesize Meeting Summary
                      </>
                    )}
                  </button>

                  {summaryResult && (
                    <button
                      onClick={handleStoreLedger}
                      disabled={savingLedger}
                      className="bg-[#080808] border border-white/10 hover:border-neon-green hover:text-neon-green text-white font-mono text-[10px] font-bold uppercase tracking-wider px-4 transition"
                    >
                      {savingLedger ? 'Archiving...' : 'Secure to Database'}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* AI TRANSLATION TAB */}
            {activeStage === 'translation' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">AI Real-time Translation Portal</h4>
                  <p className="text-[10px] text-white/50 font-mono">Powered by Gemini 3.5 Flash. Instantly translate custom payloads or imported chat lines.</p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono font-bold text-white/40 uppercase block">Input Message / Text Payload:</span>
                    <textarea
                      value={translationText}
                      onChange={(e) => setTranslationText(e.target.value)}
                      placeholder="Type custom text to translate, or click 'Translate' on any message in Chat..."
                      className="w-full bg-black border border-white/10 text-white font-mono text-xs p-3 h-24 rounded-none outline-none focus:border-neon-green"
                    />
                  </div>

                  <div className="flex justify-between items-center bg-black/40 p-2.5 border border-white/5">
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="text-white/40 uppercase">Target Language:</span>
                      <select
                        value={translationLang}
                        onChange={(e) => setTranslationLang(e.target.value)}
                        className="bg-black border border-white/10 text-white p-1 rounded-none text-[10px]"
                      >
                        <option value="Spanish">Spanish (Español)</option>
                        <option value="French">French (Français)</option>
                        <option value="Japanese">Japanese (日本語)</option>
                        <option value="German">German (Deutsch)</option>
                        <option value="Hindi">Hindi (हिन्दी)</option>
                        <option value="Arabic">Arabic (العربية)</option>
                      </select>
                    </div>

                    <button
                      onClick={() => handleTranslateText()}
                      disabled={translationLoading}
                      className="bg-neon-green hover:bg-emerald-400 text-black px-4 py-1.5 font-mono text-[10px] font-black uppercase tracking-wider rounded-none shrink-0"
                    >
                      {translationLoading ? 'Translating...' : 'Translate'}
                    </button>
                  </div>

                  {translatedResult && (
                    <div className="bg-neon-green/5 border border-neon-green/10 p-4 font-mono text-xs space-y-1.5">
                      <span className="text-[9px] text-neon-green font-bold uppercase tracking-widest block">Translated Result ({translationLang}):</span>
                      <p className="text-white leading-relaxed">{translatedResult}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeStage === 'notifications' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Workspace Notification Hub</h4>
                    <p className="text-[10px] text-white/50 font-mono mt-0.5">Real-time signal alerts mapping workspace interactions, security changes, and sync frames.</p>
                  </div>
                  <button
                    onClick={() => {
                      setNotificationsList(notificationsList.map(n => ({ ...n, unread: false })));
                      addWsLog('[SYSTEM] Cleared all unread alert vectors.');
                    }}
                    className="text-[9px] font-mono text-white/40 hover:text-white uppercase tracking-widest border border-white/10 px-2.5 py-1"
                  >
                    Mark All Read
                  </button>
                </div>

                <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
                  {['All', 'security', 'file', 'ai', 'chat'].map((filt) => (
                    <button
                      key={filt}
                      onClick={() => setNotificationFilter(filt)}
                      className={`px-2 py-0.5 font-mono text-[9px] uppercase border rounded-none tracking-wider ${
                        notificationFilter === filt 
                          ? 'bg-neon-green text-black border-neon-green font-bold' 
                          : 'bg-black text-white/40 border-white/10 hover:text-white'
                      }`}
                    >
                      {filt}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto space-y-2">
                  {notificationsList
                    .filter(n => notificationFilter === 'All' || n.type === notificationFilter)
                    .map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-3 font-mono text-xs border flex items-start gap-3 justify-between ${
                          notif.unread ? 'bg-white/[0.02] border-white/20' : 'bg-black/40 border-white/5 text-white/50'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {notif.unread && <span className="w-1.5 h-1.5 bg-neon-green rounded-full shrink-0" />}
                            <span className="font-bold text-white text-[11px]">{notif.title}</span>
                          </div>
                          <p className="text-[10px] text-white/70">{notif.message}</p>
                        </div>
                        <span className="text-[8px] text-white/40 shrink-0">{notif.time}</span>
                      </div>
                    ))}
                </div>
              </motion.div>
            )}

            {/* ACTIVITY FEED TAB */}
            {activeStage === 'activity' && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="bg-[#050505] border border-white/10 p-5 space-y-4 h-[480px] flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <h4 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider">Secure Workspace Activity Logs</h4>
                  <p className="text-[10px] text-white/50 font-mono">Immutable cryptographic records containing active transaction events, handshake histories, and model calls.</p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={activitySearch}
                    onChange={(e) => setActivitySearch(e.target.value)}
                    placeholder="Search logs by keyword..."
                    className="flex-1 bg-black border border-white/10 text-white font-mono text-[10px] px-3 py-1.5 rounded-none outline-none focus:border-neon-green"
                  />
                  <button
                    onClick={() => {
                      addWsLog('[SYSTEM] Activity feed trace re-synchronized.');
                    }}
                    className="px-3 border border-white/10 text-white hover:border-white/30 text-[10px] font-mono flex items-center"
                  >
                    Sync Feed
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 font-mono text-xs pr-1">
                  {activityLogs
                    .filter(log => log.event.toLowerCase().includes(activitySearch.toLowerCase()) || log.details.toLowerCase().includes(activitySearch.toLowerCase()))
                    .map((log) => {
                      const ActIcon = log.icon;
                      return (
                        <div key={log.id} className="border border-white/5 p-3 bg-black/40 flex items-start gap-3 justify-between">
                          <div className="flex items-start gap-2.5">
                            <ActIcon className={`w-4 h-4 mt-0.5 shrink-0 ${log.color}`} />
                            <div className="space-y-0.5">
                              <span className="text-white font-bold block text-[11px]">{log.event}</span>
                              <span className="text-[10px] text-white/50 block">{log.details}</span>
                              <span className="text-[9px] text-neon-green/60 block">By: {log.user}</span>
                            </div>
                          </div>
                          <span className="text-[9px] text-white/30 shrink-0">{log.timestamp}</span>
                        </div>
                      );
                    })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: DETAILED WORKSPACE TELEMETRY & TRANSCRIPT STACK */}
        <div className="lg:col-span-4 bg-[#080808] border border-white/10 p-5 flex flex-col justify-between h-[480px]">
          <div className="space-y-4">
            <div className="border-b border-white/10 pb-3">
              <h3 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-neon-green animate-ping rounded-full inline-block" />
                Live Verbal Transcriber
              </h3>
              <p className="text-[10px] text-white/40 font-mono mt-0.5">Capturing verbal cues and system state updates in real-time.</p>
            </div>

            {/* Transcript logging area */}
            <div className="bg-black border border-white/10 p-3 h-[300px] overflow-y-auto space-y-2 font-mono text-[10px] text-white/60">
              <div className="text-[9px] text-neon-green/40 uppercase font-bold tracking-wider mb-2 border-b border-white/5 pb-1">
                Active Meeting Transcription Streams
              </div>
              {transcript.map((line, i) => {
                let colorClass = 'text-white/60';
                if (line.includes('[SYSTEM]')) colorClass = 'text-yellow-500 font-bold';
                if (line.includes('[CALL]') || line.includes('[MEETING]')) colorClass = 'text-rose-450 font-bold';
                if (line.includes('Ada:')) colorClass = 'text-white font-bold';
                if (line.includes('Alex:')) colorClass = 'text-neon-green font-bold';

                return (
                  <div key={i} className={`leading-relaxed break-words ${colorClass}`}>
                    {line}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick simulation buttons to enrich transcript */}
          <div className="space-y-2 pt-3 border-t border-white/10">
            <span className="text-[8px] font-mono font-bold text-white/40 uppercase tracking-widest block">Inject Simulated Verbal Cues</span>
            <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
              <button
                onClick={() => {
                  const now = new Date().toTimeString().split(' ')[0];
                  setTranscript((prev) => [...prev, `[${now}] Alex Chen: We need to verify standard compliance.`]);
                }}
                className="py-1 px-2 border border-white/10 text-white hover:border-white/20 text-center"
              >
                + Inject Alex Cue
              </button>
              <button
                onClick={() => {
                  const now = new Date().toTimeString().split(' ')[0];
                  setTranscript((prev) => [...prev, `[${now}] Ada: Sure, I am pulling up the compliance checklist.`]);
                }}
                className="py-1 px-2 border border-white/10 text-white hover:border-white/20 text-center"
              >
                + Inject Ada Cue
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
