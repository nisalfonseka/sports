import React from 'react';
import { motion } from 'framer-motion';
import type { BookingStatus } from '@/types';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: BookingStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const config = {
    PENDING: {
      bg: 'bg-yellow/20',
      text: 'text-yellow',
      border: 'border-yellow/30',
      label: 'Pending',
      dot: 'bg-yellow',
    },
    APPROVED: {
      bg: 'bg-success/20',
      text: 'text-success',
      border: 'border-success/30',
      label: 'Approved',
      dot: 'bg-success',
    },
    REJECTED: {
      bg: 'bg-error/20',
      text: 'text-error',
      border: 'border-error/30',
      label: 'Rejected',
      dot: 'bg-error',
    },
    CANCELLED: {
      bg: 'bg-gray-500/20',
      text: 'text-gray-400',
      border: 'border-gray-500/30',
      label: 'Cancelled',
      dot: 'bg-gray-400',
    },
  };

  const { bg, text, border, label, dot } = config[status];

  return (
    <motion.span
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border',
        bg,
        text,
        border,
        className
      )}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.span
        className={cn('w-2 h-2 rounded-full', dot)}
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {label}
    </motion.span>
  );
};
