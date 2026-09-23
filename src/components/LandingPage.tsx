import { Sparkles, ArrowRight, ShieldCheck, Cpu, Code2, Users, Database, GraduationCap, ChevronRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Job } from '../types';
import PremiumButton from './PremiumButton';
import MarletLogo from './MarletLogo';

interface LandingPageProps {
  onStartOnboarding: (mode: 'login' | 'register') => void;
  jobs: Job[];
}

export default function LandingPage({ onStartOnboarding, jobs }: LandingPageProps) {
  const topJobs = jobs.slice(0, 3);

  const stats = [
    { value: '4,829', label: 'ACTIVE NODES' },
    { value: '$2.4M', label: 'CONTRACT VOLUME' },
    { value: 'LIVE', label: 'MARKET SYNC', isGreen: true }
  ];

  return (
    <div className="w-full min-h-screen bg-[#050505] text-white flex flex-col justify-between p-6 md:p-16 font-sans overflow-hidden relative" id="landing-container">
      {/* Premium Background Ambience Radial Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#00FF94]/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Main Hero & Select Path */}
      <main className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center py-12 md:py-20 z-10">
        <div className="mb-6 flex items-center gap-3">
          <MarletLogo size={28} />
          <span className="font-mono text-[10px] md:text-[11px] uppercase tracking-[0.35em] text-neon-green bg-neon-green/10 px-4 py-1.5 border border-neon-green/20 rounded-[9999px]">
            MARLET.AI // AUTONOMOUS AI & GEOSPATIAL INTELLIGENCE
          </span>
        </div>
        
        <h1 className="text-[52px] md:text-[96px] leading-[0.95] font-extrabold tracking-[-0.04em] uppercase mb-16 mt-3 max-w-5xl font-display text-premium-gradient italic">
          Who are you <br className="hidden md:inline" />
          here to <span className="stroke-text text-white/90">become?</span>
        </h1>

        {/* 3 Main Choice Pathways (24px Rounded Corners, Soft Lift and Glass Effects) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch mb-24 text-left">
          <motion.div 
            onClick={() => onStartOnboarding('register')}
            whileHover={{ y: -6, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group glass-premium hover:border-neon-green p-8 rounded-[24px] flex flex-col justify-between cursor-pointer transition-colors duration-300 shadow-xl"
          >
            <div>
              <div className="font-mono text-[10px] mb-8 opacity-40 uppercase tracking-[0.15em] flex justify-between items-center">
                <span>[ LAYER_01 ]</span>
                <span className="text-neon-green/40">// DEPLOY_NODE</span>
              </div>
              <h2 className="text-2xl font-extrabold uppercase mb-4 tracking-tight font-display text-white italic">
                Freelancer
              </h2>
              <p className="text-xs opacity-60 leading-relaxed pr-2 font-secondary">
                Deploy your skills, claim high-stakes smart contract escrows, and complete complex neural model validation assignments.
              </p>
            </div>
            <div className="mt-10">
              <PremiumButton 
                variant="primary" 
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Choose Pathway
              </PremiumButton>
            </div>
          </motion.div>

          <motion.div 
            onClick={() => onStartOnboarding('register')}
            whileHover={{ y: -6, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group glass-premium hover:border-purple-500 p-8 rounded-[24px] flex flex-col justify-between cursor-pointer transition-colors duration-300 shadow-xl"
          >
            <div>
              <div className="font-mono text-[10px] mb-8 opacity-40 uppercase tracking-[0.15em] flex justify-between items-center">
                <span>[ LAYER_02 ]</span>
                <span className="text-purple-400/40">// SCALE_CAP</span>
              </div>
              <h2 className="text-2xl font-extrabold uppercase mb-4 tracking-tight font-display text-white italic">
                Solo Client
              </h2>
              <p className="text-xs opacity-60 leading-relaxed pr-2 font-secondary">
                Secure autonomous project execution pools, interface with certified prompt architects, and verify milestone code automatically.
              </p>
            </div>
            <div className="mt-10">
              <PremiumButton 
                variant="secondary" 
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                Choose Pathway
              </PremiumButton>
            </div>
          </motion.div>

          <motion.div 
            onClick={() => onStartOnboarding('register')}
            whileHover={{ y: -6, scale: 1.02 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="group glass-premium hover:border-emerald-400 p-8 rounded-[24px] flex flex-col justify-between cursor-pointer transition-colors duration-300 shadow-xl"
          >
            <div>
              <div className="font-mono text-[10px] mb-8 opacity-40 uppercase tracking-[0.15em] flex justify-between items-center">
                <span>[ LAYER_03 ]</span>
                <span className="text-emerald-400/40">// SYSTEM_ORG</span>
              </div>
              <h2 className="text-2xl font-extrabold uppercase mb-4 tracking-tight font-display text-white italic">
                Enterprise
              </h2>
              <p className="text-xs opacity-60 leading-relaxed pr-2 font-secondary">
                Harness managed engineering divisions, generate dynamic portfolio compliance logs, and coordinate smart contract agreements.
              </p>
            </div>
            <div className="mt-10">
              <PremiumButton 
                variant="cta" 
                rightIcon={<ArrowRight className="w-3.5 h-3.5 animate-pulse" />}
              >
                Choose Pathway
              </PremiumButton>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Feature Bento Section with Soft Borders & Glassmorphism */}
      <section className="max-w-7xl mx-auto w-full py-16 border-t border-white/10 grid grid-cols-1 md:grid-cols-4 gap-8 z-10" id="landing-features">
        <div className="md:pr-6 flex flex-col justify-center space-y-3">
          <span className="text-[9px] font-mono tracking-widest text-neon-green uppercase font-bold">
            TRUSTED COMPLIANCE PROTOCOLS
          </span>
          <h3 className="text-2xl font-extrabold uppercase tracking-tight font-display italic text-white">
            Enterprise Grade
          </h3>
          <p className="text-xs text-white/50 leading-relaxed font-secondary">
            Advanced cryptographic escrows, biometric KYC verification, and sandbox evaluation nodes built for safe integration.
          </p>
        </div>

        <div className="p-7 glass-premium hover:border-neon-green/30 transition-all duration-300 rounded-[24px] space-y-4 hover:translate-y-[-4px]">
          <div className="w-10 h-10 bg-neon-green/10 text-neon-green flex items-center justify-center rounded-[16px] border border-neon-green/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-white">Biometric Identity KYC</h4>
          <p className="text-xs text-white/50 leading-relaxed font-secondary">
            Secure face verification combined with passport topography mapping and persistent decentralized public keys.
          </p>
        </div>

        <div className="p-7 glass-premium hover:border-neon-green/30 transition-all duration-300 rounded-[24px] space-y-4 hover:translate-y-[-4px]">
          <div className="w-10 h-10 bg-neon-green/10 text-neon-green flex items-center justify-center rounded-[16px] border border-neon-green/20">
            <Cpu className="w-5 h-5" />
          </div>
          <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-white">Neural Evaluation</h4>
          <p className="text-xs text-white/50 leading-relaxed font-secondary">
            Automated test suites evaluate software performance and check container health before releasing milestone pay.
          </p>
        </div>

        <div className="p-7 glass-premium hover:border-neon-green/30 transition-all duration-300 rounded-[24px] space-y-4 hover:translate-y-[-4px]">
          <div className="w-10 h-10 bg-neon-green/10 text-neon-green flex items-center justify-center rounded-[16px] border border-neon-green/20">
            <Code2 className="w-5 h-5" />
          </div>
          <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-white">Escrow-Bound Vaults</h4>
          <p className="text-xs text-white/50 leading-relaxed font-secondary">
            Instantly releases funding tokens to target accounts upon validation check, securing peer-to-peer commerce.
          </p>
        </div>
      </section>

      {/* Gigs Preview Board */}
      <section className="max-w-7xl mx-auto w-full py-16 border-t border-white/10 z-10" id="landing-gigs-preview">
        <div className="flex justify-between items-end mb-10 flex-wrap gap-4">
          <div>
            <span className="text-[10px] font-mono tracking-widest text-neon-green uppercase font-bold">
              MARLET.AI GEOSPATIAL INTELLIGENCE & NODES
            </span>
            <h2 className="text-3xl font-extrabold uppercase tracking-tight font-display italic text-white mt-1.5">
              Trending Escrows Feed
            </h2>
          </div>
          <button
            onClick={() => onStartOnboarding('register')}
            className="text-xs text-neon-green hover:text-emerald-300 transition-colors flex items-center gap-2 font-mono tracking-widest uppercase font-bold group"
          >
            CREATE PROTOCOL ACCESS ({jobs.length} CONTRACTS) <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="landing-top-jobs-list">
          {topJobs.map((job) => (
            <motion.div
              key={job.id}
              onClick={() => onStartOnboarding('register')}
              whileHover={{ y: -4, scale: 1.01 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="p-7 glass-premium hover:border-neon-green/30 cursor-pointer rounded-[24px] transition-all duration-300 flex flex-col justify-between gap-6 shadow-md"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-neon-green bg-neon-green/10 border border-neon-green/20 px-3 py-1 rounded-[16px] uppercase tracking-wider">
                    {job.category}
                  </span>
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-widest">{job.level}</span>
                </div>
                <h4 className="text-lg font-bold text-white uppercase tracking-tight line-clamp-1 font-display">
                  {job.title}
                </h4>
                <p className="text-xs text-white/60 line-clamp-2 leading-relaxed font-secondary">
                  {job.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.skills.slice(0, 3).map((s) => (
                    <span key={s} className="text-[9px] font-mono text-white/50 bg-white/5 px-2.5 py-1 rounded-[16px] border border-white/10 uppercase">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-white/10 pt-5">
                <div>
                  <span className="text-xl font-black tracking-tight text-white font-display">${job.budget}</span>
                  <span className="text-[9px] font-mono text-white/40 ml-2 uppercase tracking-wider">{job.budgetType}</span>
                </div>
                <span className="text-[10px] font-mono text-white/50 uppercase tracking-widest">{job.duration}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer copyright */}
      <footer className="max-w-7xl mx-auto w-full pt-16 pb-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-end text-[10px] text-white/40 gap-8 z-10">
        <div className="flex space-x-12">
          {stats.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <p className="text-[9px] font-mono uppercase opacity-50 tracking-widest">{stat.label}</p>
              <p className={`text-base font-bold tracking-widest ${stat.isGreen ? 'text-neon-green font-mono' : 'text-white'}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>
        
        <div className="flex flex-col md:items-end gap-3 font-mono">
          <div className="flex gap-4">
            <a href="#" className="hover:text-neon-green transition uppercase tracking-wider">GDPR Compliance</a>
            <span>//</span>
            <a href="#" className="hover:text-neon-green transition uppercase tracking-wider">Smart-Escrow</a>
            <span>//</span>
            <a href="#" className="hover:text-neon-green transition uppercase tracking-wider">Telemetry</a>
          </div>
          <div className="opacity-50 text-right leading-tight uppercase tracking-wider">
            MARLET.AI Protocol // Status: Live & Optimized // Ver: 4.12.0
          </div>
        </div>
      </footer>
    </div>
  );
}

