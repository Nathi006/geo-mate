import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, Search, Car, Check, MailCheck, ArrowLeft, ShieldCheck, Wallet, MapPin } from "lucide-react";

type Mode = "signin" | "signup";
type Role = "rider" | "driver";
type AuthSearch = { mode?: Mode; as?: Role };

export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>): AuthSearch => ({
    mode: s.mode === "signup" ? "signup" : s.mode === "signin" ? "signin" : undefined,
    as: s.as === "driver" ? "driver" : s.as === "rider" ? "rider" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in · LiftClub" },
      { name: "description", content: "Sign in or create your free LiftClub account. Find a ride or offer a lift today." },
      { property: "og:title", content: "Sign in · LiftClub" },
      { property: "og:description", content: "Sign in or create your free LiftClub account. Find a ride or offer a lift today." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

/** Accepts 082 123 4567, 82 123 4567, +27 82 123 4567 or 27821234567. Returns +27XXXXXXXXX or null. */
function normalizeZaMobile(raw: string): string | null {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+27")) d = d.slice(3);
  else if (d.startsWith("27") && d.length === 11) d = d.slice(2);
  else if (d.startsWith("0")) d = d.slice(1);
  d = d.replace(/\D/g, "");
  return /^[6-8]\d{8}$/.test(d) ? `+27${d}` : null;
}

function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "Wrong email or password. Check both and try again.";
  if (m.includes("already registered") || m.includes("already been registered")) return "There's already an account with this email. Sign in instead.";
  if (m.includes("rate") || m.includes("too many")) return "Too many attempts. Wait a minute and try again.";
  return message;
}

function AuthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const mode: Mode = search.mode ?? "signin";
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  useEffect(() => {
    if (user) navigate({ to: "/dashboard" });
  }, [user, navigate]);

  const setMode = (m: Mode) => navigate({ to: "/auth", search: { ...search, mode: m }, replace: true });

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[1fr_1.1fr]">
      <BrandPanel />

      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex justify-center lg:hidden"><Logo /></Link>

          {pendingEmail ? (
            <CheckEmail email={pendingEmail} onBack={() => { setPendingEmail(null); setMode("signin"); }} />
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tight">
                {mode === "signin" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {mode === "signin"
                  ? "Sign in to find a ride or manage your lifts."
                  : "It's free and takes under a minute. No waiting for approval."}
              </p>

              <div className="mt-6 grid grid-cols-2 rounded-full bg-muted p-1 text-sm font-medium" role="tablist">
                {(["signin", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="tab"
                    aria-selected={mode === m}
                    onClick={() => setMode(m)}
                    className={`rounded-full py-2 transition ${mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {m === "signin" ? "Sign in" : "Create account"}
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {mode === "signin"
                  ? <SignInForm onUnconfirmed={setPendingEmail} />
                  : <SignUpForm initialRole={search.as ?? "rider"} onNeedsConfirm={setPendingEmail} />}
              </div>
            </>
          )}

          <p className="mt-8 text-center text-xs text-muted-foreground">
            By continuing you agree to LiftClub's{" "}
            <Link to="/terms" className="underline">Terms</Link> and{" "}
            <Link to="/privacy" className="underline">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[color:var(--asphalt)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[color:var(--signal)]/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[color:var(--transit)]/25 blur-3xl" />
      <Link to="/" className="relative w-fit rounded-xl bg-white p-2"><Logo className="h-10 w-auto" /></Link>
      <div className="relative">
        <h2 className="text-4xl font-bold leading-tight">
          Share the ride.<br /><span className="text-[color:var(--signal)]">Split the cost.</span>
        </h2>
        <p className="mt-4 max-w-md text-white/70">
          South Africa's daily commuter lift club. Join riders and drivers already heading your way.
        </p>
        <ul className="mt-8 space-y-4 text-sm">
          {[
            { i: Check, t: "Ride or drive today", d: "No waiting for paperwork or approval." },
            { i: Wallet, t: "Split the fuel cost", d: "Pay per seat, usually less than a daily taxi or e-hailing trip." },
            { i: MapPin, t: "Live tracking on every trip", d: "Share your location with the people you ride with." },
            { i: ShieldCheck, t: "SOS button, always on", d: "One tap alerts your emergency contacts." },
          ].map((f) => (
            <li key={f.t} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[color:var(--signal)]">
                <f.i className="h-4 w-4" />
              </span>
              <span><b className="block font-semibold text-white">{f.t}</b><span className="text-white/60">{f.d}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-xs text-white/40">© {new Date().getFullYear()} LiftClub · Built for South African commuters</p>
    </aside>
  );
}

function Field({ id, label, children, hint }: { id: string; label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function PasswordInput({ id, value, onChange, autoComplete, minLength }: {
  id: string; value: string; onChange: (v: string) => void; autoComplete: string; minLength?: number;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-xl pr-11"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

/** Save the mobile number captured at sign-up into the private profile, once. */
async function savePhoneOnce(userId: string, phone: string | undefined | null) {
  if (!phone) return;
  await supabase
    .from("profile_private")
    .upsert({ user_id: userId, phone }, { onConflict: "user_id", ignoreDuplicates: true });
}

function SignInForm({ onUnconfirmed }: { onUnconfirmed: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [resetting, setResetting] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const cleanEmail = email.trim().toLowerCase();
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        setBusy(false);
        if (error) {
          if (error.message.toLowerCase().includes("email not confirmed")) {
            onUnconfirmed(cleanEmail);
            return;
          }
          toast.error(friendlyAuthError(error.message), { duration: 8000 });
          return;
        }
        if (data.user) await savePhoneOnce(data.user.id, data.user.user_metadata?.phone);
        toast.success("Welcome back!");
      }}
    >
      <Field id="si-email" label="Email address">
        <Input id="si-email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl" placeholder="you@example.com" />
      </Field>
      <Field id="si-pw" label="Password">
        <PasswordInput id="si-pw" autoComplete="current-password" value={password} onChange={setPassword} />
      </Field>
      <div className="flex justify-end">
        <button
          type="button"
          disabled={resetting}
          className="text-xs font-medium text-[color:var(--signal)] hover:underline"
          onClick={async () => {
            if (!email) { toast.error("Enter your email above first, then tap 'Forgot password'."); return; }
            setResetting(true);
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
              redirectTo: `${window.location.origin}/reset-password`,
            });
            setResetting(false);
            if (error) toast.error(error.message, { duration: 8000 });
            else toast.success("If that email exists, a reset link is on its way.", { duration: 8000 });
          }}
        >
          {resetting ? "Sending reset link…" : "Forgot password?"}
        </button>
      </div>
      <Button type="submit" className="h-11 w-full rounded-full brand-gradient text-base font-semibold" disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
      </Button>
    </form>
  );
}

function SignUpForm({ initialRole, onNeedsConfirm }: { initialRole: Role; onNeedsConfirm: (email: string) => void }) {
  const [role, setRole] = useState<Role>(initialRole);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => setRole(initialRole), [initialRole]);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!agreed) { toast.error("Please accept the Terms and Privacy Policy to continue."); return; }
        const phone = normalizeZaMobile(mobile);
        if (!phone) { toast.error("Enter a valid South African mobile number, e.g. 082 123 4567."); return; }
        const cleanEmail = email.trim().toLowerCase();

        setBusy(true);
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { name: name.trim(), role, phone },
            emailRedirectTo: window.location.origin + "/dashboard",
          },
        });
        if (error) {
          setBusy(false);
          toast.error(friendlyAuthError(error.message), { duration: 8000 });
          return;
        }
        if (data.session && data.user) {
          await savePhoneOnce(data.user.id, phone);
          setBusy(false);
          toast.success(role === "driver"
            ? "Welcome to LiftClub! Post your first lift from your dashboard."
            : "Welcome to LiftClub! Let's find you a ride.");
        } else {
          setBusy(false);
          onNeedsConfirm(cleanEmail);
        }
      }}
    >
      <div className="space-y-1.5">
        <Label>I want to</Label>
        <div className="grid grid-cols-2 gap-3">
          {([
            { r: "rider" as const, i: Search, t: "Find a ride", d: "Book seats on lifts" },
            { r: "driver" as const, i: Car, t: "Offer a lift", d: "Fill your empty seats" },
          ]).map((o) => (
            <button
              type="button"
              key={o.r}
              onClick={() => setRole(o.r)}
              aria-pressed={role === o.r}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3 text-left transition ${
                role === o.r
                  ? "border-[color:var(--signal)] bg-[color:var(--sky-tint)]"
                  : "border-border bg-card hover:border-[color:var(--signal)]/40"
              }`}
            >
              <o.i className={`h-5 w-5 ${role === o.r ? "text-[color:var(--signal)]" : "text-muted-foreground"}`} />
              <span className="text-sm font-semibold">{o.t}</span>
              <span className="text-xs text-muted-foreground">{o.d}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">You can switch between riding and driving any time.</p>
      </div>

      <Field id="su-name" label="Full name">
        <Input id="su-name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)}
          className="h-11 rounded-xl" placeholder="Thandi Mokoena" />
      </Field>

      <Field id="su-mobile" label="Mobile number" hint="Only shared with people you ride with.">
        <div className="flex h-11 overflow-hidden rounded-xl border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
          <span className="flex items-center border-r bg-muted px-3 text-sm font-medium text-muted-foreground">🇿🇦 +27</span>
          <input
            id="su-mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="82 123 4567"
            className="flex-1 bg-transparent px-3 text-sm outline-none"
          />
        </div>
      </Field>

      <Field id="su-email" label="Email address">
        <Input id="su-email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl" placeholder="you@example.com" />
      </Field>

      <Field id="su-pw" label="Password" hint="At least 6 characters.">
        <PasswordInput id="su-pw" autoComplete="new-password" minLength={6} value={password} onChange={setPassword} />
      </Field>

      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground">
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[color:var(--signal)]" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>
          I'm 18 or older and I agree to the{" "}
          <Link to="/terms" className="underline">Terms of Service</Link> and{" "}
          <Link to="/privacy" className="underline">Privacy Policy</Link>, including sharing my live location with the other party during accepted rides.
        </span>
      </label>

      <Button type="submit" className="h-11 w-full rounded-full brand-gradient text-base font-semibold" disabled={busy || !agreed}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : role === "driver" ? "Create driver account" : "Create account"}
      </Button>
    </form>
  );
}

function CheckEmail({ email, onBack }: { email: string; onBack: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="text-center">
      <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[color:var(--sky-tint)] text-[color:var(--signal)]">
        <MailCheck className="h-7 w-7" />
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Check your email</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        We sent a confirmation link to <b className="text-foreground">{email}</b>. Tap it to activate your account, then come back and sign in.
      </p>
      <Button
        variant="outline"
        className="mt-6 h-11 w-full rounded-full"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const { error } = await supabase.auth.resend({
            type: "signup",
            email,
            options: { emailRedirectTo: window.location.origin + "/dashboard" },
          });
          setBusy(false);
          if (error) toast.error(friendlyAuthError(error.message), { duration: 8000 });
          else toast.success("Sent! Check your inbox and spam folder.");
        }}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Resend email"}
      </Button>
      <button type="button" onClick={onBack} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[color:var(--signal)] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </button>
    </div>
  );
}
