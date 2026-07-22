import React, { useState, useEffect } from 'react';
import { 
  Wifi, 
  Smartphone, 
  WifiOff, 
  Activity, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Database, 
  Zap, 
  Sliders, 
  X, 
  Radio, 
  ArrowUpRight, 
  Server, 
  Clock, 
  ShieldCheck,
  SignalHigh,
  SignalMedium,
  SignalLow
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type NetworkType = 'wifi' | 'cellular_5g' | 'cellular_4g' | 'cellular_3g' | 'offline';

export interface PendingSyncItem {
  id: string;
  action: string;
  timestamp: string;
  payloadSize: string;
  status: 'pending' | 'syncing' | 'completed';
}

export interface NetworkState {
  isOnline: boolean;
  networkType: NetworkType;
  latencyMs: number;
  downlinkMbps: number;
  dataSaverMode: boolean;
  pendingSyncQueue: PendingSyncItem[];
  lastSyncTime: string;
}

const DEFAULT_SYNC_QUEUE: PendingSyncItem[] = [
  {
    id: 'sync-1',
    action: 'Contract Milestone #3 Deliverable Submission',
    timestamp: '2 mins ago',
    payloadSize: '1.2 MB',
    status: 'pending'
  },
  {
    id: 'sync-2',
    action: 'Client Project Review & Score Update',
    timestamp: '5 mins ago',
    payloadSize: '24 KB',
    status: 'pending'
  }
];

interface OnlineNetworkMonitorProps {
  onStatusChange?: (state: NetworkState) => void;
}

export default function OnlineNetworkMonitor({ onStatusChange }: OnlineNetworkMonitorProps) {
  // Detector state
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [networkType, setNetworkType] = useState<NetworkType>('wifi');
  const [latencyMs, setLatencyMs] = useState<number>(14);
  const [downlinkMbps, setDownlinkMbps] = useState<number>(120);
  const [dataSaverMode, setDataSaverMode] = useState<boolean>(false);
  const [pendingQueue, setPendingQueue] = useState<PendingSyncItem[]>(DEFAULT_SYNC_QUEUE);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Just now');
  
  // UI Modal state
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
  const [isTestingSpeed, setIsTestingSpeed] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);

  // Monitor native browser online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (networkType === 'offline') setNetworkType('wifi');
      triggerAutoSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setNetworkType('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Read Network Information API if supported
    const nav = navigator as any;
    if (nav.connection) {
      const conn = nav.connection;
      const type = conn.type;
      const effType = conn.effectiveType;
      
      if (!navigator.onLine) {
        setNetworkType('offline');
      } else if (type === 'cellular' || effType === '3g' || effType === '2g') {
        setNetworkType('cellular_4g');
        setLatencyMs(42);
        setDownlinkMbps(25);
      } else {
        setNetworkType('wifi');
        setLatencyMs(12);
        setDownlinkMbps(140);
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [networkType]);

  // Sync state notification
  useEffect(() => {
    if (onStatusChange) {
      onStatusChange({
        isOnline,
        networkType,
        latencyMs,
        downlinkMbps,
        dataSaverMode,
        pendingSyncQueue: pendingQueue,
        lastSyncTime
      });
    }
  }, [isOnline, networkType, latencyMs, downlinkMbps, dataSaverMode, pendingQueue, lastSyncTime]);

  // Trigger manual ping test
  const handleRunSpeedTest = () => {
    setIsTestingSpeed(true);
    const start = performance.now();

    setTimeout(() => {
      const end = performance.now();
      const simulatedLatency = Math.round(end - start) / 10 + (networkType.includes('cellular') ? 25 : 8);
      const roundedLat = Math.round(simulatedLatency);
      setLatencyMs(roundedLat);

      if (networkType === 'wifi') {
        setDownlinkMbps(Math.floor(Math.random() * 80) + 120);
      } else if (networkType === 'cellular_5g') {
        setDownlinkMbps(Math.floor(Math.random() * 50) + 80);
      } else if (networkType === 'cellular_4g') {
        setDownlinkMbps(Math.floor(Math.random() * 20) + 18);
      } else if (networkType === 'cellular_3g') {
        setDownlinkMbps(3.2);
      }

      setIsTestingSpeed(false);
      setSyncToast(`Ping test complete: ${roundedLat}ms latency • ${networkType.toUpperCase()} connection stable`);
      setTimeout(() => setSyncToast(null), 3000);
    }, 1200);
  };

  // Change simulated network mode (for testing WiFi vs Mobile Data vs Offline)
  const handleSwitchNetworkMode = (mode: NetworkType) => {
    setNetworkType(mode);
    if (mode === 'offline') {
      setIsOnline(false);
      setLatencyMs(0);
      setDownlinkMbps(0);
      setSyncToast('Network disconnected. Platform switched to offline sync mode.');
    } else {
      setIsOnline(true);
      if (mode === 'wifi') {
        setLatencyMs(12);
        setDownlinkMbps(150);
        setSyncToast('Connected via High-Speed WiFi Network.');
      } else if (mode === 'cellular_5g') {
        setLatencyMs(24);
        setDownlinkMbps(95);
        setSyncToast('Connected via Mobile Data (5G Ultra Capacity).');
      } else if (mode === 'cellular_4g') {
        setLatencyMs(45);
        setDownlinkMbps(28);
        setSyncToast('Connected via Mobile Data (4G LTE).');
      } else if (mode === 'cellular_3g') {
        setLatencyMs(140);
        setDownlinkMbps(3.5);
        setSyncToast('Connected via Low-Band Mobile Data (3G). Mobile Data Saver activated.');
        setDataSaverMode(true);
      }
      triggerAutoSync();
    }
    setTimeout(() => setSyncToast(null), 3000);
  };

  // Auto-sync offline queue when back online
  const triggerAutoSync = () => {
    if (pendingQueue.length === 0) return;
    setIsSyncing(true);

    setTimeout(() => {
      setPendingQueue([]);
      setIsSyncing(false);
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSyncTime(nowStr);
      setSyncToast(`Offline cache synchronized! All pending transactions synced.`);
      setTimeout(() => setSyncToast(null), 3500);
    }, 1500);
  };

  // Manual Sync button
  const handleManualSyncNow = () => {
    if (!isOnline) {
      setSyncToast('Cannot sync while offline. Please connect to WiFi or Mobile Data.');
      setTimeout(() => setSyncToast(null), 3000);
      return;
    }
    triggerAutoSync();
  };

  return (
    <>
      {/* Top Header Interactive Connectivity Badge */}
      <button
        type="button"
        onClick={() => setIsOpenModal(true)}
        className={`px-3 py-1.5 border font-mono text-[10px] uppercase tracking-wider flex items-center gap-2 transition cursor-pointer ${
          !isOnline
            ? 'bg-rose-500/10 border-rose-500/40 text-rose-400 hover:bg-rose-500/20'
            : networkType === 'wifi'
            ? 'bg-neon-green/10 border-neon-green/30 text-neon-green hover:bg-neon-green/20'
            : 'bg-amber-400/10 border-amber-400/30 text-amber-400 hover:bg-amber-400/20'
        }`}
        title="Click to manage WiFi & Mobile Data connection settings"
      >
        {!isOnline ? (
          <>
            <WifiOff className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span className="font-bold">OFFLINE MODE</span>
            {pendingQueue.length > 0 && (
              <span className="bg-rose-500 text-black text-[9px] px-1.5 py-0.2 font-black rounded-full">
                {pendingQueue.length} QUEUED
              </span>
            )}
          </>
        ) : networkType === 'wifi' ? (
          <>
            <Wifi className="w-3.5 h-3.5 text-neon-green" />
            <span className="font-bold hidden sm:inline">WIFI ONLINE</span>
            <span className="text-white/60">({latencyMs}ms)</span>
          </>
        ) : (
          <>
            <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-bold hidden sm:inline">MOBILE DATA ({networkType.replace('cellular_', '').toUpperCase()})</span>
            <span className="text-white/60">({latencyMs}ms)</span>
          </>
        )}

        {/* Small signal bars */}
        <div className="flex items-end gap-0.5 h-3">
          <div className={`w-0.5 h-1 ${isOnline ? 'bg-current' : 'bg-white/20'}`} />
          <div className={`w-0.5 h-2 ${isOnline && networkType !== 'cellular_3g' ? 'bg-current' : 'bg-white/20'}`} />
          <div className={`w-0.5 h-3 ${isOnline && (networkType === 'wifi' || networkType === 'cellular_5g') ? 'bg-current' : 'bg-white/20'}`} />
        </div>
      </button>

      {/* Online Network Manager Drawer / Modal */}
      <AnimatePresence>
        {isOpenModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpenModal(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#080808] border-2 border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.9)] z-50 overflow-hidden font-mono text-xs text-left"
            >
              {/* Modal Header */}
              <div className="bg-[#0f0f0f] border-b border-white/10 p-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className={`p-2 border ${isOnline ? 'bg-neon-green/10 border-neon-green/30 text-neon-green' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'}`}>
                    <Radio className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-xs font-mono font-black text-white uppercase tracking-widest">
                      ONLINE & NETWORK CONNECTIVITY SYSTEM
                    </h3>
                    <p className="text-[9px] text-white/40 uppercase">
                      Real-time WiFi, Mobile Data & Offline Sync Telemetry
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="p-1.5 bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-400 border border-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Toast message inside modal */}
              {syncToast && (
                <div className="p-2.5 bg-neon-green/10 border-b border-neon-green/30 text-neon-green text-[10px] flex items-center justify-between">
                  <span>✓ {syncToast}</span>
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSyncToast(null)} />
                </div>
              )}

              {/* Modal Body */}
              <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
                {/* Real-time Status Card */}
                <div className="bg-black p-4 border border-white/10 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-white/40 uppercase block font-bold">
                      CURRENT ACTIVE NETWORK STATUS
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 border uppercase ${
                      isOnline ? 'bg-neon-green/10 border-neon-green/30 text-neon-green' : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                    }`}>
                      {isOnline ? 'ONLINE' : 'OFFLINE'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <span className="text-[9px] text-white/40 uppercase block">Connection Type:</span>
                      <span className="text-sm font-bold text-white flex items-center gap-1">
                        {networkType === 'wifi' ? (
                          <><Wifi className="w-3.5 h-3.5 text-neon-green" /> WiFi</>
                        ) : networkType === 'offline' ? (
                          <><WifiOff className="w-3.5 h-3.5 text-rose-400" /> Offline</>
                        ) : (
                          <><Smartphone className="w-3.5 h-3.5 text-amber-400" /> Mobile Data ({networkType.replace('cellular_', '').toUpperCase()})</>
                        )}
                      </span>
                    </div>

                    <div>
                      <span className="text-[9px] text-white/40 uppercase block">Ping Latency:</span>
                      <span className="text-sm font-bold text-neon-green">
                        {isOnline ? `${latencyMs} ms` : 'N/A'}
                      </span>
                    </div>

                    <div>
                      <span className="text-[9px] text-white/40 uppercase block">Downlink Speed:</span>
                      <span className="text-sm font-bold text-white">
                        {isOnline ? `${downlinkMbps} Mbps` : '0 Mbps'}
                      </span>
                    </div>
                  </div>

                  {/* Run Speed Diagnostic Button */}
                  <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                    <span className="text-[9px] text-white/40">
                      Last synced: {lastSyncTime}
                    </span>
                    <button
                      type="button"
                      onClick={handleRunSpeedTest}
                      disabled={isTestingSpeed || !isOnline}
                      className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 text-[9px] uppercase font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-40"
                    >
                      <RefreshCw className={`w-3 h-3 ${isTestingSpeed ? 'animate-spin text-neon-green' : ''}`} />
                      {isTestingSpeed ? 'Measuring Ping...' : 'Test Speed & Ping'}
                    </button>
                  </div>
                </div>

                {/* Connection Selector Modes (WiFi vs Mobile Data vs Offline) */}
                <div className="space-y-2">
                  <label className="text-[9px] text-white/50 uppercase font-bold block">
                    NETWORK SWITCHER / SIMULATION MODE
                  </label>
                  <p className="text-[9px] text-white/40">
                    Switch connectivity mode to evaluate how the platform behaves on WiFi, Cellular Mobile Data, or Offline mode:
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => handleSwitchNetworkMode('wifi')}
                      className={`p-2.5 border text-left flex flex-col justify-between transition cursor-pointer ${
                        networkType === 'wifi'
                          ? 'bg-neon-green/20 border-neon-green text-neon-green font-bold'
                          : 'bg-black border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <Wifi className="w-4 h-4" />
                        <span className="text-[8px] opacity-60">12ms</span>
                      </div>
                      <span className="mt-2 block uppercase font-bold">WiFi Network</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSwitchNetworkMode('cellular_5g')}
                      className={`p-2.5 border text-left flex flex-col justify-between transition cursor-pointer ${
                        networkType === 'cellular_5g'
                          ? 'bg-amber-400/20 border-amber-400 text-amber-400 font-bold'
                          : 'bg-black border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <Smartphone className="w-4 h-4" />
                        <span className="text-[8px] opacity-60">24ms</span>
                      </div>
                      <span className="mt-2 block uppercase font-bold">Mobile 5G</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSwitchNetworkMode('cellular_4g')}
                      className={`p-2.5 border text-left flex flex-col justify-between transition cursor-pointer ${
                        networkType === 'cellular_4g'
                          ? 'bg-amber-400/20 border-amber-400 text-amber-400 font-bold'
                          : 'bg-black border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <Smartphone className="w-4 h-4" />
                        <span className="text-[8px] opacity-60">45ms</span>
                      </div>
                      <span className="mt-2 block uppercase font-bold">Mobile 4G</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSwitchNetworkMode('offline')}
                      className={`p-2.5 border text-left flex flex-col justify-between transition cursor-pointer ${
                        networkType === 'offline'
                          ? 'bg-rose-500/20 border-rose-500 text-rose-400 font-bold'
                          : 'bg-black border-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <WifiOff className="w-4 h-4" />
                        <span className="text-[8px] opacity-60">OFF</span>
                      </div>
                      <span className="mt-2 block uppercase font-bold">Offline Mode</span>
                    </button>
                  </div>
                </div>

                {/* Mobile Data Saver Toggle */}
                <div className="p-3.5 bg-black border border-white/10 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-white uppercase block">
                      Mobile Data Saver Mode
                    </span>
                    <span className="text-[9px] text-white/40 block">
                      Compresses API payloads and defers background syncs to conserve mobile data usage.
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDataSaverMode(!dataSaverMode)}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase border transition cursor-pointer ${
                      dataSaverMode
                        ? 'bg-amber-400 text-black border-amber-400'
                        : 'bg-black text-white/40 border-white/20'
                    }`}
                  >
                    {dataSaverMode ? 'ON (SAVING DATA)' : 'OFF'}
                  </button>
                </div>

                {/* Offline Cache & Sync Queue Panel */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-white/50 uppercase font-bold block flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-neon-green" /> OFFLINE TRANSACTION QUEUE ({pendingQueue.length})
                    </span>

                    <button
                      type="button"
                      onClick={handleManualSyncNow}
                      disabled={isSyncing || pendingQueue.length === 0}
                      className="px-3 py-1 bg-neon-green hover:bg-emerald-400 text-black font-black text-[9px] uppercase tracking-wider transition cursor-pointer disabled:opacity-40 flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                      {isSyncing ? 'Syncing Queue...' : 'Sync Now'}
                    </button>
                  </div>

                  <div className="bg-black border border-white/10 divide-y divide-white/5 max-h-40 overflow-y-auto">
                    {pendingQueue.length === 0 ? (
                      <div className="p-4 text-center text-white/40 text-[10px]">
                        ✓ All offline actions and data changes are fully synchronized!
                      </div>
                    ) : (
                      pendingQueue.map((item) => (
                        <div key={item.id} className="p-2.5 flex justify-between items-center">
                          <div>
                            <span className="font-bold text-white text-[10px] block">
                              {item.action}
                            </span>
                            <span className="text-[8px] text-white/40">
                              {item.timestamp} • Payload: {item.payloadSize}
                            </span>
                          </div>

                          <span className="text-[8px] font-bold uppercase px-2 py-0.5 bg-amber-400/10 border border-amber-400/20 text-amber-400">
                            QUEUED
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-[#0a0a0a] border-t border-white/10 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="px-4 py-2 bg-neon-green hover:bg-emerald-400 text-black font-mono font-bold text-[10px] uppercase cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
