import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  Lock,
  Unlock,
  CheckCircle2,
  Terminal,
  Cpu,
  AlertCircle,
  FileCode,
  Check,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Milestone, UserProfile } from '../types';

interface EscrowVerificationProps {
  contractId: string;
  milestone: Milestone;
  role: 'freelancer' | 'client' | 'company';
  user: UserProfile;
  onConfirmDelivery: (contractId: string, milestoneId: string, details: string) => void;
  onReleaseFunds: (contractId: string, milestoneId: string, amount: number) => void;
}

export default function EscrowVerification({
  contractId,
  milestone,
  role,
  user,
  onConfirmDelivery,
  onReleaseFunds
}: EscrowVerificationProps) {
  // Checkbox states for verification
  const [sandboxCheck, setSandboxCheck] = useState(false);
  const [securityCheck, setSecurityCheck] = useState(false);
  const [ledgerCheck, setLedgerCheck] = useState(false);

  // Simulation inputs
  const [simulatedDetails, setSimulatedDetails] = useState(
    'Successfully compiled custom PyTorch neural adapter. Configured vLLM endpoints on cluster port 8000 and verified 100% test coverage.'
  );

  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const isAllVerified = sandboxCheck && securityCheck && ledgerCheck;

  const handleSimulateDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatedDetails.trim()) return;
    onConfirmDelivery(contractId, milestone.id, simulatedDetails);
  };

  const handleTriggerRelease = () => {
    if (!isAllVerified) return;
    setLoading(true);

    // Simulate cryptographic processing time
    setTimeout(() => {
      setLoading(false);
      setIsSuccess(true);
      // Wait for success animation before calling parent callback
      setTimeout(() => {
        onReleaseFunds(contractId, milestone.id, milestone.amount);
      }, 1800);
    }, 1500);
  };

  return (
    <div className="bg-[#050505] border border-white/10 p-5 font-mono text-xs rounded-none shadow-[0_4px_24px_rgba(0,0,0,0.8)] relative overflow-hidden">
      {/* Absolute futuristic glow accents */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-neon-green/5 blur-3xl rounded-full -z-10" />

      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
        <div className="flex items-center gap-2">
          {milestone.freelancerDelivered ? (
            <Unlock className="w-4 h-4 text-neon-green animate-pulse" />
          ) : (
            <Lock className="w-4 h-4 text-yellow-500" />
          )}
          <span className="font-bold text-white uppercase tracking-wider text-[10px]">
            Escrow Verification Node
          </span>
        </div>
        <span className="text-[9px] text-white/40 tracking-widest font-black uppercase bg-white/5 border border-white/10 px-2 py-0.5">
          Milestone: {milestone.id.split('-')[1] || '01'}
        </span>
      </div>

      {/* Success Screen Overlay */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black z-30 flex flex-col items-center justify-center text-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 10 }}
              className="w-12 h-12 bg-neon-green/10 border border-neon-green/40 text-neon-green flex items-center justify-center mb-4 rounded-none shadow-[0_0_20px_rgba(0,255,148,0.2)]"
            >
              <ShieldCheck className="w-6 h-6" />
            </motion.div>
            <h4 className="text-sm font-black text-white uppercase tracking-tight">
              Cryptographic Signatures Verified
            </h4>
            <p className="text-[10px] text-neon-green mt-1 font-bold uppercase tracking-widest">
              Released ${milestone.amount.toLocaleString()} USD
            </p>
            <p className="text-[9px] text-white/50 mt-3 max-w-sm leading-relaxed">
              Escrow capital has been released to the specialist. Immutable ledger transaction hashed successfully.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {/* MILESTONE DETAILS SUMMARY */}
        <div className="bg-black/40 border border-white/5 p-3 flex justify-between items-center">
          <div>
            <h5 className="text-[11px] font-black text-white uppercase tracking-tight">
              {milestone.title}
            </h5>
            <span className="text-white/40 text-[9px] block mt-0.5">
              Escrow Capital: <span className="text-neon-green font-bold">${milestone.amount.toLocaleString()} USD</span>
            </span>
          </div>
          <span className="text-[8px] font-bold px-2 py-0.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 uppercase tracking-widest">
            {milestone.freelancerDelivered ? 'Awaiting Payout Signatures' : 'Holding in Escrow'}
          </span>
        </div>

        {/* STATE 1: FREELANCER NOT DELIVERED YET */}
        {!milestone.freelancerDelivered && (
          <div className="space-y-4">
            <div className="bg-yellow-500/5 border border-yellow-500/10 p-3.5 flex gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-white font-bold uppercase text-[9px] tracking-wider mb-1">
                  PAYOUT HOLDBACK ACTIVE
                </p>
                <p className="text-[10px] text-white/60 leading-relaxed">
                  In compliance with NeuralGig's strict client protection guidelines, funds remain cryptographically frozen in escrow. The option to release funds will unlock as soon as the freelancer submits their technical artifact and confirms milestone delivery.
                </p>
              </div>
            </div>

            {/* SIMULATION BRIDGE FOR USER */}
            <div className="border border-white/10 p-4 bg-black/60 relative">
              <div className="absolute -top-2 left-3 bg-[#050505] px-2 text-[8px] text-neon-green font-bold tracking-widest uppercase">
                ⚙️ Freelancer Dashboard Portal Simulator
              </div>
              <p className="text-[10px] text-white/50 leading-relaxed mb-3">
                Since you are logged in as a Client, you can use this console to simulate the Freelancer uploading their code artifact and declaring delivery:
              </p>

              <form onSubmit={handleSimulateDeliverySubmit} className="space-y-3">
                <div>
                  <label className="text-[8px] text-white/40 block mb-1 uppercase tracking-wider">
                    Technical Artifact Proof / Notes:
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={simulatedDetails}
                    onChange={(e) => setSimulatedDetails(e.target.value)}
                    className="w-full bg-black border border-white/10 focus:border-neon-green p-2 text-[10px] text-white outline-none rounded-none"
                    placeholder="Enter code delivery hashes, API endpoints, or test coverage stats..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-neon-green/10 border border-neon-green/30 hover:border-neon-green text-neon-green hover:text-white font-black text-[9px] uppercase tracking-widest rounded-none transition flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Confirm Delivery on Behalf of Freelancer
                </button>
              </form>
            </div>
          </div>
        )}

        {/* STATE 2: FREELANCER DELIVERED - REVIEW & RELEASE PROTOCOL */}
        {milestone.freelancerDelivered && (
          <div className="space-y-4">
            {/* DELIVERABLE EVIDENCE PANEL */}
            <div className="border border-white/10 p-4 bg-black/60">
              <div className="flex items-center gap-2 mb-2 border-b border-white/10 pb-2">
                <FileCode className="w-4 h-4 text-neon-green" />
                <span className="text-[9px] text-white font-bold uppercase tracking-wider">
                  Freelancer Submission Proof
                </span>
                <span className="text-[8px] text-white/40 ml-auto font-mono">
                  Submitted: {milestone.deliveryDate ? new Date(milestone.deliveryDate).toLocaleDateString() : 'Today'}
                </span>
              </div>
              <p className="text-[10px] text-white/80 leading-relaxed bg-black p-2.5 border border-white/5 whitespace-pre-line">
                "{milestone.deliveryDetails}"
              </p>
            </div>

            {/* CLIENT INTERACTIVE COMPLIANCE CHECKS */}
            <div className="bg-black border border-white/10 p-4 space-y-3">
              <div className="flex items-center gap-2 border-b border-white/10 pb-2 mb-2">
                <Terminal className="w-4 h-4 text-neon-green" />
                <span className="text-[9px] text-white font-bold uppercase tracking-wider">
                  Compliance and Auditing Checklist
                </span>
              </div>

              <div className="space-y-2 text-[10px]">
                {/* Check 1 */}
                <div
                  onClick={() => setSandboxCheck(!sandboxCheck)}
                  className="flex items-start gap-3 p-2 bg-white/[0.01] border border-white/5 hover:border-neon-green/30 cursor-pointer transition-colors"
                >
                  <div
                    className={`w-4 h-4 rounded-none border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      sandboxCheck ? 'bg-neon-green border-neon-green text-black font-black' : 'border-white/20 bg-black'
                    }`}
                  >
                    {sandboxCheck && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div>
                    <span className="text-white font-bold block uppercase tracking-wide text-[9px]">
                      Sandbox & Integration Compilation Passes
                    </span>
                    <span className="text-white/50 block mt-0.5">
                      Check that the code complies with local compiler/wrapper constraints with zero fatal logs.
                    </span>
                  </div>
                </div>

                {/* Check 2 */}
                <div
                  onClick={() => setSecurityCheck(!securityCheck)}
                  className="flex items-start gap-3 p-2 bg-white/[0.01] border border-white/5 hover:border-neon-green/30 cursor-pointer transition-colors"
                >
                  <div
                    className={`w-4 h-4 rounded-none border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      securityCheck ? 'bg-neon-green border-neon-green text-black font-black' : 'border-white/20 bg-black'
                    }`}
                  >
                    {securityCheck && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div>
                    <span className="text-white font-bold block uppercase tracking-wide text-[9px]">
                      Security & Privacy Compliance Check
                    </span>
                    <span className="text-white/50 block mt-0.5">
                      Confirm weights, model adapters, or custom API endpoints adhere to SOC-2 privacy standards.
                    </span>
                  </div>
                </div>

                {/* Check 3 */}
                <div
                  onClick={() => setLedgerCheck(!ledgerCheck)}
                  className="flex items-start gap-3 p-2 bg-white/[0.01] border border-white/5 hover:border-neon-green/30 cursor-pointer transition-colors"
                >
                  <div
                    className={`w-4 h-4 rounded-none border flex items-center justify-center shrink-0 mt-0.5 transition ${
                      ledgerCheck ? 'bg-neon-green border-neon-green text-black font-black' : 'border-white/20 bg-black'
                    }`}
                  >
                    {ledgerCheck && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div>
                    <span className="text-white font-bold block uppercase tracking-wide text-[9px]">
                      Ledger Payout Acceptance Signature
                    </span>
                    <span className="text-white/50 block mt-0.5">
                      Acknowledge that releasing funds is permanent and cannot be reversed on the ledger.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={handleTriggerRelease}
                disabled={!isAllVerified || loading}
                className={`w-full py-3 font-black text-[10px] uppercase tracking-widest rounded-none transition duration-150 flex items-center justify-center gap-2 ${
                  isAllVerified
                    ? 'bg-neon-green text-black hover:bg-emerald-400 cursor-pointer shadow-[0_0_15px_rgba(57,255,20,0.25)]'
                    : 'bg-white/5 border border-white/10 text-white/30 cursor-not-allowed'
                }`}
              >
                {loading ? (
                  <>
                    <Cpu className="w-4 h-4 animate-spin text-black" />
                    Generating Cryptographic release keys...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify & Release Escrow Principal (${milestone.amount.toLocaleString()})
                  </>
                )}
              </button>

              {!isAllVerified && (
                <span className="text-[8px] text-center text-yellow-500 font-mono uppercase tracking-wide animate-pulse">
                  ⚠️ Complete all 3 compliance checks above to sign release payload
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
