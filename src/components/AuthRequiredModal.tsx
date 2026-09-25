import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, LogIn, UserPlus, X, Cpu } from 'lucide-react';
import PremiumButton from './PremiumButton';

interface AuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
  onRegister: () => void;
  title?: string;
  description?: string;
  targetRole?: string;
}

export default function AuthRequiredModal({
  isOpen,
  onClose,
  onLogin,
  onRegister,
  title = 'Authentication Required',
  description = 'Create an account or log in to continue to Sandbox and unlock verified workspaces.',
  targetRole
}: AuthRequiredModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        {/* Backdrop click to close */}
        <div 
          className="absolute inset-0" 
          onClick={onClose} 
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-md p-6 sm:p-8 rounded-[24px] bg-[#0c0d12]/90 border border-white/15 shadow-[0_25px_60px_rgba(0,0,0,0.9)] backdrop-blur-xl z-10 overflow-hidden"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-neon-green/20 rounded-full blur-3xl pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center text-center space-y-4">
            {/* Icon Header */}
            <div className="relative">
              <div className="w-16 h-16 rounded-[20px] bg-gradient-to-tr from-purple-950/80 to-black border border-purple-500/30 flex items-center justify-center shadow-lg shadow-purple-950/40">
                <ShieldAlert className="w-8 h-8 text-neon-green animate-pulse" />
              </div>
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-purple-900 border border-purple-400 text-[8px] font-mono text-purple-200 uppercase tracking-widest">
                GATED
              </span>
            </div>

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[9px] font-mono tracking-widest uppercase text-neon-green">
              <Cpu className="w-3 h-3 text-neon-green" />
              {targetRole ? `TARGET CAP: ${targetRole.toUpperCase()}` : 'PROTECTED PROTOCOL'}
            </div>

            {/* Title & Description */}
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold uppercase tracking-tight font-display italic text-white">
                {title}
              </h3>
              <p className="text-xs text-white/65 leading-relaxed font-secondary max-w-sm">
                {description}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="w-full pt-4 space-y-3">
              <PremiumButton
                variant="cta"
                onClick={onRegister}
                leftIcon={<UserPlus className="w-4 h-4" />}
                className="w-full !py-3 !rounded-[16px] text-xs uppercase font-bold tracking-wider"
              >
                Create Account
              </PremiumButton>

              <PremiumButton
                variant="secondary"
                onClick={onLogin}
                leftIcon={<LogIn className="w-4 h-4" />}
                className="w-full !py-3 !rounded-[16px] text-xs uppercase font-bold tracking-wider !border-white/15 hover:!border-neon-green"
              >
                Log In
              </PremiumButton>

              <button
                type="button"
                onClick={onClose}
                className="text-[10px] font-mono text-white/40 hover:text-white/70 transition-colors uppercase tracking-widest pt-1"
              >
                Dismiss & Return to Public Gateway
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
