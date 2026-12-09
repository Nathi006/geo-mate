import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LocationSearch } from "@/components/LocationSearch";
import { ClientOnly } from "@/components/ClientOnly";
import LeafletMap, { pickupIcon } from "@/components/LeafletMap";
import { getRoute, coordsToWKT, pointToWKT, type GeocodeResult, formatDistance, formatDuration } from "@/lib/geo";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Loader2, Route as RouteIcon, Car } from "lucide-react";
import { useVerification, setMyRole, explainRideInsertError } from "@/lib/useVerification";

export const Route = createFileRoute("/_authenticated/post-ride")({
  component: PostRide,
});

function PostRide() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const verification = useVerification(user?.id);
  const [switching, setSwitching] = useState(false);
  const isDriver = !verification.loading && verification.role === "driver";
  const [origin, setOrigin] = useState<GeocodeResult | null>(null);
  const [destination, setDestination] = useState<GeocodeResult | null>(null);
  const [departAt, setDepartAt] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setSeconds(0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [seats, setSeats] = useState(3);
  const [price, setPrice] = useState(0);
  const [notes, setNotes] = useState("");
  const [route, setRoute] = useState<{ coords: [number, number][]; distanceMeters: number; durationSeconds: number } | null>(null);
  const [routing, setRouting] = useState(false);
  const [saving, setSaving] = useState(false);

  const becomeDriver = async () => {
    setSwitching(true);
    const { error } = await setMyRole("driver");
    setSwitching(false);
    if (error) { toast.error(error, { duration: 8000 }); return; }
    toast.success("You're now a driver. Post your first lift!");
    verification.reload();
  };

  const computeRoute = async () => {
    if (!origin || !destination) return;
    setRouting(true);
    const r = await getRoute(origin, destination);
    setRouting(false);
    if (r) setRoute(r); else toast.error("Could not compute route");
  };

  const submit = async () => {
    if (!user || !origin || !destination) return;
    if (!isDriver) {
      toast.error("Switch to a driver account to offer lifts.");
      return;
    }
    setSaving(true);
    if (!route) await computeRoute();
    const r = route ?? (await getRoute(origin, destination));
    const payload: any = {
      driver_id: user.id,
      origin_label: origin.label,
      destination_label: destination.label,
      origin: pointToWKT(origin),
      destination: pointToWKT(destination),
      origin_lat: origin.lat, origin_lng: origin.lng,
      destination_lat: destination.lat, destination_lng: destination.lng,
      route_line: r ? coordsToWKT(r.coords) : null,
      depart_at: new Date(departAt).toISOString(),
      seats_total: seats,
      seats_left: seats,
      price_per_seat: price,
      notes,
    };
    const { data, error } = await supabase.from("rides").insert(payload).select("id").single();
    setSaving(false);
    if (error) { toast.error(explainRideInsertError(error.message), { duration: 8000 }); return; }
    toast.success("Ride posted!");
    navigate({ to: "/ride/$id", params: { id: data!.id } });
  };

  const markers = [
    ...(origin ? [{ position: [origin.lat, origin.lng] as [number, number] }] : []),
    ...(destination ? [{ position: [destination.lat, destination.lng] as [number, number], icon: pickupIcon }] : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-3xl font-bold">Post a ride</h1>
        <p className="mt-1 text-muted-foreground">Share your commute and pick up riders heading your way.</p>

        {!verification.loading && !isDriver && (
          <Card className="mt-6 rounded-2xl border-[color:var(--signal)]/25 bg-[color:var(--sky-tint)] p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--signal)] text-white">
                <Car className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="font-semibold">Offer lifts as a driver</p>
                <p className="text-sm text-muted-foreground">
                  Your account is set up for riding. Switch to a driver account to post your route and fill your empty seats.
                  No paperwork needed to get started. You can switch back any time.
                </p>
                <Button onClick={becomeDriver} disabled={switching} className="mt-3 rounded-full brand-gradient text-white">
                  {switching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Become a driver"}
                </Button>
              </div>
            </div>
          </Card>
        )}

        <div className={"mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr] " + (!isDriver ? "pointer-events-none opacity-50" : "")}>
          <Card className="space-y-4 p-5">
            <div className="space-y-1.5">
              <Label>From</Label>
              <LocationSearch value={origin} onChange={(v) => { setOrigin(v); setRoute(null); }} placeholder="Where do you start?" />
            </div>
            <div className="space-y-1.5">
              <Label>To</Label>
              <LocationSearch value={destination} onChange={(v) => { setDestination(v); setRoute(null); }} placeholder="Where are you heading?" />
            </div>
            <Button type="button" variant="outline" disabled={!origin || !destination || routing} onClick={computeRoute} className="w-full">
              {routing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RouteIcon className="mr-2 h-4 w-4" />}
              Draw route
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="depart">Departure</Label>
                <Input id="depart" type="datetime-local" value={departAt} onChange={(e) => setDepartAt(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="seats">Seats</Label>
                <Input id="seats" type="number" min={1} max={8} value={seats} onChange={(e) => setSeats(parseInt(e.target.value) || 1)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="price">Suggested contribution per seat (R)</Label>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">Payments — coming soon</span>
              </div>
              <div className="flex gap-2">
                <Input id="price" type="number" min={0} step="0.5" value={price} onChange={(e) => setPrice(parseFloat(e.target.value) || 0)} />
                <Button type="button" variant="outline" disabled={!route}
                  onClick={() => {
                    // Auto-estimate: fuel-based. ~R24/L petrol, ~8 L/100km, split by seats.
                    const km = (route!.distanceMeters / 1000);
                    const fuelCost = km * (8 / 100) * 24; // R
                    const perSeat = Math.max(20, Math.round((fuelCost / Math.max(1, seats)) / 5) * 5);
                    setPrice(perSeat);
                    toast.success(`Estimated R${perSeat}/seat from ${km.toFixed(1)} km`);
                  }}
                >Auto-estimate</Button>
              </div>
              <p className="text-[11px] text-muted-foreground">In-app payment processing isn't live yet — for now, riders pay you directly (cash/EFT) on the day.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. small bags only, dog friendly…" />
            </div>
            <Button onClick={submit} disabled={!origin || !destination || saving} className="w-full brand-gradient text-white">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Post ride
            </Button>
          </Card>

          <div className="space-y-3">
            <ClientOnly fallback={<div className="h-[420px] rounded-xl border bg-muted" />}>
              <LeafletMap
                center={origin ? [origin.lat, origin.lng] : [-26.2041, 28.0473]}
                markers={markers}
                polyline={route?.coords.map(([lng, lat]) => [lat, lng])}
                height="420px"
              />
            </ClientOnly>
            {route && (
              <Card className="p-4">
                <div className="flex items-center justify-between text-sm">
                  <p><span className="font-semibold">Distance:</span> {formatDistance(route.distanceMeters)}</p>
                  <p><span className="font-semibold">Approx. duration:</span> {formatDuration(route.durationSeconds)}</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
