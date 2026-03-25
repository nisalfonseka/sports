import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, MapPin, X, AlertCircle } from 'lucide-react';
import { StatusBadge } from '@/components/ui/status-badge';
import { GlassCard } from '@/components/ui/glass-card';
import { AnimatedButton } from '@/components/ui/animated-button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import type { BookingStatus } from '@/types';
import { getFacilityName, getFacilitySlug } from '@/types';
import { cn } from '@/lib/utils';
import * as api from '@/services/api';
import type { ApiBooking } from '@/services/api';

export const MyBookingsPage: React.FC = () => {
  const [filter, setFilter] = useState<BookingStatus | 'ALL'>('ALL');
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMyBookings()
      .then((data) => setBookings(data))
      .catch((err) => console.error('Failed to load bookings:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredBookings = filter === 'ALL'
    ? bookings
    : bookings.filter(b => b.status === filter);

  const filterOptions: { value: BookingStatus | 'ALL'; label: string }[] = [
    { value: 'ALL', label: 'All Bookings' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'CANCELLED', label: 'Cancelled' },
  ];

  const getStatusCount = (status: BookingStatus | 'ALL') => {
    if (status === 'ALL') return bookings.length;
    return bookings.filter(b => b.status === status).length;
  };

  const handleCancel = async (bookingId: string) => {
    try {
      const updated = await api.cancelBooking(bookingId);
      setBookings(prev => prev.map(b => b._id === bookingId ? updated : b));
    } catch (err) {
      console.error('Cancel failed:', err);
    }
  };

  const facilityName = (b: ApiBooking) => {
    if (typeof b.facilityId === 'object' && b.facilityId !== null) return b.facilityId.name;
    return 'Facility';
  };

  const facilitySlug = (b: ApiBooking) => {
    if (typeof b.facilityId === 'object' && b.facilityId !== null) return b.facilityId.slug;
    return '';
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${d.getUTCHours().toString().padStart(2, '0')}:${d.getUTCMinutes().toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <LoadingSpinner size="lg" text="Loading bookings..." />
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-black pt-24 pb-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/60 hover:text-yellow transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            My <span className="text-yellow">Bookings</span>
          </h1>
          <p className="text-white/50">
            Manage and track all your facility bookings
          </p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {filterOptions.slice(1).map((option, index) => (
            <motion.div
              key={option.value}
              className={cn(
                'p-4 rounded-lg border cursor-pointer transition-all',
                filter === option.value
                  ? 'bg-yellow/10 border-yellow'
                  : 'bg-white/5 border-white/10 hover:border-white/30'
              )}
              onClick={() => setFilter(option.value as BookingStatus)}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="text-2xl font-black text-white mb-1">
                {getStatusCount(option.value as BookingStatus)}
              </div>
              <div className="text-xs text-white/50 uppercase tracking-wider">
                {option.label}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          className="flex flex-wrap gap-2 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                filter === option.value
                  ? 'bg-yellow text-black'
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
              )}
            >
              {option.label}
              <span className={cn(
                'ml-2 px-2 py-0.5 rounded-full text-xs',
                filter === option.value
                  ? 'bg-black/20 text-black'
                  : 'bg-white/10 text-white/60'
              )}>
                {getStatusCount(option.value)}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Bookings List */}
        {filteredBookings.length === 0 ? (
          <motion.div
            className="text-center py-16"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-white/30" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No bookings found</h3>
            <p className="text-white/50 mb-6">
              {filter === 'ALL'
                ? "You haven't made any bookings yet."
                : `You don't have any ${filter.toLowerCase()} bookings.`}
            </p>
            <Link to="/">
              <AnimatedButton>
                Browse Facilities
              </AnimatedButton>
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredBookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
              >
                <GlassCard className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left - Booking Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-white mb-1">
                            {facilityName(booking)}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-white/50">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDate(booking.startTime)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                            </span>
                          </div>
                        </div>
                        <StatusBadge status={booking.status} />
                      </div>

                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1 text-white/50">
                          <MapPin className="w-4 h-4" />
                          Main Complex
                        </span>
                      </div>
                    </div>

                    {/* Right - Actions */}
                    <div className="flex items-center gap-3">
                      {(booking.status === 'PENDING' || booking.status === 'APPROVED') && (
                        <motion.button
                          onClick={() => handleCancel(booking._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-error/10 text-error rounded-lg text-sm font-medium hover:bg-error/20 transition-colors"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </motion.button>
                      )}
                      {booking.status === 'REJECTED' && (
                        <div className="flex items-center gap-2 text-error text-sm">
                          <AlertCircle className="w-4 h-4" />
                          <span>Please contact admin</span>
                        </div>
                      )}
                      <Link to={`/facility/${facilitySlug(booking)}`}>
                        <motion.button
                          className="px-4 py-2 bg-white/5 text-white rounded-lg text-sm font-medium hover:bg-white/10 transition-colors"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          View Facility
                        </motion.button>
                      </Link>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
