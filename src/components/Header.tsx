import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { Button } from "./ui/button";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import {
  LogOut, Search, Plus, LayoutDashboard, User as UserIcon, MapPin, AlertTriangle,
  Settings as SettingsIcon, ShieldCheck, Users, Car, Home, ClipboardList, LogIn, ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { NotificationBell } from "./NotificationBell";

type Role = "rider" | "driver";

function useMyRole() {
  const { user } = useAuth();
  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    if (!user) { setRole(null); setName(null); return; }
    supabase.from("profiles").select("role, name").eq("id", user.id).maybeSingle().then(({ data }) => {
      setRole((data?.role as Role) ?? "rider");
      setName(data?.name ?? null);
    });
  }, [user]);
  return { role, name };
}

function NavLink({ to, search, children }: { to: string; search?: Record<string, string>; children: React.ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const active = path === to;
  return (
    <Link
      to={to as any}
      search={search as any}
      className={`rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
        active ? "bg-[color:var(--sky-tint)] text-[color:var(--signal)]" : "text-foreground/75 hover:bg-muted hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}

export function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { role, name } = useMyRole();

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-20">
          <Link to={user ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-2">
            <Logo className="h-10 w-auto md:h-12" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {user ? (
              <>
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/search">Find a ride</NavLink>
                {role === "driver"
                  ? <NavLink to="/post-ride">Post a ride</NavLink>
                  : <NavLink to="/become-driver">Become a driver</NavLink>}
                <NavLink to="/groups">Lift clubs</NavLink>
                <NavLink to="/live-map">Live map</NavLink>
              </>
            ) : (
              <>
                <NavLink to="/">Home</NavLink>
                <NavLink to="/liftclubs">Find a ride</NavLink>
                <NavLink to="/auth" search={{ mode: "signup", as: "driver" }}>Drive</NavLink>
                <NavLink to="/fuel-calculator">Fuel calculator</NavLink>
                <NavLink to="/contact">Contact</NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <NotificationBell />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="h-10 gap-2 rounded-full pl-1.5 pr-3">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[color:var(--signal)] text-xs font-bold text-white">
                        {(name ?? user.email ?? "?")[0]?.toUpperCase()}
                      </span>
                      <span className="hidden text-sm font-medium sm:inline">My account</span>
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel className="font-normal">
                      <p className="truncate text-sm font-semibold">{name ?? "My account"}</p>
                      <p className="text-xs capitalize text-muted-foreground">{role ?? "rider"} account</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}><UserIcon className="mr-2 h-4 w-4" />Profile</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate({ to: "/dashboard" })}><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate({ to: "/rides-log" })}><ClipboardList className="mr-2 h-4 w-4" />Ride log</DropdownMenuItem>
                    {role === "driver" ? (
                      <DropdownMenuItem onClick={() => navigate({ to: "/become-driver" })}><Car className="mr-2 h-4 w-4" />Driver & vehicle</DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => navigate({ to: "/become-driver" })}><Car className="mr-2 h-4 w-4" />Become a driver</DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => navigate({ to: role === "driver" ? "/become-driver" : "/verify-identity" })}>
                      <ShieldCheck className="mr-2 h-4 w-4" />Verified badge
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate({ to: "/sos" })}><AlertTriangle className="mr-2 h-4 w-4 text-red-600" />SOS alerts</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}><SettingsIcon className="mr-2 h-4 w-4" />Settings</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={async () => {
                        await signOut();
                        navigate({ to: "/" });
                      }}
                    >
                      <LogOut className="mr-2 h-4 w-4" />Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild className="hidden rounded-full sm:inline-flex">
                  <Link to="/auth" search={{ mode: "signin" }}>Sign in</Link>
                </Button>
                <Button asChild className="rounded-full brand-gradient px-5 font-semibold text-white hover:opacity-95">
                  <Link to="/auth" search={{ mode: "signup" }}>Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <MobileTabBar role={role} signedIn={!!user} />
    </>
  );
}

/** App-style bottom navigation on phones. Hidden from md up. */
function MobileTabBar({ role, signedIn }: { role: Role | null; signedIn: boolean }) {
  const path = useRouterState({ select: (s) => s.location.pathname });

  const tabs: { to: string; search?: Record<string, string>; label: string; icon: typeof Home; primary?: boolean }[] = signedIn
    ? [
        { to: "/dashboard", label: "Home", icon: Home },
        { to: "/search", label: "Find", icon: Search },
        role === "driver"
          ? { to: "/post-ride", label: "Post ride", icon: Plus, primary: true }
          : { to: "/become-driver", label: "Drive", icon: Car, primary: true },
        { to: "/groups", label: "Clubs", icon: Users },
        { to: "/settings", label: "Settings", icon: SettingsIcon },
      ]
    : [
        { to: "/", label: "Home", icon: Home },
        { to: "/liftclubs", label: "Find", icon: Search },
        { to: "/auth", search: { mode: "signup", as: "driver" }, label: "Drive", icon: Car, primary: true },
        { to: "/fuel-calculator", label: "Fuel", icon: MapPin },
        { to: "/auth", search: { mode: "signin" }, label: "Sign in", icon: LogIn },
      ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      aria-label="Main"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((t) => {
          const active = path === t.to && !t.search;
          return (
            <li key={t.label}>
              <Link
                to={t.to as any}
                search={t.search as any}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  active ? "text-[color:var(--signal)]" : "text-muted-foreground"
                }`}
              >
                {t.primary ? (
                  <span className="-mt-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[color:var(--signal)] text-white shadow-lg ring-4 ring-background">
                    <t.icon className="h-5 w-5" />
                  </span>
                ) : (
                  <t.icon className="h-5 w-5" />
                )}
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
