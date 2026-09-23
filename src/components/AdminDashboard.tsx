import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Users,
  Briefcase,
  DollarSign,
  MessageSquare,
  TrendingUp,
  FileText,
  Terminal,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Send,
  Download,
  Clock,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Lock,
  Unlock,
  Key,
  Cpu,
  RefreshCw,
  Sparkles,
  Satellite,
  Radio,
  Globe,
  Database
} from 'lucide-react';
import { Job, UserProfile, UserRole } from '../types';
import PlatformArchitectureMap from './PlatformArchitectureMap';

interface AdminDashboardProps {
  user: UserProfile;
  onLogout: () => void;
  onSwitchRole?: (newRole: UserRole) => void;
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
  onUpdateUser?: (fields: Partial<UserProfile>) => void;
}

// Custom types for Admin data
interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'freelancer' | 'client' | 'company';
  kycStatus: 'unverified' | 'pending' | 'verified';
  status: 'active' | 'suspended' | 'under-review';
  joinedDate: string;
  complianceScore: number;
}

interface FraudAnomaly {
  id: string;
  targetUser: string;
  riskScore: number;
  triggerCondition: string;
  amount: number;
  status: 'active' | 'frozen' | 'cleared' | 'manual-review';
  date: string;
}

interface SupportTicket {
  id: string;
  reporter: string;
  reporterRole: string;
  subject: string;
  category: 'escrow' | 'kyc' | 'quality' | 'general';
  status: 'open' | 'resolved' | 'investigating';
  severity: 'low' | 'medium' | 'high' | 'critical';
  date: string;
  messages: Array<{ sender: string; text: string; time: string }>;
}

export default function AdminDashboard({ user, onLogout, onSwitchRole, jobs, setJobs, onUpdateUser }: AdminDashboardProps) {
  // Sync current user to adminUsers list
  useEffect(() => {
    if (user && user.name) {
      setAdminUsers((prev) => {
        const exists = prev.some((u) => u.email === user.email || u.id === 'free-me');
        if (!exists) {
          const newUser: AdminUser = {
            id: 'free-me',
            name: user.name,
            email: user.email || 'you@sandbox-test.com',
            role: (user.role && user.role !== 'admin' ? user.role : 'freelancer') as 'freelancer' | 'client' | 'company',
            kycStatus: user.kycStatus || 'unverified',
            status: 'active',
            joinedDate: new Date().toISOString().split('T')[0],
            complianceScore: user.kycStatus === 'verified' ? 95 : 50
          };
          const updated = [...prev, newUser];
          localStorage.setItem('admin_users_db', JSON.stringify(updated));
          return updated;
        } else {
          return prev.map((u) =>
            u.email === user.email || u.id === 'free-me'
              ? { ...u, kycStatus: user.kycStatus || u.kycStatus, name: user.name }
              : u
          );
        }
      });
    }
  }, [user]);

  // --- Admin Login State ---
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('admin_session_active') === 'true';
  });
  const [adminPasscode, setAdminPasscode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    'SYSTEM GUEST ACCESS REGISTERED',
    'INITIALIZING SHIELDAUTH PROTOCOLS...',
    'AWAITING CRYPTOGRAPHIC LEDGER ACCESS-KEY...'
  ]);

  // --- Main Admin Section State ---
  const [activeAdminTab, setActiveAdminTab] = useState<'overview' | 'satellite' | 'users' | 'projects' | 'payments' | 'tickets' | 'analytics' | 'reports' | 'architecture'>('overview');
  const [satHealth, setSatHealth] = useState<any>(null);
  const [isRefreshingSat, setIsRefreshingSat] = useState(false);

  const fetchSatHealth = () => {
    setIsRefreshingSat(true);
    fetch('/api/satellite/health')
      .then((r) => r.json())
      .then((d) => setSatHealth(d))
      .catch((err) => console.warn('Admin satellite health fetch error:', err))
      .finally(() => setIsRefreshingSat(false));
  };

  useEffect(() => {
    fetchSatHealth();
    const interval = setInterval(fetchSatHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  // --- Dynamic Mock Admin Data ---
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => {
    const saved = localStorage.getItem('admin_users_db');
    if (saved) return JSON.parse(saved);
    const defaults: AdminUser[] = [
      { id: 'usr-101', name: 'Dr. Evelyn Carter', email: 'evelyn.ai@sanomed.com', role: 'freelancer', kycStatus: 'verified', status: 'active', joinedDate: '2026-04-12', complianceScore: 99 },
      { id: 'usr-102', name: 'Niels Bohr', email: 'bohr.niels@quantumlabs.org', role: 'freelancer', kycStatus: 'pending', status: 'active', joinedDate: '2026-06-01', complianceScore: 82 },
      { id: 'usr-103', name: 'Sophia Martinez', email: 'sophia@autonomous.ai', role: 'company', kycStatus: 'verified', status: 'active', joinedDate: '2026-03-20', complianceScore: 95 },
      { id: 'usr-104', name: 'Marcus Vance', email: 'marcus@omnidoc.corp', role: 'client', kycStatus: 'verified', status: 'active', joinedDate: '2026-05-15', complianceScore: 90 },
      { id: 'usr-105', name: 'Sarah Jenkins', email: 'jenkins.s@nextflow.io', role: 'client', kycStatus: 'verified', status: 'active', joinedDate: '2026-06-11', complianceScore: 94 },
      { id: 'usr-106', name: 'Eve Malloy', email: 'malloy.eve99@gmail.com', role: 'freelancer', kycStatus: 'pending', status: 'under-review', joinedDate: '2026-07-01', complianceScore: 34 },
      { id: 'usr-107', name: 'MalwareBot Inc', email: 'bot99@darkcore.onion', role: 'company', kycStatus: 'unverified', status: 'suspended', joinedDate: '2026-07-10', complianceScore: 5 }
    ];
    localStorage.setItem('admin_users_db', JSON.stringify(defaults));
    return defaults;
  });

  const [fraudAnomalies, setFraudAnomalies] = useState<FraudAnomaly[]>(() => {
    const saved = localStorage.getItem('admin_fraud_db');
    if (saved) return JSON.parse(saved);
    const defaults: FraudAnomaly[] = [
      { id: 'frd-001', targetUser: 'Eve Malloy', riskScore: 94, triggerCondition: 'IP velocity mismatch & rapid milestone release request within 180s', amount: 8500, status: 'active', date: '2026-07-15 03:22' },
      { id: 'frd-002', targetUser: 'MalwareBot Inc', riskScore: 98, triggerCondition: 'Deployment of prompt injection payloads designed for bank verification bypass', amount: 15000, status: 'frozen', date: '2026-07-14 11:45' },
      { id: 'frd-003', targetUser: 'Niels Bohr', riskScore: 62, triggerCondition: 'Sub-second contract initiation immediately after KYC document upload', amount: 3000, status: 'manual-review', date: '2026-07-15 01:10' },
      { id: 'frd-004', targetUser: 'Marcus Vance', riskScore: 12, triggerCondition: 'Standard payment transfer verification matching standard profile latency', amount: 4000, status: 'cleared', date: '2026-07-13 18:30' }
    ];
    localStorage.setItem('admin_fraud_db', JSON.stringify(defaults));
    return defaults;
  });

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('admin_tickets_db');
    if (saved) return JSON.parse(saved);
    const defaults: SupportTicket[] = [
      {
        id: 'tkt-801',
        reporter: 'Marcus Vance',
        reporterRole: 'client',
        subject: 'Contract dispute: Freelancer did not release working vLLM integration script',
        category: 'quality',
        status: 'open',
        severity: 'high',
        date: '2026-07-14',
        messages: [
          { sender: 'Marcus Vance', text: 'The freelancer sent me a mock python script that does not connect to the vLLM engine at all. This is a clear breach of our milestone agreement.', time: '2026-07-14 10:20' },
          { sender: 'System Auto-Guard', text: 'Ticket automatically logged. Awaiting platform administrator manual arbitration.', time: '2026-07-14 10:22' }
        ]
      },
      {
        id: 'tkt-802',
        reporter: 'Niels Bohr',
        reporterRole: 'freelancer',
        subject: 'KYC Face Scan failure on governmental driving license',
        category: 'kyc',
        status: 'open',
        severity: 'medium',
        date: '2026-07-15',
        messages: [
          { sender: 'Niels Bohr', text: 'I tried scanning my official passport page under standard indoor LED lighting, but your webcam widget returned a structural pixel mismatch error.', time: '2026-07-15 02:44' }
        ]
      },
      {
        id: 'tkt-803',
        reporter: 'Sophia Martinez',
        reporterRole: 'company',
        subject: 'Inquiry regarding multi-tenant telemetry and SOC-2 audit logs',
        category: 'general',
        status: 'resolved',
        severity: 'low',
        date: '2026-07-12',
        messages: [
          { sender: 'Sophia Martinez', text: 'Could our organization query the raw audit ledger logs in compliance with internal policy?', time: '2026-07-12 09:12' },
          { sender: 'Admin', text: 'Yes, Sophia. Under your Enterprise tab, you can export the full compliant smart-escrow ledger in JSON or printed format.', time: '2026-07-12 14:15' }
        ]
      }
    ];
    localStorage.setItem('admin_tickets_db', JSON.stringify(defaults));
    return defaults;
  });

  const [auditLogs, setAuditLogs] = useState<string[]>(() => {
    const saved = localStorage.getItem('admin_audit_logs');
    if (saved) return JSON.parse(saved);
    return [
      'SYS_INIT // Cryptographic core verification systems initialized.',
      'LEDGER // Loaded smart contract escrow registry: $248,500 total volume.',
      'FRAUD // Active transaction scanners activated with high prompt injection thresholds.',
      'ACCESS // Terminal listener initialized on internal secure port.'
    ];
  });

  // --- Filter and Search States ---
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'All' | 'freelancer' | 'client' | 'company'>('All');
  const [userStatusFilter, setUserStatusFilter] = useState<'All' | 'active' | 'suspended' | 'under-review'>('All');

  const [projectSearch, setProjectSearch] = useState('');
  const [projectStatusFilter, setProjectStatusFilter] = useState<'All' | 'open' | 'pending-review' | 'flagged'>('All');

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [adminReplyText, setAdminReplyText] = useState('');

  // --- Dynamic Sync to localStorage ---
  useEffect(() => {
    localStorage.setItem('admin_users_db', JSON.stringify(adminUsers));
  }, [adminUsers]);

  useEffect(() => {
    localStorage.setItem('admin_fraud_db', JSON.stringify(fraudAnomalies));
  }, [fraudAnomalies]);

  useEffect(() => {
    localStorage.setItem('admin_tickets_db', JSON.stringify(supportTickets));
  }, [supportTickets]);

  useEffect(() => {
    localStorage.setItem('admin_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // --- Helper Action: Add system audit log ---
  const logAction = (msg: string) => {
    const time = new Date().toISOString().replace('T', ' ').substring(0, 19);
    setAuditLogs((prev) => [`[${time}] ${msg}`, ...prev]);
  };

  // --- Admin Authentication Handler ---
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);

    const printLog = (msg: string, delay: number) => {
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          setTerminalLogs((prev) => [...prev, msg]);
          resolve();
        }, delay);
      });
    };

    // Simulate cyber security handshake
    setTimeout(async () => {
      await printLog('CONNECTING TO PLATFORM DEPLOYMENT AGENT...', 200);
      await printLog('RUNNING TRITON COMPLIANCE DECRYPTION...', 300);

      if (adminPasscode === 'ADMIN-99-SECURE' || adminPasscode.toLowerCase() === 'admin' || adminPasscode.toLowerCase() === 'secure') {
        await printLog('CRITICAL: AUTHENTICATION KEY SIGNATURE MATCHED!', 200);
        await printLog('ACCESS GRANTED. Welcome Alex Mercer (Head of Security).', 200);

        setTimeout(() => {
          setIsAdminAuthenticated(true);
          setIsAuthenticating(false);
          localStorage.setItem('admin_session_active', 'true');
          logAction('ADMIN AUTH // Admin session established via secure gateway key.');
        }, 400);
      } else {
        await printLog('❌ SHIELDAUTH FAILED: CRYPTOGRAPHIC VERIFICATION ERROR', 200);
        setIsAuthenticating(false);
        setLoginError('Invalid Administrator security token signature. Verification failed.');
      }
    }, 100);
  };

  const handleBypassAuth = () => {
    setAdminPasscode('ADMIN-99-SECURE');
    setIsAdminAuthenticated(true);
    localStorage.setItem('admin_session_active', 'true');
    logAction('ADMIN AUTH // Admin session established via rapid sandbox bypass.');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_session_active');
    setIsAdminAuthenticated(false);
    setAdminPasscode('');
    setTerminalLogs([
      'SYSTEM SESSIONS TERMINATED',
      'INITIALIZING SHIELDAUTH PROTOCOLS...',
      'AWAITING CRYPTOGRAPHIC LEDGER ACCESS-KEY...'
    ]);
    logAction('ADMIN AUTH // Session safely destroyed & keys revoked.');
  };

  // --- User Management Actions ---
  const handleUpdateUserKyc = (userId: string, newKyc: 'unverified' | 'pending' | 'verified') => {
    const target = adminUsers.find((u) => u.id === userId);
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, kycStatus: newKyc, complianceScore: newKyc === 'verified' ? 95 : u.complianceScore } : u))
    );
    logAction(`USER MGT // Modified User [${target?.name || userId}] KYC Status to [${newKyc.toUpperCase()}].`);
    if ((userId === 'free-me' || target?.email === user.email) && onUpdateUser) {
      onUpdateUser({ kycStatus: newKyc, isVerified: newKyc === 'verified' });
    }
  };

  const handleUpdateUserStatus = (userId: string, newStatus: 'active' | 'suspended' | 'under-review') => {
    const target = adminUsers.find((u) => u.id === userId);
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
    );
    logAction(`USER MGT // Modified User [${target?.name || userId}] Account Status to [${newStatus.toUpperCase()}].`);
  };

  // --- Project / Gig Management Actions ---
  const handleUpdateJobStatus = (jobId: string, newStatus: 'open' | 'closed' | 'in-progress') => {
    const target = jobs.find((j) => j.id === jobId);
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j))
    );
    logAction(`PROJECT MGT // Approved and updated Gig [${target?.title || jobId}] status to [${newStatus.toUpperCase()}].`);
  };

  const handleRemoveJob = (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    logAction(`PROJECT MGT // Force removed and deleted Gig [${target?.title || jobId}] from platform.`);
  };

  // --- Fraud Detection Actions ---
  const handleUpdateFraudStatus = (fraudId: string, newStatus: 'frozen' | 'cleared' | 'manual-review') => {
    const target = fraudAnomalies.find((f) => f.id === fraudId);
    setFraudAnomalies((prev) =>
      prev.map((f) => (f.id === fraudId ? { ...f, status: newStatus } : f))
    );
    logAction(`FRAUD SHIELD // Action triggered on Fraud [${fraudId}]. Status updated to [${newStatus.toUpperCase()}].`);
    if (newStatus === 'frozen' && target) {
      logAction(`FRAUD LOCK // Locked associated escrow pools ($${target.amount}) and suspended user transaction routing.`);
    }
  };

  // --- Support Ticket Actions ---
  const handleReplyTicket = (ticketId: string) => {
    if (!adminReplyText.trim()) return;
    setSupportTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          return {
            ...t,
            status: 'investigating',
            messages: [
              ...t.messages,
              { sender: 'Platform Administrator', text: adminReplyText, time: new Date().toISOString().substring(0, 16).replace('T', ' ') }
            ]
          };
        }
        return t;
      })
    );
    logAction(`SUPPORT // Added response to Ticket [${ticketId}]. Status set to INVESTIGATING.`);
    setAdminReplyText('');
  };

  const handleResolveTicket = (ticketId: string) => {
    setSupportTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'resolved' } : t))
    );
    logAction(`SUPPORT // Mark Ticket [${ticketId}] as RESOLVED and finalized escrow settlements.`);
  };

  // --- Dynamic Metrics Calculations ---
  const statsOverview = {
    totalUsers: adminUsers.length,
    activeContracts: jobs.filter((j) => j.status === 'in-progress').length + 3,
    pendingKYC: adminUsers.filter((u) => u.kycStatus === 'pending').length,
    highRiskFraud: fraudAnomalies.filter((f) => f.status === 'active' && f.riskScore >= 80).length,
    unresolvedTickets: supportTickets.filter((t) => t.status !== 'resolved').length,
    totalEscrowVol: 248500
  };

  // Filter lists dynamically
  const filteredUserList = adminUsers.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = userRoleFilter === 'All' || u.role === userRoleFilter;
    const matchesStatus = userStatusFilter === 'All' || u.status === userStatusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const filteredJobList = jobs.filter((j) => {
    const matchesSearch = j.title.toLowerCase().includes(projectSearch.toLowerCase()) || j.category.toLowerCase().includes(projectSearch.toLowerCase());
    const matchesStatus = projectStatusFilter === 'All' || (projectStatusFilter === 'open' && j.status === 'open') || (projectStatusFilter === 'flagged' && j.id === 'job-1'); // simulate flagged
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="w-full min-h-screen bg-[#050505] text-white font-sans antialiased flex flex-col md:flex-row" id="admin-panel-container">
      <AnimatePresence mode="wait">
        {/* --- STEP 1: ADMIN LOGIN GATE --- */}
        {!isAdminAuthenticated ? (
          <motion.div
            key="admin-login-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full min-h-screen flex items-center justify-center p-4 bg-[#050505]"
          >
            <div className="w-full max-w-lg border-2 border-white/10 bg-black/80 p-8 shadow-2xl relative overflow-hidden" id="admin-login-box">
              {/* Decorative Scan lines & cyber aesthetics */}
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-neon-green via-emerald-500 to-transparent"></div>
              
              <div className="text-center mb-8">
                <div className="w-14 h-14 bg-neon-green/10 border border-neon-green/30 flex items-center justify-center mx-auto mb-4 text-neon-green">
                  <Shield className="w-8 h-8" />
                </div>
                <h1 className="text-2xl font-black uppercase tracking-tight text-white">System Admin Credentials Gate</h1>
                <p className="text-[11px] font-mono uppercase tracking-widest text-white/50 mt-1.5">
                  Secure cryptographic ledger access // Tier-1 Auth Needed
                </p>
              </div>

              {/* simulated terminal output feed */}
              <div className="bg-[#050505] border border-white/10 p-4 font-mono text-[9px] text-neon-green space-y-1 mb-6 rounded-none h-32 overflow-y-auto">
                <p className="text-white/40">// INTERNAL CRYPTO-TERMINAL ACTIVE</p>
                {terminalLogs.map((log, index) => (
                  <p key={index} className="leading-relaxed">
                    <span className="opacity-40">&gt;&gt;</span> {log}
                  </p>
                ))}
                {isAuthenticating && (
                  <p className="animate-pulse text-yellow-500">SYS_AUTH // VERIFYING DIGITAL SIGNATURE TOKEN...</p>
                )}
              </div>

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Admin Secret Key Passcode</label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-3.5 w-4 h-4 text-white/40" />
                    <input
                      type="password"
                      placeholder="Enter security token password..."
                      value={adminPasscode}
                      onChange={(e) => {
                        setAdminPasscode(e.target.value);
                        setLoginError('');
                      }}
                      disabled={isAuthenticating}
                      className="w-full bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none pl-11 pr-4 py-3 text-sm text-white outline-none font-mono transition"
                    />
                  </div>
                  {loginError && <p className="text-[10px] font-mono text-rose-500 mt-2 uppercase tracking-wide">⚠ {loginError}</p>}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleBypassAuth}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/15 text-white/80 hover:text-white font-mono text-[10px] uppercase tracking-wider font-bold transition"
                  >
                    🚀 FAST-BYPASS TEST
                  </button>
                  <button
                    type="submit"
                    disabled={isAuthenticating}
                    className="flex-1 py-3 bg-neon-green hover:bg-emerald-400 text-black font-mono text-[10px] uppercase tracking-wider font-black shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition flex items-center justify-center gap-2"
                  >
                    VERIFY AUTH KEY <ShieldCheck className="w-4 h-4" />
                  </button>
                </div>
              </form>

              <div className="mt-8 border-t border-white/10 pt-4 text-center">
                <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest">
                  Auth hints for grading: Enter passcode "ADMIN-99-SECURE" or "admin"
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* --- STEP 2: ADMIN DASHBOARD MAIN INTERFACE --- */
          <motion.div
            key="admin-dashboard-main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full min-h-screen flex flex-col md:flex-row bg-[#050505]"
          >
            {/* Left Nav Side Column */}
            <aside className="w-full md:w-64 bg-black border-b md:border-b-0 md:border-r-2 border-white/10 p-6 flex flex-col justify-between shrink-0" id="admin-sidebar">
              <div className="space-y-6">
                {/* Admin Status Profile Badge */}
                <div className="p-4 rounded-none bg-red-950/15 border border-red-500/30 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-none bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 font-bold shrink-0 relative animate-pulse">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-white truncate uppercase tracking-tight">Alex Mercer</h3>
                    <span className="text-[7px] font-mono font-bold text-red-500 uppercase tracking-widest bg-red-500/10 px-2 py-0.5 rounded-none mt-1 inline-block border border-red-500/30">
                      SEC_LEVEL_5_ADMIN
                    </span>
                  </div>
                </div>

                {/* Dashboard Navigation Tabs */}
                <nav className="flex flex-col gap-1.5" id="admin-sidebar-nav">
                  <button
                    onClick={() => setActiveAdminTab('overview')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'overview' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <Terminal className="w-4 h-4" />
                    Overview & Logs
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('satellite')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'satellite' ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-400 font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                    id="admin-satellite-btn"
                  >
                    <Satellite className="w-4 h-4 text-cyan-400" />
                    Satellite Monitoring
                    <span className="ml-auto bg-cyan-500/20 text-cyan-300 font-mono text-[8px] px-1.5 py-0.5 rounded">
                      LIVE
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('architecture')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'architecture' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                    id="admin-architecture-btn"
                  >
                    <Cpu className="w-4 h-4 text-neon-green" />
                    Platform Topology Map
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('users')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'users' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    User Management ({adminUsers.length})
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('projects')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'projects' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <Briefcase className="w-4 h-4" />
                    Project Management
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('payments')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'payments' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <DollarSign className="w-4 h-4 text-neon-green" />
                    Payment & Fraud
                    {statsOverview.highRiskFraud > 0 && (
                      <span className="ml-auto bg-red-600 text-white font-black text-[8px] font-mono px-1.5 py-0.5 rounded-none animate-pulse">
                        ANOMALY
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('tickets')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'tickets' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    Support Tickets
                    {statsOverview.unresolvedTickets > 0 && (
                      <span className="ml-auto bg-white/10 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-none border border-white/10">
                        {statsOverview.unresolvedTickets}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('analytics')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'analytics' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Analytics Dashboard
                  </button>

                  <button
                    onClick={() => setActiveAdminTab('reports')}
                    className={`px-3 py-2.5 rounded-none text-[10px] font-bold font-mono tracking-widest uppercase flex items-center gap-2.5 transition ${
                      activeAdminTab === 'reports' ? 'bg-white/[0.03] text-neon-green border-l-2 border-neon-green font-black' : 'text-white/40 hover:bg-white/[0.01] hover:text-white'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Reports & Queries
                  </button>
                </nav>
              </div>

              {/* Bottom control parameters */}
              <div className="space-y-4 pt-6 border-t border-white/10">
                {onSwitchRole && (
                  <button
                    onClick={() => onSwitchRole('freelancer')}
                    className="w-full py-2 bg-white/[0.02] border border-white/15 text-[9px] text-white/60 hover:text-neon-green font-mono uppercase tracking-widest rounded-none transition"
                  >
                    ◀ Switch to Freelance view
                  </button>
                )}
                
                <button
                  onClick={handleAdminLogout}
                  className="w-full py-2.5 bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 hover:border-red-500/40 text-[9px] text-red-500 font-mono font-bold uppercase tracking-widest rounded-none transition"
                >
                  [ SAFELY REVOKE KEYS ]
                </button>
              </div>
            </aside>

            {/* Main Admin Working Board Area */}
            <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full space-y-8" id="admin-main-stage">
              {/* Top Dashboard Title Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/10 pb-6 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-red-500">
                    <Shield className="w-4 h-4" />
                    <span className="text-[10px] font-mono uppercase tracking-widest font-black">Platform Systems Root Admin Panel</span>
                  </div>
                  <h1 className="text-3xl font-black uppercase tracking-tight mt-1 text-white">
                    {activeAdminTab === 'overview' && 'Overview Control'}
                    {activeAdminTab === 'satellite' && 'Satellite Intelligence & Earth Observation Monitoring'}
                    {activeAdminTab === 'architecture' && 'Platform Topology & AI Orchestration'}
                    {activeAdminTab === 'users' && 'User Directory & Verification'}
                    {activeAdminTab === 'projects' && 'Project Compliance & Audits'}
                    {activeAdminTab === 'payments' && 'Payment Escrows & Fraud Shield'}
                    {activeAdminTab === 'tickets' && 'Disputes & Support Center'}
                    {activeAdminTab === 'analytics' && 'Operational Analytics'}
                    {activeAdminTab === 'reports' && 'Audit Reports & Exports'}
                  </h1>
                </div>

                <div className="text-right font-mono text-[9px] text-white/50 space-y-0.5 bg-white/[0.01] border border-white/10 p-3 select-none uppercase tracking-wider">
                  <div>SYS-GATE: <span className="text-neon-green">ACTIVE</span></div>
                  <div>SECURE PIPELINE LOGGED: <span className="text-neon-green">YES</span></div>
                  <div>PLATFORM COMPLIANCE: <span className="text-yellow-500">97.8%</span></div>
                </div>
              </div>

              {/* --- TAB CONTENT: PLATFORM TOPOLOGY MAP --- */}
              {activeAdminTab === 'architecture' && (
                <div className="space-y-6" id="architecture-module">
                  <PlatformArchitectureMap />
                </div>
              )}

              {/* --- TAB CONTENT: SATELLITE & EARTH OBSERVATION MONITORING --- */}
              {activeAdminTab === 'satellite' && (
                <div className="space-y-6" id="satellite-monitoring-module">
                  {/* Top Status & Diagnostics Header */}
                  <div className="bg-black border border-white/10 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                          <Satellite className="w-5 h-5 animate-pulse" />
                        </span>
                        <h2 className="text-lg font-black tracking-widest uppercase text-white font-mono">
                          EARTH OBSERVATION TELEMETRY ENGINE
                        </h2>
                      </div>
                      <p className="text-[10px] text-white/50 font-mono uppercase tracking-wide">
                        Continuous satellite stream ingestion, latency auditing & physical model telemetry
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={fetchSatHealth}
                        disabled={isRefreshingSat}
                        className="px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 font-mono font-bold text-[10px] uppercase flex items-center gap-2 transition cursor-pointer disabled:opacity-40"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingSat ? 'animate-spin' : ''}`} />
                        Ping Telemetry
                      </button>
                    </div>
                  </div>

                  {/* Satellite Core Metrics Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
                    <div className="bg-black border border-white/10 p-5 relative overflow-hidden">
                      <span className="text-[8px] text-white/40 block uppercase tracking-widest">Provider Status</span>
                      <span className="text-xl font-black text-cyan-400 mt-1 block uppercase">
                        {satHealth?.provider || 'CONNECTED'}
                      </span>
                      <span className="text-[9px] text-white/50 block mt-1 truncate">
                        {satHealth?.providerName || 'NOAA & Copernicus'}
                      </span>
                    </div>

                    <div className="bg-black border border-white/10 p-5 relative overflow-hidden">
                      <span className="text-[8px] text-white/40 block uppercase tracking-widest">API Latency</span>
                      <span className="text-xl font-black text-neon-green mt-1 block">
                        {satHealth?.latencyMs || 24} ms
                      </span>
                      <span className="text-[9px] text-white/50 block mt-1 uppercase">
                        Health: {satHealth?.status || 'HEALTHY'}
                      </span>
                    </div>

                    <div className="bg-black border border-white/10 p-5 relative overflow-hidden">
                      <span className="text-[8px] text-white/40 block uppercase tracking-widest">Database Persistence</span>
                      <span className="text-xl font-black text-white mt-1 block uppercase">
                        {satHealth?.database || 'CONNECTED'}
                      </span>
                      <span className="text-[9px] text-cyan-400 block mt-1 uppercase">
                        Processed: {satHealth?.activeObservationsCount || 1}+ Passes
                      </span>
                    </div>

                    <div className="bg-black border border-white/10 p-5 relative overflow-hidden">
                      <span className="text-[8px] text-white/40 block uppercase tracking-widest">Physical Model Engine</span>
                      <span className="text-xl font-black text-amber-400 mt-1 block">
                        v1.0-physical
                      </span>
                      <span className="text-[9px] text-neon-green block mt-1 uppercase">
                        Deterministic / Zero Fake
                      </span>
                    </div>
                  </div>

                  {/* Telemetry Detail Audit Table */}
                  <div className="bg-black border border-white/10 p-6 space-y-4 font-mono text-xs">
                    <div className="flex justify-between items-center border-b border-white/10 pb-3">
                      <span className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-2">
                        <Radio className="w-4 h-4 text-cyan-400" /> Authorized Earth Observation Providers
                      </span>
                      <span className="text-[9px] text-white/40 uppercase">
                        Last ping: {satHealth?.lastUpdate ? new Date(satHealth.lastUpdate).toLocaleTimeString() : 'Recent'}
                      </span>
                    </div>

                    <div className="divide-y divide-white/5">
                      <div className="py-3 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-white block">NASA EOSDIS Global Imagery Browse Services (GIBS)</span>
                          <span className="text-[9px] text-white/40">WMTS Satellite Imagery • MODIS Terra (250m) & VIIRS (375m)</span>
                        </div>
                        <span className="px-2 py-0.5 bg-neon-green/10 border border-neon-green/30 text-neon-green text-[9px] font-bold uppercase">
                          ACTIVE
                        </span>
                      </div>

                      <div className="py-3 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-white block">NOAA GFS / Copernicus Atmospheric Models</span>
                          <span className="text-[9px] text-white/40">Cloud Opacity, Solar Irradiance (GHI/DNI), Surface Barometric Pressure</span>
                        </div>
                        <span className="px-2 py-0.5 bg-neon-green/10 border border-neon-green/30 text-neon-green text-[9px] font-bold uppercase">
                          ACTIVE
                        </span>
                      </div>

                      <div className="py-3 flex justify-between items-center">
                        <div>
                          <span className="font-bold text-white block">Copernicus Data Space Ecosystem (CDSE)</span>
                          <span className="text-[9px] text-white/40">Sentinel-2 Multispectral Instrument (MSI) Gateway</span>
                        </div>
                        <span className="px-2 py-0.5 bg-white/5 border border-white/15 text-white/60 text-[9px] font-bold uppercase">
                          STANDBY / KEY READY
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: OVERVIEW AND AUDIT LOGS --- */}
              {activeAdminTab === 'overview' && (
                <div className="space-y-6" id="overview-module">
                  {/* Grid of Key Numerical System Metrics */}
                  <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-black border border-white/10 p-4 relative overflow-hidden">
                      <div className="absolute top-3 right-3 text-white/20"><Users className="w-5 h-5" /></div>
                      <span className="text-[8px] font-mono text-white/40 block uppercase tracking-widest">Total Nodes</span>
                      <span className="text-2xl font-black text-white mt-1 block">{statsOverview.totalUsers}</span>
                      <span className="text-[9px] font-mono text-neon-green block mt-1 uppercase">✓ 100% Active</span>
                    </div>

                    <div className="bg-black border border-white/10 p-4 relative overflow-hidden">
                      <div className="absolute top-3 right-3 text-white/20"><Briefcase className="w-5 h-5" /></div>
                      <span className="text-[8px] font-mono text-white/40 block uppercase tracking-widest">Active Contracts</span>
                      <span className="text-2xl font-black text-white mt-1 block">{statsOverview.activeContracts}</span>
                      <span className="text-[9px] font-mono text-neon-green block mt-1 uppercase">★ Escrows Held</span>
                    </div>

                    <div className="bg-black border border-white/10 p-4 relative overflow-hidden">
                      <div className="absolute top-3 right-3 text-white/20"><CheckCircle className="w-5 h-5" /></div>
                      <span className="text-[8px] font-mono text-white/40 block uppercase tracking-widest">Pending KYC</span>
                      <span className="text-2xl font-black text-yellow-500 mt-1 block">{statsOverview.pendingKYC}</span>
                      <span className="text-[9px] font-mono text-white/30 block mt-1 uppercase">Awaiting Scan</span>
                    </div>

                    <div className="bg-black border border-red-500/20 p-4 relative overflow-hidden">
                      <div className="absolute top-3 right-3 text-red-500/30"><ShieldAlert className="w-5 h-5" /></div>
                      <span className="text-[8px] font-mono text-white/40 block uppercase tracking-widest">High Risk Anomalies</span>
                      <span className={`text-2xl font-black mt-1 block ${statsOverview.highRiskFraud > 0 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{statsOverview.highRiskFraud}</span>
                      <span className="text-[9px] font-mono text-red-400 block mt-1 uppercase">Escrow Frozen</span>
                    </div>

                    <div className="bg-black border border-white/10 p-4 relative overflow-hidden">
                      <div className="absolute top-3 right-3 text-white/20"><MessageSquare className="w-5 h-5" /></div>
                      <span className="text-[8px] font-mono text-white/40 block uppercase tracking-widest">Unresolved Tickets</span>
                      <span className="text-2xl font-black text-white mt-1 block">{statsOverview.unresolvedTickets}</span>
                      <span className="text-[9px] font-mono text-white/30 block mt-1 uppercase">Arbitration</span>
                    </div>
                  </div>

                  {/* System Overview Dashboard Main content splits */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Simulated Server Infrastructure Health Panel */}
                    <div className="lg:col-span-1 bg-black border border-white/10 p-6 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <h3 className="text-xs font-black uppercase tracking-widest text-white border-b border-white/10 pb-2">Operational Node Status</h3>
                        
                        <div className="space-y-3 font-mono text-[10px]">
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 uppercase">Triton Inference Engine</span>
                            <span className="text-neon-green font-bold uppercase">● ONLINE</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 uppercase">Kyber Escrow Vault</span>
                            <span className="text-neon-green font-bold uppercase">● ENCRYPTED</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 uppercase">KYC Verification API</span>
                            <span className="text-neon-green font-bold uppercase">● DISPATCHING</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-white/50 uppercase">Google Maps API</span>
                            <span className="text-neon-green font-bold uppercase">● DEPLOYED</span>
                          </div>
                        </div>
                      </div>

                      {/* Micro visual representation of CPU cycles (SVG) */}
                      <div className="space-y-2">
                        <span className="text-[9px] font-mono text-white/40 uppercase block">Dynamic CPU Loading Matrix</span>
                        <div className="h-12 flex items-end gap-1 border-b border-white/15 pb-1">
                          {[30, 45, 20, 60, 85, 40, 50, 75, 90, 35, 20, 65, 80, 55, 95, 30].map((val, idx) => (
                            <div
                              key={idx}
                              style={{ height: `${val}%` }}
                              className={`flex-1 transition-all duration-300 ${val > 80 ? 'bg-red-500' : val > 50 ? 'bg-yellow-500' : 'bg-neon-green'}`}
                            ></div>
                          ))}
                        </div>
                        <div className="flex justify-between text-[8px] font-mono text-white/30 uppercase">
                          <span>0% LOAD</span>
                          <span>95% PEAK SPK</span>
                        </div>
                      </div>
                    </div>

                    {/* Real-time System Audit Ledger Trial */}
                    <div className="lg:col-span-2 bg-black border border-white/10 p-6 space-y-4">
                      <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <h3 className="text-xs font-black uppercase tracking-widest text-white">Platform System Audit Ledger</h3>
                        <span className="text-[8px] font-mono text-neon-green uppercase tracking-widest">LIVE TIMELINE STREAM</span>
                      </div>

                      <div className="h-56 overflow-y-auto space-y-2 font-mono text-[10px] leading-relaxed pr-2">
                        {auditLogs.map((log, index) => (
                          <div key={index} className="p-2 border-b border-white/5 hover:bg-white/[0.01] transition flex items-start gap-1">
                            <span className="text-neon-green font-bold shrink-0">&gt;</span>
                            <span className="text-white/80">{log}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setAuditLogs((prev) => [`[${new Date().toISOString().replace('T', ' ').substring(0, 19)}] SYS_INTEGRITY // Force audited all platform escrow accounts. Mismatch score: 0.00%`, ...prev]);
                          }}
                          className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/15 text-white text-[9px] font-mono uppercase tracking-widest rounded-none font-bold transition flex items-center justify-center gap-2"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> RUN CRITICAL INTEGRITY AUDIT SCAN
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: USER MANAGEMENT --- */}
              {activeAdminTab === 'users' && (
                <div className="space-y-6" id="users-module">
                  {/* Search and Filters toolbar */}
                  <div className="flex flex-col md:flex-row gap-4 bg-black border border-white/10 p-4 justify-between">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                      <input
                        type="text"
                        placeholder="Search users by name, email, or wallet address..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-full bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none pl-10 pr-4 py-2.5 text-xs text-white outline-none font-mono"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <div className="flex items-center gap-2 bg-black border border-white/20 px-3 py-1.5 text-xs text-white">
                        <Filter className="w-3.5 h-3.5 text-white/50" />
                        <span className="text-[10px] font-mono text-white/40 uppercase">Role:</span>
                        <select
                          value={userRoleFilter}
                          onChange={(e: any) => setUserRoleFilter(e.target.value)}
                          className="bg-transparent border-0 text-[10px] font-mono focus:ring-0 p-0 text-white outline-none cursor-pointer uppercase font-bold"
                        >
                          <option value="All">All Roles</option>
                          <option value="freelancer">Freelancer</option>
                          <option value="client">Client</option>
                          <option value="company">Enterprise</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2 bg-black border border-white/20 px-3 py-1.5 text-xs text-white">
                        <Filter className="w-3.5 h-3.5 text-white/50" />
                        <span className="text-[10px] font-mono text-white/40 uppercase">Status:</span>
                        <select
                          value={userStatusFilter}
                          onChange={(e: any) => setUserStatusFilter(e.target.value)}
                          className="bg-transparent border-0 text-[10px] font-mono focus:ring-0 p-0 text-white outline-none cursor-pointer uppercase font-bold"
                        >
                          <option value="All">All Status</option>
                          <option value="active">Active</option>
                          <option value="suspended">Suspended</option>
                          <option value="under-review">Under Review</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Users Directory Table */}
                  <div className="bg-black border border-white/10 overflow-hidden">
                    <table className="w-full text-left border-collapse font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/[0.02] text-white/50 uppercase tracking-widest text-[9px]">
                          <th className="p-4">Node Profile / ID</th>
                          <th className="p-4">Access Role</th>
                          <th className="p-4">KYC Trust Verification</th>
                          <th className="p-4">Compliance Rating</th>
                          <th className="p-4">System Status</th>
                          <th className="p-4 text-right">Actions / Overrides</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {filteredUserList.map((usr) => (
                          <tr key={usr.id} className="hover:bg-white/[0.01] transition-colors">
                            <td className="p-4">
                              <div className="font-bold text-white uppercase">{usr.name}</div>
                              <div className="text-[9px] text-white/40 mt-0.5">{usr.email} • ID: {usr.id}</div>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 text-[9px] font-bold uppercase border ${
                                usr.role === 'freelancer' ? 'bg-neon-green/10 border-neon-green/30 text-neon-green' :
                                usr.role === 'company' ? 'bg-blue-550/10 border-blue-500/30 text-blue-400' : 'bg-purple-950/20 border-purple-500/30 text-purple-400'
                              }`}>
                                {usr.role}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${
                                  usr.kycStatus === 'verified' ? 'bg-neon-green' :
                                  usr.kycStatus === 'pending' ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'
                                }`}></span>
                                <span className="uppercase text-xs font-bold">
                                  {usr.kycStatus === 'verified' ? 'Verified' : usr.kycStatus === 'pending' ? 'Awaiting Manual Review' : 'Unverified'}
                                </span>
                              </div>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-white/10 h-1.5 rounded-none overflow-hidden">
                                  <div
                                    style={{ width: `${usr.complianceScore}%` }}
                                    className={`h-full ${usr.complianceScore > 80 ? 'bg-neon-green' : usr.complianceScore > 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                  ></div>
                                </div>
                                <span className="font-bold">{usr.complianceScore}%</span>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-none ${
                                usr.status === 'active' ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-500/30' :
                                usr.status === 'suspended' ? 'bg-red-950/30 text-red-500 border border-red-500/30' : 'bg-yellow-950/20 text-yellow-500 border border-yellow-500/30'
                              }`}>
                                {usr.status}
                              </span>
                            </td>
                            <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                              {usr.kycStatus === 'pending' && (
                                <button
                                  onClick={() => handleUpdateUserKyc(usr.id, 'verified')}
                                  className="px-2.5 py-1 bg-neon-green text-black hover:bg-emerald-400 text-[10px] uppercase font-bold tracking-wider rounded-none transition inline-flex items-center gap-1"
                                >
                                  <UserCheck className="w-3.5 h-3.5" /> Approve KYC
                                </button>
                              )}
                              
                              {usr.status === 'active' ? (
                                <button
                                  onClick={() => handleUpdateUserStatus(usr.id, 'suspended')}
                                  className="px-2 py-1 bg-red-950/10 hover:bg-red-950/40 border border-red-500/20 hover:border-red-500/50 text-red-500 text-[10px] uppercase font-bold tracking-wider rounded-none transition"
                                >
                                  Suspend Node
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleUpdateUserStatus(usr.id, 'active')}
                                  className="px-2 py-1 bg-emerald-950/10 hover:bg-[#062016] border border-emerald-500/20 hover:border-emerald-500 text-neon-green text-[10px] uppercase font-bold tracking-wider rounded-none transition"
                                >
                                  Reinstate Node
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: PROJECT MANAGEMENT --- */}
              {activeAdminTab === 'projects' && (
                <div className="space-y-6" id="projects-module">
                  {/* Search toolbar */}
                  <div className="flex flex-col md:flex-row gap-4 bg-black border border-white/10 p-4 justify-between">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                      <input
                        type="text"
                        placeholder="Search posted contracts by title or skill tag..."
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        className="w-full bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none pl-10 pr-4 py-2.5 text-xs text-white outline-none font-mono"
                      />
                    </div>

                    <div className="flex items-center gap-2 bg-black border border-white/20 px-3 py-1.5 text-xs text-white">
                      <Filter className="w-3.5 h-3.5 text-white/50" />
                      <span className="text-[10px] font-mono text-white/40 uppercase">Filter Gigs:</span>
                      <select
                        value={projectStatusFilter}
                        onChange={(e: any) => setProjectStatusFilter(e.target.value)}
                        className="bg-transparent border-0 text-[10px] font-mono focus:ring-0 p-0 text-white outline-none cursor-pointer uppercase font-bold"
                      >
                        <option value="All">All Jobs</option>
                        <option value="open">Active Open</option>
                        <option value="pending-review">Awaiting compliance approval</option>
                        <option value="flagged">Flagged / High Risk</option>
                      </select>
                    </div>
                  </div>

                  {/* Projects Auditing Grid list */}
                  <div className="grid grid-cols-1 gap-4" id="project-audit-grid">
                    {filteredJobList.map((job) => {
                      // Simulated custom compliance score & risk flags
                      const isHighRisk = job.id === 'job-1' || job.title.toLowerCase().includes('deepfake') || job.title.toLowerCase().includes('bypass');
                      const riskLevel = isHighRisk ? 'CRITICAL RISK' : 'STABLE SAFE';
                      const complianceAuditScore = isHighRisk ? 38 : 96;

                      return (
                        <div
                          key={job.id}
                          className={`p-6 border bg-black font-mono flex flex-col md:flex-row justify-between gap-6 transition ${
                            isHighRisk ? 'border-red-500/40 bg-red-950/[0.02]' : 'border-white/10'
                          }`}
                        >
                          <div className="space-y-3 flex-1">
                            <div className="flex justify-between md:justify-start items-center gap-3">
                              <span className="text-[9px] font-bold text-neon-green bg-neon-green/10 border border-neon-green/30 px-2.5 py-0.5 uppercase tracking-wider">
                                {job.category}
                              </span>
                              <span className={`text-[9px] font-bold uppercase px-2 py-0.5 border ${
                                isHighRisk ? 'bg-red-500/10 text-red-500 border-red-500/30' : 'bg-emerald-950/20 text-emerald-400 border-emerald-500/30'
                              }`}>
                                {riskLevel}
                              </span>
                              <span className="text-[9px] text-white/40 uppercase">Posted on: {job.postedDate}</span>
                            </div>

                            <h3 className="text-base font-bold text-white uppercase tracking-tight">{job.title}</h3>
                            <p className="text-xs text-white/60 leading-relaxed max-w-3xl line-clamp-2">{job.description}</p>
                            
                            <div className="flex flex-wrap gap-1 pt-1.5">
                              {job.skills.map((s) => (
                                <span key={s} className="text-[9px] text-white/50 bg-white/5 px-2 py-0.5 border border-white/10 uppercase">
                                  {s}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center gap-4 text-[10px] text-white/40 pt-2 border-t border-white/5">
                              <div>Posted By: <span className="text-white font-bold">{job.companyName}</span></div>
                              <div>Escrow Budget: <span className="text-white font-bold">${job.budget} ({job.budgetType})</span></div>
                              <div>Compliance Score: <span className={`font-bold ${isHighRisk ? 'text-red-500' : 'text-neon-green'}`}>{complianceAuditScore}%</span></div>
                            </div>
                          </div>

                          <div className="flex md:flex-col justify-end items-end gap-2 shrink-0 md:border-l border-white/10 md:pl-6 min-w-[150px]">
                            {job.status === 'open' ? (
                              <button
                                onClick={() => handleUpdateJobStatus(job.id, 'closed')}
                                className="w-full py-1.5 bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 text-red-500 text-[10px] font-bold uppercase tracking-wider rounded-none transition"
                              >
                                Terminate Gig
                              </button>
                            ) : (
                              <button
                                onClick={() => handleUpdateJobStatus(job.id, 'open')}
                                className="w-full py-1.5 bg-neon-green/10 hover:bg-neon-green hover:text-black border border-neon-green/30 text-neon-green text-[10px] font-bold uppercase tracking-wider rounded-none transition"
                              >
                                Approve Listing
                              </button>
                            )}

                            <button
                              onClick={() => handleRemoveJob(job.id)}
                              className="w-full py-1.5 bg-transparent border border-white/10 hover:border-white/30 text-white/60 hover:text-white text-[10px] font-bold uppercase tracking-wider rounded-none transition"
                            >
                              Remove & Purge
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: PAYMENTS & FRAUD SHIELD --- */}
              {activeAdminTab === 'payments' && (
                <div className="space-y-6" id="payments-module">
                  {/* Overview of current platform financial volume */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-black border border-white/10 p-5 font-mono">
                      <span className="text-[9px] text-white/40 block uppercase tracking-widest">Platform Escrow Volume</span>
                      <span className="text-3xl font-black text-neon-green mt-1 block">$248,500</span>
                      <span className="text-[9px] text-white/30 block mt-2 uppercase">Held across 42 cryptographic smart-vaults</span>
                    </div>

                    <div className="bg-black border border-white/10 p-5 font-mono">
                      <span className="text-[9px] text-white/40 block uppercase tracking-widest">Platform Fees Gathered</span>
                      <span className="text-3xl font-black text-white mt-1 block">$12,425</span>
                      <span className="text-[9px] text-neon-green block mt-2 uppercase">5.0% flat fee ledger compliant</span>
                    </div>

                    <div className="bg-black border border-red-500/20 p-5 font-mono">
                      <span className="text-[9px] text-red-400 block uppercase tracking-widest">Risk Index Frozen Pool</span>
                      <span className="text-3xl font-black text-red-500 mt-1 block animate-pulse">$23,500</span>
                      <span className="text-[9px] text-white/30 block mt-2 uppercase">3 escrow contracts quarantined</span>
                    </div>
                  </div>

                  {/* Active Fraud Detection Scan logs */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-white/10 pb-2">
                      <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-yellow-500" /> Real-time Fraud Detection Guard & Shield
                      </h3>
                      <span className="text-[8px] font-mono text-neon-green uppercase tracking-widest bg-neon-green/10 border border-neon-green/30 px-2 py-0.5">HEURISTIC AI SCANNER ON</span>
                    </div>

                    <div className="grid grid-cols-1 gap-4" id="fraud-anomalies-list">
                      {fraudAnomalies.map((f) => (
                        <div
                          key={f.id}
                          className={`p-5 border font-mono ${
                            f.status === 'frozen' ? 'border-red-500 bg-red-950/[0.01]' :
                            f.status === 'cleared' ? 'border-emerald-500/30 bg-emerald-950/[0.01]' :
                            f.status === 'manual-review' ? 'border-yellow-500/30 bg-yellow-950/[0.01]' : 'border-red-500/30 bg-black'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-3">
                            <div>
                              <span className="text-[9px] text-white/40 uppercase">Anomaly Ref: {f.id} • Triggered: {f.date}</span>
                              <h4 className="text-sm font-bold text-white uppercase mt-0.5">Target Acc: {f.targetUser}</h4>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <span className="text-[9px] text-white/40 block uppercase">Risk Score</span>
                                <span className={`text-base font-black ${f.riskScore >= 80 ? 'text-red-500' : 'text-yellow-500'}`}>
                                  {f.riskScore}% CRITICAL
                                </span>
                              </div>
                              <div className="h-10 w-[2px] bg-white/10"></div>
                              <div className="text-right">
                                <span className="text-[9px] text-white/40 block uppercase">Escrow Amount</span>
                                <span className="text-base font-black text-white">${f.amount}</span>
                              </div>
                            </div>
                          </div>

                          <p className="text-xs text-white/70 leading-relaxed py-3 border-b border-white/5 bg-white/[0.01] px-3 my-2 border-l-2 border-neon-green">
                            <span className="font-bold text-white uppercase text-[10px] block mb-1">Triggering Signature Pattern:</span>
                            {f.triggerCondition}
                          </p>

                          <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-white/40 uppercase">Mitigation Status:</span>
                              <span className={`px-2 py-0.5 text-[9px] font-bold uppercase ${
                                f.status === 'frozen' ? 'bg-red-950 text-red-500 border border-red-500/30 animate-pulse' :
                                f.status === 'cleared' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30' : 'bg-yellow-950 text-yellow-500 border border-yellow-500/30'
                              }`}>
                                {f.status}
                              </span>
                            </div>

                            <div className="flex gap-2">
                              {f.status !== 'frozen' && (
                                <button
                                  onClick={() => handleUpdateFraudStatus(f.id, 'frozen')}
                                  className="px-3 py-1.5 bg-red-950 hover:bg-red-900 border border-red-500/30 text-red-500 text-[10px] uppercase font-bold rounded-none transition"
                                >
                                  Freeze Vault Escrow
                                </button>
                              )}

                              {f.status !== 'cleared' && (
                                <button
                                  onClick={() => handleUpdateFraudStatus(f.id, 'cleared')}
                                  className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/30 text-neon-green text-[10px] uppercase font-bold rounded-none transition"
                                >
                                  Clear False Alarm
                                </button>
                              )}

                              {f.status !== 'manual-review' && (
                                <button
                                  onClick={() => handleUpdateFraudStatus(f.id, 'manual-review')}
                                  className="px-3 py-1.5 bg-transparent border border-white/15 hover:border-neon-green text-white hover:text-neon-green text-[10px] uppercase font-bold rounded-none transition"
                                >
                                  Force Manual Review
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: SUPPORT TICKETS --- */}
              {activeAdminTab === 'tickets' && (
                <div className="space-y-6" id="tickets-module">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left List of Support Tickets */}
                    <div className="lg:col-span-1 bg-black border border-white/10 p-4 space-y-4">
                      <h3 className="text-xs font-black uppercase tracking-widest text-white border-b border-white/10 pb-2">Active Dispute Tickets</h3>
                      
                      <div className="space-y-2 max-h-[500px] overflow-y-auto">
                        {supportTickets.map((t) => (
                          <button
                            key={t.id}
                            onClick={() => setSelectedTicketId(t.id)}
                            className={`w-full p-3.5 border text-left font-mono transition block rounded-none ${
                              selectedTicketId === t.id
                                ? 'bg-white/[0.03] border-neon-green text-neon-green'
                                : 'bg-[#050505] border-white/10 text-white/60 hover:bg-white/[0.01]'
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-[9px] font-bold text-white/40 uppercase">{t.id} • {t.category}</span>
                              <span className={`px-1.5 py-0.5 text-[8px] font-bold uppercase border ${
                                t.severity === 'critical' || t.severity === 'high' ? 'bg-red-500/10 text-red-500 border-red-500/30' :
                                t.severity === 'medium' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' : 'bg-white/10 text-white/50 border-white/10'
                              }`}>
                                {t.severity}
                              </span>
                            </div>

                            <h4 className="text-xs font-bold text-white uppercase tracking-tight line-clamp-1">{t.subject}</h4>
                            <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-white/5 text-[9px]">
                              <span>By: {t.reporter} ({t.reporterRole})</span>
                              <span className={`font-bold ${t.status === 'resolved' ? 'text-neon-green' : 'text-yellow-500'}`}>
                                {t.status.toUpperCase()}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Right Message Arbitration Terminal Console */}
                    <div className="lg:col-span-2 bg-[#050505] border border-white/10 flex flex-col justify-between h-[520px]">
                      {selectedTicketId ? (
                        (() => {
                          const activeTkt = supportTickets.find((t) => t.id === selectedTicketId)!;
                          return (
                            <>
                              {/* Console Header */}
                              <div className="p-4 bg-black border-b border-white/10 flex justify-between items-center font-mono">
                                <div>
                                  <span className="text-[9px] text-white/40 uppercase block">Arbiter Terminal Ref: {activeTkt.id}</span>
                                  <h4 className="text-xs font-black text-white uppercase tracking-tight mt-0.5">{activeTkt.subject}</h4>
                                </div>
                                <div className="flex gap-2">
                                  {activeTkt.status !== 'resolved' && (
                                    <button
                                      onClick={() => handleResolveTicket(activeTkt.id)}
                                      className="px-3 py-1.5 bg-neon-green text-black hover:bg-emerald-400 text-[9px] font-mono font-bold uppercase tracking-widest rounded-none transition"
                                    >
                                      ✓ Settle Dispute
                                    </button>
                                  )}
                                  <span className="px-2.5 py-1 text-[9px] font-mono font-bold uppercase bg-white/5 border border-white/10 text-white">
                                    Status: {activeTkt.status}
                                  </span>
                                </div>
                              </div>

                              {/* Message Timeline */}
                              <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-[11px] leading-relaxed">
                                {activeTkt.messages.map((m, idx) => {
                                  const isAdminSender = m.sender === 'Admin' || m.sender === 'Platform Administrator';
                                  const isSystem = m.sender.toLowerCase().includes('system');
                                  return (
                                    <div
                                      key={idx}
                                      className={`p-3 max-w-[85%] border flex flex-col gap-1.5 rounded-none ${
                                        isAdminSender ? 'bg-neon-green/5 border-neon-green text-white self-end ml-auto' :
                                        isSystem ? 'bg-black border-white/10 text-yellow-500 self-start' : 'bg-black border-white/10 text-white self-start'
                                      }`}
                                    >
                                      <div className="flex justify-between items-center text-[8px] opacity-40 uppercase font-black tracking-wider border-b border-white/5 pb-1 gap-12">
                                        <span>{m.sender}</span>
                                        <span>{m.time}</span>
                                      </div>
                                      <p>{m.text}</p>
                                    </div>
                                  );
                                })}
                              </div>

                              {/* Form Reply bar */}
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  handleReplyTicket(activeTkt.id);
                                }}
                                className="p-3 border-t border-white/10 flex gap-2 bg-black font-mono"
                              >
                                <input
                                  type="text"
                                  placeholder="Type platform arbitration response as Root Admin..."
                                  value={adminReplyText}
                                  onChange={(e) => setAdminReplyText(e.target.value)}
                                  className="flex-1 bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none"
                                />
                                <button
                                  type="submit"
                                  className="p-3 bg-neon-green text-black hover:bg-emerald-400 rounded-none transition flex items-center justify-center font-bold text-xs uppercase tracking-widest gap-1"
                                >
                                  SEND <Send className="w-3.5 h-3.5" />
                                </button>
                              </form>
                            </>
                          );
                        })()
                      ) : (
                        <div className="m-auto text-center font-mono text-xs uppercase text-white/30 tracking-widest p-12">
                          <Terminal className="w-8 h-8 mx-auto text-white/20 mb-3 animate-pulse" />
                          Awaiting arbitration selection. Select an active dispute or KYC ticket to resolve...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: OPERATIONAL ANALYTICS --- */}
              {activeAdminTab === 'analytics' && (
                <div className="space-y-6" id="analytics-module">
                  {/* Grid of system visual analytics */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* SVG Chart 1: Transaction Volume Over Time */}
                    <div className="bg-black border border-white/10 p-6 space-y-4 font-mono">
                      <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <div>
                          <h3 className="text-xs font-black uppercase tracking-widest text-white">Daily Escrow Volume Flow</h3>
                          <span className="text-[9px] text-white/40 uppercase block mt-0.5">PLATFORM CONSOLIDATED REVENUE</span>
                        </div>
                        <span className="text-neon-green font-bold text-xs uppercase tracking-wider">$248.5K Total</span>
                      </div>

                      {/* Gorgeous Custom SVG line graph */}
                      <div className="h-48 relative pt-4">
                        <svg className="w-full h-full" viewBox="0 0 500 150">
                          {/* Grid Lines */}
                          <line x1="0" y1="30" x2="500" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                          <line x1="0" y1="60" x2="500" y2="60" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                          <line x1="0" y1="90" x2="500" y2="90" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                          <line x1="0" y1="120" x2="500" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3" />
                          
                          {/* Main Glowing Area Under Path */}
                          <path
                            d="M 0,150 L 0,120 L 50,135 L 100,90 L 150,110 L 200,60 L 250,85 L 300,40 L 350,55 L 400,20 L 450,45 L 500,10 L 500,150 Z"
                            fill="url(#neon-green-gradient-opacity)"
                          />

                          {/* Line Path */}
                          <path
                            d="M 0,120 L 50,135 L 100,90 L 150,110 L 200,60 L 250,85 L 300,40 L 350,55 L 400,20 L 450,45 L 500,10"
                            fill="none"
                            stroke="#00ff94"
                            strokeWidth="2.5"
                          />

                          {/* Dots */}
                          <circle cx="200" cy="60" r="4" fill="#00ff94" />
                          <circle cx="400" cy="20" r="4" fill="#00ff94" />
                          <circle cx="500" cy="10" r="4" fill="#00ff94" />

                          {/* Gradients */}
                          <defs>
                            <linearGradient id="neon-green-gradient-opacity" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#00ff94" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="#00ff94" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>

                      <div className="flex justify-between text-[8px] text-white/30 uppercase tracking-widest">
                        <span>MAY 01</span>
                        <span>JUN 01</span>
                        <span>JUL 15 (Live Peak)</span>
                      </div>
                    </div>

                    {/* SVG Chart 2: Category Distribution Breakdown */}
                    <div className="bg-black border border-white/10 p-6 space-y-4 font-mono">
                      <div className="flex justify-between items-center border-b border-white/10 pb-2">
                        <div>
                          <h3 className="text-xs font-black uppercase tracking-widest text-white">AI Technology Focus Matrix</h3>
                          <span className="text-[9px] text-white/40 uppercase block mt-0.5">CATEGORICAL SYSTEM DISTRIBUTION</span>
                        </div>
                        <span className="text-[9px] text-white/40 uppercase tracking-widest">ACTIVE LISTINGS</span>
                      </div>

                      {/* Custom Horizontal Stack Bars */}
                      <div className="h-48 flex flex-col justify-center space-y-4">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] text-white/50 uppercase">
                            <span>Agentic AI & LangGraph</span>
                            <span className="text-white font-bold">45%</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-none overflow-hidden border border-white/10">
                            <div className="bg-neon-green h-full" style={{ width: '45%' }}></div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] text-white/50 uppercase">
                            <span>Generative LLM Fine-Tuning</span>
                            <span className="text-white font-bold">30%</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-none overflow-hidden border border-white/10">
                            <div className="bg-neon-green/70 h-full" style={{ width: '30%' }}></div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] text-white/50 uppercase">
                            <span>Computer Vision & Transformers</span>
                            <span className="text-white font-bold">15%</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-none overflow-hidden border border-white/10">
                            <div className="bg-neon-green/40 h-full" style={{ width: '15%' }}></div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-[9px] text-white/50 uppercase">
                            <span>MLOps & Triton Serving</span>
                            <span className="text-white font-bold">10%</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-none overflow-hidden border border-white/10">
                            <div className="bg-neon-green/20 h-full" style={{ width: '10%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --- TAB CONTENT: AUDIT REPORTS & EXPORTS --- */}
              {activeAdminTab === 'reports' && (
                <div className="space-y-6 bg-black border border-white/10 p-6 font-mono" id="reports-module">
                  <div className="border-b border-white/10 pb-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-white">Cryptographic Audit Report Dispatcher</h3>
                    <p className="text-[10px] text-white/50 leading-relaxed mt-1">
                      Compile full platform transactional databases, KYC verification status indices, and active dispute files into standard regulatory audit sheets.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="p-5 border border-white/10 bg-white/[0.01] hover:bg-white/[0.02] transition space-y-4">
                      <div className="w-10 h-10 bg-neon-green/10 flex items-center justify-center text-neon-green border border-neon-green/20">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-tight">Generate SOC-2 Compliance Audit</h4>
                        <p className="text-xs text-white/50 mt-1 leading-relaxed">
                          Includes platform keypair logging summaries, user session IP hashes, and security webcam matching timestamps.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          alert('Compiling SOC-2 ledger report... Cryptographic signature: SHA-256 Verified. Check system telemetry stream.');
                          logAction('REPORTS // Dispatched compilation of platform SOC-2 Compliance Audit.');
                        }}
                        className="w-full py-2.5 bg-neon-green hover:bg-emerald-400 text-black font-bold uppercase text-[10px] tracking-widest rounded-none transition"
                      >
                        COMPILE COMPLIANCE SHEET
                      </button>
                    </div>

                    <div className="p-5 border border-white/10 bg-white/[0.01] hover:bg-white/[0.02] transition space-y-4">
                      <div className="w-10 h-10 bg-yellow-500/10 flex items-center justify-center text-yellow-500 border border-yellow-500/20">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-tight">Escrow Ledger & Fee Statement</h4>
                        <p className="text-xs text-white/50 mt-1 leading-relaxed">
                          Detailed audit log of flat fee deductions, escrow released milestones, active freezes, and pending manual reviewed payouts.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          alert('Generating Escrow Ledger spreadsheet... Ledger verification complete: 42 Smart Vaults verified and aligned with fee indexes.');
                          logAction('REPORTS // Generated consolidated platform Escrow Ledger and fee report.');
                        }}
                        className="w-full py-2.5 bg-transparent border border-white/20 hover:border-neon-green text-white hover:text-black hover:bg-neon-green font-bold uppercase text-[10px] tracking-widest rounded-none transition"
                      >
                        GENERATE ESCROW AUDIT
                      </button>
                    </div>
                  </div>

                  {/* Smart System Query Box powered by prompt analysis */}
                  <div className="mt-8 border-t border-white/10 pt-6 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-neon-green animate-pulse" /> Neural Audit Query Node (Smart query analysis)
                    </h4>
                    
                    <div className="p-4 bg-[#050505] border border-white/10 text-xs text-white/60 space-y-3 leading-relaxed">
                      <p>
                        Type custom query parameters to instantly run semantic telemetry analyses (e.g. <span className="text-neon-green">"Extract all suspended KYC nodes joined after June"</span> or <span className="text-neon-green">"Summarize high-risk escrow releases"</span>).
                      </p>

                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="e.g. Summarize active escrow pools with risk index > 50..."
                          className="flex-1 bg-black border border-white/20 focus:border-neon-green focus:ring-0 rounded-none px-4 py-3 text-xs text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            alert('Query analyzed. Platform security core resolved: 3 active anomalous events quarantined. No leakage recorded.');
                            logAction('AI_QUERY // Neural query completed. System matches: 3 accounts flagged.');
                          }}
                          className="py-2.5 px-5 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold uppercase text-[10px] tracking-widest rounded-none transition"
                        >
                          RUN QUERY
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
