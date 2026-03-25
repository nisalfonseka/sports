import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Zap, Trophy, Users, Clock } from 'lucide-react';
import { AnimatedButton } from '@/components/ui/animated-button';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import * as api from '@/services/api';
import type { ApiFacility } from '@/services/api';

// Hero Section
const HeroSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background with parallax */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ y }}
      >
        <div className="absolute inset-0 bg-gradient-radial-dark" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FFD700' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        />
      </motion.div>

      {/* Animated grid lines */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-px bg-gradient-to-r from-transparent via-yellow/20 to-transparent"
            style={{ top: `${20 + i * 15}%`, left: 0, right: 0 }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`v-${i}`}
            className="absolute w-px bg-gradient-to-b from-transparent via-yellow/20 to-transparent"
            style={{ left: `${20 + i * 15}%`, top: 0, bottom: 0 }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ delay: 0.5 + i * 0.1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        style={{ opacity }}
      >
        {/* Badge */}
        <motion.div
          className="inline-flex items-center gap-2 px-4 py-2 mb-8 bg-yellow/10 border border-yellow/30 rounded-full"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <Zap className="w-4 h-4 text-yellow" />
          <span className="text-xs font-display font-bold uppercase tracking-wider text-yellow">
            Premium Sports Complex
          </span>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-none"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="block">BOOK YOUR</span>
          <motion.span
            className="block text-yellow"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            GAME ON
          </motion.span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="text-lg sm:text-xl text-white/60 max-w-2xl mx-auto mb-10 font-body"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          World-class facilities for futsal, badminton, and swimming.
          Book your slot now and elevate your game.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <AnimatedButton
            size="lg"
            onClick={() => document.getElementById('facilities')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Book Now
            <ArrowRight className="w-5 h-5" />
          </AnimatedButton>
          <AnimatedButton
            variant="outline"
            size="lg"
            onClick={() => document.getElementById('facilities')?.scrollIntoView({ behavior: 'smooth' })}
          >
            View Facilities
          </AnimatedButton>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          {[
            { value: '3', label: 'World-Class Facilities', icon: Trophy },
            { value: '24/7', label: 'Available Hours', icon: Clock },
            { value: '10K+', label: 'Happy Players', icon: Users },
            { value: '4.9', label: 'User Rating', icon: Zap },
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              className="text-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.2 + index * 0.1, duration: 0.5 }}
            >
              <div className="flex justify-center mb-2">
                <stat.icon className="w-5 h-5 text-yellow" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white mb-1">{stat.value}</div>
              <div className="text-xs text-white/50 uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.div
          className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center pt-2"
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <motion.div
            className="w-1.5 h-1.5 bg-yellow rounded-full"
            animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

// Facility Card Component
const FacilityCard: React.FC<{ facility: ApiFacility; index: number }> = ({
  facility,
  index
}) => {
  return (
    <motion.div
      className="group relative h-[500px] rounded-xl overflow-hidden cursor-pointer"
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      <Link to={`/facility/${facility.slug}`} className="block h-full">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
          style={{ backgroundImage: `url(${facility.image})` }}
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />

        {/* Yellow Glow Effect on Hover */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            boxShadow: 'inset 0 0 100px rgba(255, 215, 0, 0.2)',
          }}
        />

        {/* Content */}
        <div className="absolute inset-0 p-6 flex flex-col justify-end">
          {/* Price Tag */}
          <motion.div
            className="absolute top-6 right-6 px-3 py-1.5 bg-yellow text-black font-display font-bold text-sm rounded"
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            ${facility.pricePerHour}/hr
          </motion.div>

          {/* Title */}
          <motion.h3
            className="text-2xl sm:text-3xl font-black text-white mb-2 group-hover:text-yellow transition-colors duration-300"
          >
            {facility.name}
          </motion.h3>

          {/* Description */}
          <p className="text-white/60 text-sm mb-4 line-clamp-2">
            {facility.description}
          </p>

          {/* Amenities */}
          <div className="flex flex-wrap gap-2 mb-4">
            {facility.amenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="px-2 py-1 text-xs bg-white/10 text-white/70 rounded"
              >
                {amenity}
              </span>
            ))}
            {facility.amenities.length > 3 && (
              <span className="px-2 py-1 text-xs bg-white/10 text-white/70 rounded">
                +{facility.amenities.length - 3}
              </span>
            )}
          </div>

          {/* CTA */}
          <motion.div
            className="flex items-center gap-2 text-yellow font-display font-bold text-sm uppercase tracking-wider"
            initial={{ x: 0 }}
            whileHover={{ x: 5 }}
          >
            Book Now
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </motion.div>
        </div>

        {/* Border Glow */}
        <div className="absolute inset-0 rounded-xl border border-white/10 group-hover:border-yellow/50 transition-colors duration-500 pointer-events-none" />
      </Link>
    </motion.div>
  );
};

// Facilities Section
const FacilitiesSection: React.FC = () => {
  const [facilities, setFacilities] = useState<ApiFacility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getFacilities()
      .then((data) => setFacilities(data))
      .catch((err) => console.error('Failed to load facilities:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="facilities" className="py-24 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-dark-gray to-black" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-block px-4 py-1.5 mb-4 text-xs font-display font-bold uppercase tracking-wider text-yellow bg-yellow/10 border border-yellow/30 rounded-full">
            Our Facilities
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-4">
            CHOOSE YOUR <span className="text-yellow">ARENA</span>
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            State-of-the-art facilities designed for champions. Each venue is equipped with professional-grade equipment and amenities.
          </p>
        </motion.div>

        {/* Loading / Facility Cards Grid */}
        {loading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" text="Loading facilities..." />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((facility, index) => (
              <FacilityCard key={facility._id} facility={facility} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// Features Section
const FeaturesSection: React.FC = () => {
  const features = [
    {
      icon: Trophy,
      title: 'Professional Grade',
      description: 'All our facilities meet international standards for professional competitions.',
    },
    {
      icon: Clock,
      title: 'Flexible Booking',
      description: 'Book your preferred time slot 24/7 through our easy-to-use platform.',
    },
    {
      icon: Users,
      title: 'Group Discounts',
      description: 'Special rates available for teams, clubs, and regular bookings.',
    },
    {
      icon: Zap,
      title: 'Instant Confirmation',
      description: 'Get immediate booking confirmation and reminders before your session.',
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, #FFD700 1px, transparent 0)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-block px-4 py-1.5 mb-4 text-xs font-display font-bold uppercase tracking-wider text-yellow bg-yellow/10 border border-yellow/30 rounded-full">
              Why Choose Us
            </span>
            <h2 className="text-4xl sm:text-5xl font-black text-white mb-6">
              ELEVATE YOUR <span className="text-yellow">PERFORMANCE</span>
            </h2>
            <p className="text-white/60 mb-8">
              We provide more than just facilities – we offer an experience. From the moment you step in, you'll feel the difference that professional-grade equipment and expert maintenance make.
            </p>
            <Link to="/facilities">
              <AnimatedButton>
                Explore Facilities
                <ArrowRight className="w-4 h-4" />
              </AnimatedButton>
            </Link>
          </motion.div>

          {/* Right Content - Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="p-6 bg-white/5 border border-white/10 rounded-xl hover:border-yellow/30 transition-colors duration-300"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="w-12 h-12 mb-4 flex items-center justify-center bg-yellow/10 rounded-lg">
                  <feature.icon className="w-6 h-6 text-yellow" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-white/50">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

// Footer
const Footer: React.FC = () => {
  return (
    <footer className="py-16 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-block mb-4">
              <span className="font-display text-2xl font-black text-white uppercase tracking-tight">
                Royal Arena<span className="text-yellow">.</span>
              </span>
            </Link>
            <p className="text-white/50 max-w-md mb-6">
              Premium sports complex offering world-class facilities for futsal, badminton, and swimming. Book your game today.
            </p>
            <div className="flex gap-4">
              {['Instagram', 'Twitter', 'Facebook'].map((social) => (
                <motion.a
                  key={social}
                  href="#"
                  className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-yellow hover:border-yellow/30 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="text-xs font-bold">{social[0]}</span>
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-display font-bold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {['Home', 'Facilities', 'My Bookings', 'Contact'].map((link) => (
                <li key={link}>
                  <Link
                    to={link === 'Home' ? '/' : `/${link.toLowerCase().replace(' ', '-')}`}
                    className="text-white/50 hover:text-yellow transition-colors"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-display font-bold uppercase tracking-wider text-white mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-white/50">
              <li>123 Sports Avenue</li>
              <li>New York, NY 10001</li>
              <li>+1 (555) 123-4567</li>
              <li>info@royalarena.com</li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">
            © 2026 Royal Arena Sports Complex. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-white/30">
            <Link to="/" className="hover:text-yellow transition-colors">Privacy Policy</Link>
            <Link to="/" className="hover:text-yellow transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Main Landing Page
export const LandingPage: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <HeroSection />
      <FacilitiesSection />
      <FeaturesSection />
      <Footer />
    </motion.div>
  );
};
