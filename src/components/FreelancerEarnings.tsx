import React from 'react';
import { DollarSign, TrendingUp, Download, FileText, Layers, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const mockEarningsTrend = [
  { month: 'Jan', amount: 12000, gigs: 2 },
  { month: 'Feb', amount: 18500, gigs: 3 },
  { month: 'Mar', amount: 24000, gigs: 4 },
  { month: 'Apr', amount: 22000, gigs: 3 },
  { month: 'May', amount: 31000, gigs: 5 },
  { month: 'Jun', amount: 45000, gigs: 6 },
];

const mockLedger = [
  { id: 'tx-1092', contract: 'LLaMA-3 Swarm Routing Alignment', client: 'Aperture Systems', amount: 4500, status: 'Released', date: '2026-06-12', paymentType: 'USDC-Arbitrum' },
  { id: 'tx-1081', contract: 'Triton Kernel custom parser', client: 'LexisAI Solutions', amount: 3500, status: 'Released', date: '2026-05-24', paymentType: 'USD Bank Wire' },
  { id: 'tx-1070', contract: 'Fine-tune LLaMA-3.1-70B on Legal', client: 'Autonomous Systems Inc', amount: 8000, status: 'Released', date: '2026-05-02', paymentType: 'USDC-Arbitrum' },
  { id: 'tx-1065', contract: 'Medical QA Agent fine-tuning', client: 'OmniDoc Corp', amount: 6000, status: 'Released', date: '2026-04-18', paymentType: 'USD Bank Wire' },
];

export function FreelancerEarnings() {
  const handleExportCSV = () => {
    alert('Generating financial earnings statements. Downloading CSV spreadsheet...');
  };

  return (
    <div className="space-y-6" id="freelancer-earnings-panel">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-tight">Earnings & Revenue Ledger</h3>
          <p className="text-xs text-white/50 font-mono mt-0.5 font-bold">Monitor cryptographic escrows, milestone releases, and tax telemetry parameters.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="py-2.5 px-4 bg-neon-green hover:bg-emerald-400 text-black font-bold text-[10px] rounded-[16px] uppercase tracking-widest transition flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export Ledger CSV
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="earnings-top-metrics">
        <div className="bg-black p-5 rounded-[24px] border border-white/10">
          <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Net Earnings (All-time)</span>
          <h4 className="text-2xl font-black font-mono text-white mt-1.5">$151,500</h4>
          <span className="text-[9px] font-mono text-neon-green block mt-1">+24% over prior quarter</span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10">
          <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">This Month Revenue</span>
          <h4 className="text-2xl font-black font-mono text-neon-green mt-1.5">$45,000</h4>
          <span className="text-[9px] font-mono text-white/45 block mt-1">across 6 completed milestones</span>
        </div>

        <div className="bg-black p-5 rounded-[24px] border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Invoiced Rate average</span>
            <h4 className="text-2xl font-black font-mono text-white mt-1.5">$185/hr</h4>
            <span className="text-[9px] font-mono text-white/45 block mt-1">Elite specialist tier rating</span>
          </div>
          <div className="w-10 h-10 rounded-[14px] bg-white/5 border border-white/10 text-neon-green flex items-center justify-center font-bold text-xs">
            A+
          </div>
        </div>
      </div>

      {/* Financial Area Chart */}
      <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
        <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
          Cumulative Month-on-Month Revenue Streams
        </h4>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockEarningsTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorEarning" x1="0" y1="0" x2="0" y2="1">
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
              <Area type="monotone" dataKey="amount" stroke="#00FF94" strokeWidth={2} fillOpacity={1} fill="url(#colorEarning)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
        <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
          Committed Transactions Log
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px] text-white/80 border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-2.5 text-white/40 font-bold uppercase">TX ID</th>
                <th className="py-2.5 text-white/40 font-bold uppercase">Contract Project</th>
                <th className="py-2.5 text-white/40 font-bold uppercase">Client Node</th>
                <th className="py-2.5 text-white/40 font-bold uppercase">Released Date</th>
                <th className="py-2.5 text-white/40 font-bold uppercase">Network</th>
                <th className="py-2.5 text-white/40 font-bold uppercase text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {mockLedger.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-3 text-neon-green font-bold">{tx.id}</td>
                  <td className="py-3 text-white uppercase font-bold">{tx.contract}</td>
                  <td className="py-3">{tx.client}</td>
                  <td className="py-3 text-white/50">{tx.date}</td>
                  <td className="py-3 text-white/50">{tx.paymentType}</td>
                  <td className="py-3 text-right text-neon-green font-bold">+${tx.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
