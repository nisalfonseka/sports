import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  children,
  className,
  disabled,
  onClick,
  type = 'button',
}) => {
  const baseStyles = 'relative font-display font-bold uppercase tracking-wider transition-all duration-300 overflow-hidden';
  
  const variants = {
    primary: 'bg-yellow text-black hover:shadow-yellow-lg',
    secondary: 'bg-white text-black hover:bg-gray-100',
    outline: 'border-2 border-yellow text-yellow hover:bg-yellow hover:text-black',
    ghost: 'text-yellow hover:bg-yellow/10',
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-xs',
    md: 'px-6 py-3 text-sm',
    lg: 'px-8 py-4 text-base',
  };

  return (
    <motion.button
      type={type}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        (disabled || isLoading) && 'opacity-50 cursor-not-allowed',
        className
      )}
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      disabled={disabled || isLoading}
      onClick={onClick}
    >
      <motion.span
        className="relative z-10 flex items-center justify-center gap-2"
        animate={isLoading ? { opacity: 0.7 } : { opacity: 1 }}
      >
        {isLoading && (
          <motion.span
            className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        )}
        {children}
      </motion.span>
      
      {variant === 'primary' && (
        <motion.span
          className="absolute inset-0 bg-yellow-light"
          initial={{ x: '-100%' }}
          whileHover={{ x: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </motion.button>
  );
};
