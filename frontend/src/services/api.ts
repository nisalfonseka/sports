const API_BASE = "/api";

/* ------------------------------------------------------------------ */
/*  Generic helpers                                                    */
/* ------------------------------------------------------------------ */

function getToken(): string | null {
    return localStorage.getItem("token");
}

async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.headers as Record<string, string>),
    };
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
            (body as { message?: string }).message || `Request failed (${res.status})`
        );
    }

    return res.json() as Promise<T>;
}

/* ------------------------------------------------------------------ */
/*  Auth                                                               */
/* ------------------------------------------------------------------ */

export interface AuthResponse {
    token: string;
    user: {
        id: string;
        name: string;
        email: string;
        role: string;
    };
}

export interface MeResponse {
    _id: string;
    name: string;
    email: string;
    role: string;
}

export function login(email: string, password: string) {
    return request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });
}

export function register(name: string, email: string, password: string) {
    return request<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
    });
}

export function getMe() {
    return request<MeResponse>("/auth/me");
}

/* ------------------------------------------------------------------ */
/*  Facilities                                                         */
/* ------------------------------------------------------------------ */

export interface ApiFacility {
    _id: string;
    name: string;
    slug: string;
    description: string;
    fullDescription: string;
    image: string;
    pricePerHour: number;
    maxPlayers: number;
    amenities: string[];
    openTime: string;
    closeTime: string;
}

export function getFacilities() {
    return request<ApiFacility[]>("/facilities");
}

export function getFacilityBySlug(slug: string) {
    return request<ApiFacility>(`/facilities/${slug}`);
}

/* ------------------------------------------------------------------ */
/*  Schedule                                                           */
/* ------------------------------------------------------------------ */

export interface ScheduleResponse {
    facility: ApiFacility;
    bookings: ApiBooking[];
}

export function getSchedule(slug: string, date?: string) {
    const qs = date ? `?date=${date}` : "";
    return request<ScheduleResponse>(`/schedule/${slug}${qs}`);
}

/* ------------------------------------------------------------------ */
/*  Bookings                                                           */
/* ------------------------------------------------------------------ */

export interface ApiBooking {
    _id: string;
    userId: { _id: string; name: string; email?: string } | string;
    facilityId: { _id: string; name: string; slug: string } | string;
    startTime: string;
    endTime: string;
    status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
    approvedBy?: { _id: string; name: string; email?: string } | string | null;
    approvedAt?: string;
    createdAt: string;
    updatedAt?: string;
}

export function createBooking(
    facilityId: string,
    startTime: string,
    endTime: string
) {
    return request<ApiBooking>("/bookings", {
        method: "POST",
        body: JSON.stringify({ facilityId, startTime, endTime }),
    });
}

export function getMyBookings() {
    return request<ApiBooking[]>("/bookings/my");
}

export function cancelBooking(id: string) {
    return request<ApiBooking>(`/bookings/${id}/cancel`, { method: "PATCH" });
}

/* ------------------------------------------------------------------ */
/*  Admin                                                              */
/* ------------------------------------------------------------------ */

export function getAllBookings(status?: string) {
    const qs = status ? `?status=${status}` : "";
    return request<ApiBooking[]>(`/admin/bookings${qs}`);
}

export function approveBooking(id: string) {
    return request<ApiBooking>(`/admin/bookings/${id}/approve`, {
        method: "PATCH",
    });
}

export function rejectBooking(id: string) {
    return request<ApiBooking>(`/admin/bookings/${id}/reject`, {
        method: "PATCH",
    });
}

export interface ApiUser {
    _id: string;
    name: string;
    email: string;
    role: string;
}

export function getAllUsers() {
    return request<ApiUser[]>("/admin/users");
}

/* ------------------------------------------------------------------ */
/*  Admin – Facility Management                                        */
/* ------------------------------------------------------------------ */

export type FacilityPayload = Omit<ApiFacility, "_id"> & { _id?: string };

export function createFacility(data: Partial<FacilityPayload>) {
    return request<ApiFacility>("/admin/facilities", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function updateFacility(id: string, data: Partial<FacilityPayload>) {
    return request<ApiFacility>(`/admin/facilities/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
    });
}

export function deleteFacility(id: string) {
    return request<{ message: string }>(`/admin/facilities/${id}`, {
        method: "DELETE",
    });
}
