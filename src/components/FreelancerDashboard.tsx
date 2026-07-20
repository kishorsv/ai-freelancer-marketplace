import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Award, 
  Layers, 
  ArrowUpRight, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Cpu, 
  MessageSquare 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { UserProfile, Contract } from '../types';

interface FreelancerDashboardProps {
  user: UserProfile;
  contracts: Contract[];
  earnings: number;
  onNavigateTab: (tabId: string) => void;
  onToggleAiChat: () => void;
}

const mockActivityLog = [
  { id: '1', event: 'Escrow funded for "LLaMA-3.1 Fine-Tuning"', date: 'Today, 10:42 AM', value: '+$3,500', type: 'escrow' },
  { id: '2', event: 'Milestone 2 approved by Aperture Systems', date: 'Yesterday', value: '+$4,500', type: 'release' },
  { id: '3', event: 'AI Proctor System Vetted: Swarm Robotics test', date: '2 days ago', value: '98% Pass', type: 'assessment' },
  { id: '4', event: 'Technical interview scheduled with OmniDoc', date: '3 days ago', value: 'Pending', type: 'calendar' },
];

const mockEarningsTrend = [
  { month: 'Jan', amount: 12000 },
  { month: 'Feb', amount: 18500 },
  { month: 'Mar', amount: 24000 },
  { month: 'Apr', amount: 22000 },
  { month: 'May', amount: 31000 },
  { month: 'Jun', amount: 45000 },
];

const mockSkillStrengths = [
  { name: 'Generative AI', val: 96 },
  { name: 'Agentic Workflows', val: 92 },
  { name: 'MLOps & CI/CD', val: 88 },
  { name: 'CUDA / Triton', val: 78 },
  { name: 'NLP & Tokenizers', val: 94 },
];

export function FreelancerDashboard({ user, contracts, earnings, onNavigateTab, onToggleAiChat }: FreelancerDashboardProps) {
  const activeContracts = contracts.filter(c => c.status === 'active');
  const pendingEscrowTotal = activeContracts.reduce((sum, c) => {
    const esc = c.milestones.filter(m => m.status === 'escrow').reduce((acc, m) => acc + m.amount, 0);
    return sum + esc;
  }, 0);

  return (
    <div className="space-y-6" id="freelancer-overview-dashboard">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-[24px] bg-white/[0.01] border border-white/10 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-neon-green/5 rounded-full blur-3xl pointer-events-none"></div>
        <div>
          <span className="text-[9px] font-mono font-bold tracking-widest text-neon-green bg-neon-green/10 border border-neon-green/30 px-3 py-1 rounded-full uppercase">
            REGISTRY MEMBER #8409
          </span>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight mt-3">
            Welcome back, <em className="text-neon-green not-italic">{user.name}</em>
          </h2>
          <p className="text-xs text-white/60 mt-1 max-w-xl">
            Your telemetry and fine-tuning pipelines are running optimally. You currently have <strong className="text-white">{activeContracts.length} active smart contracts</strong> in progress.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onNavigateTab('ai-recommendations')}
            className="py-3 px-5 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[11px] rounded-[16px] uppercase tracking-widest transition duration-300 shadow-[0_4px_14px_rgba(0,255,148,0.2)] flex items-center gap-2 cursor-pointer"
          >
            Match AI Gigs <ArrowUpRight className="w-4 h-4" />
          </button>
          <button
            onClick={onToggleAiChat}
            className="py-3 px-5 bg-transparent border border-neon-green/40 hover:border-neon-green text-neon-green hover:bg-neon-green/10 font-bold text-[11px] rounded-[16px] uppercase tracking-widest transition duration-300 flex items-center gap-2 cursor-pointer"
          >
            AI Docs Assistant <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Modern Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="freelancer-dashboard-metrics">
        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">Total Earnings</span>
            <div className="w-8 h-8 rounded-[12px] bg-neon-green/10 text-neon-green flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono mt-3">${earnings.toLocaleString()}</h3>
          <span className="text-[9px] text-neon-green font-mono block mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +14.2% MoM growth
          </span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">Locked in Escrow</span>
            <div className="w-8 h-8 rounded-[12px] bg-white/5 text-neon-green flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono mt-3">${pendingEscrowTotal.toLocaleString()}</h3>
          <span className="text-[9px] text-white/40 font-mono block mt-1">across {activeContracts.length} milestones</span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">AI Trust Score</span>
            <div className="w-8 h-8 rounded-[12px] bg-white/5 text-amber-400 flex items-center justify-center">
              <Cpu className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-neon-green font-mono mt-3">98% Rank</h3>
          <span className="text-[9px] text-neon-green/80 font-mono block mt-1 uppercase tracking-wider">Top 2% Globally Vetted</span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 hover:border-white/20 transition duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest font-bold">Consultation Hours</span>
            <div className="w-8 h-8 rounded-[12px] bg-white/5 text-white/60 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black text-white font-mono mt-3">12 Scheduled</h3>
          <span className="text-[9px] text-white/40 font-mono block mt-1">This week on calendar</span>
        </div>
      </div>

      {/* Row 2: Charts & Visualizers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Earnings Chart */}
        <div className="lg:col-span-2 bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase">Earnings History (Telemetry)</h4>
            <span className="text-xs font-bold text-neon-green font-mono uppercase bg-neon-green/10 border border-neon-green/20 px-2.5 py-0.5 rounded-full">USDC & USD Verified</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockEarningsTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00FF94" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#00FF94" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                  labelStyle={{ color: '#00FF94', fontFamily: 'monospace' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#00FF94" strokeWidth={2} fillOpacity={1} fill="url(#colorEarnings)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competencies */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            Skill Competency Telemetry
          </h4>
          <div className="space-y-4 pt-1">
            {mockSkillStrengths.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-white/70 uppercase tracking-wider">{item.name}</span>
                  <span className="text-neon-green font-bold">{item.val}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-neon-green transition-all duration-1000" 
                    style={{ width: `${item.val}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest text-center pt-2">
            PROCTOR STATUS: CERTIFIED PASS
          </p>
        </div>
      </div>

      {/* Row 3: Recent Activity Ledger & Active Workspace Gigs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Ledger Logs */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
            System Activity Log
          </h4>
          <div className="divide-y divide-white/5">
            {mockActivityLog.map((log) => (
              <div key={log.id} className="py-3 flex justify-between items-center gap-4">
                <div className="flex gap-2.5 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse"></span>
                  <div>
                    <p className="text-xs text-white/95 uppercase font-mono font-medium tracking-wide">{log.event}</p>
                    <span className="text-[10px] text-white/40 font-mono block mt-0.5">{log.date}</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-neon-green shrink-0">{log.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Navigate Gigs Shortcuts */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Active Escrow Contracts Status
            </h4>
            <div className="space-y-3 pt-2">
              {activeContracts.length === 0 ? (
                <div className="text-center py-6 text-xs text-white/50 font-mono">
                  No active contracts. Bid on gigs to fund escrows.
                </div>
              ) : (
                activeContracts.slice(0, 2).map((c) => (
                  <div key={c.id} className="p-3 bg-white/[0.01] border border-white/5 rounded-[16px] flex justify-between items-center">
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase truncate max-w-[180px]">{c.jobTitle}</h5>
                      <span className="text-[10px] font-mono text-neon-green block mt-0.5">Budget: ${c.budget.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => onNavigateTab('active-contracts')}
                      className="py-1 px-3 bg-neon-green/10 hover:bg-neon-green hover:text-black border border-neon-green/30 text-neon-green text-[9px] font-mono font-bold uppercase transition rounded-[8px]"
                    >
                      Audit
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => onNavigateTab('wallet')}
              className="flex-1 py-2.5 border border-white/10 hover:border-neon-green text-white hover:text-neon-green rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer"
            >
              Verify Wallet
            </button>
            <button
              onClick={onToggleAiChat}
              className="flex-1 py-2.5 bg-neon-green/10 hover:bg-neon-green hover:text-black border border-neon-green/20 text-neon-green rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer"
            >
              AI Architect Q&A
            </button>
            <button
              onClick={() => onNavigateTab('ai-skill-score')}
              className="flex-1 py-2.5 bg-neon-green hover:bg-emerald-400 text-black rounded-[12px] text-[10px] font-mono font-bold uppercase tracking-wider transition text-center cursor-pointer"
            >
              Assessments
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
