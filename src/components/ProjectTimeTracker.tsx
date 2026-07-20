import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Contract } from '../types';
import { 
  Play, 
  Square, 
  Clock, 
  Trash2, 
  Download, 
  TrendingUp, 
  Award, 
  DollarSign, 
  FileSpreadsheet, 
  AlertCircle,
  Activity,
  CheckCircle,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProjectTimeTrackerProps {
  user: UserProfile;
  contracts: Contract[];
  onUpdateUser: (fields: Partial<UserProfile>) => void;
}

interface TimeLog {
  id: string;
  contractId: string;
  contractTitle: string;
  clientName: string;
  date: string;
  durationSeconds: number;
  memo: string;
  timestamp: string;
}

export default function ProjectTimeTracker({ user, contracts, onUpdateUser }: ProjectTimeTrackerProps) {
  // --- Load and Save Time Logs from LocalStorage ---
  const [logs, setLogs] = useState<TimeLog[]>(() => {
    try {
      const saved = localStorage.getItem('ai_marketplace_time_logs');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading time logs:', e);
    }
    // Default initial mock logs to make the dashboard look populated and professional
    return [
      {
        id: 'log-1',
        contractId: 'contract-1',
        contractTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
        clientName: 'OmniDoc Corp (Marcus Vance)',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0], // yesterday
        durationSeconds: 14400, // 4 hours
        memo: 'Optimized LangChain hybrid retrieval parameters and loaded semantic chunking models.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'log-2',
        contractId: 'contract-1',
        contractTitle: 'RAG Pipeline Optimization: Semantic Chunking & Cohere Rerank',
        clientName: 'OmniDoc Corp (Marcus Vance)',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
        durationSeconds: 10800, // 3 hours
        memo: 'Structured Qdrant collection blueprints and fine-tuned sparse embeddings weighting.',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  });

  // Sync logs to localStorage
  useEffect(() => {
    localStorage.setItem('ai_marketplace_time_logs', JSON.stringify(logs));
  }, [logs]);

  // Set default availability status to 'available' if it isn't set yet
  useEffect(() => {
    if (!user.availabilityStatus) {
      onUpdateUser({ availabilityStatus: 'available' });
    }
  }, [user.availabilityStatus, onUpdateUser]);

  // --- Timer Engine States ---
  const [isTracking, setIsTracking] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [selectedContractId, setSelectedContractId] = useState<string>('');
  const [sessionMemo, setSessionMemo] = useState('');
  const [preferredAvailability, setPreferredAvailability] = useState<'available' | 'busy' | 'offline'>('available');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Filter active contracts where freelancer is me
  const activeContracts = contracts.filter(
    (c) => c.freelancerId === 'free-me' && c.status === 'active'
  );

  // Set initial selected contract
  useEffect(() => {
    if (activeContracts.length > 0 && !selectedContractId) {
      setSelectedContractId(activeContracts[0].id);
    } else if (activeContracts.length === 0 && selectedContractId !== 'general-r-d') {
      setSelectedContractId('general-r-d');
    }
  }, [activeContracts, selectedContractId]);

  // --- Timer Tick Handler ---
  useEffect(() => {
    if (isTracking) {
      timerRef.current = setInterval(() => {
        setSecondsElapsed((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isTracking]);

  // --- Live Status Controllers ---
  const handleStartTimer = () => {
    if (isTracking) return;
    
    // Save current status as preferred to restore it later
    if (user.availabilityStatus && user.availabilityStatus !== 'on-session') {
      setPreferredAvailability(user.availabilityStatus as any);
    }
    
    setIsTracking(true);
    // Update live profile availability to 'on-session'
    onUpdateUser({ availabilityStatus: 'on-session' });
  };

  const handleStopTimer = () => {
    if (!isTracking) return;

    // Resolve project details
    let contractTitle = 'Ad-hoc AI R&D Support';
    let clientName = 'Self-directed';
    
    if (selectedContractId !== 'general-r-d') {
      const match = activeContracts.find((c) => c.id === selectedContractId);
      if (match) {
        contractTitle = match.jobTitle;
        clientName = match.clientName;
      }
    }

    // Append new work session log
    const newLog: TimeLog = {
      id: `log-${Date.now()}`,
      contractId: selectedContractId,
      contractTitle,
      clientName,
      date: new Date().toISOString().split('T')[0],
      durationSeconds: secondsElapsed,
      memo: sessionMemo.trim() || 'Undocumented AI engineering work session.',
      timestamp: new Date().toISOString()
    };

    setLogs((prev) => [newLog, ...prev]);
    
    // Reset timer state
    setIsTracking(false);
    setSecondsElapsed(0);
    setSessionMemo('');

    // Restore profile availability to preferred state
    onUpdateUser({ availabilityStatus: preferredAvailability });
  };

  const handleCancelTimer = () => {
    if (window.confirm('Are you sure you want to discard this active tracking session?')) {
      setIsTracking(false);
      setSecondsElapsed(0);
      setSessionMemo('');
      onUpdateUser({ availabilityStatus: preferredAvailability });
    }
  };

  const handleManualStatusChange = (status: 'available' | 'busy' | 'offline') => {
    if (isTracking) {
      // If tracking, set the preferred status they will return to
      setPreferredAvailability(status);
      alert(`Status will be set to "${status === 'available' ? 'Available' : status === 'busy' ? 'Busy' : 'Offline'}" once the active timer stops.`);
    } else {
      setPreferredAvailability(status);
      onUpdateUser({ availabilityStatus: status });
    }
  };

  // --- Formatting Helpers ---
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return [
      hrs.toString().padStart(2, '0'),
      mins.toString().padStart(2, '0'),
      secs.toString().padStart(2, '0')
    ].join(':');
  };

  const formatHoursDecimal = (totalSeconds: number) => {
    return (totalSeconds / 3600).toFixed(2);
  };

  // --- Analytics Metrics ---
  const hourlyRate = user.hourlyRate || 85;
  
  const todayDateStr = new Date().toISOString().split('T')[0];
  const logsToday = logs.filter((l) => l.date === todayDateStr);
  const secondsToday = logsToday.reduce((sum, l) => sum + l.durationSeconds, 0);
  
  const totalSecondsAll = logs.reduce((sum, l) => sum + l.durationSeconds, 0);
  const totalEarningsAll = (totalSecondsAll / 3600) * hourlyRate;

  // Last 7 days metrics
  const getPastDateStr = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const pastWeekSeconds = logs
    .filter((l) => {
      const logTime = new Date(l.date).getTime();
      const cutoffTime = new Date(getPastDateStr(7)).getTime();
      return logTime >= cutoffTime;
    })
    .reduce((sum, l) => sum + l.durationSeconds, 0);

  // --- Data Export Functionality ---
  const exportLogsAsCSV = () => {
    const headers = ['Date', 'Project', 'Client', 'Duration (Hours)', 'Work Session Memo', 'Timestamp'];
    const rows = logs.map((l) => [
      l.date,
      `"${l.contractTitle.replace(/"/g, '""')}"`,
      `"${l.clientName.replace(/"/g, '""')}"`,
      formatHoursDecimal(l.durationSeconds),
      `"${l.memo.replace(/"/g, '""')}"`,
      l.timestamp
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AI_Specialist_TimeSheet_${todayDateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteLog = (id: string) => {
    if (window.confirm('Delete this work session record? This operation cannot be reversed.')) {
      setLogs((prev) => prev.filter((l) => l.id !== id));
    }
  };

  return (
    <div className="space-y-6" id="project-time-tracker-panel">
      {/* Title Header with status display */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="text-[9px] font-mono font-bold text-neon-green tracking-widest uppercase block">SECURE TELEMETRY ENGINE</span>
          <h2 className="text-xl font-black text-white uppercase tracking-tight mt-1 flex items-center gap-2">
            <Clock className="w-5 h-5 text-neon-green" /> Project Time Tracker
          </h2>
        </div>

        {/* Global Live Availability Status Display */}
        <div className="bg-[#0b0b0b] border border-white/10 px-4 py-3 flex items-center gap-3.5 rounded-none">
          <div className="relative flex items-center justify-center">
            <span className={`w-3 h-3 rounded-full ${
              user.availabilityStatus === 'on-session' ? 'bg-amber-400 animate-ping' :
              user.availabilityStatus === 'busy' ? 'bg-rose-500' :
              user.availabilityStatus === 'offline' ? 'bg-white/30' : 'bg-neon-green'
            }`}></span>
            <span className={`absolute w-3 h-3 rounded-full ${
              user.availabilityStatus === 'on-session' ? 'bg-amber-400' :
              user.availabilityStatus === 'busy' ? 'bg-rose-500' :
              user.availabilityStatus === 'offline' ? 'bg-white/30' : 'bg-neon-green'
            }`}></span>
          </div>
          <div>
            <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest font-black block">Live Profile Status</span>
            <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider block">
              {user.availabilityStatus === 'on-session' && 'BUSY (RECORDING SESSION)'}
              {user.availabilityStatus === 'busy' && 'BUSY (DO NOT DISTURB)'}
              {user.availabilityStatus === 'offline' && 'OFFLINE (SANDBOX MODE)'}
              {user.availabilityStatus === 'available' && 'AVAILABLE FOR HIRE'}
              {!user.availabilityStatus && 'INITIALIZING...'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Timer on left, Status & Analytics on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Stopwatch Controller Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-black border border-white/10 p-6 md:p-8 rounded-none relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-neon-green/5 blur-2xl rounded-full"></div>
            
            <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block mb-4">ACTIVE TIME CAPTURE PROTOCOL</span>

            {/* Select Active Contract / Project */}
            <div className="space-y-2.5 mb-6">
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50">Target Neural Workspace</label>
              <div className="relative">
                <select
                  disabled={isTracking}
                  value={selectedContractId}
                  onChange={(e) => setSelectedContractId(e.target.value)}
                  className="w-full bg-[#050505] border border-white/20 focus:border-neon-green text-xs font-mono text-white px-4 py-3.5 rounded-none outline-none appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {activeContracts.map((c) => (
                    <option key={c.id} value={c.id} className="bg-black text-white">
                      💼 {c.jobTitle} (Client: {c.clientName})
                    </option>
                  ))}
                  <option value="general-r-d" className="bg-black text-white">
                    🛠️ Ad-hoc AI R&D Support (Self-directed)
                  </option>
                </select>
                <ChevronDown className="absolute right-4 top-4 w-4 h-4 text-white/40 pointer-events-none" />
              </div>
            </div>

            {/* Stopwatch Display */}
            <div className="bg-[#050505] border border-white/10 p-8 rounded-none flex flex-col items-center justify-center space-y-4 mb-6">
              <div className="text-4xl md:text-5xl lg:text-6xl font-mono font-black text-white tracking-widest selection:bg-neon-green selection:text-black">
                {formatTime(secondsElapsed)}
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isTracking ? 'bg-neon-green animate-pulse' : 'bg-white/20'}`}></span>
                <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest font-black">
                  {isTracking ? 'TELEMETRY CONNECTION SECURED' : 'TIMER OFF'}
                </span>
              </div>
            </div>

            {/* Live session memo */}
            <div className="space-y-2.5 mb-6">
              <div className="flex items-center justify-between">
                <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50">Session Activity Ledger Log</label>
                {isTracking && (
                  <span className="text-[9px] font-mono text-neon-green uppercase tracking-wider animate-pulse">Recording live...</span>
                )}
              </div>
              <input
                type="text"
                placeholder="What critical deliverables are you constructing right now? (e.g. Fine-tuning prompt adapters)"
                value={sessionMemo}
                onChange={(e) => setSessionMemo(e.target.value)}
                className="w-full bg-[#050505] border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none transition font-mono placeholder:text-white/25"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4">
              {!isTracking ? (
                <button
                  onClick={handleStartTimer}
                  className="flex-1 min-w-[160px] py-4 bg-neon-green hover:bg-emerald-400 text-black font-mono font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2.5 rounded-none transition"
                >
                  <Play className="w-4 h-4 fill-black" /> Initiate Session Timer
                </button>
              ) : (
                <>
                  <button
                    onClick={handleStopTimer}
                    className="flex-1 min-w-[160px] py-4 bg-rose-600 hover:bg-rose-500 text-white font-mono font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2.5 rounded-none transition shadow-[0_4px_14px_rgba(225,29,72,0.3)]"
                  >
                    <Square className="w-3.5 h-3.5 fill-white" /> Complete & Save
                  </button>
                  <button
                    onClick={handleCancelTimer}
                    className="py-4 px-6 bg-transparent hover:bg-white/5 border border-white/10 hover:border-white/20 text-white/60 hover:text-white font-mono font-bold text-xs uppercase tracking-widest transition"
                  >
                    Discard Session
                  </button>
                </>
              )}
            </div>

            {/* Helpful disclaimer */}
            <div className="mt-5 p-4 bg-[#050505] border border-white/10 flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-neon-green shrink-0 mt-0.5" />
              <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
                <span className="text-neon-green font-bold">AUTOMATION NOTICE:</span> Starting a timer will automatically lock your profile to <span className="text-amber-400 font-bold">Busy (Recording Session)</span>. When you stop & save, your preferred status will be instantly restored.
              </p>
            </div>
          </div>
        </div>

        {/* Right Sidebar Column: Status & Analytics */}
        <div className="space-y-6">
          
          {/* Status Switcher panel */}
          <div className="bg-black border border-white/10 p-5 rounded-none space-y-4">
            <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block">SET GENERAL AVAILABILITY</span>
            
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => handleManualStatusChange('available')}
                className={`w-full p-3.5 rounded-none border text-left flex items-center justify-between transition ${
                  preferredAvailability === 'available' && user.availabilityStatus !== 'on-session'
                    ? 'bg-neon-green/15 border-neon-green text-white font-bold'
                    : 'bg-transparent border-white/10 text-white/50 hover:bg-white/[0.01] hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-neon-green"></span>
                  <span className="text-[10px] font-mono tracking-widest uppercase">Available for Hire</span>
                </div>
                {preferredAvailability === 'available' && <CheckCircle className="w-4 h-4 text-neon-green" />}
              </button>

              <button
                onClick={() => handleManualStatusChange('busy')}
                className={`w-full p-3.5 rounded-none border text-left flex items-center justify-between transition ${
                  preferredAvailability === 'busy' && user.availabilityStatus !== 'on-session'
                    ? 'bg-rose-500/10 border-rose-500 text-white font-bold'
                    : 'bg-transparent border-white/10 text-white/50 hover:bg-white/[0.01] hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span className="text-[10px] font-mono tracking-widest uppercase">Busy / Do Not Disturb</span>
                </div>
                {preferredAvailability === 'busy' && <CheckCircle className="w-4 h-4 text-rose-500" />}
              </button>

              <button
                onClick={() => handleManualStatusChange('offline')}
                className={`w-full p-3.5 rounded-none border text-left flex items-center justify-between transition ${
                  preferredAvailability === 'offline' && user.availabilityStatus !== 'on-session'
                    ? 'bg-white/10 border-white/30 text-white font-bold'
                    : 'bg-transparent border-white/10 text-white/50 hover:bg-white/[0.01] hover:border-white/25'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-white/40"></span>
                  <span className="text-[10px] font-mono tracking-widest uppercase">Offline / Stealth Mode</span>
                </div>
                {preferredAvailability === 'offline' && <CheckCircle className="w-4 h-4 text-white" />}
              </button>
            </div>
          </div>

          {/* Analytics Cards */}
          <div className="bg-[#050505] border border-white/10 p-5 rounded-none space-y-4">
            <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block">TELEMETRY STATS & BILLING</span>
            
            <div className="grid grid-cols-1 gap-3.5">
              
              <div className="p-4 bg-black border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Active Session Earnings</span>
                  <span className="text-lg font-black text-neon-green font-mono block mt-1">${(secondsElapsed / 3600 * hourlyRate).toFixed(2)}</span>
                </div>
                <Activity className={`w-5 h-5 text-neon-green ${isTracking ? 'animate-pulse' : 'opacity-30'}`} />
              </div>

              <div className="p-4 bg-black border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Tracked Today</span>
                  <span className="text-lg font-black text-white font-mono block mt-1">{formatHoursDecimal(secondsToday)} hrs</span>
                </div>
                <Clock className="w-5 h-5 text-neon-green/60" />
              </div>

              <div className="p-4 bg-black border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Last 7 Days</span>
                  <span className="text-lg font-black text-white font-mono block mt-1">{formatHoursDecimal(pastWeekSeconds)} hrs</span>
                </div>
                <TrendingUp className="w-5 h-5 text-neon-green/60" />
              </div>

              <div className="p-4 bg-black border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block">Total Logged Earnings</span>
                  <span className="text-lg font-black text-neon-green font-mono block mt-1">${totalEarningsAll.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                </div>
                <DollarSign className="w-5 h-5 text-neon-green" />
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Historical Ledger logs */}
      <div className="bg-black border border-white/10 p-6 rounded-none space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-widest block">COMPLIANCE LEDGER FILES</span>
            <h3 className="text-sm font-black text-white uppercase tracking-tight mt-0.5">Logged Work Sessions ({logs.length})</h3>
          </div>
          {logs.length > 0 && (
            <button
              onClick={exportLogsAsCSV}
              className="py-2 px-4 bg-[#050505] hover:bg-[#0b0b0b] border border-neon-green/30 hover:border-neon-green text-neon-green font-mono font-bold text-[9px] uppercase tracking-widest rounded-none transition flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" /> Export Timesheet (.CSV)
            </button>
          )}
        </div>

        {logs.length === 0 ? (
          <div className="p-12 text-center border border-white/10 rounded-none bg-[#050505]">
            <span className="text-white/40 font-mono text-xs uppercase tracking-widest block">No tracked sessions inside local workspace.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/15 text-[9px] font-bold text-white/45 tracking-wider uppercase">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Project Workspace</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Recorded Activities / Memos</th>
                  <th className="py-3 px-4 text-right">Ledger Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="py-4 px-4 text-white/80 whitespace-nowrap">{log.date}</td>
                    <td className="py-4 px-4">
                      <div className="max-w-xs">
                        <span className="text-white font-bold block truncate">{log.contractTitle}</span>
                        <span className="text-[9px] text-white/40 uppercase block truncate mt-0.5">Client: {log.clientName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-bold text-neon-green whitespace-nowrap">
                      {formatTime(log.durationSeconds)}
                      <span className="text-[9px] text-white/40 font-normal block">({formatHoursDecimal(log.durationSeconds)} hrs)</span>
                    </td>
                    <td className="py-4 px-4 text-white/60 max-w-sm font-mono text-[11px] leading-relaxed">
                      "{log.memo}"
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleDeleteLog(log.id)}
                        className="p-2 text-white/30 hover:text-rose-500 transition-colors"
                        title="Delete this session record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
