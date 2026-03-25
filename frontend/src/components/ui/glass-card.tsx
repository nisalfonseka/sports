import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  glowColor?: 'yellow' | 'none';
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  hoverEffect = true,
  glowColor = 'none',
  onClick,
}) => {
  return (
    <motion.div
      className={cn(
        'relative bg-white/5 backdrop-blur-md border border-white/10 rounded-lg overflow-hidden',
        glowColor === 'yellow' && 'shadow-yellow',
        className
      )}
      onClick={onClick}
      whileHover={hoverEffect ? { 
        scale: 1.02,
        boxShadow: glowColor === 'yellow' 
          ? '0 0 40px rgba(255, 215, 0, 0.3)' 
          : '0 0 30px rgba(255, 255, 255, 0.1)'
      } : undefined}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
      
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
};
