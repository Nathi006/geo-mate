import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  MapPin, Users, Shield, MessageCircle, Star, ArrowRight, Search, Car, Wallet, Navigation, Clock, CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LiftClub — Daily commuter lift club in South Africa" },
      { name: "description", content: "Share the ride. Split the cost. LiftClub connects South African commuters heading the same way. Find a ride or offer a lift today, with no approval wait." },
      { property: "og:title", content: "LiftClub — Share the ride. Split the cost." },
      { property: "og:description", content: "Find a ride or offer a lift on your daily commute. Pay per seat, track live, ride safer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const HOW = {
  rider: [
    { i: Search, t: "Search your route", d: "Tell us where you're going. See lifts and lift clubs passing near you." },
    { i: CheckCircle2, t: "Request a seat", d: "Pick a driver, choose your pickup point and send a request." },
    { i: Navigation, t: "Ride & split the cost", d: "Track your driver live, hop in and pay the price per seat." },
  ],
  driver: [
    { i: Car, t: "Become a driver", d: "Create an account and choose 'Offer a lift'. No waiting for approval." },
    { i: MapPin, t: "Post your route", d: "Set where you start, where you're going, your time, seats and price." },
    { i: Wallet, t: "Accept riders, save on fuel", d: "Accept requests, drive the commute you already make, split the cost." },
  ],
};

const FAQ = [
  {
    q: "Do I have to wait for approval before I can ride or drive?",
    a: "No. Create your account and you can book seats or post lifts straight away. You can add your ID or driver documents later for an optional Verified badge, which helps others trust you.",
  },
  {
    q: "Can I be both a rider and a driver?",
    a: "Yes. Pick whichever you need when you sign up, and switch any time from your account menu.",
  },
  {
    q: "How much does a lift cost?",
    a: "Drivers set a price per seat to share their fuel and running costs. You see the price before you request a seat. Use our fuel calculator to work out a fair price for your route.",
  },
  {
    q: "How do I pay my driver?",
    a: "You pay the driver the price per seat shown on the ride. Agree on cash or EFT with your driver in the in-app chat once they accept your request.",
  },
  {
    q: "How does LiftClub keep me safe?",
    a: "Every trip has live location sharing between the driver and riders, an always-on SOS button that alerts your emergency contacts, in-app chat so you don't have to share your number, and ratings after every ride.",
  },
  {
    q: "What is a lift club?",
    a: "A lift club is a group of commuters who share the same regular trip, like a daily run from Soweto to Sandton. Join a club on your route, or start one as a driver.",
  },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <TrustStrip />
      <HowItWorks />
      <Features />

      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4">
          <SectionHeading eyebrow="See it in action" title="From posting a trip to riding together." />
          <figure className="walkthrough-frame mt-10 overflow-hidden rounded-3xl border bg-white shadow-sm">
            <img
              src="/liftclub-how-it-works.webp"
              alt="How LiftClub works: drivers set a route, publish it and accept riders; riders search, choose a ride and request a seat."
              width={786}
              height={586}
              loading="lazy"
              decoding="async"
              className="walkthrough-image w-full"
            />
          </figure>
        </div>
      </section>

      <Faq />
      <ClosingCta />
      <Footer />
    </div>
  );
}

function SectionHeading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-sm font-semibold text-[color:var(--signal)]">{eyebrow}</p>
      <h2 className="mt-2 text-3xl tracking-tight md:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-muted-foreground">{sub}</p>}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[color:var(--sky-tint)] to-background">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-[color:var(--signal)]/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 md:grid-cols-[1.1fr_1fr] md:pb-24 md:pt-20">
        <div className="animate-fade-in">
          <span className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[color:var(--transit)]" />
            Daily commuter lift club · South Africa
          </span>
          <h1 className="mt-5 text-5xl leading-[1.02] tracking-tight md:text-7xl">
            Share the ride.<br />
            <span className="text-[color:var(--signal)]">Split the cost.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            LiftClub connects commuters heading the same way every day. Find a seat or fill your empty ones,
            and spend less than you would on taxis, e-hailing or a solo tank of petrol.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-13 rounded-full brand-gradient px-7 text-base font-semibold shadow-lg shadow-[color:var(--signal)]/25">
              <Link to="/liftclubs"><Search className="mr-2 h-5 w-5" />Find a ride</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-13 rounded-full border-2 bg-white px-7 text-base font-semibold">
              <Link to="/auth" search={{ mode: "signup", as: "driver" }}><Car className="mr-2 h-5 w-5" />Offer a lift</Link>
            </Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Free to join. No waiting for approval.{" "}
            <Link to="/auth" search={{ mode: "signin" }} className="font-medium text-[color:var(--signal)] hover:underline">Already a member? Sign in</Link>
          </p>
        </div>

        <BookingCard />
      </div>
    </section>
  );
}

function BookingCard() {
  const navigate = useNavigate();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  return (
    <form
      className="rounded-3xl border bg-card p-6 shadow-xl shadow-slate-900/5 md:p-7"
      onSubmit={(e) => {
        e.preventDefault();
        const q = (to || from).trim();
        navigate({ to: "/liftclubs", search: q ? { q } : {} });
      }}
    >
      <p className="text-lg font-semibold">Book your commute</p>
      <p className="text-sm text-muted-foreground">See lifts going your way, before you sign up.</p>

      <div className="relative mt-5 space-y-3">
        <span className="absolute left-[1.15rem] top-6 bottom-6 w-px border-l-2 border-dashed border-border" aria-hidden />
        <label className="flex items-center gap-3 rounded-2xl border bg-background px-4 py-3 focus-within:ring-2 focus-within:ring-ring">
          <span className="relative z-10 h-2.5 w-2.5 shrink-0 rounded-full bg-[color:var(--transit)] ring-4 ring-background" />
          <span className="flex-1">
            <span className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground">From</span>
            <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="e.g. Soweto" className="w-full bg-transparent text-sm outline-none" />
          </span>
        </label>
        <label className="flex items-center gap-3 rounded-2xl border bg-background px-4 py-3 focus-within:ring-2 focus-within:ring-ring">
          <span className="relative z-10 h-2.5 w-2.5 shrink-0 rounded-full bg-[color:var(--signal)] ring-4 ring-background" />
          <span className="flex-1">
            <span className="block text-[11px] font-medium uppercase tracking-wide text-muted-foreground">To</span>
            <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="e.g. Sandton" className="w-full bg-transparent text-sm outline-none" />
          </span>
        </label>
      </div>

      <Button type="submit" className="mt-5 h-12 w-full rounded-full brand-gradient text-base font-semibold">
        Search rides <ArrowRight className="ml-2 h-4 w-4" />
      </Button>

      <ul className="mt-5 grid grid-cols-3 gap-2 border-t pt-5 text-center text-xs text-muted-foreground">
        <li><Wallet className="mx-auto mb-1 h-4 w-4 text-[color:var(--signal)]" />Pay per seat</li>
        <li><Navigation className="mx-auto mb-1 h-4 w-4 text-[color:var(--signal)]" />Live tracking</li>
        <li><Shield className="mx-auto mb-1 h-4 w-4 text-[color:var(--signal)]" />SOS on every trip</li>
      </ul>
    </form>
  );
}

function TrustStrip() {
  return (
    <section className="border-y bg-card">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center md:grid-cols-4">
        {[
          { v: "R400–R900", k: "Typical monthly saving" },
          { v: "1 minute", k: "To create an account" },
          { v: "Live GPS", k: "On every trip" },
          { v: "24/7 SOS", k: "Emergency button" },
        ].map((s) => (
          <div key={s.k}>
            <dd className="text-2xl font-bold tracking-tight">{s.v}</dd>
            <dt className="mt-1 text-sm text-muted-foreground">{s.k}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

function HowItWorks() {
  const [side, setSide] = useState<"rider" | "driver">("rider");
  return (
    <section id="how-it-works" className="py-20">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading eyebrow="How it works" title="Two sides, one commute." sub="Whether you need a lift or have empty seats, you're three steps away." />

        <div className="mx-auto mt-8 grid w-fit grid-cols-2 rounded-full bg-muted p-1 text-sm font-medium">
          {(["rider", "driver"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSide(s)}
              className={`rounded-full px-6 py-2 transition ${side === s ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              {s === "rider" ? "I need a ride" : "I'm driving"}
            </button>
          ))}
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {HOW[side].map((step, i) => (
            <li key={step.t} className="relative rounded-3xl border bg-card p-6 animate-fade-in" style={{ animationDelay: `${i * 80}ms` }}>
              <span className="absolute right-6 top-6 text-5xl font-bold text-muted/80">{i + 1}</span>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--sky-tint)] text-[color:var(--signal)]">
                <step.i className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg">{step.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.d}</p>
            </li>
          ))}
        </ol>

        <div className="mt-8 text-center">
          <Button asChild className="rounded-full brand-gradient px-6 font-semibold">
            <Link to="/auth" search={{ mode: "signup", as: side }}>
              {side === "rider" ? "Create a rider account" : "Start offering lifts"} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { i: MapPin, t: "Matched to your route", d: "See drivers whose route passes within walking distance of your pickup and drop-off." },
    { i: Navigation, t: "Live tracking", d: "Watch your driver approach in real time, and share your trip with people you trust." },
    { i: Users, t: "Lift clubs", d: "Join a regular group on your daily run, or start your own as a driver." },
    { i: MessageCircle, t: "In-app chat", d: "Sort out pickup details without handing out your phone number." },
    { i: Star, t: "Ratings both ways", d: "Riders and drivers rate each other after every trip to keep the community honest." },
    { i: Clock, t: "Built for commuters", d: "Morning and evening runs, the same route every weekday, at prices that make sense." },
  ];
  return (
    <section className="bg-[color:var(--sky-tint)] py-20">
      <div className="mx-auto max-w-6xl px-4">
        <SectionHeading eyebrow="Why LiftClub" title="Everything a commuter needs." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <div key={f.t} className="rounded-3xl bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:var(--signal)] text-white">
                <f.i className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg">{f.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="pb-20">
      <div className="mx-auto max-w-3xl px-4">
        <SectionHeading eyebrow="FAQ" title="Lift club questions, answered." />
        <Accordion type="single" collapsible className="mt-10 rounded-3xl border bg-card px-6">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`} className={i === FAQ.length - 1 ? "border-b-0" : ""}>
              <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="pb-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="relative overflow-hidden rounded-[2rem] bg-[color:var(--signal)] px-6 py-14 text-center text-white md:px-14">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-[color:var(--transit)]/40 blur-2xl" />
          <h2 className="relative text-3xl tracking-tight md:text-5xl">Ready to share the ride?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/85">
            Join commuters cutting their costs, their traffic stress and their carbon footprint every day.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-full bg-white px-7 font-semibold text-[color:var(--signal)] hover:bg-white/90">
              <Link to="/auth" search={{ mode: "signup" }}>Create account</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-2 border-white/60 bg-transparent px-7 font-semibold text-white hover:bg-white/10 hover:text-white">
              <Link to="/liftclubs">Browse rides</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
