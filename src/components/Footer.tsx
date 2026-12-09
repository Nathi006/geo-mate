import { Link } from "@tanstack/react-router";

const columns: { title: string; links: { to: string; label: string; search?: Record<string, string> }[] }[] = [
  {
    title: "Ride",
    links: [
      { to: "/liftclubs", label: "Find a ride" },
      { to: "/liftclubs", label: "Lift clubs" },
      { to: "/fuel-calculator", label: "Fuel calculator" },
    ],
  },
  {
    title: "Drive",
    links: [
      { to: "/auth", label: "Offer a lift", search: { mode: "signup", as: "driver" } },
      { to: "/auth", label: "Sign in", search: { mode: "signin" } },
    ],
  },
  {
    title: "Help",
    links: [
      { to: "/contact", label: "Contact us" },
      { to: "/terms", label: "Terms & Conditions" },
      { to: "/privacy", label: "Privacy & location" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[color:var(--asphalt,#0B0F14)] text-white/70">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="text-xl font-bold text-white">LiftClub</p>
          <p className="mt-2 max-w-xs text-sm">South Africa's daily commuter lift club. Share the ride. Split the cost.</p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="text-sm font-semibold text-white">{c.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to as any} search={l.search as any} className="hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/50">
          © {new Date().getFullYear()} LiftClub · Share the ride. Split the cost.
        </p>
      </div>
    </footer>
  );
}
