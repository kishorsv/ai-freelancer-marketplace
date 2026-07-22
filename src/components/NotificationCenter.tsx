import React, { useState, useEffect, useRef } from 'react';
import { AppNotification, UserProfile } from '../types';
import { 
  Bell, 
  MessageSquare, 
  Layers, 
  Briefcase, 
  Check, 
  Trash2, 
  Volume2, 
  VolumeX, 
  X, 
  ExternalLink,
  Sparkles,
  Zap,
  CheckCheck,
  Target,
  FileCode2,
  Maximize2,
  Minimize2,
  Filter,
  ArrowRight,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationCenterProps {
  user: UserProfile;
  notifications: AppNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>>;
  onNavigateTab: (tabId: string, options?: any) => void;
}

export default function NotificationCenter({ 
  user, 
  notifications, 
  setNotifications, 
  onNavigateTab 
}: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'popover' | 'drawer'>('popover');
  const [filter, setFilter] = useState<'all' | 'unread' | 'job_match' | 'file_update' | 'financial'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click if in popover mode
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (viewMode === 'popover' && dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [viewMode]);

  // Web Audio Synth for cyber-beep when a new notification arrives
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      osc1.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + 0.1); // E6
      
      gain1.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      
      osc1.connect(gain1);
      gain1.connect(audioCtx.destination);
      
      osc1.start();
      osc1.stop(audioCtx.currentTime + 0.25);
    } catch (e) {
      console.warn('AudioContext beep blocked by browser autoplay policy.');
    }
  };

  // Trigger beep whenever unread notifications count grows
  const prevUnreadCount = useRef(notifications.filter(n => !n.isRead).length);
  useEffect(() => {
    const currentUnreadCount = notifications.filter(n => !n.isRead).length;
    if (currentUnreadCount > prevUnreadCount.current) {
      playBeep();
    }
    prevUnreadCount.current = currentUnreadCount;
  }, [notifications]);

  // Handle Mark All Read
  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // Handle Toggle Single Read State
  const handleToggleRead = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, isRead: !n.isRead } : n
    ));
  };

  // Handle Delete Single Notification
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Handle Clear All
  const handleClearAll = () => {
    if (window.confirm('Clear all notification activity history from ledger?')) {
      setNotifications([]);
    }
  };

  // Handle click notification
  const handleNotificationClick = (n: AppNotification) => {
    setNotifications(prev => prev.map(item => 
      item.id === n.id ? { ...item, isRead: true } : item
    ));
    setIsOpen(false);
    onNavigateTab(n.linkTab, n.meta);
  };

  // Filtered Notifications list
  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'job_match') return n.type === 'job_match';
    if (filter === 'file_update') return n.type === 'file_update';
    if (filter === 'financial') return n.type === 'milestone' || n.type === 'invitation';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // --- TRIGGER SIMULATORS ---
  const simulateJobMatch = () => {
    const randomMatches = [
      {
        title: '🎯 New Job Match: Autonomous AI Agent Orchestrator (98% Match)',
        message: 'A high-priority $18,500 contract matching your PyTorch, LangGraph, and Agentic AI skills was posted by Aperture Labs.',
        linkTab: 'browse',
        meta: { jobId: 'job-101', matchScore: 98 }
      },
      {
        title: '🎯 New Job Match: Fine-Tune Llama-3 70B Quantized (95% Match)',
        message: 'Client Quantum AI posted a $14,000 project requiring customLoRA fine-tuning and vLLM inference server setup.',
        linkTab: 'browse',
        meta: { jobId: 'job-102', matchScore: 95 }
      }
    ];
    const pick = randomMatches[Math.floor(Math.random() * randomMatches.length)];
    const newNotif: AppNotification = {
      id: `sim-job-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: 'job_match',
      title: pick.title,
      message: pick.message,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: pick.linkTab,
      meta: pick.meta
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const simulateFileUpdate = () => {
    const randomFiles = [
      {
        title: '📁 File Update Received: v2.1_quantized_model.onnx',
        message: 'Client uploaded a new deliverable snapshot v2.1 (142.5 MB) to Contract #2 repository with sha256 checksum verification.',
        linkTab: 'my-jobs',
        meta: { fileName: 'v2.1_quantized_model.onnx', contractId: 'c1' }
      },
      {
        title: '📁 File Update Received: dataset_benchmark_v3.parquet',
        message: 'New validation dataset chunk deposited into project workspace by Aperture Systems Corp.',
        linkTab: 'my-jobs',
        meta: { fileName: 'dataset_benchmark_v3.parquet', contractId: 'c2' }
      }
    ];
    const pick = randomFiles[Math.floor(Math.random() * randomFiles.length)];
    const newNotif: AppNotification = {
      id: `sim-file-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: 'file_update',
      title: pick.title,
      message: pick.message,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: pick.linkTab,
      meta: pick.meta
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const simulateInvitation = () => {
    const randomInvites = [
      {
        title: '🤖 Project Invitation: LLM Swarm Orchestration',
        message: 'Aperture Systems Corp invited you to apply for "Multi-Agent LangGraph Swarm". Est. Budget: $18,500.',
        linkTab: 'browse',
        meta: { jobId: 'job-1', clientId: 'aperture' }
      }
    ];
    const pick = randomInvites[Math.floor(Math.random() * randomInvites.length)];
    const newNotif: AppNotification = {
      id: `sim-invite-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: 'invitation',
      title: pick.title,
      message: pick.message,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: pick.linkTab,
      meta: pick.meta
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const simulateMessage = () => {
    const randomMessages = [
      {
        sender: 'Dr. Evelyn Vance',
        message: 'Can you confirm the throughput benchmark on the Triton inference engine?',
        linkTab: 'messages',
        meta: { senderName: 'Dr. Evelyn Vance', channelId: 'ch-1' }
      }
    ];
    const pick = randomMessages[Math.floor(Math.random() * randomMessages.length)];
    const newNotif: AppNotification = {
      id: `sim-msg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: 'message',
      title: `💬 New Message: ${pick.sender}`,
      message: pick.message,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: pick.linkTab,
      meta: pick.meta
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const simulateMilestone = () => {
    const randomMilestones = [
      {
        title: '⚡ Capital Deposited in Escrow ($4,500.00)',
        message: 'Aperture Systems locked $4,500 in Escrow for Milestone #2: Model Quantization Benchmark.',
        linkTab: 'wallet',
        meta: { contractId: 'c1' }
      }
    ];
    const pick = randomMilestones[Math.floor(Math.random() * randomMilestones.length)];
    const newNotif: AppNotification = {
      id: `sim-milestone-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      type: 'milestone',
      title: pick.title,
      message: pick.message,
      timestamp: new Date().toISOString(),
      isRead: false,
      linkTab: pick.linkTab,
      meta: pick.meta
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Helper to render notification list content
  const renderListContent = () => (
    <div className="flex-1 overflow-y-auto divide-y divide-white/10 bg-black" id="notification-scroll-box">
      {filteredNotifications.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <Bell className="w-6 h-6 text-white/20 mx-auto" />
          <p className="text-white/40 font-mono text-xs uppercase tracking-widest font-bold">
            No active notification alerts
          </p>
          <p className="text-[10px] text-white/30 font-mono">
            New job matches and file updates will appear here in real-time.
          </p>
        </div>
      ) : (
        filteredNotifications.map((n) => (
          <div
            key={n.id}
            onClick={() => handleNotificationClick(n)}
            className={`p-4 transition-all duration-200 cursor-pointer flex gap-3 text-left relative group ${
              n.isRead ? 'opacity-55 hover:opacity-100 bg-transparent' : 'bg-white/[0.03] border-l-2 border-neon-green'
            }`}
          >
            {/* Left Category Icon */}
            <div className="mt-0.5 shrink-0">
              {n.type === 'job_match' && (
                <div className="p-1.5 bg-neon-green/10 text-neon-green border border-neon-green/30 rounded">
                  <Target className="w-3.5 h-3.5" />
                </div>
              )}
              {n.type === 'file_update' && (
                <div className="p-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded">
                  <FileCode2 className="w-3.5 h-3.5" />
                </div>
              )}
              {n.type === 'invitation' && (
                <div className="p-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded">
                  <Briefcase className="w-3.5 h-3.5" />
                </div>
              )}
              {n.type === 'message' && (
                <div className="p-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                  <MessageSquare className="w-3.5 h-3.5" />
                </div>
              )}
              {n.type === 'milestone' && (
                <div className="p-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                  <Layers className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            {/* Text content */}
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1.5">
                <h4 className="text-[11px] font-bold text-white font-mono tracking-tight leading-snug uppercase truncate flex items-center gap-1.5">
                  {n.title}
                </h4>
                <span className="text-[8px] text-white/30 font-mono tracking-wider shrink-0 uppercase flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-[10px] text-white/60 leading-relaxed font-mono font-medium line-clamp-2">
                {n.message}
              </p>
              
              <div className="flex items-center gap-2 pt-1 font-mono text-[8px] uppercase tracking-wider text-neon-green font-bold">
                <span>OPEN PORTAL</span>
                <ArrowRight className="w-2.5 h-2.5" />
              </div>
            </div>

            {/* Item Quick Actions */}
            <div className="flex flex-col gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity justify-center pl-1">
              <button
                onClick={(e) => handleToggleRead(n.id, e)}
                className="p-1 text-white/40 hover:text-neon-green transition cursor-pointer"
                title={n.isRead ? 'Mark as Unread' : 'Mark as Read'}
              >
                <Check className="w-3 h-3" />
              </button>
              <button
                onClick={(e) => handleDelete(n.id, e)}
                className="p-1 text-white/40 hover:text-rose-500 transition cursor-pointer"
                title="Delete Entry"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="relative inline-block" ref={dropdownRef} id="inapp-notification-center">
      {/* Trigger Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 bg-[#080808] border transition flex items-center justify-center cursor-pointer ${
          unreadCount > 0 
            ? 'border-neon-green/60 text-neon-green bg-neon-green/5 hover:border-neon-green shadow-[0_0_15px_rgba(0,255,148,0.15)]' 
            : 'border-white/10 text-white/60 hover:text-white hover:border-white/30'
        }`}
        title="Open Activity Notification Hub"
      >
        <Bell className={`w-4 h-4 ${unreadCount > 0 ? 'animate-bounce' : ''}`} />
        
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-rose-600 text-white font-mono font-black text-[8px] uppercase tracking-wider min-w-[16px] text-center border border-black shadow-[0_2px_10px_rgba(225,29,72,0.5)]">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover / Side-Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop for side drawer mode */}
            {viewMode === 'drawer' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40"
              />
            )}

            <motion.div
              initial={
                viewMode === 'drawer' 
                  ? { x: '100%', opacity: 0 } 
                  : { opacity: 0, y: 12, scale: 0.98 }
              }
              animate={
                viewMode === 'drawer' 
                  ? { x: 0, opacity: 1 } 
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={
                viewMode === 'drawer' 
                  ? { x: '100%', opacity: 0 } 
                  : { opacity: 0, y: 10, scale: 0.98 }
              }
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={
                viewMode === 'drawer'
                  ? 'fixed top-0 right-0 h-full w-full max-w-md bg-[#080808] border-l border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.9)] z-50 flex flex-col justify-between'
                  : 'absolute right-0 mt-3 w-80 md:w-[410px] bg-[#080808] border-2 border-white/20 shadow-2xl z-50 rounded-none overflow-hidden flex flex-col max-h-[580px]'
              }
            >
              {/* Header Bar */}
              <div className="bg-[#0f0f0f] border-b border-white/10 p-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-neon-green animate-pulse" />
                  <div>
                    <span className="text-[10px] font-mono font-black text-white uppercase tracking-widest block">
                      ACTIVITY & ALERT FEED
                    </span>
                    <span className="text-[8px] font-mono text-white/40 uppercase">
                      {unreadCount} UNREAD ALERTS
                    </span>
                  </div>
                </div>
                
                {/* Mode toggle + Mute + Close Controls */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setViewMode(viewMode === 'popover' ? 'drawer' : 'popover')}
                    className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 rounded transition cursor-pointer"
                    title={viewMode === 'popover' ? 'Expand to Side Drawer' : 'Collapse to Popover'}
                  >
                    {viewMode === 'popover' ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-1.5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 rounded transition cursor-pointer"
                    title={soundEnabled ? 'Mute Audio Chimes' : 'Enable Audio Chimes'}
                  >
                    {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-neon-green" /> : <VolumeX className="w-3.5 h-3.5 text-white/40" />}
                  </button>

                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 border border-white/10 rounded transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Sandbox Quick Simulator Bar */}
              <div className="bg-black/90 p-2.5 border-b border-white/10 shrink-0">
                <div className="flex justify-between items-center mb-1.5 text-[8px] font-mono">
                  <span className="text-white/40 uppercase font-bold tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-neon-green" /> SIMULATE REAL-TIME EVENTS
                  </span>
                  <span className="text-neon-green uppercase font-bold">CLICK TO TEST</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 font-mono text-[8px] font-bold">
                  <button
                    onClick={simulateJobMatch}
                    className="py-1 px-1.5 bg-[#111] hover:bg-neon-green hover:text-black text-neon-green border border-neon-green/30 transition uppercase tracking-wider text-center truncate cursor-pointer"
                    title="Simulate New Job Match"
                  >
                    + Job Match
                  </button>
                  <button
                    onClick={simulateFileUpdate}
                    className="py-1 px-1.5 bg-[#111] hover:bg-purple-400 hover:text-black text-purple-400 border border-purple-500/30 transition uppercase tracking-wider text-center truncate cursor-pointer"
                    title="Simulate File Update Received"
                  >
                    + File Update
                  </button>
                  <button
                    onClick={simulateInvitation}
                    className="py-1 px-1.5 bg-[#111] hover:bg-blue-400 hover:text-black text-blue-400 border border-blue-500/30 transition uppercase tracking-wider text-center truncate cursor-pointer"
                    title="Simulate Invitation"
                  >
                    + Invite
                  </button>
                  <button
                    onClick={simulateMilestone}
                    className="py-1 px-1.5 bg-[#111] hover:bg-amber-400 hover:text-black text-amber-400 border border-amber-500/30 transition uppercase tracking-wider text-center truncate cursor-pointer"
                    title="Simulate Milestone Escrow"
                  >
                    + Milestone
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="bg-[#050505] px-3 py-1.5 border-b border-white/10 flex items-center justify-between text-[8.5px] font-mono shrink-0 overflow-x-auto whitespace-nowrap">
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilter('all')}
                    className={`uppercase tracking-wider py-1 transition cursor-pointer ${
                      filter === 'all' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    All ({notifications.length})
                  </button>
                  <button
                    onClick={() => setFilter('unread')}
                    className={`uppercase tracking-wider py-1 transition cursor-pointer ${
                      filter === 'unread' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    Unread ({unreadCount})
                  </button>
                  <button
                    onClick={() => setFilter('job_match')}
                    className={`uppercase tracking-wider py-1 transition cursor-pointer ${
                      filter === 'job_match' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    Matches
                  </button>
                  <button
                    onClick={() => setFilter('file_update')}
                    className={`uppercase tracking-wider py-1 transition cursor-pointer ${
                      filter === 'file_update' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    Files
                  </button>
                </div>

                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-neon-green hover:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1 transition cursor-pointer shrink-0 ml-2"
                  >
                    <CheckCheck className="w-3 h-3" /> Read All
                  </button>
                )}
              </div>

              {/* Main List Box */}
              {renderListContent()}

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="p-3 border-t border-white/10 bg-[#050505] flex justify-between items-center text-[9px] font-mono shrink-0">
                  <span className="text-white/40 uppercase">VIEW: {viewMode.toUpperCase()}</span>
                  <button
                    onClick={handleClearAll}
                    className="text-rose-500 hover:text-rose-400 hover:underline uppercase tracking-widest font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear Ledger
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
