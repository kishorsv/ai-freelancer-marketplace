import { useState, useEffect, useCallback } from 'react';
import { OnboardingStep, UserRole, UserProfile, Job } from './types';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import Dashboards from './components/Dashboards';
import OnlineNetworkMonitor from './components/OnlineNetworkMonitor';
import AuthRequiredModal from './components/AuthRequiredModal';
import ProfileDrawer from './components/ProfileDrawer';
import { INITIAL_JOBS, getSavedData, saveData } from './mockData';
import {
  Sparkles,
  RefreshCw,
  Cpu,
  ShieldAlert,
  ArrowRight,
  UserCheck,
  Satellite,
  User as UserIcon,
  LogOut,
  LogIn,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PremiumButton from './components/PremiumButton';
import MarletLogo from './components/MarletLogo';
import {
  apiGetSession,
  apiLogout,
  User as AuthUser,
  Profile as AuthProfile,
  getStoredToken
} from './lib/authApi';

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

  // Authenticated user state from real backend session
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isVerifyingSession, setIsVerifyingSession] = useState(true);

  // Modal & Drawer State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [pendingSandboxRole, setPendingSandboxRole] = useState<UserRole | null>(null);

  // --- Onboarding / Application Step state ---
  const [step, setStep] = useState<OnboardingStep>(() =>
    getSavedData<OnboardingStep>('current_onboarding_step', 'landing')
  );

  // --- Dynamic Jobs feed to sync across screens ---
  const [jobs, setJobs] = useState<Job[]>(() => getSavedData<Job[]>('jobs', INITIAL_JOBS));
  const [satelliteStatus, setSatelliteStatus] = useState<'CONNECTED' | 'OFFLINE'>('CONNECTED');

  // Verify real session on mount & restore state
  const checkSession = useCallback(async () => {
    setIsVerifyingSession(true);
    try {
      const data = await apiGetSession();
      if (data.authenticated && data.user) {
        setAuthUser(data.user);
        setUser((prev) => ({
          ...prev,
          id: data.user!.id,
          name: data.user!.full_name,
          email: data.user!.email,
          phone: data.user!.phone || prev.phone,
          role: data.user!.role,
          isVerified: data.user!.is_verified,
          kycStatus: data.user!.kyc_status as any,
          avatarUrl: data.user!.avatar_url,
          title: data.profile?.headline,
          bio: data.profile?.bio,
          hourlyRate: data.profile?.hourly_rate
        }));
      } else {
        setAuthUser(null);
      }
    } catch {
      setAuthUser(null);
    } finally {
      setIsVerifyingSession(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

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
    const finalRole = pendingSandboxRole || role;
    setPendingSandboxRole(null);
    handleUpdateUser({ role: finalRole, isVerified: true, kycStatus: 'verified' });
    setStep('dashboard');
    // Refresh auth state to sync
    checkSession();
  };

  // Switch roles on the fly (useful for dashboard exploration)
  const handleSwitchRole = (newRole: UserRole) => {
    handleUpdateUser({ role: newRole });
  };

  // Real Logout that revokes backend session
  const handleLogout = async () => {
    await apiLogout();
    setAuthUser(null);
    setUser({
      name: '',
      email: '',
      phone: '',
      role: null,
      isVerified: false,
      kycStatus: 'unverified'
    });
    setStep('landing');
  };

  // Reset demo storage to original state
  const handleResetData = async () => {
    await apiLogout();
    localStorage.clear();
    setAuthUser(null);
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

  // Protected Sandbox Trigger: checks real authentication before allowing entry!
  const handleProtectedSandboxTrigger = (targetRole: UserRole) => {
    if (authUser) {
      // Authenticated users directly enter the Sandbox!
      handleSwitchRole(targetRole);
      setStep('dashboard');
    } else {
      // Unauthenticated: present mandatory Authentication Required modal
      setPendingSandboxRole(targetRole);
      setIsAuthModalOpen(true);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#050505] font-sans antialiased text-white flex flex-col relative selection:bg-neon-green selection:text-black">
      {/* Auth Required Modal for Gated Sandbox Access */}
      <AuthRequiredModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        targetRole={pendingSandboxRole || undefined}
        onLogin={() => {
          setIsAuthModalOpen(false);
          setStep('login');
        }}
        onRegister={() => {
          setIsAuthModalOpen(false);
          setStep('register');
        }}
      />

      {/* Complete Profile Management Drawer */}
      <ProfileDrawer
        isOpen={isProfileDrawerOpen}
        onClose={() => setIsProfileDrawerOpen(false)}
        user={authUser}
        onUserUpdated={(updatedUser, updatedProfile) => {
          setAuthUser(updatedUser);
          setUser((prev) => ({
            ...prev,
            name: updatedUser.full_name,
            avatarUrl: updatedUser.avatar_url,
            role: updatedUser.role,
            isVerified: updatedUser.is_verified,
            kycStatus: updatedUser.kyc_status as any,
            title: updatedProfile?.headline,
            bio: updatedProfile?.bio,
            hourlyRate: updatedProfile?.hourly_rate
          }));
        }}
        onLogout={handleLogout}
      />

      {/* Premium Sticky Navigation Navbar with Glassmorphism */}
      <header className="sticky top-4 mx-4 md:mx-8 my-4 z-40 bg-black/60 backdrop-blur-xl border border-white/10 px-6 py-3 flex justify-between items-center rounded-[18px] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-all duration-300">
        <div className="flex items-center gap-3">
          <MarletLogo size={36} />
          <span className="flex flex-col select-none">
            <span className="font-display font-extrabold text-sm tracking-[0.16em] text-white uppercase italic">
              MARLET<span className="text-neon-green">.AI</span>
            </span>
            <span className="text-[7.5px] font-mono text-neon-green/90 uppercase tracking-[0.22em] leading-none">
              GEOSPATIAL & AI PROTOCOL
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

          {/* User Profile / Auth Action Buttons */}
          {authUser ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsProfileDrawerOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-[14px] bg-white/[0.04] border border-white/15 hover:border-neon-green/50 text-white transition-all duration-200"
                title="Open Profile & Settings"
              >
                <div className="w-6 h-6 rounded-full overflow-hidden border border-neon-green/50 bg-black flex items-center justify-center">
                  {authUser.avatar_url ? (
                    <img src={authUser.avatar_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5 text-neon-green" />
                  )}
                </div>
                <span className="text-[10px] font-mono font-bold max-w-[100px] truncate hidden sm:inline">
                  {authUser.full_name}
                </span>
                <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-neon-green/10 text-neon-green uppercase font-bold">
                  {authUser.role || 'PRO'}
                </span>
              </button>

              <PremiumButton
                variant="outline"
                onClick={handleLogout}
                leftIcon={<LogOut className="w-3 h-3" />}
                className="!h-9 !px-3 text-[9px] !rounded-[14px] !border-rose-500/30 hover:!border-rose-400 !text-rose-300"
                title="Sign Out"
              >
                LOGOUT
              </PremiumButton>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <PremiumButton
                variant="secondary"
                onClick={() => setStep('login')}
                leftIcon={<LogIn className="w-3 h-3" />}
                className="!h-9 !px-3 text-[9px] !rounded-[14px] !border-white/15 hover:!border-neon-green"
              >
                SIGN IN
              </PremiumButton>
              <PremiumButton
                variant="cta"
                onClick={() => setStep('register')}
                leftIcon={<UserPlus className="w-3 h-3" />}
                className="!h-9 !px-3.5 text-[9px] !rounded-[14px]"
              >
                GET STARTED
              </PremiumButton>
            </div>
          )}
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
                onStartOnboarding={(mode) => {
                  setStep(mode);
                }}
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
                  targetRole={pendingSandboxRole || undefined}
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
                onLogout={handleLogout}
                onSwitchRole={handleSwitchRole}
                onUpdateUser={handleUpdateUser}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- PROTECTED FLOATING SANDBOX TESTER CONTROL PANEL --- */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="p-5 glass-premium rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 hover:border-neon-green/40 max-w-[280px] font-mono text-[10px] space-y-4 transition-all duration-300 hover:translate-y-[-4px]">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-display font-extrabold text-neon-green flex items-center gap-2 uppercase tracking-widest text-[9px] italic">
              <Cpu className="w-4 h-4 text-neon-green animate-pulse" /> SANDBOX ASSIST
            </span>
            {authUser ? (
              <span className="text-[8px] font-mono px-2 py-0.5 rounded-full bg-neon-green/10 text-neon-green border border-neon-green/30 uppercase font-bold">
                AUTHENTICATED
              </span>
            ) : (
              <span className="text-[8px] font-mono px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40 uppercase font-bold">
                AUTH GATED
              </span>
            )}
          </div>

          <p className="text-white/50 leading-relaxed text-[8.5px] uppercase tracking-wide">
            {authUser
              ? 'Select verified workspace cap to evaluate real-time escrows and neural feeds.'
              : 'Authentication required. Click any cap to authenticate and launch secure sandbox.'}
          </p>

          <div className="space-y-2 pt-1">
            <button
              onClick={() => handleProtectedSandboxTrigger('freelancer')}
              className="w-full py-2.5 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white rounded-[16px] border border-white/10 hover:border-neon-green transition-all duration-300 flex items-center justify-between text-left font-display font-semibold hover:scale-[1.03] active:scale-95 hover:glow-green"
              title="Launch Freelancer Sandbox Workspace"
            >
              <span className="uppercase tracking-wider text-[9px]">💻 FREELANCER CAP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleProtectedSandboxTrigger('client')}
              className="w-full py-2.5 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white rounded-[16px] border border-white/10 hover:border-neon-green transition-all duration-300 flex items-center justify-between text-left font-display font-semibold hover:scale-[1.03] active:scale-95 hover:glow-green"
              title="Launch Solo Client Sandbox Workspace"
            >
              <span className="uppercase tracking-wider text-[9px]">👤 CLIENT CAP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleProtectedSandboxTrigger('company')}
              className="w-full py-2.5 px-3 bg-white/[0.03] hover:bg-neon-green hover:text-black text-white rounded-[16px] border border-white/10 hover:border-neon-green transition-all duration-300 flex items-center justify-between text-left font-display font-semibold hover:scale-[1.03] active:scale-95 hover:glow-green"
              title="Launch Enterprise Sandbox Workspace"
            >
              <span className="uppercase tracking-wider text-[9px]">🏢 ENTERPRISE CAP</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between text-[8px] text-white/40 border-t border-white/10 pt-2.5 uppercase tracking-widest font-bold">
            <span>ROUTE: {step}</span>
            <span>USER: {authUser ? authUser.username : 'GUEST'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
