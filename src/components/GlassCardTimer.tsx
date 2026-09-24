import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  ArrowRight, 
  Sliders, 
  Play, 
  Pause, 
  Briefcase, 
  MessageSquare, 
  Layers, 
  CheckCircle2, 
  Radio, 
  ShieldCheck 
} from 'lucide-react';

export type TimerDuration = 10 | 15 | 20;

export interface GlassCardTimerProps {
  systemStatus?: string;
  featureName?: string;
  className?: string;
  onCycleComplete?: (durationSeconds: TimerDuration) => void;
  onManualDispatch?: (type: 'invitation' | 'message' | 'milestone') => void;
  recentLogs?: { id: string; type: string; title: string; timestamp: string }[];
}

const DURATION_OPTIONS: { label: string; value: TimerDuration; ariaLabel: string }[] = [
  { label: '10s', value: 10, ariaLabel: 'Select 10 seconds stream interval' },
  { label: '15s', value: 15, ariaLabel: 'Select 15 seconds stream interval' },
  { label: '20s', value: 20, ariaLabel: 'Select 20 seconds stream interval' },
];

export default function GlassCardTimer({
  systemStatus = 'SYSTEM / TELEMETRY STATUS',
  featureName = 'REAL-TIME TELEMETRY STREAM',
  className = '',
  onCycleComplete,
  onManualDispatch,
  recentLogs = []
}: GlassCardTimerProps) {
  // --- Persistent Selected Duration (10, 15, or 20 seconds) ---
  const [selectedDuration, setSelectedDuration] = useState<TimerDuration>(() => {
    try {
      const savedDuration = localStorage.getItem('realtime_telemetry_sim_duration');
      if (savedDuration === '10' || savedDuration === '15' || savedDuration === '20') {
        return Number(savedDuration) as TimerDuration;
      }
      const legacyInterval = localStorage.getItem('realtime_telemetry_sim_interval');
      if (legacyInterval === '10000') return 10;
      if (legacyInterval === '15000') return 15;
      if (legacyInterval === '20000') return 20;
    } catch (e) {
      console.error('Error reading saved timer duration:', e);
    }
    return 15; // Clean 15s default
  });

  // --- Persistent Active/Inactive State ---
  const [isFeatureEnabled, setIsFeatureEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('realtime_telemetry_sim_enabled');
      if (saved !== null) return saved === 'true';
    } catch (e) {
      console.error('Error reading feature enabled state:', e);
    }
    return true; // Enabled by default
  });

  // --- UI and Progress States ---
  const [isControlsOpen, setIsControlsOpen] = useState<boolean>(false);
  const [cycleProgress, setCycleProgress] = useState<number>(0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(selectedDuration);
  const [lastDispatchedTime, setLastDispatchedTime] = useState<string>('Just now');

  // Sync state to localStorage to survive page refresh and role switching
  useEffect(() => {
    try {
      localStorage.setItem('realtime_telemetry_sim_duration', String(selectedDuration));
      localStorage.setItem('realtime_telemetry_sim_interval', String(selectedDuration * 1000));
    } catch (e) {
      console.error('Failed to save duration:', e);
    }
  }, [selectedDuration]);

  useEffect(() => {
    try {
      localStorage.setItem('realtime_telemetry_sim_enabled', String(isFeatureEnabled));
    } catch (e) {
      console.error('Failed to save enabled state:', e);
    }
  }, [isFeatureEnabled]);

  // Keep a stable ref to onCycleComplete to prevent interval churn
  const onCycleCompleteRef = useRef(onCycleComplete);
  useEffect(() => {
    onCycleCompleteRef.current = onCycleComplete;
  }, [onCycleComplete]);

  // --- Timer Engine ---
  // IMPORTANT:
  // Selecting a duration or completing a cycle NEVER disables the feature!
  // The timer is a continuous configuration cycle.
  useEffect(() => {
    if (!isFeatureEnabled) {
      setCycleProgress(0);
      setSecondsRemaining(selectedDuration);
      return;
    }

    setSecondsRemaining(selectedDuration);
    setCycleProgress(0);

    const durationMs = selectedDuration * 1000;
    const tickIntervalMs = 250;
    let elapsedMs = 0;

    const intervalId = setInterval(() => {
      elapsedMs += tickIntervalMs;
      
      const currentRemaining = Math.max(0, Math.ceil((durationMs - elapsedMs) / 1000));
      setSecondsRemaining(currentRemaining);

      const progress = Math.min(100, (elapsedMs / durationMs) * 100);
      setCycleProgress(progress);

      if (elapsedMs >= durationMs) {
        // Cycle reached target duration!
        elapsedMs = 0;
        setCycleProgress(0);
        setSecondsRemaining(selectedDuration);
        setLastDispatchedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

        // Trigger the temporary operation
        if (onCycleCompleteRef.current) {
          onCycleCompleteRef.current(selectedDuration);
        }

        // CRUCIAL:
        // Do NOT disable the feature here!
        // Do NOT reset selectedDuration!
        // The loop resets elapsedMs to 0 and naturally continues to next cycle.
      }
    }, tickIntervalMs);

    return () => {
      clearInterval(intervalId);
    };
  }, [isFeatureEnabled, selectedDuration]);

  // Handle duration choice
  // IMPORTANT: Selecting duration must NOT disable the feature!
  const handleSelectDuration = (duration: TimerDuration) => {
    setSelectedDuration(duration);
    setSecondsRemaining(duration);
    setCycleProgress(0);
    // isFeatureEnabled remains unchanged!
  };

  // Explicit user toggle (only explicit user action can disable or enable)
  const handleToggleFeature = () => {
    setIsFeatureEnabled((prev) => !prev);
  };

  return (
    <div
      className={`relative overflow-hidden rounded-[22px] bg-[#0A0714]/90 backdrop-blur-xl border border-white/10 hover:border-purple-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.7),0_0_35px_rgba(121,40,202,0.12)] p-6 transition-all duration-300 hover:translate-y-[-2px] group text-white font-sans ${className}`}
      id="glass-card-timer-feature"
    >
      {/* Subtle Purple & Cyan Ambient Radial Glows */}
      <div className="absolute top-[-20%] right-[-10%] w-36 h-36 bg-purple-600/15 rounded-full blur-[50px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-32 h-32 bg-[#00FF94]/10 rounded-full blur-[45px] pointer-events-none" />

      {/* 1. Header: SYSTEM / FEATURE STATUS */}
      <div className="flex items-center justify-between text-[9px] font-mono tracking-[0.25em] text-purple-300/80 uppercase mb-2">
        <span>{systemStatus}</span>
        <span className="text-[8px] font-mono text-white/30 hidden sm:inline">
          PROTOCOL // LIVE-SYNC
        </span>
      </div>

      {/* 2. Feature Name Row with Right-Side Arrow */}
      <div className="flex items-center justify-between group/title py-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-neon-green shadow-[0_0_12px_rgba(0,255,148,0.2)]">
            <Zap className={`w-4 h-4 text-neon-green ${isFeatureEnabled ? 'animate-pulse' : 'opacity-40'}`} />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-extrabold uppercase tracking-tight text-white font-display italic">
              {featureName}
            </h3>
            <p className="text-[9px] font-mono text-white/50 tracking-wider">
              {isFeatureEnabled ? 'Continuous Telemetry Loop' : 'Standby / Paused by User'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsControlsOpen((prev) => !prev)}
          aria-label="Toggle settings and control drawer"
          className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/10 hover:border-purple-400 hover:bg-purple-950/30 flex items-center justify-center text-white/50 hover:text-white transition-all duration-200 cursor-pointer group-hover/title:translate-x-1"
        >
          <ArrowRight className="w-3.5 h-3.5 text-white/60 group-hover/title:text-neon-green transition-colors" />
        </button>
      </div>

      {/* 3. Thin Divider */}
      <div className="h-px w-full bg-gradient-to-r from-white/15 via-purple-500/25 to-transparent my-4" />

      {/* 4. Duration Controls */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono tracking-widest text-white/60 uppercase font-bold">
            Duration
          </span>
          <span className="text-[9px] font-mono text-neon-green/90 tracking-wide">
            Active: {selectedDuration}s
          </span>
        </div>

        {/* Exactly 3 required duration options: 10s, 15s, 20s */}
        <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Duration options">
          {DURATION_OPTIONS.map((opt) => {
            const isSelected = selectedDuration === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectDuration(opt.value)}
                aria-pressed={isSelected}
                aria-label={opt.ariaLabel}
                className={`py-2.5 px-3 rounded-[14px] text-xs font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon-green focus-visible:ring-offset-1 focus-visible:ring-offset-black ${
                  isSelected
                    ? 'bg-gradient-to-r from-neon-green/15 via-purple-600/20 to-neon-green/15 border-neon-green text-neon-green shadow-[0_0_15px_rgba(0,255,148,0.3)] scale-[1.02]'
                    : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:border-white/30 hover:bg-white/[0.06]'
                }`}
              >
                <span>{opt.label}</span>
                {isSelected && (
                  <span className="text-[10px] text-neon-green font-bold" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Status Row: ● ACTIVE / ○ INACTIVE */}
      <div className="flex items-center justify-between pt-4 pb-1">
        <div className="flex items-center gap-2">
          {isFeatureEnabled ? (
            <>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-neon-green shadow-[0_0_8px_#00FF94]"></span>
              </span>
              <span className="text-xs font-mono font-black text-neon-green uppercase tracking-widest flex items-center gap-1">
                ● ACTIVE
              </span>
            </>
          ) : (
            <>
              <span className="h-2.5 w-2.5 rounded-full bg-white/30"></span>
              <span className="text-xs font-mono font-bold text-white/40 uppercase tracking-widest">
                ○ INACTIVE
              </span>
            </>
          )}
        </div>

        {/* Progress & Countdown pill (Never turns off when elapsed) */}
        {isFeatureEnabled ? (
          <div className="flex items-center gap-2 text-[9px] font-mono text-white/50">
            <span className="hidden xs:inline">NEXT: {secondsRemaining}s</span>
            <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-neon-green via-cyan-400 to-purple-500 transition-all duration-300"
                style={{ width: `${cycleProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <span className="text-[9px] font-mono text-amber-400/70 uppercase">
            STANDBY
          </span>
        )}
      </div>

      {/* 6. Settings / Control Action Row with Arrow */}
      <div className="pt-3 border-t border-white/5 mt-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsControlsOpen((prev) => !prev)}
          className="group/settings flex items-center justify-between w-full py-1 text-left text-xs font-mono font-semibold tracking-wider text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-purple-400 group-hover/settings:rotate-45 transition-transform" />
            Settings / Control
          </span>
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 group-hover/settings:text-neon-green transition-colors">
            <span>{isControlsOpen ? 'Hide Drawer' : 'Manage Stream'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/settings:translate-x-1 transition-transform" />
          </div>
        </button>
      </div>

      {/* 7. Collapsible Settings Drawer */}
      {isControlsOpen && (
        <div className="mt-4 pt-4 border-t border-white/10 space-y-4 animate-in fade-in duration-200">
          {/* Main User-Controlled Toggle Action */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-[16px] bg-white/[0.02] border border-white/10">
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-white">
                Stream State Switch
              </p>
              <p className="text-[8.5px] font-mono text-white/40 mt-0.5">
                {isFeatureEnabled
                  ? 'Runs continuously until you explicitly click Turn Off.'
                  : 'Feature is currently stopped. Click Activate to resume.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleFeature}
              className={`py-2 px-3.5 rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 border cursor-pointer shrink-0 ${
                isFeatureEnabled
                  ? 'bg-rose-950/20 hover:bg-rose-900/40 text-rose-400 border-rose-500/30'
                  : 'bg-neon-green hover:bg-emerald-400 text-black border-neon-green font-black shadow-[0_0_12px_rgba(0,255,148,0.3)]'
              }`}
            >
              {isFeatureEnabled ? (
                <>
                  <Pause className="w-3 h-3" /> Turn Off
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-black" /> Activate
                </>
              )}
            </button>
          </div>

          {/* Quick Manual Telemetry Dispatch Triggers */}
          {onManualDispatch && (
            <div className="space-y-2">
              <span className="block text-[8.5px] font-mono tracking-widest text-white/40 uppercase font-bold">
                ⚡ Force Manual Dispatch Event
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onManualDispatch('invitation')}
                  className="py-1.5 px-2 bg-white/[0.02] hover:bg-white/[0.08] border border-white/10 hover:border-purple-400 text-white/80 rounded-[10px] font-mono text-[8px] uppercase tracking-wider flex items-center justify-center gap-1 transition"
                >
                  <Briefcase className="w-3 h-3 text-purple-400" />
                  <span>+ Invite</span>
                </button>
                <button
                  type="button"
                  onClick={() => onManualDispatch('message')}
                  className="py-1.5 px-2 bg-white/[0.02] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-400 text-white/80 rounded-[10px] font-mono text-[8px] uppercase tracking-wider flex items-center justify-center gap-1 transition"
                >
                  <MessageSquare className="w-3 h-3 text-cyan-400" />
                  <span>+ Message</span>
                </button>
                <button
                  type="button"
                  onClick={() => onManualDispatch('milestone')}
                  className="py-1.5 px-2 bg-white/[0.02] hover:bg-white/[0.08] border border-white/10 hover:border-neon-green text-white/80 rounded-[10px] font-mono text-[8px] uppercase tracking-wider flex items-center justify-center gap-1 transition"
                >
                  <Layers className="w-3 h-3 text-neon-green" />
                  <span>+ Payout</span>
                </button>
              </div>
            </div>
          )}

          {/* Live Telemetry Audit snippet */}
          {recentLogs.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[8px] font-mono text-white/40 uppercase tracking-widest">
                <span>Recent Stream Output</span>
                <span>Last: {lastDispatchedTime}</span>
              </div>
              <div className="max-h-24 overflow-y-auto bg-black/60 border border-white/10 rounded-[12px] p-2 font-mono text-[8px] space-y-1">
                {recentLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="flex items-center justify-between text-white/60 truncate border-b border-white/5 pb-0.5">
                    <span className="truncate pr-2">
                      <strong className="text-neon-green">[{log.type.toUpperCase()}]</strong> {log.title}
                    </span>
                    <span className="text-white/30 text-[7px] shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clarity Notice */}
          <p className="text-[7.5px] font-mono text-white/40 leading-relaxed uppercase border-t border-white/5 pt-2">
            ℹ Note: Selected durations (10s / 15s / 20s) configure continuous stream cycles. Completing a cycle will never auto-disable the feature.
          </p>
        </div>
      )}
    </div>
  );
}
