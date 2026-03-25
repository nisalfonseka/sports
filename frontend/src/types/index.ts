export interface Facility {
  _id: string;
  slug: string;
  name: string;
  description: string;
  fullDescription: string;
  image: string;
  pricePerHour: number;
  maxPlayers: number;
  amenities: string[];
  openTime: string;
  closeTime: string;
}

export type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export const BookingStatuses = {
  PENDING: 'PENDING' as const,
  APPROVED: 'APPROVED' as const,
  REJECTED: 'REJECTED' as const,
  CANCELLED: 'CANCELLED' as const,
};

export interface Booking {
  _id: string;
  facilityId: { _id: string; name: string; slug: string } | string;
  userId: { _id: string; name: string; email?: string } | string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  approvedBy?: { _id: string; name: string; email?: string } | string | null;
  approvedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface TimeSlot {
  time: string;
  isAvailable: boolean;
  booking?: Booking;
}

export interface NavLink {
  label: string;
  href: string;
}

/* Helper to safely get facility name from a booking */
export function getFacilityName(b: Booking): string {
  if (typeof b.facilityId === 'object' && b.facilityId !== null) return b.facilityId.name;
  return '';
}

export function getFacilitySlug(b: Booking): string {
  if (typeof b.facilityId === 'object' && b.facilityId !== null) return b.facilityId.slug;
  return '';
}

export function getUserName(b: Booking): string {
  if (typeof b.userId === 'object' && b.userId !== null) return b.userId.name;
  return '';
}
