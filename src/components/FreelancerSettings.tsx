import React, { useState } from 'react';
import { Settings, Shield, Bell, Key, Plus, Copy, Check, Eye, EyeOff } from 'lucide-react';

export function FreelancerSettings() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [escrowDeposits, setEscrowDeposits] = useState(true);
  const [marketing, setMarketing] = useState(false);

  const [apiKey, setApiKey] = useState('sk_vetted_8409_7a2bfbc094d2109cf9');
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerateKey = () => {
    const chars = '0123456789abcdef';
    let rand = '';
    for (let i = 0; i < 18; i++) {
      rand += chars[Math.floor(Math.random() * 16)];
    }
    setApiKey(`sk_vetted_8409_${rand}`);
    alert('A new platform developer credential API token has been cryptographically generated & synchronized.');
  };

  const handleCopyKey = () => {
    setCopied(true);
    navigator.clipboard.writeText(apiKey);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6" id="freelancer-settings-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">Security & Developer Settings</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Maintain cryptographic MFA authenticators, developer API access keys, and active alerting rules.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Toggle options */}
        <div className="lg:col-span-2 space-y-6">
          {/* Notification Alerts */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
              <Bell className="w-4 h-4 text-neon-green" /> Alert & Notification Filters
            </h4>

            <div className="space-y-4 pt-1 font-mono text-xs">
              <div className="flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <h5 className="font-bold text-white uppercase">Email Telemetry Updates</h5>
                  <p className="text-[10px] text-white/40">Receive digest reports regarding proctored assessment score modifications.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEmailAlerts(!emailAlerts)}
                  className={`w-12 h-6 rounded-full transition duration-300 relative ${emailAlerts ? 'bg-neon-green' : 'bg-white/10'}`}
                >
                  <span className={`w-5 h-5 rounded-full bg-black absolute top-0.5 transition duration-300 ${emailAlerts ? 'right-0.5' : 'left-0.5'}`}></span>
                </button>
              </div>

              <div className="flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <h5 className="font-bold text-white uppercase">Escrow Funding Alerts</h5>
                  <p className="text-[10px] text-white/40">Instant notifications when client nodes lock milestone capital in smart escrows.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEscrowDeposits(!escrowDeposits)}
                  className={`w-12 h-6 rounded-full transition duration-300 relative ${escrowDeposits ? 'bg-neon-green' : 'bg-white/10'}`}
                >
                  <span className={`w-5 h-5 rounded-full bg-black absolute top-0.5 transition duration-300 ${escrowDeposits ? 'right-0.5' : 'left-0.5'}`}></span>
                </button>
              </div>

              <div className="flex justify-between items-center gap-4">
                <div className="space-y-0.5">
                  <h5 className="font-bold text-white uppercase">System promotional digests</h5>
                  <p className="text-[10px] text-white/40">Information regarding newly integrated third-party vector databases and GPU nodes.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMarketing(!marketing)}
                  className={`w-12 h-6 rounded-full transition duration-300 relative ${marketing ? 'bg-neon-green' : 'bg-white/10'}`}
                >
                  <span className={`w-5 h-5 rounded-full bg-black absolute top-0.5 transition duration-300 ${marketing ? 'right-0.5' : 'left-0.5'}`}></span>
                </button>
              </div>
            </div>
          </div>

          {/* Developer API Keys */}
          <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4">
            <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
              <Key className="w-4 h-4 text-neon-green" /> Developer API Credentials
            </h4>

            <div className="space-y-4 font-mono text-xs">
              <p className="text-[11px] text-white/60 leading-relaxed">
                Connect external CI/CD pipelines (such as GitHub Actions) to declare milestone completions automatically when code passes automated testing suites.
              </p>

              <div className="p-3 bg-[#050505] border border-white/10 rounded-[16px] flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <span className="text-[8px] text-white/35 uppercase block mb-1">Active Integration Key</span>
                  <input
                    type={showKey ? 'text' : 'password'}
                    readOnly
                    value={apiKey}
                    className="w-full bg-transparent text-xs text-neon-green font-bold focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setShowKey(!showKey)}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-[10px] border border-white/10 text-white/60 hover:text-white transition"
                  >
                    {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={handleCopyKey}
                    className="p-2 bg-white/5 hover:bg-white/10 rounded-[10px] border border-white/10 text-neon-green transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-neon-green" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                onClick={handleGenerateKey}
                className="py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-neon-green text-white hover:text-neon-green rounded-[12px] text-[10px] font-bold uppercase tracking-wider transition ml-auto block"
              >
                Regenerate Integration Token
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Security metrics */}
        <div className="bg-black border border-white/10 p-5 rounded-[24px] space-y-4 h-fit">
          <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-2 border-b border-white/5 flex items-center gap-2">
            <Shield className="w-4 h-4 text-neon-green" /> Account Health telemetry
          </h4>

          <div className="space-y-4 text-xs font-mono text-white/70">
            <div>
              <span className="text-[9px] text-white/40 uppercase tracking-wider block mb-1">Primary Authenticator Binding:</span>
              <span className="text-white font-bold block">Google Single-Sign On</span>
            </div>

            <div>
              <span className="text-[9px] text-white/40 uppercase tracking-wider block mb-1">Account Category:</span>
              <span className="text-neon-green font-bold block uppercase">VERIFIED TECHNICAL EXPERT</span>
            </div>

            <div>
              <span className="text-[9px] text-white/40 uppercase tracking-wider block mb-1">MFA Biometric state:</span>
              <span className="text-neon-green font-bold block">✓ SYNCHRONIZED</span>
            </div>

            <div className="p-3.5 bg-neon-green/5 border border-neon-green/10 rounded-[16px] text-[10px] text-white/60 leading-relaxed">
              <strong>Need modifications to corporate structures?</strong> Switch role parameters or update Legal Business Registry numbers within the KYC tab workspace.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
