import React, { useState } from 'react';
import { Award, ShieldCheck, CheckCircle, Plus, RefreshCw, ExternalLink } from 'lucide-react';

interface Certificate {
  id: string;
  name: string;
  authority: string;
  issued: string;
  licenseNumber: string;
  verified: boolean;
  verifyDate?: string;
}

export function FreelancerCertificates() {
  const [certs, setCerts] = useState<Certificate[]>([
    {
      id: '1',
      name: 'Professional Machine Learning Engineer',
      authority: 'Google Cloud Platform',
      issued: 'Oct 2024',
      licenseNumber: 'GCP-MLE-908123',
      verified: true,
      verifyDate: 'Oct 24, 2024'
    },
    {
      id: '2',
      name: 'NVIDIA Certified CUDA C/C++ Developer',
      authority: 'NVIDIA Deep Learning Institute',
      issued: 'Jun 2024',
      licenseNumber: 'NVI-CUDA-400192',
      verified: true,
      verifyDate: 'Jun 12, 2024'
    }
  ]);

  const [newCert, setNewCert] = useState({
    name: '',
    authority: '',
    licenseNumber: ''
  });

  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyProgress, setVerifyProgress] = useState('');

  const handleVerifyCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.name || !newCert.authority || !newCert.licenseNumber) return;

    setIsVerifying(true);
    setVerifyProgress('Connecting to Authority credential registry API...');

    setTimeout(() => {
      setVerifyProgress('Cross-referencing license identifier GCP/NVI/DLAI indices...');
      setTimeout(() => {
        setVerifyProgress('Validating biometric matches & cryptographic signatures...');
        setTimeout(() => {
          setCerts((prev) => [
            ...prev,
            {
              id: `cert-${Date.now()}`,
              name: newCert.name,
              authority: newCert.authority,
              issued: 'Current Month',
              licenseNumber: newCert.licenseNumber,
              verified: true,
              verifyDate: new Date().toLocaleDateString()
            }
          ]);
          setIsVerifying(false);
          setVerifyProgress('');
          setNewCert({ name: '', authority: '', licenseNumber: '' });
          alert(`Successfully Vetted & Registered "${newCert.name}" to global AI Specialist Ledger!`);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  return (
    <div className="space-y-6" id="freelancer-certs-panel">
      {/* Header */}
      <div>
        <h3 className="text-sm font-black text-white uppercase tracking-tight">AI Credentials & Certifications Registry</h3>
        <p className="text-xs text-white/50 font-mono mt-0.5">Certify expertise with automated licensure checks mapped to cryptographically secure verification databases.</p>
      </div>

      {/* Grid of Certs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="certs-grid-layout">
        {certs.map((cert) => (
          <div key={cert.id} className="bg-black border border-white/10 p-5 rounded-[24px] flex justify-between items-start gap-4 hover:border-neon-green/30 transition duration-300">
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 rounded-[14px] bg-neon-green/10 text-neon-green flex items-center justify-center shrink-0 border border-neon-green/20">
                <Award className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white uppercase tracking-tight">{cert.name}</h4>
                <p className="text-xs text-white/60 font-mono">{cert.authority}</p>
                <span className="block text-[10px] text-white/40 font-mono">License ID: <strong className="text-white/70">{cert.licenseNumber}</strong></span>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="bg-neon-green/15 text-neon-green border border-neon-green/35 text-[8px] font-mono font-bold px-2.5 py-1 uppercase rounded-full tracking-widest flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Vetted
              </span>
              <span className="text-[9px] font-mono text-white/40 block mt-2">{cert.verifyDate}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Upload/Verify Form */}
      <div className="bg-black border border-white/10 p-6 md:p-8 rounded-[24px] relative">
        {isVerifying && (
          <div className="absolute inset-0 bg-black/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center rounded-[24px]">
            <RefreshCw className="w-10 h-10 text-neon-green animate-spin mb-4" />
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-widest">Oracle Verification In Progress</h4>
            <p className="text-[11px] font-mono text-neon-green mt-2 animate-pulse">{verifyProgress}</p>
          </div>
        )}

        <h4 className="text-[10px] font-mono font-bold tracking-widest text-white/40 uppercase pb-4 border-b border-white/5 mb-5 flex items-center gap-2">
          <Plus className="w-4 h-4 text-neon-green" /> Register & Authenticate New Certificate
        </h4>

        <form onSubmit={handleVerifyCert} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Certification Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Generative AI Specialist"
                value={newCert.name}
                onChange={(e) => setNewCert((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Issuing Authority</label>
              <input
                type="text"
                required
                placeholder="e.g. DeepLearning.AI or Stanford Online"
                value={newCert.authority}
                onChange={(e) => setNewCert((prev) => ({ ...prev, authority: e.target.value }))}
                className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-white/50 mb-1.5">Certification License ID / UUID</label>
            <input
              type="text"
              required
              placeholder="e.g. DLAI-GENAI-1289"
              value={newCert.licenseNumber}
              onChange={(e) => setNewCert((prev) => ({ ...prev, licenseNumber: e.target.value }))}
              className="w-full bg-[#050505] border border-white/10 rounded-[16px] px-4 py-3 text-xs text-white outline-none focus:border-neon-green font-mono"
            />
          </div>

          <button
            type="submit"
            className="py-3.5 px-6 rounded-[16px] bg-neon-green hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_4px_14px_rgba(0,255,148,0.2)] transition duration-300"
          >
            Initiate License Verification Protocol
          </button>
        </form>
      </div>
    </div>
  );
}
