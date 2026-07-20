import React, { useRef } from 'react';
import { motion, HTMLMotionProps } from 'motion/react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'cta' | 'fab';

interface PremiumButtonProps extends Omit<HTMLMotionProps<'button'>, 'variant'> {
  variant?: ButtonVariant;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
}

export const PremiumButton: React.FC<PremiumButtonProps> = ({
  children,
  variant = 'primary',
  leftIcon,
  rightIcon,
  loading = false,
  loadingText = 'Loading...',
  disabled = false,
  className = '',
  ...props
}) => {
  const isFab = variant === 'fab';

  // Base typography & sizing classes based on design guidelines
  // Desktop height: 48px (h-12), Mobile height: 44px (h-11)
  // Border Radius: 18px (rounded-[18px])
  // Font Family: font-sans (Inter), weight: 600 or 700 (font-semibold/font-bold)
  // Slight italic style for premium look
  // Letter spacing: 0.3px (tracking-[0.3px])
  const baseClasses = `
    inline-flex items-center justify-center 
    font-sans font-semibold italic tracking-[0.3px]
    transition-all duration-300 ease-out
    cursor-pointer outline-none select-none
    focus:ring-2 focus:ring-purple-500/80 focus:ring-offset-2 focus:ring-offset-black
    active:scale-[0.97]
  `.replace(/\s+/g, ' ').trim();

  // Custom visual styles for variants
  const variantStyles: Record<ButtonVariant, string> = {
    primary: `
      bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600
      bg-[size:200%_auto] text-white
      rounded-[18px] h-11 md:h-12 px-7 py-3.5
      shadow-[0_4px_14px_0_rgba(79,70,229,0.3)]
      hover:bg-[position:right_center]
      hover:shadow-[0_6px_20px_rgba(168,85,247,0.4)]
      border border-white/10
      relative overflow-hidden
      before:absolute before:inset-0 before:bg-white/10 before:opacity-0 hover:before:opacity-100 before:transition-opacity
    `,
    secondary: `
      bg-white/10 backdrop-blur-md text-white
      rounded-[18px] h-11 md:h-12 px-7 py-3.5
      border border-white/20 hover:border-white/40
      shadow-[0_4px_30px_rgba(0,0,0,0.1)]
      hover:bg-white/15
      hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]
    `,
    outline: `
      bg-transparent text-white
      rounded-[18px] h-11 md:h-12 px-7 py-3.5
      border-2 border-white/20 hover:border-white/80
      hover:bg-white/5
    `,
    ghost: `
      bg-transparent text-white/85 hover:text-white
      rounded-[18px] h-11 md:h-12 px-7 py-3.5
      hover:bg-white/5 hover:backdrop-blur-sm
    `,
    cta: `
      bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500
      bg-[size:200%_auto] text-white font-bold text-sm md:text-base
      rounded-[20px] h-12 md:h-14 px-8 md:px-10 py-4
      shadow-[0_0_25px_rgba(168,85,247,0.4)]
      hover:bg-[position:right_center]
      hover:shadow-[0_0_35px_rgba(236,72,153,0.6)]
      border border-white/20
      animate-pulse-subtle
    `,
    fab: `
      w-14 h-14 rounded-full
      bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600
      text-white shadow-[0_10px_25px_rgba(79,70,229,0.5)]
      hover:shadow-[0_12px_30px_rgba(168,85,247,0.7)]
      border border-white/15
      fixed bottom-6 right-6 z-50
      animate-[pulse_3s_infinite]
    `
  };

  // Disabled style overrides
  const disabledClasses = disabled || loading
    ? 'opacity-50 cursor-not-allowed hover:translate-y-0 hover:scale-100 hover:shadow-none pointer-events-none'
    : 'hover:-translate-y-1 hover:scale-[1.03]';

  const spinner = (
    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" id="premium-btn-spinner">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );

  return (
    <motion.button
      disabled={disabled || loading}
      whileTap={{ scale: 0.97 }}
      className={`
        ${isFab ? '' : baseClasses} 
        ${variantStyles[variant]} 
        ${disabledClasses} 
        group 
        ${className}
      `.replace(/\s+/g, ' ').trim()}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center font-mono text-[11px] uppercase tracking-wider">
          {spinner}
          {loadingText}
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          {leftIcon && (
            <span className="transition-transform duration-300 group-hover:-translate-x-1 flex items-center justify-center">
              {leftIcon}
            </span>
          )}
          
          <span className="flex items-center">{children}</span>

          {rightIcon && (
            <span className="transition-transform duration-300 group-hover:translate-x-1 flex items-center justify-center">
              {rightIcon}
            </span>
          )}
        </span>
      )}
    </motion.button>
  );
};

export default PremiumButton;
