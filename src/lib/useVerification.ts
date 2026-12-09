import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type KycState = "loading" | "none" | "pending" | "approved" | "rejected";

export type VerificationInfo = {
  loading: boolean;
  role: "rider" | "driver";
  profile: any | null;
  /** Optional admin-confirmed "Verified" trust badge. Never required to ride or drive. */
  verified: boolean;
  /** Driver KYC application state (drivers only). */
  driverStatus: KycState;
  /** Rider identity verification state (riders only). */
  riderStatus: KycState;
  /** Number of bookings that are pending or accepted right now. */
  activeBookings: number;
  /** Max active bookings, or null for no limit. */
  bookingLimit: number | null;
  reload: () => void;
};

/**
 * Riders are no longer capped while unverified. Kept as `null` so callers that
 * still read `bookingLimit` treat it as "no limit".
 */
export const UNVERIFIED_RIDER_BOOKING_LIMIT: number | null = null;

/**
 * Single source of truth for "what is this user allowed to do next".
 * Mirrors the database rules (RLS + triggers) so the UI can explain them
 * before the user hits a server-side block.
 */
export function useVerification(userId: string | undefined): VerificationInfo {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any | null>(null);
  const [driverStatus, setDriverStatus] = useState<KycState>("loading");
  const [riderStatus, setRiderStatus] = useState<KycState>("loading");
  const [activeBookings, setActiveBookings] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setLoading(true);

    (async () => {
      const [{ data: prof }, { data: driverApp }, { data: riderVer }, { count }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("driver_applications").select("status").eq("user_id", userId).maybeSingle(),
        supabase.from("rider_verifications").select("status").eq("user_id", userId).maybeSingle(),
        supabase
          .from("ride_requests")
          .select("id", { count: "exact", head: true })
          .eq("rider_id", userId)
          .in("status", ["pending", "accepted"]),
      ]);
      if (cancelled) return;
      setProfile(prof ?? null);
      setDriverStatus((driverApp?.status as KycState) ?? "none");
      setRiderStatus((riderVer?.status as KycState) ?? "none");
      setActiveBookings(count ?? 0);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [userId, tick]);

  const role: "rider" | "driver" = profile?.role ?? "rider";
  const verified = !!profile?.verified;

  return {
    loading,
    role,
    profile,
    verified,
    driverStatus,
    riderStatus,
    activeBookings,
    bookingLimit: UNVERIFIED_RIDER_BOOKING_LIMIT,
    reload: () => setTick((t) => t + 1),
  };
}

/** Can this user post a ride? Any driver account can — no admin approval needed. */
export function canPostRide(v: VerificationInfo) {
  if (v.role === "driver") return { allowed: true as const, reason: "" };
  return { allowed: false, reason: "Switch to a driver account to offer lifts. It takes one tap." };
}

/** Can this user request another seat? */
export function canRequestSeat(v: VerificationInfo) {
  if (v.bookingLimit !== null && v.activeBookings >= v.bookingLimit) {
    return { allowed: false, reason: `You can hold ${v.bookingLimit} active booking${v.bookingLimit === 1 ? "" : "s"} at a time.` };
  }
  return { allowed: true as const, reason: "" };
}

/**
 * Switch the signed-in user between rider and driver.
 * Uses the `set_my_role` database function; returns a friendly error if the
 * database hasn't been updated with it yet.
 */
export async function setMyRole(role: "rider" | "driver"): Promise<{ error: string | null }> {
  const { error } = await (supabase.rpc as any)("set_my_role", { _role: role });
  if (!error) return { error: null };
  const missing = /could not find the function|does not exist|PGRST202/i.test(`${error.message} ${error.code ?? ""}`);
  return {
    error: missing
      ? "Switching roles isn't switched on yet on our side. Please try again later."
      : error.message,
  };
}

/** Turn a database "not allowed" error on posting a ride into plain language. */
export function explainRideInsertError(message: string) {
  return /row-level security|violates|permission/i.test(message)
    ? "Your driver account isn't able to post rides just yet. Please try again later or contact support."
    : message;
}
