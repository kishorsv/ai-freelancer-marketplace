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
  CheckCheck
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
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Web Audio Synth for cyber-beep when a new notification arrives
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Node 1: High crisp cyber beep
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
    if (window.confirm('Clear all notification history from the ledger?')) {
      setNotifications([]);
    }
  };

  // Handle click notification
  const handleNotificationClick = (n: AppNotification) => {
    // Mark as read
    setNotifications(prev => prev.map(item => 
      item.id === n.id ? { ...item, isRead: true } : item
    ));
    setIsOpen(false);
    
    // Navigate and trigger optional effects
    onNavigateTab(n.linkTab, n.meta);
  };

  // Filtered Notifications list
  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead;
    if (filter === 'read') return n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // --- TRIGGER SIMULATORS ---
  const simulateInvitation = () => {
    const randomInvites = [
      {
        title: '🤖 Project Invitation: LLM Orchestrator',
        message: 'Aperture Systems Corp invited you to apply for "Multi-Agent LangGraph Swarm Orchestration". Est. Budget: $18,500.',
        linkTab: 'browse',
        meta: { jobId: 'job-1', clientId: 'aperture' }
      },
      {
        title: '🧬 Invitation: Genomics RAG Pipeline',
        message: 'BioSynthetix Labs invited you to bid on "HuggingFace Hybrid retrieval integration". Rate: $120/hr.',
        linkTab: 'browse',
        meta: { jobId: 'job-2', clientId: 'biosynthetix' }
      }
    ];
    const pick = randomInvites[Math.floor(Math.random() * randomInvites.length)];
    const newNotif: AppNotification = {
      id: `sim-invite-${Date.now()}`,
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
        sender: 'Sarah Jenkins (OmniDoc Hiring Pro)',
        message: '"Hi Specialist! The technical committee reviewed your fine-tuning assessment. Can we book a final technical call today?"',
        linkTab: 'workspace-chat',
        meta: { channelId: 'room-job-1' }
      },
      {
        sender: 'Marcus Vance (Aperture Systems Admin)',
        message: '"The neural-node output looks superb. Please upload the checkpoint files to our workspace sandbox so we can initiate payout."',
        linkTab: 'workspace-chat',
        meta: { channelId: 'room-job-1' }
      }
    ];
    const pick = randomMessages[Math.floor(Math.random() * randomMessages.length)];
    const newNotif: AppNotification = {
      id: `sim-msg-${Date.now()}`,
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
        title: '💸 Escrow Milestone Approved ($6,200)',
        message: 'Milestone 1: "Load & Prep Semantic Chunking Blueprints" has been approved by OmniDoc Corp. Funds released to your wallet!',
        linkTab: 'escrow-payouts',
        meta: { contractId: 'contract-1' }
      },
      {
        title: '🎯 Bid Application Under Review',
        message: 'Your bid proposal for "RAG Pipeline Optimization" was escalated to "Shortlisted" status by BioSynthetix.',
        linkTab: 'my-applications',
        meta: {}
      }
    ];
    const pick = randomMilestones[Math.floor(Math.random() * randomMilestones.length)];
    const newNotif: AppNotification = {
      id: `sim-milestone-${Date.now()}`,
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

  return (
    <div className="relative inline-block" ref={dropdownRef} id="inapp-notification-center">
      {/* Trigger Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 bg-[#080808] border ${
          unreadCount > 0 ? 'border-neon-green/50 text-neon-green hover:border-neon-green' : 'border-white/10 text-white/50 hover:text-white hover:border-white/20'
        } transition flex items-center justify-center cursor-pointer`}
        title="View Notifications Alert Hub"
      >
        <Bell className={`w-4 h-4 ${unreadCount > 0 ? 'animate-bounce' : ''}`} />
        
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 px-1.5 py-0.5 bg-rose-600 text-white font-mono font-black text-[8px] uppercase tracking-wider min-w-[16px] text-center border border-black shadow-[0_2px_10px_rgba(225,29,72,0.5)]">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-3 w-80 md:w-[380px] bg-black border-2 border-white/15 shadow-2xl z-50 rounded-none overflow-hidden"
          >
            {/* Dropdown Header */}
            <div className="bg-[#080808] border-b border-white/10 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-neon-green animate-pulse" />
                <span className="text-[10px] font-mono font-black text-white uppercase tracking-widest">
                  NEURAL NOTIFICATION FEED
                </span>
              </div>
              
              {/* Sound and Close Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="p-1 text-white/40 hover:text-white transition"
                  title={soundEnabled ? 'Mute Cyber Audio Chimes' : 'Enable Cyber Audio Chimes'}
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-white/40 hover:text-rose-500 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Filter Bars */}
            <div className="bg-[#040404] px-4 py-2 border-b border-white/10 flex items-center justify-between text-[9px] font-mono">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`uppercase tracking-wider pb-0.5 transition ${
                    filter === 'all' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                  }`}
                >
                  All ({notifications.length})
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`uppercase tracking-wider pb-0.5 transition ${
                    filter === 'unread' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Unread ({unreadCount})
                </button>
                <button
                  onClick={() => setFilter('read')}
                  className={`uppercase tracking-wider pb-0.5 transition ${
                    filter === 'read' ? 'text-neon-green border-b-2 border-neon-green font-bold' : 'text-white/40 hover:text-white'
                  }`}
                >
                  Read
                </button>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-neon-green hover:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1 transition"
                >
                  <CheckCheck className="w-3 h-3" /> Mark All Read
                </button>
              )}
            </div>

            {/* Simulated Triggers Section (To allow testing out the notifications!) */}
            <div className="bg-[#080808]/50 p-3 border-b border-white/10">
              <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest block mb-2 font-black">
                🛠️ SANBOX SIMULATE INCOMING ALERTS
              </span>
              <div className="grid grid-cols-3 gap-1.5 font-mono text-[8px] font-bold">
                <button
                  onClick={simulateInvitation}
                  className="py-1 px-1.5 bg-[#0d0d0d] hover:bg-neon-green hover:text-black text-white/80 border border-white/10 hover:border-neon-green transition uppercase tracking-wider text-center"
                >
                  + Invitation
                </button>
                <button
                  onClick={simulateMessage}
                  className="py-1 px-1.5 bg-[#0d0d0d] hover:bg-neon-green hover:text-black text-white/80 border border-white/10 hover:border-neon-green transition uppercase tracking-wider text-center"
                >
                  + Message
                </button>
                <button
                  onClick={simulateMilestone}
                  className="py-1 px-1.5 bg-[#0d0d0d] hover:bg-neon-green hover:text-black text-white/80 border border-white/10 hover:border-neon-green transition uppercase tracking-wider text-center"
                >
                  + Milestone
                </button>
              </div>
            </div>

            {/* List Body */}
            <div className="max-h-[300px] overflow-y-auto divide-y divide-white/15 bg-black" id="notification-scroll-box">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center text-white/30 font-mono text-xs uppercase tracking-widest">
                  No notifications recorded
                </div>
              ) : (
                filteredNotifications.map((n) => {
                  return (
                    <div
                      key={n.id}
                      onClick={() => handleNotificationClick(n)}
                      className={`p-4 transition-all duration-200 cursor-pointer flex gap-3 text-left relative group ${
                        n.isRead ? 'opacity-55 hover:opacity-100 bg-transparent' : 'bg-white/[0.02] border-l-2 border-neon-green'
                      }`}
                    >
                      {/* Left Category Icon */}
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'invitation' && (
                          <div className="p-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            <Briefcase className="w-3.5 h-3.5" />
                          </div>
                        )}
                        {n.type === 'message' && (
                          <div className="p-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <MessageSquare className="w-3.5 h-3.5" />
                          </div>
                        )}
                        {n.type === 'milestone' && (
                          <div className="p-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <Layers className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      {/* Text content */}
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="text-[11px] font-bold text-white font-mono tracking-tight leading-snug uppercase truncate">
                            {n.title}
                          </h4>
                          <span className="text-[8px] text-white/30 font-mono tracking-wider shrink-0 uppercase">
                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[10px] text-white/50 leading-relaxed font-mono font-medium line-clamp-2">
                          {n.message}
                        </p>
                        
                        <div className="flex items-center gap-2 pt-1 font-mono text-[8px] uppercase tracking-wider text-neon-green font-bold">
                          <span>GO TO WORKSPACE</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity justify-center pl-2">
                        <button
                          onClick={(e) => handleToggleRead(n.id, e)}
                          className="p-1 text-white/40 hover:text-neon-green transition"
                          title={n.isRead ? 'Mark as Unread' : 'Mark as Read'}
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(n.id, e)}
                          className="p-1 text-white/40 hover:text-rose-500 transition"
                          title="Delete History Entry"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Clear All Footer */}
            {notifications.length > 0 && (
              <div className="p-2 border-t border-white/10 bg-[#040404] text-center">
                <button
                  onClick={handleClearAll}
                  className="text-[9px] font-mono text-rose-500 hover:text-rose-400 hover:underline uppercase tracking-widest font-black flex items-center justify-center gap-1.5 mx-auto"
                >
                  <Trash2 className="w-3 h-3" /> Purge Notification Ledger
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
