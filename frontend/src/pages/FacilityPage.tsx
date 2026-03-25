import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  Users,
  Check,
  MapPin,
  Calendar,
  Info,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { generateTimeSlots } from '@/data';
import { AnimatedButton } from '@/components/ui/animated-button';
import { GlassCard } from '@/components/ui/glass-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import * as api from '@/services/api';
import type { ApiFacility, ApiBooking } from '@/services/api';

export const FacilityPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [facility, setFacility] = useState<ApiFacility | null>(null);
  const [approvedBookings, setApprovedBookings] = useState<ApiBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Set default date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  // Fetch facility
  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    api.getFacilityBySlug(slug)
      .then((data) => setFacility(data))
      .catch(() => setFacility(null))
      .finally(() => setIsLoading(false));
  }, [slug]);

  // Fetch schedule when date changes
  const fetchSchedule = useCallback(() => {
    if (!slug || !selectedDate) return;
    api.getSchedule(slug, selectedDate)
      .then((data) => setApprovedBookings(data.bookings))
      .catch(() => setApprovedBookings([]));
  }, [slug, selectedDate]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <LoadingSpinner size="lg" text="Loading facility..." />
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <h1 className="text-4xl font-black text-white mb-4">Facility Not Found</h1>
          <p className="text-white/50 mb-8">The facility you're looking for doesn't exist.</p>
          <Link to="/">
            <AnimatedButton>
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </AnimatedButton>
          </Link>
        </motion.div>
      </div>
    );
  }

  const timeSlots = generateTimeSlots(facility.openTime, facility.closeTime);

  const isTimeSlotBooked = (time: string) => {
    return approvedBookings.some(b => {
      const slotHour = parseInt(time.split(':')[0]);
      const startDate = new Date(b.startTime);
      const endDate = new Date(b.endTime);
      const startHour = startDate.getUTCHours();
      const endHour = endDate.getUTCHours();
      return slotHour >= startHour && slotHour < endHour;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!startTime || !endTime) return;

    setIsSubmitting(true);

    try {
      // Build ISO datetime strings
      const startISO = `${selectedDate}T${startTime}:00.000Z`;
      const endISO = `${selectedDate}T${endTime}:00.000Z`;
      await api.createBooking(facility._id, startISO, endISO);

      setShowSuccess(true);
      fetchSchedule(); // refresh schedule

      setTimeout(() => {
        setShowSuccess(false);
        setStartTime('');
        setEndTime('');
      }, 3000);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Booking failed';
      setBookingError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      className="min-h-screen bg-black pt-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hero Section */}
      <div className="relative h-[50vh] min-h-[400px]">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${facility.image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />

        {/* Content */}
        <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-white/60 hover:text-yellow transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Facilities
            </Link>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-4">
              {facility.name}
            </h1>
            <p className="text-lg text-white/60 max-w-2xl">
              {facility.description}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Info & Schedule */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Section */}
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <GlassCard className="p-6">
                <h2 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5 text-yellow" />
                  About This Facility
                </h2>
                <p className="text-white/60 mb-6">
                  {facility.fullDescription}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Clock className="w-5 h-5 text-yellow mx-auto mb-2" />
                    <div className="text-sm text-white/50">Hours</div>
                    <div className="font-bold text-white">
                      {facility.openTime} - {facility.closeTime}
                    </div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Users className="w-5 h-5 text-yellow mx-auto mb-2" />
                    <div className="text-sm text-white/50">Capacity</div>
                    <div className="font-bold text-white">{facility.maxPlayers} people</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <MapPin className="w-5 h-5 text-yellow mx-auto mb-2" />
                    <div className="text-sm text-white/50">Location</div>
                    <div className="font-bold text-white">Main Complex</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-lg text-center">
                    <Check className="w-5 h-5 text-yellow mx-auto mb-2" />
                    <div className="text-sm text-white/50">Price</div>
                    <div className="font-bold text-white">${facility.pricePerHour}/hr</div>
                  </div>
                </div>
              </GlassCard>
            </motion.section>

            {/* Amenities Section */}
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <GlassCard className="p-6">
                <h2 className="text-xl font-black text-white mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {facility.amenities.map((amenity, index) => (
                    <motion.div
                      key={amenity}
                      className="flex items-center gap-2 p-3 bg-white/5 rounded-lg"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                    >
                      <Check className="w-4 h-4 text-yellow flex-shrink-0" />
                      <span className="text-sm text-white/70">{amenity}</span>
                    </motion.div>
                  ))}
                </div>
              </GlassCard>
            </motion.section>

            {/* Schedule Section */}
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              <GlassCard className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-black text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-yellow" />
                    Schedule
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const date = new Date(selectedDate);
                        date.setDate(date.getDate() - 1);
                        setSelectedDate(date.toISOString().split('T')[0]);
                      }}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4 text-white/60" />
                    </button>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="bg-white/5 border border-white/20 rounded-lg px-3 py-1.5 text-white text-sm focus:border-yellow focus:outline-none"
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <button
                      onClick={() => {
                        const date = new Date(selectedDate);
                        date.setDate(date.getDate() + 1);
                        setSelectedDate(date.toISOString().split('T')[0]);
                      }}
                      className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-white/60" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                  {timeSlots.map((time, index) => {
                    const isBooked = isTimeSlotBooked(time);
                    return (
                      <motion.div
                        key={time}
                        className={cn(
                          'p-2 rounded-lg text-center text-xs font-medium transition-colors',
                          isBooked
                            ? 'bg-error/20 text-error cursor-not-allowed'
                            : 'bg-white/5 text-white/60 hover:bg-yellow/20 hover:text-yellow cursor-pointer'
                        )}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 + index * 0.02 }}
                      >
                        {time}
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-4 mt-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-white/5 rounded" />
                    <span className="text-white/50">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-error/20 rounded" />
                    <span className="text-white/50">Booked</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow/20 rounded" />
                    <span className="text-white/50">Selected</span>
                  </div>
                </div>
              </GlassCard>
            </motion.section>
          </div>

          {/* Right Column - Booking Form */}
          <div className="lg:col-span-1">
            <motion.div
              className="sticky top-24"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              <GlassCard className="p-6" glowColor="yellow">
                <h2 className="text-xl font-black text-white mb-6">Book This Facility</h2>

                {showSuccess ? (
                  <motion.div
                    className="text-center py-8"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <motion.div
                      className="w-16 h-16 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-4"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200 }}
                    >
                      <Check className="w-8 h-8 text-success" />
                    </motion.div>
                    <h3 className="text-lg font-bold text-white mb-2">Booking Submitted!</h3>
                    <p className="text-white/50 text-sm">
                      Your booking request has been submitted for approval.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {bookingError && (
                      <div className="p-3 bg-error/10 border border-error/30 rounded-lg text-error text-sm text-center">
                        {bookingError}
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-white/70 mb-2">
                        Select Date
                      </label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white focus:border-yellow focus:outline-none transition-colors"
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          Start Time
                        </label>
                        <select
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white focus:border-yellow focus:outline-none transition-colors appearance-none"
                          required
                        >
                          <option value="" className="bg-black">Select time</option>
                          {timeSlots.map((time) => (
                            <option
                              key={time}
                              value={time}
                              className="bg-black"
                              disabled={isTimeSlotBooked(time)}
                            >
                              {time}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-white/70 mb-2">
                          End Time
                        </label>
                        <select
                          value={endTime}
                          onChange={(e) => setEndTime(e.target.value)}
                          className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white focus:border-yellow focus:outline-none transition-colors appearance-none"
                          required
                        >
                          <option value="" className="bg-black">Select time</option>
                          {timeSlots.map((time) => (
                            <option
                              key={time}
                              value={time}
                              className="bg-black"
                              disabled={isTimeSlotBooked(time) || Boolean(startTime && time <= startTime)}
                            >
                              {time}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Price Summary */}
                    {startTime && endTime && (
                      <motion.div
                        className="p-4 bg-yellow/10 border border-yellow/30 rounded-lg"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-white/70">Duration</span>
                          <span className="text-white">
                            {parseInt(endTime.split(':')[0]) - parseInt(startTime.split(':')[0])} hours
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-yellow/20">
                          <span className="text-white font-medium">Total</span>
                          <span className="text-yellow font-bold text-lg">
                            ${(parseInt(endTime.split(':')[0]) - parseInt(startTime.split(':')[0])) * facility.pricePerHour}
                          </span>
                        </div>
                      </motion.div>
                    )}

                    <AnimatedButton
                      type="submit"
                      className="w-full"
                      isLoading={isSubmitting}
                      disabled={!startTime || !endTime}
                    >
                      {isAuthenticated ? 'Submit Booking' : 'Login to Book'}
                    </AnimatedButton>

                    {!isAuthenticated && (
                      <p className="text-center text-xs text-white/50">
                        You need to login to make a booking
                      </p>
                    )}
                  </form>
                )}
              </GlassCard>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
