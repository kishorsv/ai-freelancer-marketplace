import React, { useState, useRef, useEffect } from 'react';
import { OnboardingStep, UserRole, UserProfile } from '../types';
import WebcamScanner from './WebcamScanner';
import { isFirebaseConnected, auth, signInWithPopup, googleProvider } from '../lib/firebase';
import PremiumButton from './PremiumButton';
import {
  Lock,
  Mail,
  User,
  Phone,
  ShieldCheck,
  Briefcase,
  Building2,
  Cpu,
  ArrowRight,
  ArrowLeft,
  Check,
  FileText,
  CreditCard,
  Building,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OnboardingProps {
  currentStep: OnboardingStep;
  setStep: (step: OnboardingStep) => void;
  user: UserProfile;
  updateUser: (fields: Partial<UserProfile>) => void;
  onComplete: (role: UserRole) => void;
}

export default function Onboarding({
  currentStep,
  setStep,
  user,
  updateUser,
  onComplete
}: OnboardingProps) {
  // Login / Register fields
  const [authMode, setAuthMode] = useState<'login' | 'register'>(currentStep === 'login' ? 'login' : 'register');
  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    password: '',
    phone: user.phone || '',
    agreeTerms: true
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Verifications
  const [emailCode, setEmailCode] = useState(['', '', '', '']);
  const [phoneCode, setPhoneCode] = useState(['', '', '', '']);
  const [kycDoc, setKycDoc] = useState<'passport' | 'license' | 'id'>('passport');
  const [kycSubStep, setKycSubStep] = useState<'doc-select' | 'camera'>('doc-select');

  // Input refs for auto-focus moving
  const emailRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];
  const phoneRefs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)];

  // Update authMode when currentStep triggers login/register externally
  useEffect(() => {
    if (currentStep === 'login') setAuthMode('login');
    if (currentStep === 'register') setAuthMode('register');
  }, [currentStep]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[e.target.name];
        return copy;
      });
    }
  };

  const validateAuth = () => {
    const newErrors: Record<string, string> = {};
    if (authMode === 'register' && !formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (authMode === 'register' && !formData.agreeTerms) {
      newErrors.agreeTerms = 'You must accept the terms & conditions';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAuth()) return;

    updateUser({
      name: formData.name || user.name || 'Anonymous User',
      email: formData.email
    });

    if (authMode === 'register') {
      setStep('email-verification');
    } else {
      // Direct login to role selection (skip verification for speed, or let them select)
      if (user.isVerified) {
        setStep('role-selection');
      } else {
        setStep('email-verification');
      }
    }
  };

  const handleGoogleSignIn = async () => {
    if (isFirebaseConnected && auth && googleProvider) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const loggedUser = result.user;
        if (loggedUser) {
          updateUser({
            name: loggedUser.displayName || 'Google User',
            email: loggedUser.email || '',
            avatarUrl: loggedUser.photoURL || '',
            isVerified: true,
            kycStatus: 'verified'
          });
          setStep('role-selection');
        }
      } catch (err) {
        console.error("Google Sign-In failed: ", err);
        alert("Google Sign-In failed. Please try again or use standard sandbox credentials.");
      }
    } else {
      // Simulate Google Popup Sign-in for flawless local preview experience
      const name = 'Dr. Evelyn Carter (Google Auth)';
      const email = 'evelyn.ai@google-auth.com';
      updateUser({
        name,
        email,
        phone: '+1 (555) 019-2834',
        isVerified: true,
        kycStatus: 'verified'
      });
      setStep('role-selection');
    }
  };

  // Skip or preset quick fill values for test users
  const applyPreset = (preset: 'freelancer' | 'client' | 'company' | 'admin') => {
    if (preset === 'freelancer') {
      setFormData({
        name: 'Dr. Evelyn Carter',
        email: 'evelyn.ai@marketplace.com',
        password: 'password123',
        phone: '+1 (555) 019-2834',
        agreeTerms: true
      });
      updateUser({
        name: 'Dr. Evelyn Carter',
        email: 'evelyn.ai@marketplace.com',
        phone: '+1 (555) 019-2834',
        role: 'freelancer',
        title: 'Senior LLM Researcher',
        skills: ['PyTorch', 'vLLM', 'QLoRA', 'Hugging Face', 'Kubernetes'],
        hourlyRate: 110,
        bio: 'Harnessing the power of custom fine-tuned foundational models for high-consequence compliance systems.',
        isVerified: true,
        kycStatus: 'verified'
      });
      onComplete('freelancer');
    } else if (preset === 'client') {
      setFormData({
        name: 'Marcus Vance',
        email: 'marcus@omnidoc.corp',
        password: 'password123',
        phone: '+1 (555) 018-9922',
        agreeTerms: true
      });
      updateUser({
        name: 'Marcus Vance',
        email: 'marcus@omnidoc.corp',
        phone: '+1 (555) 018-9922',
        role: 'client',
        isVerified: true,
        kycStatus: 'verified'
      });
      onComplete('client');
    } else if (preset === 'company') {
      setFormData({
        name: 'Sophia Martinez',
        email: 'sophia@autonomous.ai',
        password: 'password123',
        phone: '+1 (555) 017-4839',
        agreeTerms: true
      });
      updateUser({
        name: 'Sophia Martinez',
        email: 'sophia@autonomous.ai',
        phone: '+1 (555) 017-4839',
        role: 'company',
        isVerified: true,
        kycStatus: 'verified'
      });
      onComplete('company');
    } else {
      setFormData({
        name: 'Alex Mercer',
        email: 'alex.mercer@sec.guard',
        password: 'password123',
        phone: '+1 (555) 011-9988',
        agreeTerms: true
      });
      updateUser({
        name: 'Alex Mercer',
        email: 'alex.mercer@sec.guard',
        phone: '+1 (555) 011-9988',
        role: 'admin',
        isVerified: true,
        kycStatus: 'verified'
      });
      onComplete('admin');
    }
  };

  // Verification handling
  const handleCodeChange = (
    val: string,
    index: number,
    codeArr: string[],
    setCode: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.RefObject<HTMLInputElement>[]
  ) => {
    const singleDigit = val.slice(-1);
    const updated = [...codeArr];
    updated[index] = singleDigit;
    setCode(updated);

    if (singleDigit && index < 3) {
      refs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
    codeArr: string[],
    setCode: React.Dispatch<React.SetStateAction<string[]>>,
    refs: React.RefObject<HTMLInputElement>[]
  ) => {
    if (e.key === 'Backspace' && !codeArr[index] && index > 0) {
      refs[index - 1].current?.focus();
      const updated = [...codeArr];
      updated[index - 1] = '';
      setCode(updated);
    }
  };

  const handleEmailVerify = () => {
    // Treat any code as valid, default code hint 1234
    setStep('phone-verification');
  };

  const handlePhoneVerify = () => {
    updateUser({ phone: formData.phone || '+1 (555) 019-0000' });
    setStep('kyc');
  };

  const handleKycSuccess = (docType: string) => {
    updateUser({
      kycStatus: 'verified',
      kycDocumentType: docType,
      isVerified: true
    });
    setStep('role-selection');
  };

  const handleRoleSelect = (role: UserRole) => {
    updateUser({ role });
    onComplete(role);
  };

  return (
    <div className="w-full max-w-xl mx-auto" id="onboarding-flow-container">
      {/* Step Progress Tracker */}
      <div className="mb-8 px-4" id="onboarding-progress-indicator">
        <div className="flex justify-between items-center text-[9px] md:text-[10px] font-bold text-white/40 font-mono tracking-widest uppercase">
          <span className={currentStep === 'login' || currentStep === 'register' ? 'text-neon-green' : ''}>
            01. SECURITY CREDS
          </span>
          <span className={currentStep.includes('verification') ? 'text-neon-green' : ''}>
            02. CONTACTS
          </span>
          <span className={currentStep === 'kyc' ? 'text-neon-green' : ''}>
            03. KYC TRUST
          </span>
          <span className={currentStep === 'role-selection' ? 'text-neon-green' : ''}>
            04. DEFINE ROLE
          </span>
        </div>
        <div className="h-[3px] bg-white/5 mt-3 overflow-hidden flex rounded-full">
          <div
            className={`h-full bg-gradient-to-r from-neon-green to-emerald-400 transition-all duration-500 rounded-full ${
              currentStep === 'login' || currentStep === 'register'
                ? 'w-1/4'
                : currentStep.includes('verification')
                ? 'w-2/4'
                : currentStep === 'kyc'
                ? 'w-3/4'
                : 'w-full'
            }`}
          ></div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* LOGIN / REGISTER SCREEN */}
        {(currentStep === 'login' || currentStep === 'register') && (
          <motion.div
            key="auth-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="glass-premium rounded-[28px] p-6 md:p-8 shadow-2xl relative overflow-hidden border border-white/10 hover:border-neon-green/10 transition-all duration-300"
          >
            {/* Direct Shortcut Presets for testing */}
            <div className="mb-6 p-4 rounded-[18px] bg-white/[0.02] border border-white/10 hover:border-neon-green/30 transition-colors">
              <span className="text-[9px] font-mono text-neon-green uppercase tracking-widest font-bold block mb-2.5">
                ⚡ Agent Sandbox Speed Test presets
              </span>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => applyPreset('freelancer')}
                  className="py-1.5 px-2 bg-transparent hover:bg-neon-green hover:text-black border border-white/10 hover:border-neon-green text-[10px] text-white transition-all text-center font-bold font-mono truncate uppercase rounded-[12px]"
                  title="Logs you in directly as an experienced Freelancer"
                >
                  💻 Free
                </button>
                <button
                  onClick={() => applyPreset('client')}
                  className="py-1.5 px-2 bg-transparent hover:bg-neon-green hover:text-black border border-white/10 hover:border-neon-green text-[10px] text-white transition-all text-center font-bold font-mono truncate uppercase rounded-[12px]"
                  title="Logs you in directly as an individual client seeking AI help"
                >
                  👤 Clnt
                </button>
                <button
                  onClick={() => applyPreset('company')}
                  className="py-1.5 px-2 bg-transparent hover:bg-neon-green hover:text-black border border-white/10 hover:border-neon-green text-[10px] text-white transition-all text-center font-bold font-mono truncate uppercase rounded-[12px]"
                  title="Logs you in directly as an Enterprise team with multiple jobs"
                >
                  🏢 Comp
                </button>
                <button
                  onClick={() => applyPreset('admin')}
                  className="py-1.5 px-2 bg-transparent hover:bg-red-500 hover:text-white border border-white/10 hover:border-red-500 text-[10px] text-white transition-all text-center font-bold font-mono truncate uppercase rounded-[12px]"
                  title="Logs you in directly as Platform Security Administrator"
                >
                  🛡️ Admn
                </button>
              </div>
            </div>

            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3 text-neon-green rounded-[16px]">
                <Cpu className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-white uppercase italic font-display">
                {authMode === 'register' ? 'Create security credentials' : 'Welcome back to the matrix'}
              </h2>
              <p className="text-xs text-white/50 mt-1 leading-relaxed font-secondary">
                {authMode === 'register'
                  ? 'Join the primary workspace matching verified AI models with enterprise goals.'
                  : 'Enter your credentials to manage active AI projects & contracts.'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-5">
              {authMode === 'register' && (
                <div>
                  <label className="block text-[10px] font-mono tracking-wider uppercase text-white/50 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 w-4 h-4 text-white/40" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Niels Bohr"
                      className="w-full bg-white/[0.03] border border-white/10 focus:border-neon-green focus:ring-4 focus:ring-neon-green/10 rounded-[16px] pl-12 pr-4 py-3.5 text-sm text-white outline-none transition-all duration-300 font-mono"
                    />
                  </div>
                  {errors.name && <p className="text-[10px] font-mono text-rose-500 mt-1 uppercase tracking-wide">{errors.name}</p>}
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono tracking-wider uppercase text-white/50 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-white/40" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="you@ai-agency.com"
                    className="w-full bg-white/[0.03] border border-white/10 focus:border-neon-green focus:ring-4 focus:ring-neon-green/10 rounded-[16px] pl-12 pr-4 py-3.5 text-sm text-white outline-none transition-all duration-300 font-mono"
                  />
                </div>
                {errors.email && <p className="text-[10px] font-mono text-rose-500 mt-1 uppercase tracking-wide">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-[10px] font-mono tracking-wider uppercase text-white/50 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-white/40" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-white/[0.03] border border-white/10 focus:border-neon-green focus:ring-4 focus:ring-neon-green/10 rounded-[16px] pl-12 pr-4 py-3.5 text-sm text-white outline-none transition-all duration-300 font-mono"
                  />
                </div>
                {errors.password && <p className="text-[10px] font-mono text-rose-500 mt-1 uppercase tracking-wide">{errors.password}</p>}
              </div>

              {authMode === 'register' ? (
                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={(e) => setFormData((p) => ({ ...p, agreeTerms: e.target.checked }))}
                    className="mt-1 border-white/20 bg-black text-neon-green focus:ring-0 rounded-[4px] w-4 h-4"
                  />
                  <label htmlFor="agreeTerms" className="text-[10px] text-white/50 leading-relaxed uppercase tracking-wide font-secondary">
                    I agree to the GDPR terms, smart-escrow protocol rules, and verified freelancer system operations.
                  </label>
                </div>
              ) : (
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="rememberMe"
                      defaultChecked
                      className="border-white/20 bg-black text-neon-green focus:ring-0 rounded-[4px] w-4 h-4"
                    />
                    <label htmlFor="rememberMe" className="text-[10px] text-white/50 uppercase tracking-wide font-secondary">
                      Keep logged in
                    </label>
                  </div>
                  <button type="button" className="text-[10px] text-neon-green hover:underline uppercase tracking-wide font-mono font-bold">
                    [ Forgot Keypair? ]
                  </button>
                </div>
              )}

              <PremiumButton
                type="submit"
                variant="primary"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full mt-4"
                id="submit-auth-btn"
              >
                {authMode === 'register' ? 'Register Account' : 'Authenticate Identity'}
              </PremiumButton>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-widest font-mono">
                  <span className="px-3 bg-[#050505] text-white/40 text-[9px]">OR ENCRYPTED AUTH</span>
                </div>
              </div>

              <PremiumButton
                type="button"
                variant="secondary"
                onClick={handleGoogleSignIn}
                leftIcon={
                  <svg className="w-4 h-4 text-neon-green" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="currentColor" fillOpacity="0.8"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="currentColor" fillOpacity="0.7"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="currentColor" fillOpacity="0.9"/>
                  </svg>
                }
                className="w-full"
                id="google-signin-btn"
              >
                {isFirebaseConnected ? 'Sign in with Google' : 'Google Sign-In (Sandbox Mode)'}
              </PremiumButton>
            </form>

            <div className="mt-6 text-center border-t border-white/10 pt-5">
              <span className="text-[11px] text-white/40 uppercase tracking-wider font-mono">
                {authMode === 'register' ? 'Already have an account?' : 'Need a marketplace key?'}{' '}
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === 'register' ? 'login' : 'register')}
                  className="text-neon-green font-bold hover:underline ml-1"
                >
                  {authMode === 'register' ? '[ ACCESS PLATFORM ]' : '[ GENERATE KEY ]'}
                </button>
              </span>
            </div>
          </motion.div>
        )}

        {/* EMAIL VERIFICATION SCREEN */}
        {currentStep === 'email-verification' && (
          <motion.div
            key="email-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-premium rounded-[28px] p-6 md:p-8 shadow-2xl text-center border border-white/10 transition-all"
          >
            <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-neon-green rounded-[16px]">
              <Mail className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-extrabold text-white uppercase tracking-tight font-display italic">Check your secure inbox</h2>
            <p className="text-xs text-white/50 max-w-sm mx-auto mt-2 leading-relaxed font-secondary">
              We have generated and dispatched a 4-digit temporal token to{' '}
              <span className="text-neon-green font-bold font-mono">{formData.email || 'your email'}</span>.
            </p>

            {/* Quick Helper Pin code */}
            <div className="mt-4 inline-block px-4 py-1.5 bg-white/5 border border-white/10 rounded-[12px] text-[9px] font-mono text-white/40 uppercase tracking-widest">
              DEBUG CODE HINT: Fill <span className="text-neon-green font-bold font-mono">1234</span> or any digits.
            </div>

            <div className="flex justify-center gap-3.5 my-6">
              {emailCode.map((digit, i) => (
                <input
                  key={i}
                  ref={emailRefs[i]}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) =>
                    handleCodeChange(e.target.value, i, emailCode, setEmailCode, emailRefs)
                  }
                  onKeyDown={(e) => handleKeyDown(e, i, emailCode, setEmailCode, emailRefs)}
                  className="w-12 h-12 bg-white/[0.03] border border-white/10 focus:border-neon-green focus:ring-4 focus:ring-neon-green/10 text-center text-xl font-bold text-neon-green outline-none transition rounded-[12px] font-mono"
                />
              ))}
            </div>

            <div className="space-y-4">
              <PremiumButton
                onClick={handleEmailVerify}
                variant="primary"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full"
                id="verify-email-btn"
              >
                Verify Code
              </PremiumButton>

              <div className="flex justify-between items-center text-[10px] font-mono tracking-widest uppercase text-white/40 px-1 pt-2">
                <button
                  onClick={() => setStep('register')}
                  className="flex items-center gap-1.5 hover:text-white transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  onClick={() => setEmailCode(['1', '2', '3', '4'])}
                  className="text-neon-green hover:underline font-bold"
                >
                  Auto-fill 1234
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* PHONE VERIFICATION SCREEN */}
        {currentStep === 'phone-verification' && (
          <motion.div
            key="phone-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-premium rounded-[28px] p-6 md:p-8 shadow-2xl text-center border border-white/10 transition-all"
          >
            <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4 text-neon-green rounded-[16px]">
              <Smartphone className="w-6 h-6" />
            </div>

            <h2 className="text-xl font-extrabold text-white uppercase tracking-tight font-display italic">Setup secure SMS telemetry</h2>
            <p className="text-xs text-white/50 max-w-sm mx-auto mt-2 leading-relaxed font-secondary">
              For real-time smart-escrow milestone payouts and alerts, link your physical phone.
            </p>

            <div className="my-5 max-w-sm mx-auto">
              <div className="flex rounded-[16px] bg-white/[0.03] border border-white/10 focus-within:border-neon-green focus-within:ring-4 focus-within:ring-neon-green/10 transition duration-300 overflow-hidden">
                <select className="bg-transparent border-r border-white/10 text-xs font-mono text-neon-green px-3 py-3.5 outline-none rounded-none">
                  <option>🇺🇸 +1</option>
                  <option>🇬🇧 +44</option>
                  <option>🇮🇳 +91</option>
                  <option>🇩🇪 +49</option>
                  <option>🇸🇬 +65</option>
                </select>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="(555) 019-2834"
                  className="flex-1 bg-transparent px-4 py-3.5 text-sm text-white outline-none font-mono"
                />
              </div>
            </div>

            {/* Simulated interactive token block */}
            <div className="bg-white/[0.02] p-5 border border-white/10 rounded-[18px] mb-6 text-left">
              <span className="block text-[9px] font-mono text-white/40 uppercase tracking-widest mb-3">
                SMS TOKEN CHALLENGE // Enter passcode:
              </span>
              <div className="flex justify-center gap-3">
                {phoneCode.map((digit, i) => (
                  <input
                    key={i}
                    ref={phoneRefs[i]}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) =>
                      handleCodeChange(e.target.value, i, phoneCode, setPhoneCode, phoneRefs)
                    }
                    onKeyDown={(e) => handleKeyDown(e, i, phoneCode, setPhoneCode, phoneRefs)}
                    className="w-10 h-10 bg-white/[0.03] border border-white/10 focus:border-neon-green focus:ring-4 focus:ring-neon-green/10 text-center text-base font-bold text-neon-green outline-none transition rounded-[10px] font-mono"
                  />
                ))}
              </div>
              <p className="text-[9px] font-mono text-white/35 text-center mt-3.5 uppercase tracking-wider">
                SMS code is <span className="text-neon-green font-bold">5678</span>. Click standard fill below if needed.
              </p>
            </div>

            <div className="space-y-4">
              <PremiumButton
                onClick={handlePhoneVerify}
                variant="primary"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full"
                id="verify-phone-btn"
              >
                Validate Mobile Device
              </PremiumButton>

              <div className="flex justify-between items-center text-[10px] font-mono tracking-widest uppercase text-white/40 px-1 pt-2">
                <button
                  onClick={() => setStep('email-verification')}
                  className="flex items-center gap-1.5 hover:text-white transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  onClick={() => setPhoneCode(['5', '6', '7', '8'])}
                  className="text-neon-green hover:underline font-bold"
                >
                  Auto-fill 5678
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* IDENTITY (KYC) SCREEN */}
        {currentStep === 'kyc' && (
          <motion.div
            key="kyc-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="glass-premium rounded-[28px] p-6 md:p-8 shadow-2xl border border-white/10 transition-all duration-300"
          >
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3 text-neon-green rounded-[16px]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-extrabold text-white uppercase tracking-tight font-display italic">Identity KYC Trust Verification</h2>
              <p className="text-xs text-white/50 max-w-sm mx-auto mt-1 leading-relaxed font-secondary">
                To guarantee zero-fraud enterprise interactions, match your physical identity documents using local biometric visual classification.
              </p>
            </div>

            {kycSubStep === 'doc-select' ? (
              <div className="space-y-5" id="kyc-doc-select-layout">
                <span className="block text-[9px] font-mono tracking-widest text-white/40 uppercase font-bold mb-1">
                  Select Legal Identity document to scan:
                </span>
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => setKycDoc('passport')}
                    className={`p-5 text-left flex items-center gap-4 transition-all duration-300 rounded-[20px] border ${
                      kycDoc === 'passport'
                        ? 'bg-neon-green/5 border-neon-green text-neon-green font-bold'
                        : 'bg-white/[0.01] border-white/10 text-white/40 hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-white rounded-[12px]">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-tight font-display">International Passport</h4>
                      <p className="text-xs text-white/50 mt-0.5 leading-relaxed font-secondary">Scans photo ID page, MRZ tracking code, and biometric signatures.</p>
                    </div>
                    {kycDoc === 'passport' && <Check className="w-5 h-5 text-neon-green ml-auto" />}
                  </button>

                  <button
                    onClick={() => setKycDoc('license')}
                    className={`p-5 text-left flex items-center gap-4 transition-all duration-300 rounded-[20px] border ${
                      kycDoc === 'license'
                        ? 'bg-neon-green/5 border-neon-green text-neon-green font-bold'
                        : 'bg-white/[0.01] border-white/10 text-white/40 hover:bg-white/[0.03] hover:border-white/20'
                    }`}
                  >
                    <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-white rounded-[12px]">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-tight font-display">Driver's License</h4>
                      <p className="text-xs text-white/50 mt-0.5 leading-relaxed font-secondary">Scans regional issuing agency stamp, state serial codes, and full name.</p>
                    </div>
                    {kycDoc === 'license' && <Check className="w-5 h-5 text-neon-green ml-auto" />}
                  </button>

                  <button
                    onClick={() => setKycDoc('id')}
                    className={`p-5 text-left flex items-center gap-4 transition-all duration-300 rounded-[20px] border ${
                      kycDoc === 'id'
                        ? 'bg-neon-green/5 border-neon-green text-neon-green font-bold'
                        : 'bg-white/[0.01] border-white/10 text-white/40 hover:bg-white/[0.03] hover:border-white/20'
                    }`}
                  >
                    <div className="w-10 h-10 bg-white/5 flex items-center justify-center text-white rounded-[12px]">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-tight font-display">Government National ID</h4>
                      <p className="text-xs text-white/50 mt-0.5 leading-relaxed font-secondary">Scans federal tracking numbers, legal signature nodes, and holograph seals.</p>
                    </div>
                    {kycDoc === 'id' && <Check className="w-5 h-5 text-neon-green ml-auto" />}
                  </button>
                </div>

                <div className="flex gap-4 pt-4">
                  <PremiumButton
                    onClick={() => setStep('phone-verification')}
                    variant="secondary"
                    className="flex-1"
                  >
                    Back to Mobile
                  </PremiumButton>
                  <PremiumButton
                    onClick={() => setKycSubStep('camera')}
                    variant="primary"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="flex-1"
                    id="confirm-doc-type-btn"
                  >
                    Begin Face Scan
                  </PremiumButton>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <button
                  onClick={() => setKycSubStep('doc-select')}
                  className="text-[10px] font-mono uppercase tracking-widest text-neon-green hover:underline flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to document selection
                </button>
                <div className="border border-white/10 rounded-[20px] p-4 bg-black/60">
                  <WebcamScanner
                    documentType={
                      kycDoc === 'passport'
                        ? 'International Passport'
                        : kycDoc === 'license'
                        ? 'Driver License'
                        : 'Government ID'
                    }
                    onSuccess={handleKycSuccess}
                  />
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ROLE SELECTION SCREEN */}
        {currentStep === 'role-selection' && (
          <motion.div
            key="role-step"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6"
          >
            <div className="text-center mb-6 glass-premium border border-white/10 p-6 md:p-8 rounded-[28px] shadow-2xl">
              <span className="text-[9px] font-mono text-neon-green font-bold tracking-widest uppercase bg-neon-green/10 px-3.5 py-1.5 border border-neon-green/30 select-none rounded-[12px]">
                ✓ SECURITY KYC COMPLIANT
              </span>
              <h2 className="text-2xl font-extrabold text-white uppercase mt-4 font-display italic">Select your platform role</h2>
              <p className="text-xs text-white/50 mt-2 max-w-sm mx-auto leading-relaxed font-secondary">
                Customize your dashboard workspace. You can switch roles or modify profiles anytime from your secure control panel.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="role-selection-grid">
              {/* FREELANCER CARD */}
              <button
                onClick={() => handleRoleSelect('freelancer')}
                className="group bg-white/[0.01] hover:bg-white/[0.03] border border-white/10 hover:border-neon-green/40 p-6 text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden h-68 shadow-xl rounded-[24px] hover:scale-[1.02] active:scale-95"
                id="select-freelancer-role"
              >
                <div>
                  <div className="w-10 h-10 rounded-[12px] bg-white/5 text-neon-green flex items-center justify-center mb-4 group-hover:scale-105 transition duration-300">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight group-hover:text-neon-green transition font-display">AI Freelancer</h3>
                  <p className="text-xs text-white/50 mt-2.5 leading-relaxed font-secondary">
                    Write customized pipelines, fine-tune LLMs, design autonomous prompt agents, and secure contracts.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest font-semibold flex items-center gap-1.5 pt-4 border-t border-white/10 w-full group-hover:text-neon-green transition">
                  Apply for Jobs <ArrowRight className="w-3.5 h-3.5 text-neon-green" />
                </span>
              </button>

              {/* CLIENT CARD */}
              <button
                onClick={() => handleRoleSelect('client')}
                className="group bg-white/[0.01] hover:bg-white/[0.03] border border-white/10 hover:border-neon-green/40 p-6 text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden h-68 shadow-xl rounded-[24px] hover:scale-[1.02] active:scale-95"
                id="select-client-role"
              >
                <div>
                  <div className="w-10 h-10 rounded-[12px] bg-white/5 text-neon-green flex items-center justify-center mb-4 group-hover:scale-105 transition duration-300">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight group-hover:text-neon-green transition font-display">Solo Client</h3>
                  <p className="text-xs text-white/50 mt-2.5 leading-relaxed font-secondary">
                    Post AI requirements, recruit specialized engineers, verify deliverables, and release escrows.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest font-semibold flex items-center gap-1.5 pt-4 border-t border-white/10 w-full group-hover:text-neon-green transition">
                  Hire Freelancers <ArrowRight className="w-3.5 h-3.5 text-neon-green" />
                </span>
              </button>

              {/* COMPANY CARD */}
              <button
                onClick={() => handleRoleSelect('company')}
                className="group bg-white/[0.01] hover:bg-white/[0.03] border border-white/10 hover:border-neon-green/40 p-6 text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden h-68 shadow-xl rounded-[24px] hover:scale-[1.02] active:scale-95"
                id="select-company-role"
              >
                <div>
                  <div className="w-10 h-10 rounded-[12px] bg-white/5 text-neon-green flex items-center justify-center mb-4 group-hover:scale-105 transition duration-300">
                    <Building className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white uppercase tracking-tight group-hover:text-neon-green transition font-display">Enterprise</h3>
                  <p className="text-xs text-white/50 mt-2.5 leading-relaxed font-secondary">
                    Scale up enterprise AI workflows, manage teams, secure SOC-2 compliant multi-job pipelines.
                  </p>
                </div>
                <span className="text-[10px] font-mono text-white/30 uppercase tracking-widest font-semibold flex items-center gap-1.5 pt-4 border-t border-white/10 w-full group-hover:text-neon-green transition">
                  Enterprise Work <ArrowRight className="w-3.5 h-3.5 text-neon-green" />
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
