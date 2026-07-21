import React, { useState } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Download, 
  Layers, 
  CheckCircle2, 
  Award, 
  Sliders, 
  Briefcase, 
  Clock, 
  Sparkles, 
  Cpu, 
  BookOpen, 
  Zap, 
  ArrowUpRight, 
  Shield, 
  Target, 
  PieChart as PieIcon, 
  Activity 
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { Contract, Application, UserProfile } from '../types';

interface FreelancerEarningsProps {
  contracts?: Contract[];
  applications?: Application[];
  user?: UserProfile;
  onNavigateTab?: (tabId: string, payload?: any) => void;
}

// Pre-populated historic trends to build cohesive context
const mockEarningsTrend = [
  { month: 'Jan', amount: 12000, projected: 14000, gigs: 2, prepHours: 24, skillIndex: 72 },
  { month: 'Feb', amount: 18500, projected: 19000, gigs: 3, prepHours: 35, skillIndex: 78 },
  { month: 'Mar', amount: 24000, projected: 25000, gigs: 4, prepHours: 42, skillIndex: 82 },
  { month: 'Apr', amount: 22000, projected: 26000, gigs: 3, prepHours: 30, skillIndex: 85 },
  { month: 'May', amount: 31000, projected: 33000, gigs: 5, prepHours: 50, skillIndex: 91 },
  { month: 'Jun', amount: 45000, projected: 46000, gigs: 6, prepHours: 65, skillIndex: 98 },
];

const mockLedger = [
  { id: 'tx-1092', contract: 'LLaMA-3 Swarm Routing Alignment', client: 'Aperture Systems', amount: 4500, status: 'Released', date: '2026-06-12', paymentType: 'USDC-Arbitrum' },
  { id: 'tx-1081', contract: 'Triton Kernel custom parser', client: 'LexisAI Solutions', amount: 3500, status: 'Released', date: '2026-05-24', paymentType: 'USD Bank Wire' },
  { id: 'tx-1070', contract: 'Fine-tune LLaMA-3.1-70B on Legal', client: 'Autonomous Systems Inc', amount: 8000, status: 'Released', date: '2026-05-02', paymentType: 'USDC-Arbitrum' },
  { id: 'tx-1065', contract: 'Medical QA Agent fine-tuning', client: 'OmniDoc Corp', amount: 6000, status: 'Released', date: '2026-04-18', paymentType: 'USD Bank Wire' },
];

// Recharts theme colors
const COLORS = {
  green: '#00FF94',
  greenDark: '#00663c',
  cyan: '#00F0FF',
  purple: '#A855F7',
  rose: '#F43F5E',
  amber: '#F59E0B',
  gray: '#4B5563',
  backgroundCard: '#0B0F19'
};

const PIE_COLORS = [COLORS.green, COLORS.cyan, COLORS.amber, COLORS.purple];

export function FreelancerEarnings({ contracts = [], applications = [], user, onNavigateTab }: FreelancerEarningsProps) {
  const [activeSubTab, setActiveSubTab] = useState<'financials' | 'conversions' | 'skills'>('financials');
  const [financialTimeframe, setFinancialTimeframe] = useState<'all' | '6m' | '30d'>('all');

  const handleExportCSV = () => {
    alert('Exporting detailed financial & professional telemetry records. Downloading metrics_analytics_payload.csv...');
  };

  // --- Financial Computations ---
  // Combine real contracts with mock totals
  const realEarningsTotal = contracts
    .filter(c => c.status === 'completed')
    .reduce((sum, c) => sum + c.budget, 0);

  const realActiveEscrow = contracts
    .filter(c => c.status === 'active')
    .reduce((sum, c) => sum + c.budget, 0);

  const allTimeEarnings = 151500 + realEarningsTotal;
  const activeEscrowTotal = 15000 + realActiveEscrow;
  const hourlyRate = user?.hourlyRate || 185;

  // --- Proposal Conversion Computations ---
  // Count current application states
  const totalAppsCount = applications.length || 18;
  const hiredCount = applications.filter(a => a.status === 'hired').length || 3;
  const interviewingCount = applications.filter(a => a.status === 'interviewing').length || 4;
  const pendingCount = applications.filter(a => a.status === 'pending').length || 9;
  const declinedCount = applications.filter(a => a.status === 'declined').length || 2;

  // Conversion rate percentage
  const conversionRate = totalAppsCount > 0 
    ? Math.round((hiredCount / totalAppsCount) * 1000) / 10 
    : 16.6;

  // Funnel stage data representation
  const funnelData = [
    { name: '1. Submitted Proposals', count: totalAppsCount + 10, fill: COLORS.purple },
    { name: '2. Viewed by Clients', count: totalAppsCount + 4, fill: COLORS.cyan },
    { name: '3. Selected for Interviews', count: interviewingCount + hiredCount + 4, fill: COLORS.amber },
    { name: '4. Secured Contracts', count: hiredCount + 2, fill: COLORS.green }
  ];

  const pieData = [
    { name: 'Hired / Completed', value: hiredCount + 2 },
    { name: 'Interviewing', value: interviewingCount + 1 },
    { name: 'Under Review', value: pendingCount },
    { name: 'Declined / Closed', value: declinedCount + 1 }
  ];

  // --- Skill Growth Computations ---
  // Core AI domain skills mapping. Boost scores slightly if user has associated expertBadges.
  const hasBadge = (badgeName: string) => {
    return user?.expertBadges?.some(b => b.toLowerCase().includes(badgeName.toLowerCase())) || false;
  };

  const skillRadarData = [
    { subject: 'Prompt Chaining', score: hasBadge('Prompt') || hasBadge('Generative') ? 98 : 88, fullMark: 100 },
    { subject: 'LLM Fine-Tuning', score: hasBadge('Fine-Tuning') || hasBadge('Tuning') || hasBadge('NLP') ? 95 : 78, fullMark: 100 },
    { subject: 'Agentic Workflows', score: hasBadge('Agentic') || hasBadge('Systems') ? 94 : 82, fullMark: 100 },
    { subject: 'CUDA / Deep Learning', score: hasBadge('Inference') || hasBadge('CUDA') ? 90 : 70, fullMark: 100 },
    { subject: 'AI Weights Security', score: hasBadge('Security') || hasBadge('Auditor') ? 92 : 65, fullMark: 100 },
  ];

  // Available Assessments on the platform
  const assessmentList = [
    { id: 'gen-ai', name: 'Generative AI & Prompt Engineering', badge: 'Generative AI Expert', color: 'text-cyan-400', earned: hasBadge('Prompt') || hasBadge('Generative') },
    { id: 'nlp-llm', name: 'NLP & LLM Fine-Tuning', badge: 'LLM Fine-Tuning Expert', color: 'text-amber-400', earned: hasBadge('Fine-Tuning') || hasBadge('Tuning') || hasBadge('NLP') },
    { id: 'sec-ops', name: 'Smart Contract & AI Security Audit', badge: 'Certified AI Security Auditor', color: 'text-rose-450', earned: hasBadge('Security') || hasBadge('Auditor') },
  ];

  return (
    <div className="space-y-6" id="freelancer-analytics-dashboard">
      {/* Dashboard Section Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-neon-green" /> Professional Telemetry & Analytics Dashboard
          </h3>
          <p className="text-xs text-white/50 font-mono mt-0.5">
            Monitor verified skill weights, proposal conversion ratios, cumulative earnings, and cryptographic escrow records.
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="py-2 px-3 bg-black hover:bg-white/5 border border-white/15 text-white font-mono text-[9px] uppercase tracking-wider transition flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Export Data Set
          </button>
        </div>
      </div>

      {/* Segmented Controller Tab Selector */}
      <div className="grid grid-cols-3 bg-white/[0.02] border border-white/10 p-1 rounded-none">
        <button
          onClick={() => setActiveSubTab('financials')}
          className={`py-3 px-2 text-[10px] font-bold font-mono uppercase tracking-widest transition-all duration-300 flex flex-col md:flex-row items-center justify-center gap-2 ${
            activeSubTab === 'financials' 
              ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green font-black shadow-[0_4px_12px_rgba(0,255,148,0.05)]' 
              : 'text-white/40 hover:text-white/80 hover:bg-white/[0.01]'
          }`}
        >
          <DollarSign className="w-4 h-4 shrink-0" />
          <span>Financial Insights</span>
        </button>

        <button
          onClick={() => setActiveSubTab('conversions')}
          className={`py-3 px-2 text-[10px] font-bold font-mono uppercase tracking-widest transition-all duration-300 flex flex-col md:flex-row items-center justify-center gap-2 ${
            activeSubTab === 'conversions' 
              ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green font-black shadow-[0_4px_12px_rgba(0,255,148,0.05)]' 
              : 'text-white/40 hover:text-white/80 hover:bg-white/[0.01]'
          }`}
        >
          <Target className="w-4 h-4 shrink-0" />
          <span>Funnel & Conversions</span>
        </button>

        <button
          onClick={() => setActiveSubTab('skills')}
          className={`py-3 px-2 text-[10px] font-bold font-mono uppercase tracking-widest transition-all duration-300 flex flex-col md:flex-row items-center justify-center gap-2 ${
            activeSubTab === 'skills' 
              ? 'bg-neon-green/10 text-neon-green border-b-2 border-neon-green font-black shadow-[0_4px_12px_rgba(0,255,148,0.05)]' 
              : 'text-white/40 hover:text-white/80 hover:bg-white/[0.01]'
          }`}
        >
          <Award className="w-4 h-4 shrink-0" />
          <span>Skill & Badge Growth</span>
        </button>
      </div>

      {/* ==================== TAB 1: FINANCIALS ==================== */}
      {activeSubTab === 'financials' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Metrics Panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="earnings-top-metrics">
            <div className="bg-black p-5 rounded-[24px] border border-white/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 bg-neon-green/5 rounded-full blur-2xl group-hover:scale-125 transition"></div>
              <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Net Earnings (All-time)</span>
              <h4 className="text-3xl font-black font-mono text-white mt-2">${allTimeEarnings.toLocaleString()}</h4>
              <span className="text-[9px] font-mono text-neon-green block mt-1.5 flex items-center gap-1">
                <Activity className="w-3 h-3 text-neon-green" /> +28% growth over prior quarter
              </span>
            </div>

            <div className="bg-black p-5 rounded-[24px] border border-white/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 bg-cyan/5 rounded-full blur-2xl group-hover:scale-125 transition"></div>
              <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Milestones in Active Escrow</span>
              <h4 className="text-3xl font-black font-mono text-neon-green mt-2">${activeEscrowTotal.toLocaleString()}</h4>
              <span className="text-[9px] font-mono text-white/45 block mt-1.5 flex items-center gap-1">
                <Clock className="w-3 h-3 text-white/45" /> Across {contracts.filter(c => c.status === 'active').length || 2} active pipeline contracts
              </span>
            </div>

            <div className="bg-black p-5 rounded-[24px] border border-white/10 flex items-center justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-8 -mt-8 w-24 h-24 bg-purple/5 rounded-full blur-2xl group-hover:scale-125 transition"></div>
              <div>
                <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Current Invoiced Rate</span>
                <h4 className="text-3xl font-black font-mono text-white mt-2">${hourlyRate}/hr</h4>
                <span className="text-[9px] font-mono text-white/45 block mt-1.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-neon-green" /> Elite AI specialist tier ranking
                </span>
              </div>
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 text-neon-green flex items-center justify-center font-bold text-xs shrink-0 z-10 shadow-inner">
                A+
              </div>
            </div>
          </div>

          {/* Cumulative Financial Trend Area Chart */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-4 pb-3 border-b border-white/5">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-neon-green" /> Cumulative Month-on-Month Revenue Streams
              </h4>
              <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-none text-[9px] font-mono font-bold uppercase tracking-wider">
                <button 
                  onClick={() => setFinancialTimeframe('all')} 
                  className={`px-2.5 py-1 transition ${financialTimeframe === 'all' ? 'bg-neon-green text-black' : 'text-white/50 hover:text-white'}`}
                >
                  All-Time
                </button>
                <button 
                  onClick={() => setFinancialTimeframe('6m')} 
                  className={`px-2.5 py-1 transition ${financialTimeframe === '6m' ? 'bg-neon-green text-black' : 'text-white/50 hover:text-white'}`}
                >
                  6 Months
                </button>
                <button 
                  onClick={() => setFinancialTimeframe('30d')} 
                  className={`px-2.5 py-1 transition ${financialTimeframe === '30d' ? 'bg-neon-green text-black' : 'text-white/50 hover:text-white'}`}
                >
                  30 Days
                </button>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart 
                  data={financialTimeframe === '30d' ? mockEarningsTrend.slice(-2) : mockEarningsTrend} 
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorEarning" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.green} stopOpacity={0.25}/>
                      <stop offset="95%" stopColor={COLORS.green} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.cyan} stopOpacity={0.15}/>
                      <stop offset="95%" stopColor={COLORS.cyan} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} unit="$" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#05070E', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                    labelStyle={{ color: COLORS.green, fontFamily: 'monospace', fontWeight: 'bold' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend 
                    wrapperStyle={{ paddingTop: 10, fontSize: '10px', fontFamily: 'monospace', textTransform: 'uppercase' }}
                  />
                  <Area type="monotone" name="Net Realized Revenue ($)" dataKey="amount" stroke={COLORS.green} strokeWidth={2.5} fillOpacity={1} fill="url(#colorEarning)" />
                  <Area type="monotone" name="Projected Milestone Streams ($)" dataKey="projected" stroke={COLORS.cyan} strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorProjected)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
              <Layers className="w-4 h-4 text-neon-green" /> Crypto-Escrow Committed Transactions Log
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[11px] text-white/80 border-collapse min-w-[650px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="py-2.5 text-white/40 font-bold uppercase">TX ID</th>
                    <th className="py-2.5 text-white/40 font-bold uppercase">Contract Project</th>
                    <th className="py-2.5 text-white/40 font-bold uppercase">Client Node</th>
                    <th className="py-2.5 text-white/40 font-bold uppercase">Settlement Date</th>
                    <th className="py-2.5 text-white/40 font-bold uppercase">Settlement Network</th>
                    <th className="py-2.5 text-white/40 font-bold uppercase text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {mockLedger.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/[0.01] transition">
                      <td className="py-3 text-neon-green font-bold">{tx.id}</td>
                      <td className="py-3 text-white uppercase font-bold">{tx.contract}</td>
                      <td className="py-3">{tx.client}</td>
                      <td className="py-3 text-white/50">{tx.date}</td>
                      <td className="py-3 text-white/50">{tx.paymentType}</td>
                      <td className="py-3 text-right text-neon-green font-bold">+${tx.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                  {contracts.filter(c => c.status === 'completed').map((c) => (
                    <tr key={c.id} className="hover:bg-white/[0.01] transition">
                      <td className="py-3 text-cyan font-bold">tx-{c.id.substring(0, 4)}</td>
                      <td className="py-3 text-white uppercase font-bold">{c.jobTitle}</td>
                      <td className="py-3">{c.clientName}</td>
                      <td className="py-3 text-white/50">{c.createdDate}</td>
                      <td className="py-3 text-white/50">USDC-Arbitrum (Live)</td>
                      <td className="py-3 text-right text-neon-green font-bold">+${c.budget.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: CONVERSIONS ==================== */}
      {activeSubTab === 'conversions' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Key Metrics row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-black p-5 rounded-[24px] border border-white/10 relative overflow-hidden flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Proposal Conversion Rate</span>
                <h4 className="text-3xl font-black font-mono text-neon-green mt-2">{conversionRate}%</h4>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5">
                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-neon-green h-full" style={{ width: `${conversionRate}%` }}></div>
                </div>
                <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest block mt-2">Platform Average: 5.2% (Top 1% Rank)</span>
              </div>
            </div>

            <div className="bg-black p-5 rounded-[24px] border border-white/10 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Proposal Response Rate</span>
                <h4 className="text-3xl font-black font-mono text-white mt-2">92%</h4>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 space-y-1">
                <span className="text-[9px] font-mono text-white/40 uppercase block">Clients typically reply in 4.2 hours</span>
                <span className="text-[8px] font-mono text-neon-green uppercase tracking-widest block font-bold">✓ Response priority score is optimized</span>
              </div>
            </div>

            <div className="bg-black p-5 rounded-[24px] border border-white/10 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Interview Prep Success</span>
                <h4 className="text-3xl font-black font-mono text-white mt-2">44.4%</h4>
              </div>
              <div className="mt-4 pt-4 border-t border-white/5 space-y-1">
                <span className="text-[9px] font-mono text-white/40 uppercase block">{interviewingCount} currently active client technical streams</span>
                <span className="text-[8px] font-mono text-purple uppercase tracking-widest block font-bold">High performance on technical reviews</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Horizontal Funnel Progress Chart */}
            <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-neon-green" /> Proposal Conversion Funnel
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={funnelData}
                    margin={{ top: 10, right: 20, left: 30, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={9} tickLine={false} width={100} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#05070E', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontFamily: 'monospace', fontSize: '11px' }}
                      labelStyle={{ display: 'none' }}
                    />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      {funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[9px] font-mono text-white/40 uppercase tracking-widest text-center">
                Visualizes application conversion efficiency from initial submission through contracting.
              </p>
            </div>

            {/* Application status pie breakdown */}
            <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-neon-green" /> Active Bid Status Distribution
              </h4>
              <div className="h-64 w-full flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#05070E', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontFamily: 'monospace', fontSize: '11px' }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace', textTransform: 'uppercase' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Center total readout */}
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="text-[9px] font-mono text-white/40 uppercase">Total Bids</span>
                  <span className="text-xl font-black font-mono text-white">{totalAppsCount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 3: SKILLS ==================== */}
      {activeSubTab === 'skills' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Top Info Header */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Competency Radar chart of AI Domains */}
            <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-neon-green" /> Verified AI Expert Competency Domain Strength
              </h4>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={skillRadarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" stroke="rgba(255,255,255,0.5)" fontSize={9} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.2)" fontSize={8} />
                    <Radar 
                      name={user?.name || 'Your Competency'} 
                      dataKey="score" 
                      stroke={COLORS.green} 
                      fill={COLORS.green} 
                      fillOpacity={0.25} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#05070E', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontFamily: 'monospace', fontSize: '11px' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[9px] font-mono text-white/40 uppercase tracking-widest text-center">
                Skill weight distribution representing computational testing and performance evaluations.
              </p>
            </div>

            {/* Skill index growth timeline */}
            <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
                <Activity className="w-4 h-4 text-neon-green" /> Technical Skill index growth timeline
              </h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockEarningsTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} tickLine={false} domain={[50, 100]} unit="%" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#05070E', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '12px' }}
                      labelStyle={{ color: COLORS.green, fontFamily: 'monospace', fontWeight: 'bold' }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Legend 
                      wrapperStyle={{ paddingTop: 10, fontSize: '10px', fontFamily: 'monospace', textTransform: 'uppercase' }}
                    />
                    <Line 
                      type="monotone" 
                      name="Overall Skill Mastery Index (%)" 
                      dataKey="skillIndex" 
                      stroke={COLORS.green} 
                      strokeWidth={3} 
                      activeDot={{ r: 8 }} 
                      dot={{ strokeWidth: 2, r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      name="Assessment Preparation Hours" 
                      dataKey="prepHours" 
                      stroke={COLORS.cyan} 
                      strokeWidth={1.5} 
                      strokeDasharray="3 3"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[9px] font-mono text-white/40 uppercase tracking-widest text-center">
                Growth driven by completing quizzes and earning technical expert badges.
              </p>
            </div>
          </div>

          {/* Badges and certificates status progress */}
          <div className="bg-black border border-white/10 p-6 rounded-[24px] space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-white/5">
              <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/50 uppercase flex items-center gap-2">
                <Award className="w-4 h-4 text-neon-green" /> Verified Expert Badge Roadmap
              </h4>
              <span className="text-[9px] font-mono text-white/40 uppercase">Earned: {user?.expertBadges?.length || 0} / 3 Credentials</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {assessmentList.map((cred) => (
                <div key={cred.id} className="p-4 bg-white/[0.01] border border-white/5 hover:border-white/15 transition rounded-xl flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-start gap-1">
                      <span className="text-[10px] font-black text-white uppercase leading-tight">{cred.name}</span>
                      <Shield className={`w-4 h-4 shrink-0 ${cred.earned ? 'text-neon-green' : 'text-white/20'}`} />
                    </div>
                    <span className="text-[8px] font-mono uppercase text-white/45 tracking-widest block font-bold">{cred.badge}</span>
                  </div>

                  <div className="pt-2">
                    {cred.earned ? (
                      <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase text-neon-green bg-neon-green/5 border border-neon-green/10 p-2 justify-center rounded-[8px]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-neon-green shrink-0 animate-pulse" />
                        <span>Credential active</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          if (onNavigateTab) {
                            onNavigateTab('assessments');
                          }
                        }}
                        className="w-full py-2 px-3 bg-black hover:bg-white/5 border border-white/15 hover:border-neon-green text-white hover:text-neon-green text-[9px] font-mono uppercase tracking-wider transition text-center rounded-[8px] cursor-pointer"
                      >
                        Launch Assessment
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
