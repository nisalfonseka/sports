import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Settings,
  LogOut,
  Check,
  X,
  Menu,
  TrendingUp,
  Clock,
  DollarSign,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Save,
  Image
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StatusBadge } from '@/components/ui/status-badge';
import { GlassCard } from '@/components/ui/glass-card';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import type { BookingStatus } from '@/types';
import { cn } from '@/lib/utils';
import * as api from '@/services/api';
import type { ApiBooking, ApiFacility, ApiUser } from '@/services/api';

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  value: string;
}

const sidebarItems: SidebarItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', value: 'dashboard' },
  { icon: Calendar, label: 'Bookings', value: 'bookings' },
  { icon: Users, label: 'Users', value: 'users' },
  { icon: Settings, label: 'Settings', value: 'settings' },
];

/* helpers */
const facilityName = (b: ApiBooking) =>
  typeof b.facilityId === 'object' && b.facilityId !== null ? b.facilityId.name : 'Facility';
const userName = (b: ApiBooking) =>
  typeof b.userId === 'object' && b.userId !== null ? b.userId.name : '';
const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const formatTime = (iso: string) => {
  const d = new Date(iso);
  return `${d.getUTCHours().toString().padStart(2, '0')}:${d.getUTCMinutes().toString().padStart(2, '0')}`;
};

export const AdminDashboard: React.FC = () => {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [bookings, setBookings] = useState<ApiBooking[]>([]);
  const [facilities, setFacilities] = useState<ApiFacility[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Facility management state
  const [showFacilityForm, setShowFacilityForm] = useState(false);
  const [editingFacility, setEditingFacility] = useState<ApiFacility | null>(null);
  const [facilityForm, setFacilityForm] = useState({ name: '', description: '', fullDescription: '', image: '', pricePerHour: 0, maxPlayers: 0, amenities: '', openTime: '06:00', closeTime: '22:00' });
  const [facilityError, setFacilityError] = useState('');
  const [facilitySaving, setFacilitySaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const resetFacilityForm = () => { setFacilityForm({ name: '', description: '', fullDescription: '', image: '', pricePerHour: 0, maxPlayers: 0, amenities: '', openTime: '06:00', closeTime: '22:00' }); setEditingFacility(null); setShowFacilityForm(false); setFacilityError(''); };

  const openEditForm = (f: ApiFacility) => { setEditingFacility(f); setFacilityForm({ name: f.name, description: f.description, fullDescription: f.fullDescription, image: f.image, pricePerHour: f.pricePerHour, maxPlayers: f.maxPlayers, amenities: f.amenities.join(', '), openTime: f.openTime, closeTime: f.closeTime }); setShowFacilityForm(true); setFacilityError(''); };

  const handleSaveFacility = async () => {
    if (!facilityForm.name.trim()) { setFacilityError('Facility name is required'); return; }
    setFacilitySaving(true); setFacilityError('');
    const payload = { ...facilityForm, pricePerHour: Number(facilityForm.pricePerHour), maxPlayers: Number(facilityForm.maxPlayers), amenities: facilityForm.amenities.split(',').map(a => a.trim()).filter(Boolean) };
    try {
      if (editingFacility) { const updated = await api.updateFacility(editingFacility._id, payload); setFacilities(prev => prev.map(f => f._id === updated._id ? updated : f)); }
      else { const created = await api.createFacility(payload); setFacilities(prev => [...prev, created]); }
      resetFacilityForm();
    } catch (err: any) { setFacilityError(err.message || 'Failed to save facility'); }
    finally { setFacilitySaving(false); }
  };

  const handleDeleteFacility = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this facility?')) return;
    setDeletingId(id);
    try { await api.deleteFacility(id); setFacilities(prev => prev.filter(f => f._id !== id)); }
    catch (err: any) { alert(err.message || 'Failed to delete facility'); }
    finally { setDeletingId(null); }
  };

  // Fetch data
  useEffect(() => {
    Promise.all([
      api.getAllBookings(),
      api.getFacilities(),
    ])
      .then(([bData, fData]) => {
        setBookings(bData);
        setFacilities(fData);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Fetch users when tab changes
  useEffect(() => {
    if (activeTab === 'users' && users.length === 0) {
      api.getAllUsers()
        .then((data) => setUsers(data))
        .catch((err) => console.error(err));
    }
  }, [activeTab, users.length]);

  const handleApprove = async (bookingId: string) => {
    try {
      const updated = await api.approveBooking(bookingId);
      setBookings(prev => prev.map(b => b._id === bookingId ? updated : b));
    } catch (err) {
      console.error('Approve failed:', err);
    }
  };

  const handleReject = async (bookingId: string) => {
    try {
      const updated = await api.rejectBooking(bookingId);
      setBookings(prev => prev.map(b => b._id === bookingId ? updated : b));
    } catch (err) {
      console.error('Reject failed:', err);
    }
  };

  // Stats
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;
  const approvedBookings = bookings.filter(b => b.status === 'APPROVED').length;

  const stats = [
    { label: 'Total Bookings', value: totalBookings, icon: Calendar, color: 'yellow' },
    { label: 'Pending', value: pendingBookings, icon: Clock, color: 'warning' },
    { label: 'Approved', value: approvedBookings, icon: Check, color: 'success' },
    { label: 'Revenue', value: `—`, icon: DollarSign, color: 'yellow' },
  ];

  const pendingBookingsList = bookings.filter(b => b.status === 'PENDING');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-black flex"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Sidebar */}
      <motion.aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 bg-black border-r border-white/10 transition-all duration-300',
          isSidebarOpen ? 'w-64' : 'w-0 lg:w-20'
        )}
        initial={{ x: -100 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <Link to="/" className={cn('flex items-center', !isSidebarOpen && 'lg:justify-center')}>
              <span className={cn(
                'font-display text-xl font-black text-white uppercase',
                !isSidebarOpen && 'lg:hidden'
              )}>
                Royal Arena<span className="text-yellow">.</span>
              </span>
              {isSidebarOpen && <span className="text-white/50 text-xs ml-2">Admin</span>}
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {sidebarItems.map((item, index) => (
              <motion.button
                key={item.value}
                onClick={() => setActiveTab(item.value)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  activeTab === item.value
                    ? 'bg-yellow text-black'
                    : 'text-white/60 hover:bg-white/5 hover:text-white',
                  !isSidebarOpen && 'lg:justify-center lg:px-2'
                )}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className={cn('font-medium', !isSidebarOpen && 'lg:hidden')}>
                  {item.label}
                </span>
              </motion.button>
            ))}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-white/10">
            <motion.button
              onClick={logout}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 text-error/70 hover:text-error hover:bg-error/10 rounded-lg transition-all',
                !isSidebarOpen && 'lg:justify-center lg:px-2'
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              <span className={cn('font-medium', !isSidebarOpen && 'lg:hidden')}>
                Logout
              </span>
            </motion.button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/10">
          <div className="flex items-center justify-between px-6 py-4">
            {/* Left: Sidebar toggle + Page title */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5 text-white" />
              </button>
              <h1 className="text-xl font-bold text-white capitalize hidden sm:block">
                {activeTab}
              </h1>
            </div>

            {/* Right: Back to site + User info + avatar */}
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="flex items-center gap-1.5 text-xs text-white/40 hover:text-yellow transition-colors font-medium uppercase tracking-wider"
              >
                <span>← Back to Site</span>
              </Link>
              <div className="w-px h-6 bg-white/10 hidden lg:block" />
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium text-white">{user?.name || 'Admin'}</div>
                <div className="text-xs text-white/50">{user?.email}</div>
              </div>
              <div className="w-10 h-10 bg-yellow/10 rounded-full flex items-center justify-center border border-yellow/20">
                <span className="text-yellow font-bold text-sm">
                  {user?.name?.[0]?.toUpperCase() ?? 'A'}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile nav tabs */}
          <div className="md:hidden flex items-center gap-1 px-4 pb-3 overflow-x-auto scrollbar-hide">
            {sidebarItems.map((item) => (
              <button
                key={item.value}
                onClick={() => setActiveTab(item.value)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors flex-shrink-0',
                  activeTab === item.value
                    ? 'bg-yellow text-black'
                    : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                )}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {/* Content */}
        <main className="p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats.map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <GlassCard className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-white/50 text-sm mb-1">{stat.label}</p>
                            <p className="text-2xl font-black text-white">{stat.value}</p>
                          </div>
                          <div className={cn(
                            'w-12 h-12 rounded-lg flex items-center justify-center',
                            stat.color === 'yellow' && 'bg-yellow/10',
                            stat.color === 'success' && 'bg-success/10',
                            stat.color === 'warning' && 'bg-warning/10'
                          )}>
                            <stat.icon className={cn(
                              'w-6 h-6',
                              stat.color === 'yellow' && 'text-yellow',
                              stat.color === 'success' && 'text-success',
                              stat.color === 'warning' && 'text-warning'
                            )} />
                          </div>
                        </div>
                      </GlassCard>
                    </motion.div>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Bookings */}
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-white">Recent Bookings</h3>
                      <button
                        onClick={() => setActiveTab('bookings')}
                        className="text-yellow text-sm flex items-center gap-1 hover:underline"
                      >
                        View All
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {bookings.slice(0, 5).map((booking, index) => (
                        <motion.div
                          key={booking._id}
                          className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + index * 0.05 }}
                        >
                          <div>
                            <p className="text-white font-medium">{facilityName(booking)}</p>
                            <p className="text-white/50 text-sm">
                              {userName(booking)} • {formatDate(booking.startTime)}
                            </p>
                          </div>
                          <StatusBadge status={booking.status} />
                        </motion.div>
                      ))}
                      {bookings.length === 0 && (
                        <p className="text-white/50 text-sm text-center py-4">No bookings yet</p>
                      )}
                    </div>
                  </GlassCard>

                  {/* Facility Overview */}
                  <GlassCard className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-white">Facilities</h3>
                      <TrendingUp className="w-5 h-5 text-yellow" />
                    </div>
                    <div className="space-y-4">
                      {facilities.map((facility, index) => {
                        const facilityBookings = bookings.filter(b => {
                          const fId = typeof b.facilityId === 'object' ? b.facilityId._id : b.facilityId;
                          return fId === facility._id;
                        });

                        return (
                          <motion.div
                            key={facility._id}
                            className="flex items-center justify-between"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-yellow/10 rounded-lg flex items-center justify-center">
                                <span className="text-yellow font-bold">{facility.name[0]}</span>
                              </div>
                              <div>
                                <p className="text-white font-medium">{facility.name}</p>
                                <p className="text-white/50 text-sm">
                                  {facilityBookings.length} bookings
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-yellow font-bold">${facility.pricePerHour}/hr</p>
                              <p className="text-white/50 text-xs">rate</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </GlassCard>
                </div>
              </motion.div>
            )}

            {activeTab === 'bookings' && (
              <motion.div
                key="bookings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">All Bookings</h3>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-yellow/10 text-yellow rounded-full text-sm">
                        {pendingBookingsList.length} pending
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {bookings.map((booking, index) => (
                      <motion.div
                        key={booking._id}
                        className="p-4 bg-white/5 rounded-lg"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h4 className="text-white font-bold">{facilityName(booking)}</h4>
                                <p className="text-white/50 text-sm">
                                  {userName(booking)} • {formatDate(booking.startTime)} • {formatTime(booking.startTime)}-{formatTime(booking.endTime)}
                                </p>
                              </div>
                              <StatusBadge status={booking.status} />
                            </div>
                          </div>

                          {booking.status === 'PENDING' && (
                            <div className="flex items-center gap-2">
                              <motion.button
                                onClick={() => handleApprove(booking._id)}
                                className="flex items-center gap-2 px-4 py-2 bg-success/20 text-success rounded-lg text-sm font-medium hover:bg-success/30 transition-colors"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <Check className="w-4 h-4" />
                                Approve
                              </motion.button>
                              <motion.button
                                onClick={() => handleReject(booking._id)}
                                className="flex items-center gap-2 px-4 py-2 bg-error/20 text-error rounded-lg text-sm font-medium hover:bg-error/30 transition-colors"
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <X className="w-4 h-4" />
                                Reject
                              </motion.button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    {bookings.length === 0 && (
                      <p className="text-white/50 text-center py-8">No bookings yet</p>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <GlassCard className="p-6">
                  <h3 className="text-lg font-bold text-white mb-6">All Users</h3>
                  {users.length === 0 ? (
                    <div className="text-center py-8">
                      <LoadingSpinner size="md" text="Loading users..." />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {users.map((u, index) => (
                        <motion.div
                          key={u._id}
                          className="flex items-center justify-between p-4 bg-white/5 rounded-lg"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-yellow/10 rounded-full flex items-center justify-center">
                              <span className="text-yellow font-bold uppercase">
                                {u.name[0]}
                              </span>
                            </div>
                            <div>
                              <p className="text-white font-medium">{u.name}</p>
                              <p className="text-white/50 text-sm">{u.email}</p>
                            </div>
                          </div>
                          <span className={cn(
                            'px-3 py-1 rounded-full text-xs font-medium uppercase',
                            u.role === 'admin'
                              ? 'bg-yellow/10 text-yellow'
                              : 'bg-white/10 text-white/60'
                          )}>
                            {u.role}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </GlassCard>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Header */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white">Manage Facilities</h3>
                  <motion.button
                    onClick={() => { resetFacilityForm(); setShowFacilityForm(true); }}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow text-black rounded-lg font-bold text-sm hover:bg-yellow/90 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Plus className="w-4 h-4" /> Add Facility
                  </motion.button>
                </div>

                {/* Facility Form Modal */}
                <AnimatePresence>
                  {showFacilityForm && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}>
                      <GlassCard className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h4 className="text-white font-bold text-lg">{editingFacility ? 'Edit Facility' : 'New Facility'}</h4>
                          <button onClick={resetFacilityForm} className="text-white/50 hover:text-white"><X className="w-5 h-5" /></button>
                        </div>
                        {facilityError && <div className="mb-4 p-3 bg-error/10 border border-error/30 rounded-lg text-error text-sm">{facilityError}</div>}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-white/60 text-sm mb-1">Name *</label>
                            <input value={facilityForm.name} onChange={e => setFacilityForm(p => ({ ...p, name: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:border-yellow/50 focus:outline-none transition-colors" placeholder="e.g. Basketball Court" />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-1">Image URL</label>
                            <div className="relative">
                              <input value={facilityForm.image} onChange={e => setFacilityForm(p => ({ ...p, image: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:border-yellow/50 focus:outline-none transition-colors pr-10" placeholder="https://..." />
                              <Image className="absolute right-3 top-3 w-4 h-4 text-white/30" />
                            </div>
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-white/60 text-sm mb-1">Short Description</label>
                            <input value={facilityForm.description} onChange={e => setFacilityForm(p => ({ ...p, description: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:border-yellow/50 focus:outline-none transition-colors" placeholder="Brief description" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-white/60 text-sm mb-1">Full Description</label>
                            <textarea value={facilityForm.fullDescription} onChange={e => setFacilityForm(p => ({ ...p, fullDescription: e.target.value }))} rows={3} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:border-yellow/50 focus:outline-none transition-colors resize-none" placeholder="Detailed description" />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-1">Price per Hour ($)</label>
                            <input type="number" min={0} value={facilityForm.pricePerHour} onChange={e => setFacilityForm(p => ({ ...p, pricePerHour: Number(e.target.value) }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-yellow/50 focus:outline-none transition-colors" />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-1">Max Players</label>
                            <input type="number" min={0} value={facilityForm.maxPlayers} onChange={e => setFacilityForm(p => ({ ...p, maxPlayers: Number(e.target.value) }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-yellow/50 focus:outline-none transition-colors" />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-1">Open Time</label>
                            <input type="time" value={facilityForm.openTime} onChange={e => setFacilityForm(p => ({ ...p, openTime: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-yellow/50 focus:outline-none transition-colors" />
                          </div>
                          <div>
                            <label className="block text-white/60 text-sm mb-1">Close Time</label>
                            <input type="time" value={facilityForm.closeTime} onChange={e => setFacilityForm(p => ({ ...p, closeTime: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:border-yellow/50 focus:outline-none transition-colors" />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-white/60 text-sm mb-1">Amenities (comma-separated)</label>
                            <input value={facilityForm.amenities} onChange={e => setFacilityForm(p => ({ ...p, amenities: e.target.value }))} className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:border-yellow/50 focus:outline-none transition-colors" placeholder="e.g. Lighting, Scoreboard, Seating" />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                          <motion.button onClick={resetFacilityForm} className="px-4 py-2 text-white/60 hover:text-white transition-colors" whileTap={{ scale: 0.98 }}>Cancel</motion.button>
                          <motion.button onClick={handleSaveFacility} disabled={facilitySaving} className="flex items-center gap-2 px-6 py-2 bg-yellow text-black rounded-lg font-bold text-sm hover:bg-yellow/90 disabled:opacity-50 transition-colors" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Save className="w-4 h-4" /> {facilitySaving ? 'Saving...' : editingFacility ? 'Update' : 'Create'}
                          </motion.button>
                        </div>
                      </GlassCard>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Facility List */}
                <div className="space-y-4">
                  {facilities.map((facility, index) => (
                    <motion.div key={facility._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
                      <GlassCard className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            {facility.image ? (
                              <div className="w-14 h-14 rounded-lg bg-cover bg-center flex-shrink-0" style={{ backgroundImage: `url(${facility.image})` }} />
                            ) : (
                              <div className="w-14 h-14 rounded-lg bg-yellow/10 flex items-center justify-center flex-shrink-0"><span className="text-yellow font-bold text-lg">{facility.name[0]}</span></div>
                            )}
                            <div className="min-w-0">
                              <h4 className="text-white font-bold truncate">{facility.name}</h4>
                              <p className="text-white/50 text-sm truncate">{facility.description}</p>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-yellow text-sm font-bold">${facility.pricePerHour}/hr</span>
                                <span className="text-white/40 text-xs">{facility.openTime} – {facility.closeTime}</span>
                                <span className="text-white/40 text-xs">{facility.maxPlayers} max</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <motion.button onClick={() => openEditForm(facility)} className="flex items-center gap-1.5 px-3 py-2 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-lg text-sm transition-colors" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </motion.button>
                            <motion.button onClick={() => handleDeleteFacility(facility._id)} disabled={deletingId === facility._id} className="flex items-center gap-1.5 px-3 py-2 bg-error/10 hover:bg-error/20 text-error/70 hover:text-error rounded-lg text-sm transition-colors disabled:opacity-50" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                              <Trash2 className="w-3.5 h-3.5" /> {deletingId === facility._id ? '...' : 'Delete'}
                            </motion.button>
                          </div>
                        </div>
                      </GlassCard>
                    </motion.div>
                  ))}
                  {facilities.length === 0 && (
                    <div className="text-center py-16">
                      <Settings className="w-16 h-16 text-white/20 mx-auto mb-4" />
                      <p className="text-white/50">No facilities yet. Add your first facility above.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </motion.div>
  );
};
