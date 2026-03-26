import React from "react";
import Image from "next/image";
import Link from "next/link";

/*
  What stays in <style>:
    - @keyframes (can't be done in Tailwind without a plugin)
    - ::before / ::after pseudo-elements (can't be done in Tailwind)
    - mask-image (no Tailwind utility)
    - clamp() font-sizes (no Tailwind utility)
    - animation shorthand with delays (Tailwind can't express delay + fill-mode together)
    - card float positions (position: absolute with unique per-card values)
    - backdrop-filter on floating cards (complex value)

  Everything else: Tailwind utility classes.
*/

const FLOATING_CARDS = [
  { emoji: "🎸", title: "Rock Night",  loc: "Mumbai",    attendees: 342,  color: "#f97316" },
  { emoji: "🎨", title: "Art Expo",    loc: "Delhi",     attendees: 89,   color: "#a78bfa" },
  { emoji: "🏃", title: "City Run",    loc: "Bangalore", attendees: 1200, color: "#34d399" },
  { emoji: "🍜", title: "Food Fest",   loc: "Chennai",   attendees: 560,  color: "#fb923c" },
  { emoji: "💻", title: "Dev Summit",  loc: "Hyderabad", attendees: 430,  color: "#60a5fa" },
  { emoji: "🎭", title: "Theatre",     loc: "Pune",      attendees: 210,  color: "#f472b6" },
];

const STATS = [
  { value: "50K+", label: "Events hosted" },
  { value: "2M+",  label: "Attendees" },
  { value: "180+", label: "Cities" },
];

const MARQUEE_ITEMS = [
  "Concerts","Hackathons","Food Fests","Art Shows",
  "Marathons","Tech Talks","Workshops","Networking",
  "Comedy Nights","Yoga Sessions",
];

/* Card positions — unique per card, must stay in JS/style */
const CARD_STYLES = [
  { top: "24px",  left: "0px",   width: "215px", animation: "lp-fa 5s ease-in-out infinite" },
  { top: "8px",   right: "10px", width: "205px", animation: "lp-fb 6s 0.5s ease-in-out infinite" },
  { top: "44%",   left: "46%",   width: "225px", animation: "lp-fc 7s 1s ease-in-out infinite" },
  { bottom: "96px", left: "10px",  width: "210px", animation: "lp-fa 5.5s 0.8s ease-in-out infinite" },
  { bottom: "48px", right: "15px", width: "205px", animation: "lp-fb 6.5s 0.3s ease-in-out infinite" },
  { top: "40%",   right: "0px",  width: "200px", animation: "lp-fc 5.8s 1.2s ease-in-out infinite" },
];

export default function LandingPage() {
  return (
    <>
      {/* Only truly un-Tailwindable things live here */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=DM+Mono:wght@400;500&display=swap');

        /* pseudo-element noise grain — needs ::before */
        .lp-root::before {
          content: '';
          position: fixed; inset: 0; z-index: 100;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none; opacity: 0.5;
        }

        /* mask-image — no Tailwind utility */
        .lp-grid {
          mask-image: radial-gradient(ellipse 90% 70% at 50% 0%, black 0%, transparent 100%);
        }

        /* clamp font sizes */
        .lp-h1       { font-size: clamp(72px, 9vw, 128px); }
        .lp-h1-sm    { font-size: clamp(60px, 14vw, 90px); }

        /* gradient text accent — needs background-size + animation */
        .lp-h1-accent {
          background: linear-gradient(90deg, #6366f1, #f97316 55%, #a855f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          background-size: 200%;
          animation: lp-grad 5s ease infinite alternate;
        }

        /* stat value gradient text */
        .lp-stat-val {
          background: linear-gradient(135deg, #fff 30%, rgba(255,255,255,0.5));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* staggered entrance animations */
        .lp-anim-1 { animation: lp-up 0.6s ease both; }
        .lp-anim-2 { animation: lp-up 0.7s 0.08s ease both; }
        .lp-anim-3 { animation: lp-up 0.7s 0.16s ease both; }
        .lp-anim-4 { animation: lp-up 0.7s 0.24s ease both; }
        .lp-anim-5 { animation: lp-up 0.7s 0.32s ease both; }
        .lp-anim-r { animation: lp-up 0.8s 0.12s ease both; }

        /* badge dot pulse */
        .lp-badge-dot { animation: lp-blink 2s ease infinite; }

        /* orb animations */
        .lp-orb-1 { animation: lp-orb 4s ease-in-out infinite; }
        .lp-orb-2 { animation: lp-orb 5s 1s ease-in-out infinite; }

        /* marquee */
        .lp-marquee-track { animation: lp-scroll 22s linear infinite; }

        /* keyframes */
        @keyframes lp-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lp-fa {
          0%,100% { transform: translateY(0)    rotate(-0.8deg); }
          50%      { transform: translateY(-13px) rotate(0.4deg); }
        }
        @keyframes lp-fb {
          0%,100% { transform: translateY(0)    rotate(0.8deg); }
          50%      { transform: translateY(-17px) rotate(-0.4deg); }
        }
        @keyframes lp-fc {
          0%,100% { transform: translate(-50%,-50%) rotate(0deg); }
          50%      { transform: translate(-50%, calc(-50% - 11px)) rotate(0.8deg); }
        }
        @keyframes lp-grad {
          from { background-position: 0% 50%; }
          to   { background-position: 100% 50%; }
        }
        @keyframes lp-blink {
          0%,100% { opacity: 1;  box-shadow: 0 0 8px #6366f1; }
          50%      { opacity: 0.4; box-shadow: 0 0 18px #6366f1; }
        }
        @keyframes lp-orb {
          0%,100% { opacity: 0.7; transform: translate(-50%,-50%) scale(1); }
          50%      { opacity: 1;   transform: translate(-50%,-50%) scale(1.18); }
        }
        @keyframes lp-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>

      {/* Root */}
      <div className="lp-root relative bg-[#06060c] text-white font-['DM_Sans',sans-serif] overflow-hidden pt-[88px]">

        {/* Mesh background */}
        <div
          className="absolute inset-0 z-0"
          style={{
            background: `
              radial-gradient(ellipse 80% 60% at 15% 25%, rgba(99,102,241,0.22) 0%, transparent 60%),
              radial-gradient(ellipse 60% 50% at 85% 70%, rgba(249,115,22,0.14) 0%, transparent 55%),
              radial-gradient(ellipse 50% 40% at 50% 110%, rgba(168,85,247,0.12) 0%, transparent 50%)
            `,
          }}
        />

        {/* Grid lines — mask-image stays as className lp-grid */}
        <div
          className="lp-grid absolute inset-0 z-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Inner */}
        <div className="relative z-10 max-w-[1280px] mx-auto px-8 max-sm:px-5">
          <section className="grid grid-cols-1 gap-5 items-center min-h-[calc(100vh-88px)] py-10 pb-15 lg:grid-cols-[1fr_500px] lg:gap-10">

            {/* ── LEFT ── */}
            <div>
              {/* Badge */}
              <div className="lp-anim-1 inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/35 rounded-full px-3.5 py-1.5 mb-7">
                <span className="lp-badge-dot w-[7px] h-[7px] rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
                <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-indigo-300">
                  Live events near you
                </span>
              </div>

              {/* Headline */}
              <h1 className="lp-h1 lp-anim-2 font-['Bebas_Neue',sans-serif] leading-[0.92] tracking-[0.01em] m-0 mb-7">
                <span className="block text-white">Discover &amp;</span>
                <span className="block text-white">Create</span>
                <span className="lp-h1-accent block">Amazing Events.</span>
              </h1>

              {/* Subtext */}
              <p className="lp-anim-3 text-[17px] leading-[1.65] text-white/45 max-w-[460px] mb-10 font-light">
                Whether you&apos;re hosting or attending, Spott makes every
                event unforgettable. Join thousands of creators and explorers.
              </p>

              {/* CTAs */}
              <div className="lp-anim-4 flex items-center gap-4 flex-wrap">
                <Link
                  href="/explore"
                  className="
                    bg-gradient-to-br from-indigo-500 to-violet-500
                    text-white rounded-full px-8 py-3.5 text-[15px] font-semibold
                    shadow-[0_8px_32px_rgba(99,102,241,0.4)]
                    hover:-translate-y-0.5 hover:shadow-[0_12px_40px_rgba(99,102,241,0.55)]
                    transition-all duration-150 no-underline
                  "
                >
                  Get Started — it&apos;s free
                </Link>
                <Link
                  href="/explore"
                  className="group flex items-center gap-1.5 text-[15px] text-white/55 hover:text-white no-underline transition-colors duration-200"
                >
                  Browse events
                  <span className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center text-[13px] group-hover:border-white/50 group-hover:translate-x-0.5 transition-all duration-200">
                    →
                  </span>
                </Link>
              </div>

              {/* Stats */}
              <div className="lp-anim-5 flex gap-0 mt-13 pt-9 border-t border-white/[0.07] max-sm:flex-col max-sm:gap-5">
                {STATS.map((s, i) => (
                  <div
                    key={s.label}
                    className={`flex-1 pr-7 mr-7 border-r border-white/[0.07] last:border-r-0 last:mr-0 last:pr-0 max-sm:border-r-0 max-sm:mr-0 max-sm:pr-0 max-sm:border-b max-sm:border-white/[0.07] max-sm:pb-5 max-sm:last:border-b-0 max-sm:last:pb-0`}
                  >
                    <div className="lp-stat-val font-['Bebas_Neue',sans-serif] text-[36px] tracking-[0.04em] leading-none mb-1">
                      {s.value}
                    </div>
                    <div className="font-mono text-[11px] text-white/35 tracking-[0.07em] uppercase">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── RIGHT — floating cards ── */}
            <div className="lp-anim-r relative h-[580px] max-sm:h-[320px] max-md:h-[400px]">

              {/* Orbs */}
              <div className="lp-orb-1 absolute w-[300px] h-[300px] rounded-full top-1/2 left-1/2 pointer-events-none blur-[55px] bg-indigo-500/[0.28]" />
              <div className="lp-orb-2 absolute w-[170px] h-[170px] rounded-full bottom-[50px] right-[30px] pointer-events-none blur-[55px] bg-orange-500/20" />

              {/* Ghost hero image */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.12] blur-[1px] pointer-events-none">
                <Image src="/hero.png" alt="" width={460} height={460} className="object-contain" priority />
              </div>

              {/* Horizontal accent lines */}
              <div className="absolute left-0 right-0 h-px top-[33%] pointer-events-none bg-gradient-to-r from-transparent via-indigo-500/[0.28] to-transparent" />
              <div className="absolute left-0 right-0 h-px top-[67%] pointer-events-none bg-gradient-to-r from-transparent via-indigo-500/[0.28] to-transparent" />

              {/* Floating event cards */}
              {FLOATING_CARDS.map((card, i) => (
                <div
                  key={i}
                  className="absolute flex items-center gap-2.5 rounded-2xl px-3.5 py-3 border border-white/10 cursor-default transition-all duration-200 hover:border-white/22 hover:z-10 hover:shadow-[0_20px_48px_rgba(0,0,0,0.5)] whitespace-nowrap"
                  style={{
                    ...CARD_STYLES[i],
                    background: "rgba(15,15,28,0.75)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
                  }}
                >
                  <div
                    className="w-[42px] h-[42px] rounded-[11px] flex items-center justify-center text-[22px] flex-shrink-0"
                    style={{ background: `${card.color}20` }}
                  >
                    {card.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-white mb-0.5">{card.title}</div>
                    <div className="flex items-center gap-1.5 text-[11px] text-white/42 font-mono">
                      📍 {card.loc}
                      <span className="w-[3px] h-[3px] rounded-full bg-white/28" />
                      {card.attendees.toLocaleString()} going
                    </div>
                  </div>
                  <div
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full ml-auto flex-shrink-0"
                    style={{ background: `${card.color}20`, color: card.color }}
                  >
                    ✦
                  </div>
                </div>
              ))}
            </div>

          </section>
        </div>

        {/* ── Marquee ── */}
        <div className="relative z-10 border-t border-white/[0.06] border-b border-white/[0.06] py-4 overflow-hidden bg-white/[0.015]">
          <div className="lp-marquee-track flex gap-12 w-max">
            {[...Array(2)].map((_, r) =>
              MARQUEE_ITEMS.map((item) => (
                <span
                  key={`${r}-${item}`}
                  className="flex items-center gap-2.5 font-['Bebas_Neue',sans-serif] text-[17px] tracking-[0.08em] text-white/24 whitespace-nowrap"
                >
                  {item}
                  <b className="text-indigo-500 text-[20px] font-normal">✦</b>
                </span>
              ))
            )}
          </div>
        </div>

      </div>
    </>
  );
}