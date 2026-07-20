import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CreditCard,
  ShieldAlert,
  ShieldCheck,
  Lock,
  CheckCircle,
  FileText,
  DollarSign,
  Percent,
  Wallet,
  ArrowRight,
  TrendingUp,
  MapPin,
  RefreshCw,
  Search,
  Check,
  AlertTriangle,
  Play,
  Award,
  Sparkles
} from 'lucide-react';

interface SettlementPoint {
  name: string;
  address: string;
  distance: string;
  status: string;
  routingCode: string;
}

interface ClientPaymentFlowProps {
  user: { name: string; email: string };
  contracts: any[];
  setContracts: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function ClientPaymentFlow({ user, contracts, setContracts }: ClientPaymentFlowProps) {
  // Step tracker
  const [currentStep, setCurrentStep] = useState<number>(0);
  
  // Simulation State
  const [amount, setAmount] = useState<number>(2500);
  const [fundingSource, setFundingSource] = useState<string>('Business Credit Card');
  const [clientName, setClientName] = useState<string>(user.name || 'Core Client Corp');
  const [freelancerName, setFreelancerName] = useState<string>('Alex Rivera (Senior AI Specialist)');
  const [projectTitle, setProjectTitle] = useState<string>('LLM Tuning & Agentic Deployment');
  const [clientIp, setClientIp] = useState<string>('184.22.109.43');
  const [countryCode, setCountryCode] = useState<string>('US');
  
  // Secure states & Verification Results
  const [loading, setLoading] = useState<boolean>(false);
  const [fraudVerdict, setFraudVerdict] = useState<{
    verdict: string;
    riskScore: number;
    indicators: string[];
    analysis: string;
  } | null>(null);

  const [commissionInfo, setCommissionInfo] = useState<{
    commissionPercentage: number;
    platformFee: number;
    freelancerNet: number;
    rationale: string;
  } | null>(null);

  const [userCity, setUserCity] = useState<string>('San Francisco, CA');
  const [withdrawalType, setWithdrawalType] = useState<'bank' | 'upi'>('bank');
  const [settlementData, setSettlementData] = useState<{
    cityInput: string;
    settlementPoints: SettlementPoint[];
    settlementGroundingNotes: string;
  } | null>(null);

  // Gateway Simulation Inputs
  const [cardNumber, setCardNumber] = useState<string>('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCvv, setCardCvv] = useState<string>('123');
  const [gatewayStatus, setGatewayStatus] = useState<'idle' | 'authorizing' | 'success'>('idle');

  // Milestone submissions
  const [milestoneId, setMilestoneId] = useState<string>('MS-902');
  const [milestoneTitle, setMilestoneTitle] = useState<string>('Deployment of Agent RAG Engine');
  const [deliverablesNotes, setDeliverablesNotes] = useState<string>('Successfully integrated ChromaDB vector indexing and set up standard semantic re-ranking with 95% evaluation compliance.');
  
  // Transaction hash generator
  const [txHash, setTxHash] = useState<string>('0x9a83f120e2a22ccda9e018a38b2d1847c8f936e788c0391d4e3e3bcfde94711');

  // Flow steps definition
  const steps = [
    { id: 0, label: 'Client Payment', desc: 'Funding escrow block' },
    { id: 1, label: 'Payment Gateway', desc: 'Secure payment authentication' },
    { id: 2, label: 'Fraud Detection', desc: 'AI-driven network risk check' },
    { id: 3, label: 'Escrow Wallet', desc: 'Locks capital in smart ledger' },
    { id: 4, label: 'Milestone Completed', desc: 'Artifacts & deliverables ready' },
    { id: 5, label: 'Client Approval', desc: 'Signature for fund release' },
    { id: 6, label: 'Commission Fee', desc: 'Dynamic platform cut check' },
    { id: 7, label: 'Freelancer Wallet', desc: 'Ledger distribution success' },
    { id: 8, label: 'Withdrawal Request', desc: 'Payout transmission trigger' },
    { id: 9, label: 'Bank / UPI Clearing', desc: 'Grounded settlement points' }
  ];

  // Call Server-Side API: Fraud Risk Evaluator
  const runFraudCheck = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/detect-payment-fraud', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentAmount: amount,
          fundingSource,
          clientName,
          freelancerName,
          projectTitle,
          clientIp,
          countryCode
        })
      });
      const data = await res.json();
      setFraudVerdict(data);
      // Advance step on success
      setCurrentStep(2);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Call Server-Side API: Platform Commission Rationale (Google Search Grounding)
  const runCommissionCalculator = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/calculate-commission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentAmount: amount,
          contractType: 'Fixed-Price Cryptographic Escrow',
          freelancerTier: 'Expert AI Specialist'
        })
      });
      const data = await res.json();
      setCommissionInfo(data);
      setCurrentStep(6);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Call Server-Side API: Settlement Points Locator (Google Maps Grounding)
  const runSettlementLocator = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/locate-settlement-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userCityOrPostal: userCity,
          withdrawalType
        })
      });
      const data = await res.json();
      setSettlementData(data);
      setCurrentStep(9);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Process manual gate simulation
  const handleGatewaySubmission = () => {
    setGatewayStatus('authorizing');
    setTimeout(() => {
      setGatewayStatus('success');
      setCurrentStep(1);
    }, 1200);
  };

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      const next = currentStep + 1;
      setCurrentStep(next);
      // Proactively trigger endpoint fetchers depending on step transitions
      if (next === 2 && !fraudVerdict) {
        runFraudCheck();
      } else if (next === 6 && !commissionInfo) {
        runCommissionCalculator();
      } else if (next === 9 && !settlementData) {
        runSettlementLocator();
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setGatewayStatus('idle');
    setFraudVerdict(null);
    setCommissionInfo(null);
    setSettlementData(null);
    setTxHash('0x' + Math.random().toString(16).substring(2, 66));
  };

  return (
    <div className="bg-black border border-white/10 p-6 md:p-8 space-y-8" id="payment-lifecycle-flow">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-neon-green bg-neon-green/10 px-2.5 py-1 border border-neon-green/30 rounded-none mb-2 inline-block">
            Verified Escrow Ledger
          </span>
          <h2 className="text-xl font-black text-white uppercase tracking-tight font-sans">
            Secure Escrow Payment & Release Lifecycle
          </h2>
          <p className="text-xs text-white/50 mt-1 max-w-2xl font-mono">
            Interactive visualization mapping transactions, AI security assessments, escrow holdings, and location-grounded cashouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="px-3 py-1.5 border border-white/20 hover:border-neon-green text-white hover:text-neon-green text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Ledger Simulation
          </button>
        </div>
      </div>

      {/* 10 Step Vertical & Horizontal Progress Tracker */}
      <div className="overflow-x-auto pb-4" id="ledger-stepper">
        <div className="flex items-start min-w-[1000px] gap-2 pt-2 relative">
          {steps.map((s, idx) => {
            const isCompleted = currentStep > idx;
            const isActive = currentStep === idx;
            
            return (
              <div key={s.id} className="flex-1 flex flex-col items-center text-center relative z-10">
                {/* Horizontal line bridge */}
                {idx < steps.length - 1 && (
                  <div className={`absolute top-4 left-1/2 w-full h-[1px] -z-10 ${
                    isCompleted ? 'bg-neon-green' : 'bg-white/10'
                  }`} />
                )}

                {/* Bubble node */}
                <button
                  onClick={() => setCurrentStep(idx)}
                  className={`w-9 h-9 rounded-none flex items-center justify-center font-mono font-black text-xs border transition-all ${
                    isActive 
                      ? 'bg-neon-green text-black border-neon-green shadow-[0_0_15px_rgba(57,255,20,0.4)] scale-110'
                      : isCompleted
                        ? 'bg-black text-neon-green border-neon-green'
                        : 'bg-[#080808] text-white/30 border-white/10 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : idx + 1}
                </button>

                {/* Labels */}
                <span className={`text-[9px] font-bold font-mono tracking-wide uppercase mt-2 block truncate w-24 ${
                  isActive ? 'text-neon-green' : isCompleted ? 'text-white/80' : 'text-white/40'
                }`}>
                  {s.label}
                </span>
                <span className="text-[7px] text-white/30 font-mono block mt-0.5 truncate w-24">
                  {s.desc}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Playground Section split into bento-style design */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive State Controls & API inputs */}
        <div className="lg:col-span-4 bg-[#080808] border border-white/10 p-5 space-y-5">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-xs font-black font-mono text-neon-green uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-neon-green animate-ping rounded-full inline-block" />
              Simulated Escrow Inputs
            </h3>
            <p className="text-[10px] text-white/40 font-mono mt-0.5">Parameters driving the AI analysis nodes.</p>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* Amount & Currency */}
            <div>
              <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Contract Milestone Value (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-white/40">$</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 pl-7 pr-3 text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Client Name */}
            <div>
              <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Payer Client Name</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 px-3 text-white focus:outline-none"
              />
            </div>

            {/* Freelancer Name */}
            <div>
              <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Payee Specialist</label>
              <input
                type="text"
                value={freelancerName}
                onChange={(e) => setFreelancerName(e.target.value)}
                className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 px-3 text-white focus:outline-none"
              />
            </div>

            {/* Project Title */}
            <div>
              <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Linked Gig/Project Title</label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 px-3 text-white focus:outline-none"
              />
            </div>

            {/* Simulated Geographic Location */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Payer IP</label>
                <input
                  type="text"
                  value={clientIp}
                  onChange={(e) => setClientIp(e.target.value)}
                  className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 px-2 text-white focus:outline-none text-[11px]"
                />
              </div>
              <div>
                <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Country ISO</label>
                <input
                  type="text"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 px-2 text-white focus:outline-none uppercase text-[11px]"
                />
              </div>
            </div>

            {/* Settlement Target */}
            <div>
              <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Withdrawal Hub (City/Postcode)</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-white/30" />
                <input
                  type="text"
                  value={userCity}
                  onChange={(e) => setUserCity(e.target.value)}
                  placeholder="E.g. Seattle, WA or Mumbai, IN"
                  className="w-full bg-black border border-white/10 focus:border-neon-green py-1.5 pl-8 pr-3 text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Settlement Channel */}
            <div>
              <label className="text-[9px] text-white/50 uppercase tracking-widest block mb-1">Clearance Network</label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => setWithdrawalType('bank')}
                  className={`py-1.5 font-bold uppercase tracking-wider text-[9px] border text-center transition ${
                    withdrawalType === 'bank'
                      ? 'bg-neon-green text-black border-neon-green'
                      : 'bg-black text-white/60 border-white/10 hover:border-white/30'
                  }`}
                >
                  Bank Account/ACH
                </button>
                <button
                  type="button"
                  onClick={() => setWithdrawalType('upi')}
                  className={`py-1.5 font-bold uppercase tracking-wider text-[9px] border text-center transition ${
                    withdrawalType === 'upi'
                      ? 'bg-neon-green text-black border-neon-green'
                      : 'bg-black text-white/60 border-white/10 hover:border-white/30'
                  }`}
                >
                  UPI Network
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Step Display & Execution Terminal */}
        <div className="lg:col-span-8 bg-[#040404] border border-white/10 p-6 flex flex-col justify-between">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* STEP CARD HEADER */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-neon-green/10 text-neon-green border border-neon-green/30 font-mono font-black flex items-center justify-center text-sm">
                    0{currentStep + 1}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-wider">
                      {steps[currentStep].label}
                    </h4>
                    <span className="text-[9px] text-white/40 font-mono block">
                      Phase {currentStep < 4 ? '1: Client Funding' : currentStep < 7 ? '2: Escrow Lock' : '3: Payout Settlement'}
                    </span>
                  </div>
                </div>
                
                {loading && (
                  <div className="flex items-center gap-2 text-neon-green font-mono text-[9px] animate-pulse">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    QUERYING GEMINI...
                  </div>
                )}
              </div>

              {/* STEP 1: CLIENT PAYMENT INITIATION */}
              {currentStep === 0 && (
                <div className="space-y-4 font-mono text-xs text-white/80">
                  <p className="leading-relaxed">
                    The Client initiates the escrow deposit to secure the specialist. Under late 2026 platform protocol, funding is secured in cryptographic staging before contracts are finalized.
                  </p>
                  
                  <div className="bg-white/[0.02] border border-white/10 p-4 space-y-3">
                    <h5 className="text-[10px] text-neon-green font-bold uppercase tracking-wider">Pending Transaction Overview</h5>
                    <div className="grid grid-cols-2 gap-y-2 text-[11px]">
                      <span className="text-white/40">Ledger Payer:</span>
                      <span className="text-white text-right font-black">{clientName}</span>
                      
                      <span className="text-white/40">Total Escrow Principal:</span>
                      <span className="text-neon-green text-right font-black">${amount}.00 USD</span>
                      
                      <span className="text-white/40">Release Trigger:</span>
                      <span className="text-white text-right">Milestone Approval Signature</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleNextStep}
                      className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                    >
                      Initialize Transfer
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: PAYMENT GATEWAY */}
              {currentStep === 1 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    Routing details through the secure credit card/cryptographic clearing house gateway. Let's authenticate the funding cards details.
                  </p>

                  <div className="bg-white/[0.02] border border-white/10 p-4 space-y-3 max-w-md mx-auto">
                    <h5 className="text-[10px] text-white/80 font-bold uppercase tracking-widest flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-neon-green" />
                      Payment Gateway Checkout
                    </h5>
                    
                    <div className="space-y-2 text-[11px]">
                      <div>
                        <label className="text-[8px] text-white/40 uppercase">Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full bg-black border border-white/10 py-1 px-2.5 text-white focus:outline-none focus:border-neon-green"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[8px] text-white/40 uppercase">Expiry Date</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full bg-black border border-white/10 py-1 px-2 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[8px] text-white/40 uppercase">CVV</label>
                          <input
                            type="password"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full bg-black border border-white/10 py-1 px-2 text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGatewaySubmission}
                      disabled={gatewayStatus === 'authorizing'}
                      className="w-full bg-neon-green text-black font-black text-[9px] uppercase tracking-widest py-2 hover:bg-white transition flex items-center justify-center gap-2"
                    >
                      {gatewayStatus === 'authorizing' ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          Verifying with Banking Network...
                        </>
                      ) : gatewayStatus === 'success' ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          Authenticated Successfully
                        </>
                      ) : (
                        `Authorize Payout ($${amount})`
                      )}
                    </button>
                  </div>

                  {gatewayStatus === 'success' && (
                    <div className="flex justify-end pt-2">
                      <button
                        onClick={handleNextStep}
                        className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                      >
                        Advance to Fraud Risk Node
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: FRAUD DETECTION (HIGH THINKING GEMINI-3.1-PRO-PREVIEW) */}
              {currentStep === 2 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    The platform triggers a Gemini 3.1 Pro compliance model utilizing its High Thinking Level to investigate proxy signals, transactional velocity checks, and geolocational mismatches.
                  </p>

                  {fraudVerdict ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Risk scorecard */}
                        <div className="border border-white/10 p-4 bg-white/[0.01] flex flex-col justify-between">
                          <div>
                            <span className="text-[8px] text-white/40 uppercase tracking-widest">Security Verdict</span>
                            <div className="flex items-center gap-2 mt-1">
                              {fraudVerdict.verdict === 'LOW_RISK' ? (
                                <ShieldCheck className="w-5 h-5 text-neon-green" />
                              ) : (
                                <ShieldAlert className="w-5 h-5 text-red-500" />
                              )}
                              <span className={`text-base font-black ${
                                fraudVerdict.verdict === 'LOW_RISK' ? 'text-neon-green' : 'text-red-500'
                              }`}>
                                {fraudVerdict.verdict}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4">
                            <span className="text-[8px] text-white/40 uppercase tracking-widest">Confidence Score Index</span>
                            <div className="flex items-center gap-3 mt-1">
                              <div className="flex-1 bg-white/10 h-2">
                                <div 
                                  className={`h-full ${fraudVerdict.riskScore > 40 ? 'bg-red-500' : 'bg-neon-green'}`} 
                                  style={{ width: `${100 - fraudVerdict.riskScore}%` }}
                                />
                              </div>
                              <span className="text-xs font-black text-white">{100 - fraudVerdict.riskScore}% Safe</span>
                            </div>
                          </div>
                        </div>

                        {/* Indicators list */}
                        <div className="border border-white/10 p-4 bg-white/[0.01]">
                          <span className="text-[8px] text-white/40 uppercase tracking-widest">AI Risk Signals Detected</span>
                          <ul className="space-y-1 mt-2 text-[10px]">
                            {fraudVerdict.indicators.map((ind, i) => (
                              <li key={i} className="flex items-start gap-1.5 text-white/70">
                                <span className="text-neon-green">▪</span>
                                <span>{ind}</span>
                              </li>
                            ))}
                            {fraudVerdict.indicators.length === 0 && (
                              <li className="text-white/30 italic">No suspicious indicators found.</li>
                            )}
                          </ul>
                        </div>
                      </div>

                      {/* Rationale text */}
                      <div className="border border-white/10 p-3 bg-black/60 text-[11px] text-white/60 leading-relaxed max-h-36 overflow-y-auto">
                        <span className="text-[8px] text-white/40 uppercase tracking-widest block mb-1">Detailed Risk Rationale</span>
                        {fraudVerdict.analysis}
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <button
                          onClick={runFraudCheck}
                          className="px-3 py-1.5 border border-white/10 text-white hover:border-white/30 text-[9px] uppercase font-bold tracking-wider flex items-center gap-2"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Re-run Fraud Agent
                        </button>
                        <button
                          onClick={handleNextStep}
                          className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                        >
                          Approve and Lock Escrow
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-white/10 p-8 text-center bg-white/[0.01]">
                      <AlertTriangle className="w-8 h-8 text-neon-green mx-auto mb-2 animate-bounce" />
                      <p className="text-white/60 text-xs mb-4">Click below to activate the High-Thinking Gemini Risk Specialist.</p>
                      <button
                        onClick={runFraudCheck}
                        disabled={loading}
                        className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-6 py-2.5 hover:bg-white transition flex items-center gap-2 mx-auto"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Trigger Fraud Assessment
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: ESCROW WALLET */}
              {currentStep === 3 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    The payment funds are now officially captured and committed to the NeuralGig Encrow Vault Ledger, managed as a secure cryptographic lockbox.
                  </p>

                  <div className="border border-white/10 p-4 bg-white/[0.01] grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border-r border-white/10 pr-4">
                      <span className="text-[8px] text-white/40 uppercase tracking-widest block">Staging Wallet Status</span>
                      <span className="text-sm font-black text-neon-green uppercase block mt-1">LOCKED_ESCROW</span>
                      <span className="text-[9px] text-white/40 mt-1 block">Locked until client signs release payload.</span>
                    </div>

                    <div className="border-r border-white/10 px-4">
                      <span className="text-[8px] text-white/40 uppercase tracking-widest block">Total Staked Principal</span>
                      <span className="text-sm font-black text-white block mt-1">${amount}.00 USD</span>
                      <span className="text-[9px] text-white/40 mt-1 block">Verified matching payment source.</span>
                    </div>

                    <div>
                      <span className="text-[8px] text-white/40 uppercase tracking-widest block">Auditable Ledger Hash</span>
                      <span className="text-[10px] text-white block mt-1 truncate">{txHash}</span>
                      <span className="text-[9px] text-white/40 mt-1 block">Cryptographically immutable trace.</span>
                    </div>
                  </div>

                  <div className="bg-neon-green/5 border border-neon-green/20 p-3 flex items-start gap-3">
                    <Lock className="w-5 h-5 text-neon-green shrink-0 mt-0.5" />
                    <p className="text-[10px] text-white/60 leading-relaxed">
                      By storing funds in Escrow, the freelancer can confidently begin working on high-priority tuning weights, backed by guaranteed sovereign fund validation on the marketplace contract.
                    </p>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleNextStep}
                      className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                    >
                      Trigger Milestone Completion
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: MILESTONE COMPLETED */}
              {currentStep === 4 && (
                <div className="space-y-4 font-mono text-xs text-white/80">
                  <p>
                    The freelancer has successfully completed the assigned milestones and pushed their technical artifacts to the code platform or registry.
                  </p>

                  <div className="bg-white/[0.02] border border-white/10 p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-neon-green" />
                        <h5 className="font-bold text-white text-[11px] uppercase">{milestoneId}: {milestoneTitle}</h5>
                      </div>
                      <span className="bg-neon-green text-black text-[8px] px-1.5 py-0.5 font-bold">SUBMITTED</span>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div>
                        <span className="text-white/40 block">Specialist Deliverables Notes:</span>
                        <p className="text-white bg-black p-2 border border-white/5 mt-1 leading-relaxed text-[10px]">
                          {deliverablesNotes}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-1 text-[10px]">
                        <div>
                          <span className="text-white/40 block">Pushed Build Hash:</span>
                          <span className="text-neon-green">sha256:d8a2bf7c83f12</span>
                        </div>
                        <div>
                          <span className="text-white/40 block">Verification Tests:</span>
                          <span className="text-neon-green flex items-center gap-1">
                            <Check className="w-3 h-3" /> 100% Passed (42/42 Specs)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleNextStep}
                      className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                    >
                      Inspect Deliverables
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 6: CLIENT APPROVAL */}
              {currentStep === 5 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    The client reviews the submitted technical output, runs automated staging previews, and signs the release contract payload to trigger payout of the milestone.
                  </p>

                  <div className="border border-white/10 p-5 bg-white/[0.01] max-w-lg mx-auto space-y-4">
                    <div className="text-center pb-2 border-b border-white/10">
                      <Award className="w-8 h-8 text-neon-green mx-auto mb-2" />
                      <h5 className="text-xs font-bold uppercase tracking-wider text-white">Cryptographic Release Authorization</h5>
                      <p className="text-[10px] text-white/40 mt-1">This will release locked escrow principal funds.</p>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-white/40">Releasing Principal:</span>
                        <span className="text-white font-bold">${amount} USD</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/40">Target Destination:</span>
                        <span className="text-neon-green font-bold">{freelancerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/40">Platform Contract Address:</span>
                        <span className="text-white font-mono text-[9px] truncate w-48 text-right">0x8a923...0192d</span>
                      </div>
                    </div>

                    <button
                      onClick={handleNextStep}
                      className="w-full bg-neon-green text-black font-black text-[10px] uppercase tracking-widest py-2.5 hover:bg-white transition"
                    >
                      Sign & Release Escrow Principal
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 7: PLATFORM COMMISSION (GOOGLE SEARCH GROUNDING GEMINI-3.5-FLASH) */}
              {currentStep === 6 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    The Platform calculates standard commissions dynamically. This node utilizes Gemini 3.5 Flash with Search Grounding to evaluate current 2026 platform standards for fee structures.
                  </p>

                  {commissionInfo ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div className="border border-white/10 p-3 bg-white/[0.01]">
                          <span className="text-[8px] text-white/40 uppercase block">Platform Fee Rate</span>
                          <span className="text-lg font-black text-neon-green block mt-1">{commissionInfo.commissionPercentage}%</span>
                        </div>
                        <div className="border border-white/10 p-3 bg-white/[0.01]">
                          <span className="text-[8px] text-white/40 uppercase block">Calculated Service Fee</span>
                          <span className="text-lg font-black text-white block mt-1">${commissionInfo.platformFee} USD</span>
                        </div>
                        <div className="border border-white/10 p-3 bg-white/[0.01]">
                          <span className="text-[8px] text-white/40 uppercase block">Net Freelancer Payout</span>
                          <span className="text-lg font-black text-neon-green block mt-1">${commissionInfo.freelancerNet} USD</span>
                        </div>
                      </div>

                      {/* Grounded explanation rationale */}
                      <div className="border border-white/10 p-4 bg-black/60 text-[11px] leading-relaxed">
                        <span className="text-[8px] text-white/40 uppercase block mb-1">Grounded Rationale from late 2026 Search Ledger</span>
                        <p className="text-white/70 whitespace-pre-line text-[10px]">{commissionInfo.rationale}</p>
                      </div>

                      <div className="flex justify-between pt-2">
                        <button
                          onClick={runCommissionCalculator}
                          className="px-3 py-1.5 border border-white/10 text-white hover:border-white/30 text-[9px] uppercase font-bold tracking-wider flex items-center gap-2"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Re-run Fee Estimator
                        </button>
                        <button
                          onClick={handleNextStep}
                          className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                        >
                          Confirm Distribution
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-white/10 p-8 text-center bg-white/[0.01]">
                      <Percent className="w-8 h-8 text-neon-green mx-auto mb-2 animate-bounce" />
                      <p className="text-white/60 text-xs mb-4">Click below to load grounded commission rate standards.</p>
                      <button
                        onClick={runCommissionCalculator}
                        disabled={loading}
                        className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-6 py-2.5 hover:bg-white transition flex items-center gap-2 mx-auto"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Trigger Commission Analytics
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 8: FREELANCER WALLET */}
              {currentStep === 7 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    Following commission settlement, net funds are disbursed directly into the Freelancer's Digital Vault ledger, instantly reflecting as clearable balance.
                  </p>

                  <div className="bg-white/[0.02] border border-white/10 p-5 space-y-4 max-w-md mx-auto">
                    <div className="flex items-center gap-2.5 pb-3 border-b border-white/10">
                      <Wallet className="w-5 h-5 text-neon-green" />
                      <span className="text-xs font-bold uppercase text-white">Freelancer Digital Balance</span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-end">
                        <span className="text-white/40 text-[10px]">Clearable Balance:</span>
                        <span className="text-xl font-black text-neon-green">${commissionInfo ? commissionInfo.freelancerNet : amount - 125}.00 USD</span>
                      </div>

                      <div className="flex justify-between text-[10px]">
                        <span className="text-white/40">Withdrawable Cashout Node:</span>
                        <span className="text-white">{userCity} Routing Area</span>
                      </div>

                      <div className="flex justify-between text-[10px]">
                        <span className="text-white/40">Status:</span>
                        <span className="text-neon-green font-bold">READY_TO_PAYOUT</span>
                      </div>
                    </div>

                    <p className="text-[9px] text-white/40 italic">
                      Balances are cryptographically authorized. Withdrawal requests can be targeted to physical clearing branches.
                    </p>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleNextStep}
                      className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition flex items-center gap-2"
                    >
                      Initiate Payout Request
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 9: WITHDRAWAL REQUEST */}
              {currentStep === 8 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    The freelancer triggers the payout withdrawal protocol, routing cleared balances into a specified physical ATM network, UPI virtual pay address (VPA), or regional bank account.
                  </p>

                  <div className="bg-white/[0.02] border border-white/10 p-5 space-y-4 max-w-md mx-auto">
                    <h5 className="text-[10px] text-neon-green font-bold uppercase tracking-widest">Withdrawal Route</h5>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="text-[8px] text-white/40 uppercase">Select Target Physical Hub</label>
                        <div className="flex gap-2 mt-1">
                          <input
                            type="text"
                            value={userCity}
                            onChange={(e) => setUserCity(e.target.value)}
                            placeholder="E.g. Boston, MA"
                            className="flex-1 bg-black border border-white/10 py-1.5 px-3 text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[8px] text-white/40 uppercase">Payout Gateway Routing Method</label>
                        <div className="grid grid-cols-2 gap-2 mt-1 text-[10px]">
                          <button
                            onClick={() => setWithdrawalType('bank')}
                            className={`py-1 px-2 border transition uppercase font-bold tracking-wider ${
                              withdrawalType === 'bank' ? 'border-neon-green text-neon-green' : 'border-white/10 text-white/50'
                            }`}
                          >
                            Bank Wire/ACH
                          </button>
                          <button
                            onClick={() => setWithdrawalType('upi')}
                            className={`py-1 px-2 border transition uppercase font-bold tracking-wider ${
                              withdrawalType === 'upi' ? 'border-neon-green text-neon-green' : 'border-white/10 text-white/50'
                            }`}
                          >
                            UPI Virtual Address
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleNextStep}
                      className="w-full bg-neon-green text-black font-black text-[10px] uppercase tracking-widest py-2.5 hover:bg-white transition"
                    >
                      Locate Settlement Nodes
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 10: BANK ACCOUNT / UPI CLEARING (GOOGLE MAPS GROUNDING GEMINI-3.5-FLASH) */}
              {currentStep === 9 && (
                <div className="space-y-4 font-mono text-xs">
                  <p className="text-white/80">
                    The payout settlement routes dynamically near your physical hub using Gemini 3.5 Flash with live Google Maps Grounding to locate regional settlement facilities.
                  </p>

                  {settlementData ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-[10px] text-white/60">Target Settlement Hub: <strong className="text-white">{settlementData.cityInput}</strong></span>
                        <span className="text-[9px] text-neon-green font-bold bg-neon-green/10 border border-neon-green/30 px-2 py-0.5 uppercase">
                          Grounded on Maps
                        </span>
                      </div>

                      {/* Map Pins / Settlement Points Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {settlementData.settlementPoints.map((point, index) => (
                          <div key={index} className="border border-white/10 p-4 bg-white/[0.01] hover:border-neon-green transition">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-neon-green shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <h6 className="text-[11px] font-black text-white truncate uppercase">{point.name}</h6>
                                <p className="text-[9px] text-white/50 mt-1 leading-normal">{point.address}</p>
                                <span className="text-[8px] text-neon-green font-mono block mt-2">{point.distance} away</span>
                                <span className="text-[8px] text-white/30 font-mono block mt-0.5">{point.routingCode}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Rationale and routing networks */}
                      <div className="border border-white/10 p-4 bg-black/60 text-[11px] leading-relaxed">
                        <span className="text-[8px] text-white/40 uppercase block mb-1">Clearing Network and Legal Compliance</span>
                        <p className="text-white/70 whitespace-pre-line text-[10px]">{settlementData.settlementGroundingNotes}</p>
                      </div>

                      <div className="border border-neon-green/30 bg-neon-green/5 p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <CheckCircle className="w-6 h-6 text-neon-green shrink-0" />
                          <div>
                            <span className="text-xs font-bold text-white uppercase block">Settlement Finalized</span>
                            <span className="text-[9px] text-white/40">Total cleared amount has been routed securely.</span>
                          </div>
                        </div>
                        <button
                          onClick={handleReset}
                          className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 hover:bg-white transition"
                        >
                          Restart Simulation
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-white/10 p-8 text-center bg-white/[0.01]">
                      <MapPin className="w-8 h-8 text-neon-green mx-auto mb-2 animate-bounce" />
                      <p className="text-white/60 text-xs mb-4">Click below to locate actual settlement nodes via Google Maps Grounding.</p>
                      <button
                        onClick={runSettlementLocator}
                        disabled={loading}
                        className="bg-neon-green text-black font-black text-[10px] uppercase tracking-wider px-6 py-2.5 hover:bg-white transition flex items-center gap-2 mx-auto"
                      >
                        {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Trigger Maps Location Grounding
                      </button>
                    </div>
                  )}
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {/* Nav Controls for Step-by-Step flow */}
          <div className="flex justify-between items-center border-t border-white/10 pt-4 mt-6">
            <button
              onClick={handlePrevStep}
              disabled={currentStep === 0}
              className={`px-3 py-1.5 border font-mono font-bold text-[10px] uppercase tracking-wider transition ${
                currentStep === 0
                  ? 'border-white/5 text-white/10 cursor-not-allowed'
                  : 'border-white/20 hover:border-white text-white'
              }`}
            >
              Previous Step
            </button>
            
            <div className="text-[10px] font-mono text-white/40">
              Step {currentStep + 1} of 10
            </div>

            <button
              onClick={handleNextStep}
              disabled={currentStep === steps.length - 1}
              className={`px-3 py-1.5 border font-mono font-bold text-[10px] uppercase tracking-wider transition ${
                currentStep === steps.length - 1
                  ? 'border-white/5 text-white/10 cursor-not-allowed'
                  : 'border-white/20 hover:border-neon-green text-white hover:text-neon-green'
              }`}
            >
              Next Step
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
