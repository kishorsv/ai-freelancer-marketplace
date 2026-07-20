import React, { useState } from 'react';
import { Wallet, Shield, Layers, Plus, ArrowDownLeft, ArrowUpRight, Copy, Check } from 'lucide-react';

export function FreelancerWallet() {
  const [address, setAddress] = useState('0x71C35...F529F95A');
  const [copied, setCopied] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);

  const [balances, setBalances] = useState([
    { token: 'USDC', network: 'Arbitrum One', amount: 24500.0, usdVal: 24500.0, icon: '$' },
    { token: 'ETH', network: 'Ethereum Mainnet', amount: 3.42, usdVal: 10450.0, icon: 'Ξ' },
    { token: 'SOL', network: 'Solana Network', amount: 48.9, usdVal: 7120.0, icon: '◎' },
  ]);

  const handleCopy = () => {
    setCopied(true);
    navigator.clipboard.writeText('0x71C3544B947D79C6D6FCC2E3A31CBF529F95A');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConnectWallet = () => {
    if (isConnected) {
      setIsConnected(false);
      return;
    }
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      setIsConnected(true);
    }, 1500);
  };

  return (
    <div className="space-y-6" id="freelancer-wallet-panel">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4 pb-4 border-b border-white/10">
        <div>
          <h3 className="text-sm font-black text-white uppercase tracking-tight">Smart Escrow Wallet</h3>
          <p className="text-xs text-white/50 font-mono mt-0.5">Secure payment channels connected directly to blockchain smart escrows.</p>
        </div>
        <button
          onClick={handleConnectWallet}
          disabled={isConnecting}
          className={`py-2.5 px-4 rounded-[16px] font-bold text-[10px] uppercase tracking-widest transition flex items-center gap-2 ${
            isConnecting ? 'bg-white/10 text-white/30 cursor-wait' :
            isConnected ? 'bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400' :
            'bg-neon-green hover:bg-emerald-400 text-black shadow-[0_4px_14px_rgba(0,255,148,0.2)]'
          }`}
        >
          {isConnecting ? 'Establishing Connection...' : isConnected ? 'Disconnect Web3 Node' : 'Synchronize Web3 Wallet'}
        </button>
      </div>

      {/* Grid: Wallet Cards & Transaction nodes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Card with Address and overall balance */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-5 h-fit relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 bg-neon-green/5 rounded-full blur-2xl pointer-events-none"></div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono text-white/40 block uppercase tracking-widest font-bold">Total Vault Balance</span>
            <h4 className="text-3xl font-black font-mono text-white">$42,070.00</h4>
            <span className="text-[9px] font-mono text-neon-green block">✓ Collateral fully backed by Smart Escrows</span>
          </div>

          {/* Cryptographic Address Row */}
          <div className="p-3 bg-[#050505] border border-white/10 rounded-[16px] flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono text-white/35 uppercase">Recipient Address</span>
              <p className="text-xs font-mono font-bold text-white uppercase">{address}</p>
            </div>
            <button
              onClick={handleCopy}
              className="p-2 bg-white/5 hover:bg-white/10 rounded-[10px] border border-white/10 text-neon-green transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-neon-green" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="pt-3 border-t border-white/5 flex gap-2">
            <div className="flex-1 p-3 bg-white/[0.01] border border-white/5 rounded-[16px] text-center">
              <span className="text-[8px] font-mono text-white/40 block uppercase">Escrow Channels</span>
              <span className="text-base font-mono font-bold text-white mt-0.5 block">2 Active</span>
            </div>
            <div className="flex-1 p-3 bg-white/[0.01] border border-white/5 rounded-[16px] text-center">
              <span className="text-[8px] font-mono text-white/40 block uppercase">Direct Withdraw</span>
              <span className="text-base font-mono font-bold text-neon-green mt-0.5 block">Enabled</span>
            </div>
          </div>
        </div>

        {/* Right Columns: Asset breakdown lists */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Cryptographic Token Reserves
            </h4>

            <div className="divide-y divide-white/5">
              {balances.map((bal) => (
                <div key={bal.token} className="py-3.5 flex justify-between items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-[10px] bg-white/5 text-neon-green font-mono font-black flex items-center justify-center border border-white/10">
                      {bal.icon}
                    </div>
                    <div>
                      <h5 className="text-xs font-mono font-bold text-white">{bal.token}</h5>
                      <span className="text-[9px] font-mono text-white/40 block">{bal.network}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-white block">{bal.amount.toLocaleString()} {bal.token}</span>
                    <span className="text-[9px] font-mono text-neon-green block">${bal.usdVal.toLocaleString()} USD</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security details block */}
          <div className="p-4 bg-neon-green/5 border border-neon-green/10 rounded-[24px] flex items-start gap-3">
            <Shield className="w-5 h-5 text-neon-green shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neon-green uppercase tracking-widest font-bold">Secure Escrow Protection Protocols</span>
              <p className="text-[11px] font-mono text-white/70 leading-relaxed">
                All client funds are cryptographically locked in secure, multi-signature escrow contracts during contract terms. Milestone release triggers require direct client authentication or automated proctored benchmarks verification, shielding both nodes against protocol failure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
