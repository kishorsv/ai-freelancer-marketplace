import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, ShieldAlert, Cpu, Landmark, CircleDot, MapPin, RefreshCw, Landmark as BankIcon } from 'lucide-react';

export function FreelancerWithdraw() {
  const [amount, setAmount] = useState('5000');
  const [method, setMethod] = useState<'crypto' | 'bank' | 'paypal'>('bank');
  const [cryptoAddress, setCryptoAddress] = useState('0x71C3544B947D79C6D6FCC2E3A31CBF529F95A');
  const [bankName, setBankName] = useState('Chase Bank Corp');
  const [accountNum, setAccountNum] = useState('******8901');

  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(0);

  // Maps Grounding search state
  const [userCity, setUserCity] = useState('New York');
  const [isLoadingLocs, setIsLoadingLocs] = useState(false);
  const [settlementData, setSettlementData] = useState<any>(null);
  const [locError, setLocError] = useState('');

  const maxWithdraw = 24500; // max USDC

  const steps = [
    'Validating wallet cryptographic keys & security tokens...',
    'De-allocating funds from secure Arbitrum contract ledger...',
    'Interfacing with routing clearinghouse gates...',
    'Transfer completed successfully! System receipt committed.'
  ];

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0 || val > maxWithdraw) {
      alert('Invalid withdrawal volume. Please comply with available balances limits.');
      return;
    }

    setIsProcessing(true);
    setProcessStep(0);

    // Beautiful step progression
    const timer1 = setTimeout(() => {
      setProcessStep(1);
      const timer2 = setTimeout(() => {
        setProcessStep(2);
        const timer3 = setTimeout(() => {
          setProcessStep(3);
          const timer4 = setTimeout(() => {
            setIsProcessing(false);
            setProcessStep(0);
            alert(`Withdrawal of $${val.toLocaleString()} has been fully cleared & deposited!`);
          }, 1500);
        }, 1200);
      }, 1200);
    }, 1200);
  };

  const handleLocatePoints = async () => {
    setIsLoadingLocs(true);
    setLocError('');
    try {
      const res = await fetch('/api/locate-settlement-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userCityOrPostal: userCity, withdrawalType: method })
      });
      const data = await res.json();
      if (data.error) {
        setLocError(data.error);
      } else {
        setSettlementData(data);
      }
    } catch (err: any) {
      setLocError(err.message || 'Failed to sync with local mapping registers.');
    } finally {
      setIsLoadingLocs(false);
    }
  };

  return (
    <div className="space-y-6" id="freelancer-withdraw-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">Withdrawal Hub</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5 font-bold">Transfer cleared balances out of secure smart escrow pipelines to external destinations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: input form */}
        <div className="lg:col-span-2 bg-black border border-white/10 p-6 md:p-8 rounded-[24px] relative">
          {isProcessing && (
            <div className="absolute inset-0 bg-black/95 backdrop-blur-md z-20 flex flex-col items-center justify-center p-6 text-center rounded-[24px]">
              <div className="w-16 h-16 relative flex items-center justify-center mb-6">
                <div className="w-full h-full rounded-full border-2 border-neon-green/20 border-t-neon-green animate-spin absolute"></div>
                <Cpu className="w-6 h-6 text-neon-green animate-pulse" />
              </div>

              <h4 className="text-sm font-mono font-bold text-white uppercase tracking-widest">Clearing Ledger Funds</h4>
              
              {/* Stepper progress representation */}
              <div className="space-y-3.5 mt-6 w-full max-w-sm">
                {steps.map((text, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-left text-xs font-mono">
                    <CircleDot className={`w-4 h-4 shrink-0 mt-0.5 ${
                      idx < processStep ? 'text-neon-green fill-neon-green/20' :
                      idx === processStep ? 'text-neon-green animate-pulse' : 'text-white/20'
                    }`} />
                    <span className={idx === processStep ? 'text-neon-green font-bold' : idx < processStep ? 'text-white/80' : 'text-white/30'}>
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-4 border-b border-white/5 mb-6">
            Configure Withdrawal Request
          </h4>

          <form onSubmit={handleWithdraw} className="space-y-5">
            {/* Balance limit indicator */}
            <div className="flex justify-between items-center text-xs font-mono pb-2">
              <span className="text-white/45">Available Reserves Vault:</span>
              <span className="text-neon-green font-bold">${maxWithdraw.toLocaleString()} USDC</span>
            </div>

            {/* Amount input */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Withdrawal Volume ($ USD)</label>
              <div className="flex rounded-[16px] bg-[#050505] border border-white/10 focus-within:border-neon-green transition">
                <span className="bg-white/5 px-4 py-3 text-xs font-mono text-neon-green border-r border-white/10 flex items-center">$</span>
                <input
                  type="number"
                  required
                  min="100"
                  max={maxWithdraw}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => setAmount(String(maxWithdraw))}
                  className="bg-white/5 hover:bg-white/10 px-4 py-3 text-[10px] font-mono font-bold uppercase text-neon-green border-l border-white/10 rounded-r-[16px]"
                >
                  Max Balance
                </button>
              </div>
            </div>

            {/* Method Choice */}
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Destination Routing Gateway</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('crypto')}
                  className={`p-4 rounded-[16px] text-xs font-mono font-bold uppercase tracking-wider text-left border transition flex flex-col justify-between h-24 ${
                    method === 'crypto' ? 'bg-neon-green/10 border-neon-green text-neon-green' : 'bg-[#050505] border-white/10 text-white/45 hover:text-white'
                  }`}
                >
                  <span>USDC Wallet</span>
                  <span className="text-[9px] text-white/40 block normal-case font-normal">Fast, 2-minute ledger sync</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('bank')}
                  className={`p-4 rounded-[16px] text-xs font-mono font-bold uppercase tracking-wider text-left border transition flex flex-col justify-between h-24 ${
                    method === 'bank' ? 'bg-neon-green/10 border-neon-green text-neon-green' : 'bg-[#050505] border-white/10 text-white/45 hover:text-white'
                  }`}
                >
                  <span>Direct Bank Wire</span>
                  <span className="text-[9px] text-white/40 block normal-case font-normal">ACH clearing, 1-2 work days</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMethod('paypal')}
                  className={`p-4 rounded-[16px] text-xs font-mono font-bold uppercase tracking-wider text-left border transition flex flex-col justify-between h-24 ${
                    method === 'paypal' ? 'bg-neon-green/10 border-neon-green text-neon-green' : 'bg-[#050505] border-white/10 text-white/45 hover:text-white'
                  }`}
                >
                  <span>PayPal Gate</span>
                  <span className="text-[9px] text-white/40 block normal-case font-normal">Biometric payout link</span>
                </button>
              </div>
            </div>

            {/* Conditional Sub-fields */}
            {method === 'crypto' && (
              <div>
                <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Destination Arbitrum Wallet Address</label>
                <input
                  type="text"
                  required
                  value={cryptoAddress}
                  onChange={(e) => setCryptoAddress(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
                />
              </div>
            )}

            {method === 'bank' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Bank Institution Name</label>
                  <input
                    type="text"
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Account Number</label>
                  <input
                    type="text"
                    required
                    value={accountNum}
                    onChange={(e) => setAccountNum(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-[16px] bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition duration-300 flex items-center justify-center gap-2"
            >
              Initiate Withdrawal Cleared Channel <ArrowUpRight className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right column: rules & telemetry info */}
        <div className="space-y-4">
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5">
              Withdrawal Threshold Limits
            </h4>
            <div className="space-y-3 text-[11px] font-mono text-white/70">
              <div className="flex justify-between">
                <span>Daily Payout Limit:</span>
                <span className="text-white">$50,000.00 USD</span>
              </div>
              <div className="flex justify-between">
                <span>Minimum Withdrawal:</span>
                <span className="text-white">$100.00 USD</span>
              </div>
              <div className="flex justify-between">
                <span>System Clearing Fee:</span>
                <span className="text-neon-green font-bold">0.00% (Enterprise Subsidy)</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-[24px] flex items-start gap-3 text-rose-400">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1 font-mono">
              <span className="text-[10px] uppercase tracking-widest font-bold block">Tax Registry Regulation</span>
              <p className="text-[10px] text-rose-400/80 leading-relaxed">
                Withdrawals exceeding $10,000.00 within a single solar week trigger automatic W9/W8-BEN verification prompts to maintain IRS/OECD compliance. Keep profiles updated to prevent ledger locks.
              </p>
            </div>
          </div>

          {/* Maps Grounding Section */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-neon-green uppercase pb-2 border-b border-white/5 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-neon-green" /> Regional Settlement Points
            </h4>
            <p className="text-[10px] font-mono text-white/50 leading-relaxed uppercase">
              Locate physical regional bank branches or local ATM teller networks using real-time Google Maps Grounding.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-[8px] font-mono uppercase tracking-widest text-white/40 mb-1">Your City / Postal Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={userCity}
                    onChange={(e) => setUserCity(e.target.value)}
                    placeholder="e.g. New York, NY"
                    className="flex-1 bg-[#050505] border border-white/10 rounded-[12px] px-3 py-2 text-xs text-white outline-none focus:border-neon-green font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleLocatePoints}
                    disabled={isLoadingLocs}
                    className="px-3 bg-neon-green text-black hover:bg-emerald-400 rounded-[12px] flex items-center justify-center transition active:scale-95 disabled:opacity-50"
                  >
                    {isLoadingLocs ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {locError && (
                <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-[12px] text-rose-400 font-mono text-[9px] uppercase tracking-wide">
                  {locError}
                </div>
              )}

              {settlementData && (
                <div className="space-y-3 pt-2">
                  <div className="text-[9px] font-mono uppercase text-white/60">
                    Settlements found near: <span className="text-neon-green font-bold">{settlementData.cityInput}</span>
                  </div>

                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {settlementData.settlementPoints?.map((pt: any, idx: number) => (
                      <div key={idx} className="p-3 bg-white/[0.02] border border-white/10 rounded-[16px] space-y-1.5 hover:border-white/20 transition-all">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-white">
                          <BankIcon className="w-3.5 h-3.5 text-neon-green" />
                          <span className="truncate">{pt.name}</span>
                        </div>
                        <div className="text-[10px] font-mono text-white/50 flex items-start gap-1">
                          <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-white/30" />
                          <span className="truncate">{pt.address}</span>
                        </div>
                        <div className="flex justify-between items-center text-[8.5px] font-mono uppercase text-neon-green pt-1 border-t border-white/5">
                          <span>{pt.distance}</span>
                          <span className="bg-neon-green/10 px-1.5 py-0.5 rounded text-neon-green font-bold text-[7.5px]">{pt.status}</span>
                        </div>
                        {pt.routingCode && (
                          <div className="text-[7.5px] font-mono text-white/30 truncate mt-1">
                            {pt.routingCode}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {settlementData.settlementGroundingNotes && (
                    <div className="p-3 bg-neon-green/5 border border-neon-green/10 rounded-[16px] space-y-1 font-mono">
                      <span className="text-[8px] uppercase tracking-widest text-neon-green font-black block">Grounding Notes & Clearing Channels</span>
                      <p className="text-[8.5px] text-white/70 leading-relaxed">
                        {settlementData.settlementGroundingNotes}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
