import { useState, useEffect } from 'react';
import { OnboardingStep, UserRole, UserProfile, Job } from './types';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import Dashboards from './components/Dashboards';
import OnlineNetworkMonitor from './components/OnlineNetworkMonitor';
import { INITIAL_JOBS, getSavedData, saveData } from './mockData';
import { Sparkles, RefreshCw, Cpu, ShieldAlert, ArrowRight, UserCheck, Satellite } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PremiumButton from './components/PremiumButton';

export default function App() {
  // --- Persistent User Profile ---
  const [user, setUser] = useState<UserProfile>(() =>
    getSavedData<UserProfile>('user_profile', {
      name: '',
      email: '',
      phone: '',
      role: null,
      isVerified: false,
      kycStatus: 'unverified'
    })
  );

  // --- Onboarding / Application Step state ---
  const [step, setStep] = useState<OnboardingStep>(() =>
    getSavedData<OnboardingStep>('current_onboarding_step', 'landing')
  );

  // --- Dynamic Jobs feed to sync across screens ---
  const [jobs, setJobs] = useState<Job[]>(() => getSavedData<Job[]>('jobs', INITIAL_JOBS));
  const [satelliteStatus, setSatelliteStatus] = useState<'CONNECTED' | 'OFFLINE'>('CONNECTED');

  useEffect(() => {
    fetch('/api/satellite/health')
      .then((r) => r.json())
      .then((d) => {
        setSatelliteStatus(d.provider === 'connected' ? 'CONNECTED' : 'OFFLINE');
      })
      .catch(() => setSatelliteStatus('OFFLINE'));
  }, []);

  // Sync state changes back to localStorage
  useEffect(() => {
    saveData('user_profile', user);
  }, [user]);

  useEffect(() => {
    saveData('current_onboarding_step', step);
  }, [step]);

  // Handle profile updates
  const handleUpdateUser = (fields: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...fields }));
  };

  // Complete onboarding workflow and lock in role
  const handleCompleteOnboarding = (role: UserRole) => {
    handleUpdateUser({ role, isVerified: true, kycStatus: 'verified' });
    setStep('dashboard');
  };

  // Switch roles on the fly (useful for testing dashboards)
  const handleSwitchRole = (newRole: UserRole) => {
    handleUpdateUser({ role: newRole });
  };

  // Reset demo storage to original state
  const handleResetData = () => {
    localStorage.clear();
    setUser({
      name: '',
      email: '',
      phone: '',
      role: null,
      isVerified: false,
      kycStatus: 'unverified'
    });
    setStep('landing');
    setJobs(INITIAL_JOBS);
  };

  // Fast bypass onboarding to quickly preview dashboards
  const handleBypassOnboarding = (targetRole: UserRole) => {
    const mockNames: Record<UserRole, string> = {
      freelancer: 'Ada Lovelace (Lead AI)',
      client: 'Sarah Jenkins (Hiring Pro)',
      company: 'Autonomous Systems Corp',
      admin: 'Alex Mercer (Security)'
    };

    handleUpdateUser({
      name: mockNames[targetRole],
      email: `${targetRole}@sandbox-test.com`,
      phone: '+1 (555) 019-9988',
      role: targetRole,
      isVerified: true,
      kycStatus: 'verified'
    });
    setStep('dashboard');
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] font-sans antialiased text-white flex flex-col relative selection:bg-neon-green selection:text-black">
      {/* Premium Sticky Navigation Navbar with Glassmorphism */}
      <header className="sticky top-4 mx-4 md:mx-8 my-4 z-40 bg-black/60 backdrop-blur-xl border border-white/10 px-6 py-3 flex justify-between items-center rounded-[18px] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-neon-green to-purple-600 flex items-center justify-center glow-green transition-transform duration-300 hover:scale-110">
            <Cpu className="w-4 h-4 text-white" />
          </div>
          <span className="flex flex-col select-none">
            <span className="font-display font-extrabold text-xs tracking-widest text-white uppercase italic">
              CONGRUENT AI
            </span>
            <span className="text-[7.5px] font-mono text-neon-green uppercase tracking-widest leading-none">
              DECIDERE SECURE PROTOCOL
            </span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-white/60">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[10px] bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[9px] font-mono font-bold">
            <Satellite className="w-3 h-3 text-cyan-400" />
            <span>SATELLITE: {satelliteStatus}</span>
          </div>
          <OnlineNetworkMonitor />
          <span className="opacity-70 hidden lg:inline">
            UTC SYNC: {new Date().toISOString().split('T')[0]}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {step !== 'landing' && (
            <PremiumButton
              variant="secondary"
              onClick={() => setStep('landing')}
              className="!h-9 !px-4 text-[9px] !rounded-[14px]"
            >
              ◀ BACK GATEWAY
            </PremiumButton>
          )}
          <PremiumButton
            variant="outline"
            onClick={() => handleResetData()}
            className="!h-9 !px-4 text-[9px] !rounded-[14px] !border-rose-500/30 hover:!border-rose-400 !text-rose-300"
          >
            FLUSH STATE
          </PremiumButton>
        </div>
      </header>

      {/* Primary Routing Area */}
      <div className="flex-1 flex flex-col z-10">
        <AnimatePresence mode="wait">
          {step === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="w-full"
            >
              <LandingPage
                jobs={jobs}
                onStartOnboarding={(mode) => setStep(mode)}
              />
            </motion.div>
          )}

          {step !== 'landing' && step !== 'dashboard' && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, scale: 0.98, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -20 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="w-full flex-1 flex items-center justify-center py-8 px-4 md:px-6"
            >
              <div className="w-full max-w-2xl relative">
                <Onboarding
                  currentStep={step}
                  setStep={setStep}
                  user={user}
                  updateUser={handleUpdateUser}
                  onComplete={handleCompleteOnboarding}
                />
              </div>
            </motion.div>
          )}

          {step === 'dashboard' && user.role && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="w-full flex-1"
            >
              <Dashboards
                role={user.role}
                user={user}
                onLogout={handleResetData}
                onSwitchRole={handleSwitchRole}
                onUpdateUser={handleUpdateUser}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- PREMIUM FLOATING SANDBOX TESTER CONTROL PANEL --- */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="p-5 glass-premium rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 hover:border-neon-green/40 max-w-[280px] font-mono text-[10px] space-y-4 transition-all duration-300 hover:translate-y-[-4px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-display font-extrabold text-neon-green flex items-center gap-2 uppercase tracking-widest text-[9px] italic">
              <Cpu className="w-4 h-4 text-neon-green animate-pulse" /> SANDBOX ASSIST
            </span>
          </div>

          <p className="text-white/50 leading-relaxed text-[8.5px] uppercase tracking-wide">
            Instantly switch profiles to evaluate dashboards, escrow tools, and neural matching feeds.
          </p>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => handleBypassOnboarding('freelancer')}
              className="w-full py-2.5 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white rounded-[16px] border border-white/10 hover:border-neon-green transition-all duration-300 flex items-center justify-between text-left font-display font-semibold hover:scale-[1.03] active:scale-95 hover:glow-green"
            >
              <span className="uppercase tracking-wider text-[9px]">💻 FREELANCER CAP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleBypassOnboarding('client')}
              className="w-full py-2.5 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white rounded-[16px] border border-white/10 hover:border-neon-green transition-all duration-300 flex items-center justify-between text-left font-display font-semibold hover:scale-[1.03] active:scale-95 hover:glow-green"
            >
              <span className="uppercase tracking-wider text-[9px]">👤 CLIENT CAP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleBypassOnboarding('company')}
              className="w-full py-2.5 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white rounded-[16px] border border-white/10 hover:border-neon-green transition-all duration-300 flex items-center justify-between text-left font-display font-semibold hover:scale-[1.03] active:scale-95 hover:glow-green"
            >
              <span className="uppercase tracking-wider text-[9px]">🏢 ENTERPRISE CAP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between text-[8px] text-white/40 border-t border-white/10 pt-2.5 uppercase tracking-widest font-bold">
            <span>ROUTE: {step}</span>
            <span>ROLE: {user.role || 'NONE'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
