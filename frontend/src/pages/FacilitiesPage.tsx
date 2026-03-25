import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';
import { GlassCard } from '@/components/ui/glass-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import * as api from '@/services/api';
import type { ApiFacility } from '@/services/api';

export const FacilitiesPage: React.FC = () => {
  const [facilities, setFacilities] = useState<ApiFacility[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getFacilities()
      .then((data) => setFacilities(data))
      .catch((err) => console.error('Failed to load facilities:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <LoadingSpinner size="lg" text="Loading facilities..." />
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
          className="text-center mb-16"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 mb-4 text-xs font-display font-bold uppercase tracking-wider text-yellow bg-yellow/10 border border-yellow/30 rounded-full">
            <Zap className="w-3 h-3" />
            Our Facilities
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white mb-4">
            CHOOSE YOUR <span className="text-yellow">ARENA</span>
          </h1>
          <p className="text-white/60 max-w-2xl mx-auto">
            State-of-the-art facilities designed for champions. Each venue is equipped with professional-grade equipment and amenities.
          </p>
        </motion.div>

        {/* Facility Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {facilities.map((facility, index) => (
            <motion.div
              key={facility._id}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              <Link to={`/facility/${facility.slug}`}>
                <GlassCard className="group overflow-hidden h-full">
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                      style={{ backgroundImage: `url(${facility.image})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute top-4 right-4 px-3 py-1.5 bg-yellow text-black font-display font-bold text-sm rounded">
                      ${facility.pricePerHour}/hr
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-black text-white mb-2 group-hover:text-yellow transition-colors">
                      {facility.name}
                    </h3>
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
                    <div className="flex items-center gap-2 text-yellow font-display font-bold text-sm uppercase tracking-wider">
                      Book Now
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};