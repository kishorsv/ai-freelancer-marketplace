import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { UserProfile, Job } from '../types';
import {
  Send,
  MessageSquare,
  Users,
  Radio,
  Wifi,
  WifiOff,
  Terminal,
  Clock,
  Sparkles,
  Layers,
  Award,
  ChevronRight,
  ShieldAlert,
  Loader2,
  FileCode,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import QuickRepliesTool from './QuickRepliesTool';

interface WorkspaceChatProps {
  user: UserProfile;
  role: 'freelancer' | 'client';
  jobs: Job[];
  initialActiveRoomId?: string;
}

interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderRole: 'freelancer' | 'client' | 'system';
  content: string;
  timestamp: string;
}

interface ActiveUser {
  userId: string;
  userName: string;
  role: 'freelancer' | 'client';
}

interface ChatRoom {
  id: string;
  name: string;
  desc: string;
  category?: string;
}

export default function WorkspaceChat({ user, role, jobs, initialActiveRoomId }: WorkspaceChatProps) {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string>('general-collab');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [inputText, setInputText] = useState('');
  
  // Connection states
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connecting');
  const [retryCount, setRetryCount] = useState(0);
  
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Suggested prompt quick inputs
  const QUICK_PROMPTS = role === 'freelancer' 
    ? [
        "I have initiated the milestone repository setup. Please verify the credentials.",
        "Could you provide the exact JSON schema specifications for the API outputs?",
        "I have passed the Certified AI Systems Assess gate! Please check my credentials badge."
      ]
    : [
        "The escrow milestone payment is successfully funded. You may begin development.",
        "Can you implement an adversarial prompt scanner for this routing node?",
        "Please upload the updated system architecture diagrams."
      ];

  // 1. Fetch Rooms List
  useEffect(() => {
    async function fetchRooms() {
      try {
        const res = await fetch('/api/chat/active-rooms');
        if (res.ok) {
          const defaultRooms = await res.json();
          
          // Inject dynamic room options based on user's active jobs or applied bids
          const jobRooms = jobs.map(job => ({
            id: `room-job-${job.id}`,
            name: `Gig: ${job.title.length > 25 ? job.title.substring(0, 25) + '...' : job.title}`,
            desc: `Real-time requirements sync for the ${job.category} budget of $${job.budget}.`,
            category: 'gigs'
          }));

          setRooms([...defaultRooms, ...jobRooms]);
        }
      } catch (err) {
        console.error('Failed to load chat channels:', err);
      }
    }
    fetchRooms();
  }, [jobs]);

  // Set initial room if specified
  useEffect(() => {
    if (initialActiveRoomId) {
      setActiveRoomId(initialActiveRoomId);
    }
  }, [initialActiveRoomId]);

  // 2. Establish WebSocket Connection
  useEffect(() => {
    let active = true;
    let reconnectTimeout: NodeJS.Timeout;

    function connect() {
      if (!active) return;
      setConnectionStatus('connecting');

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const host = window.location.host;
      const socketUrl = `${protocol}//${host}`;

      console.log(`Connecting to secure WebSocket telemetry at: ${socketUrl}`);
      const socket = new WebSocket(socketUrl);
      wsRef.current = socket;

      socket.onopen = () => {
        if (!active) return;
        setConnectionStatus('connected');
        setRetryCount(0);
        console.log('Telemetry Socket successfully opened.');

        // Join active room
        const joinPayload = {
          type: 'join',
          payload: {
            roomId: activeRoomId,
            userId: user.id || 'free-me',
            userName: user.name || 'Anonymous Specialist',
            role: role
          }
        };
        socket.send(JSON.stringify(joinPayload));
      };

      socket.onmessage = (event) => {
        if (!active) return;
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'sync_history') {
            if (data.payload.roomId === activeRoomId) {
              setMessages(data.payload.messages || []);
            }
          } 
          else if (data.type === 'new_message') {
            if (data.payload.roomId === activeRoomId) {
              // Deduplicate check
              setMessages((prev) => {
                if (prev.some(m => m.id === data.payload.id)) return prev;
                return [...prev, data.payload];
              });
            }
          } 
          else if (data.type === 'presence_update') {
            if (data.payload.roomId === activeRoomId) {
              setActiveUsers(data.payload.activeUsers || []);
            }
          }
        } catch (err) {
          console.error('Error parsing telemetry frame:', err);
        }
      };

      socket.onclose = () => {
        if (!active) return;
        setConnectionStatus('disconnected');
        console.warn('Telemetry Socket disconnected. Registering retry loop...');
        
        // Linear backoff reconnect (capped at 10s)
        const delay = Math.min(1000 + retryCount * 2000, 10000);
        reconnectTimeout = setTimeout(() => {
          setRetryCount((prev) => prev + 1);
          connect();
        }, delay);
      };

      socket.onerror = (err) => {
        console.error('WebSocket connection fault detected:', err);
      };
    }

    connect();

    return () => {
      active = false;
      clearTimeout(reconnectTimeout);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [activeRoomId, user.id, user.name, role, retryCount]);

  // 3. Scroll to bottom of message ledger
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 4. Send message payload
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    dispatchDirectMessage(inputText);
  };

  const dispatchDirectMessage = (text: string) => {
    if (!text.trim() || !wsRef.current || connectionStatus !== 'connected') return;

    const payload = {
      type: 'send_message',
      payload: {
        roomId: activeRoomId,
        content: text.trim()
      }
    };

    wsRef.current.send(JSON.stringify(payload));
    setInputText('');
  };

  const handleSendQuickPrompt = (prompt: string) => {
    dispatchDirectMessage(prompt);
  };

  const currentRoomObj = rooms.find(r => r.id === activeRoomId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" id="workspace-chat-section">
      
      {/* 1. ROOMS SELECTOR (Left 4 cols) */}
      <div className="lg:col-span-4 space-y-4 flex flex-col h-full">
        <div className="bg-[#050505] border border-white/10 p-4 rounded-none space-y-3 shrink-0">
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-mono font-bold tracking-widest text-neon-green bg-neon-green/10 px-2 py-0.5 border border-neon-green/20 uppercase rounded-none">
              TELEMETRY BUS
            </span>
            {/* Status Ping */}
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase">
              {connectionStatus === 'connected' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
                  <span className="text-neon-green font-black">CONNECTED</span>
                </>
              ) : connectionStatus === 'connecting' ? (
                <>
                  <Loader2 className="w-3 h-3 text-yellow-500 animate-spin" />
                  <span className="text-yellow-500">TUNNELING...</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span className="text-rose-500 font-bold">RETRY_{retryCount}</span>
                </>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-base font-black text-white uppercase tracking-tight">
              COMMUNICATIONS CENTER
            </h3>
            <p className="text-[11px] text-white/50 leading-relaxed font-mono">
              Real-time socket rooms linking freelancers and clients for secure alignment discussions.
            </p>
          </div>
        </div>

        {/* Channels listing */}
        <div className="bg-black border border-white/10 flex-1 min-h-[350px] max-h-[550px] overflow-y-auto rounded-none divide-y divide-white/5 font-mono text-xs">
          
          {/* General/Global group heading */}
          <div className="p-3 bg-white/[0.02] border-b border-white/5">
            <span className="text-[8px] font-bold text-white/40 tracking-wider uppercase">
              GLOBAL LOUNGE CHANNELS
            </span>
          </div>

          {rooms.filter(r => !r.category).map((room) => {
            const isSelected = room.id === activeRoomId;
            return (
              <button
                key={room.id}
                onClick={() => setActiveRoomId(room.id)}
                className={`w-full text-left p-4 transition duration-150 relative block ${
                  isSelected ? 'bg-white/[0.04] text-neon-green font-bold' : 'text-white/60 hover:text-white hover:bg-white/[0.01]'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 left-0 w-1 h-full bg-neon-green" />
                )}
                <div className="flex items-center gap-2">
                  <MessageSquare className={`w-3.5 h-3.5 ${isSelected ? 'text-neon-green' : 'text-white/30'}`} />
                  <span className="text-xs font-bold uppercase tracking-tight">{room.name}</span>
                </div>
                <p className="text-[10px] text-white/40 leading-relaxed mt-1 block font-normal">
                  {room.desc}
                </p>
              </button>
            );
          })}

          {/* Gigs/Projects group heading */}
          <div className="p-3 bg-white/[0.02] border-b border-white/5">
            <span className="text-[8px] font-bold text-white/40 tracking-wider uppercase">
              ACTIVE GIG WORKSPACE DISCUSSIONS
            </span>
          </div>

          {rooms.filter(r => r.category === 'gigs').length === 0 ? (
            <div className="p-4 text-center text-white/30 text-[10px] uppercase leading-relaxed select-none">
              NO ACTIVE GIG DISCUSSIONS
            </div>
          ) : (
            rooms.filter(r => r.category === 'gigs').map((room) => {
              const isSelected = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  onClick={() => setActiveRoomId(room.id)}
                  className={`w-full text-left p-4 transition duration-150 relative block ${
                    isSelected ? 'bg-white/[0.04] text-neon-green font-bold' : 'text-white/60 hover:text-white hover:bg-white/[0.01]'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 left-0 w-1 h-full bg-neon-green" />
                  )}
                  <div className="flex items-center gap-2">
                    <Layers className={`w-3.5 h-3.5 ${isSelected ? 'text-neon-green' : 'text-white/30'}`} />
                    <span className="text-xs font-bold uppercase tracking-tight">{room.name}</span>
                  </div>
                  <p className="text-[10px] text-white/40 leading-relaxed mt-1 block font-normal">
                    {room.desc}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. CHAT LEDGER & COMPOSER (Right 8 cols) */}
      <div className="lg:col-span-8 flex flex-col justify-between h-[650px] bg-black border border-white/10 rounded-none overflow-hidden relative">
        
        {/* Chat Room Header */}
        <div className="bg-[#050505] border-b border-white/10 px-6 py-4 flex justify-between items-center shrink-0">
          <div className="space-y-1">
            <span className="text-[8px] font-mono text-white/40 tracking-widest uppercase">
              TUNNEL: {activeRoomId}
            </span>
            <h4 className="text-sm font-black text-white uppercase tracking-tight">
              {currentRoomObj?.name || 'Workspace Lounge'}
            </h4>
          </div>

          {/* Online count */}
          <div className="flex items-center gap-2.5 bg-white/[0.02] border border-white/15 px-3 py-1.5 font-mono text-[10px]">
            <Users className="w-3.5 h-3.5 text-neon-green animate-pulse" />
            <span className="text-white/40">ONLINE PEERS:</span>
            <span className="text-neon-green font-black">{activeUsers.length}</span>
          </div>
        </div>

        {/* Presence bar banner */}
        {activeUsers.length > 0 && (
          <div className="bg-[#0a0a0a] border-b border-white/5 px-6 py-1.5 flex items-center gap-2 shrink-0 overflow-x-auto text-[9px] font-mono text-white/40">
            <span className="font-bold uppercase tracking-widest shrink-0 text-neon-green">PEER POOL:</span>
            <div className="flex gap-2">
              {activeUsers.map((u, i) => (
                <div key={i} className="flex items-center gap-1 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-none shrink-0">
                  <span className={`w-1 h-1 rounded-full ${u.role === 'client' ? 'bg-cyan-400' : 'bg-neon-green'}`} />
                  <span className="text-white/70 max-w-[100px] truncate">{u.userName}</span>
                  <span className="text-[7px] text-white/30 uppercase">({u.role})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chat message register container */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 font-mono">
                <Lock className="w-8 h-8 text-white/20 animate-bounce" />
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest block">
                    THREAD SECURITY ENGAGED
                  </span>
                  <p className="text-[11px] text-white/30 max-w-sm">
                    All telemetry data flowing through this WebSocket port is held in server memory constraints. No logs are persistable outside this session sandbox.
                  </p>
                </div>
              </div>
            ) : (
              messages.map((msg, index) => {
                const isYou = msg.senderId === user.id;
                const isSystem = msg.senderRole === 'system';
                
                if (isSystem) {
                  return (
                    <motion.div
                      key={msg.id || index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3.5 bg-white/[0.01] border border-white/10 rounded-none flex items-start gap-3.5 font-mono text-[11px]"
                    >
                      <Terminal className="w-4 h-4 text-neon-green shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="text-[8px] font-bold tracking-widest text-white/30 uppercase">
                          SYSTEM PROTOCOL LEDGER // {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                        <p className="text-white/60 leading-relaxed font-mono">{msg.content}</p>
                      </div>
                    </motion.div>
                  );
                }

                return (
                  <motion.div
                    key={msg.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${isYou ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-none border p-4 space-y-2 relative group ${
                      isYou 
                        ? 'bg-[#0f0f0f] border-white/20 text-white' 
                        : 'bg-[#050505] border-white/10 text-white'
                    }`}>
                      {/* Sender label line */}
                      <div className="flex justify-between items-center gap-4 text-[9px] font-mono text-white/40 border-b border-white/5 pb-1.5 select-none">
                        <span className={`font-bold uppercase tracking-wider ${isYou ? 'text-neon-green' : 'text-cyan-400'}`}>
                          {isYou ? 'YOU' : msg.senderName}
                          {!isYou && <span className="text-[8px] font-normal text-white/30 ml-1.5">({msg.senderRole})</span>}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Content block */}
                      <p className="text-xs leading-relaxed break-words font-mono whitespace-pre-wrap select-text">
                        {msg.content}
                      </p>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic prompt shortcuts & Quick Replies tool drawer */}
        <div className="bg-[#050505] border-t border-white/10 px-6 py-2.5 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex-1 overflow-x-auto no-scrollbar w-full">
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-mono font-bold tracking-widest text-white/30 uppercase shrink-0 select-none">
                SHORTCUTS:
              </span>
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => handleSendQuickPrompt(prompt)}
                  disabled={connectionStatus !== 'connected'}
                  className="bg-black hover:bg-white/5 border border-white/10 hover:border-white/25 text-white/50 hover:text-white px-3 py-1.5 text-[9px] font-mono uppercase tracking-tight shrink-0 transition rounded-none select-none disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {prompt.length > 35 ? prompt.substring(0, 35) + '...' : prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="shrink-0">
            <QuickRepliesTool
              onSelectTemplate={(formatted) => setInputText(formatted)}
              onDirectSend={(formatted) => dispatchDirectMessage(formatted)}
              clientNameHint={user?.name || 'Client'}
            />
          </div>
        </div>

        {/* Message Input Composer form */}
        <form
          onSubmit={handleSendMessage}
          className="bg-[#030303] border-t border-white/10 p-4 flex gap-3 items-center shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              connectionStatus === 'connected' 
                ? "Broadcast your technical update to peer group..." 
                : "Awaiting telemetry uplink pipeline..."
            }
            disabled={connectionStatus !== 'connected'}
            className="flex-1 bg-black text-xs font-mono text-white/95 px-4 py-3.5 border border-white/15 focus:border-neon-green focus:outline-none placeholder-white/30 disabled:opacity-50 disabled:cursor-not-allowed selection:bg-neon-green/30 rounded-none"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || connectionStatus !== 'connected'}
            className={`p-3.5 rounded-none font-bold text-xs uppercase tracking-widest font-mono transition shrink-0 ${
              inputText.trim() && connectionStatus === 'connected'
                ? 'bg-neon-green hover:bg-emerald-400 text-black cursor-pointer shadow-[0_2px_10px_rgba(0,255,148,0.15)]'
                : 'bg-white/5 text-white/20 border border-white/10 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
