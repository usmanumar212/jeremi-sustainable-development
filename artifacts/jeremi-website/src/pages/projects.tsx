import { useRef, useEffect } from "react";
import { Layout } from "@/components/layout";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Reveal } from "@/components/reveal";
import { HoverWord } from "@/components/hover-word";
import { renderHeadingWithHovers } from "@/components/editable-heading";
import { resolveImage } from "@/lib/utils";
import { ContactPopup } from "@/components/floating-ui";
import { Link } from "wouter";
import { useListProjects, useGetSiteSettings } from "@workspace/api-client-react";
import { usePageContent } from "@/hooks/use-page-content";

// ─────────────────────────────────────────────
// Construction Site Visual
// Bricks form a half-built wall on each side, sitting on the ground.
// Workers stand right next to the wall, hammers swinging INTO the bricks.
// An excavator sits in the centre, wheels rolling, arm digging.
// All positions are anchored to the bottom (ground line) so workers
// and bricks always share the same baseline.
// ─────────────────────────────────────────────

// Bricks — positions relative to the wall panel's anchored edge (left or right)
// `tx` = horizontal offset from that edge, `by` = distance from the bottom (ground)
const SIDE_BRICKS = [
  // Row 1 — foundation (placed first, 0–1.2s)
  { tx:   4, by:   8, w: 50, h: 22, from: "bottom", delay: 0.10, color: "#1F7A3A" },
  { tx:  56, by:   8, w: 48, h: 22, from: "bottom", delay: 0.35, color: "#3DA84A" },
  { tx: 106, by:   8, w: 50, h: 22, from: "bottom", delay: 0.60, color: "#5cc96a" },
  { tx: 158, by:   8, w: 48, h: 22, from: "bottom", delay: 0.85, color: "#1F7A3A" },
  { tx: 208, by:   8, w: 44, h: 22, from: "bottom", delay: 1.10, color: "#3DA84A" },
  // Row 2 (1.4–2.5s)
  { tx:  16, by:  32, w: 46, h: 20, from: "left",   delay: 1.45, color: "#3DA84A" },
  { tx:  64, by:  32, w: 50, h: 20, from: "right",  delay: 1.70, color: "#1F7A3A" },
  { tx: 116, by:  32, w: 46, h: 20, from: "left",   delay: 1.95, color: "#5cc96a" },
  { tx: 164, by:  32, w: 48, h: 20, from: "right",  delay: 2.20, color: "#3DA84A" },
  { tx: 214, by:  32, w: 42, h: 20, from: "left",   delay: 2.45, color: "#1F7A3A" },
  // Row 3 (2.7–3.6s)
  { tx:  36, by:  54, w: 44, h: 18, from: "bottom", delay: 2.75, color: "#5cc96a" },
  { tx:  82, by:  54, w: 48, h: 18, from: "bottom", delay: 3.00, color: "#3DA84A" },
  { tx: 132, by:  54, w: 46, h: 18, from: "bottom", delay: 3.25, color: "#1F7A3A" },
  { tx: 180, by:  54, w: 48, h: 18, from: "bottom", delay: 3.50, color: "#5cc96a" },
  // Row 4 (3.8–4.7s)
  { tx:  24, by:  74, w: 44, h: 18, from: "top",    delay: 3.85, color: "#1F7A3A" },
  { tx:  72, by:  74, w: 46, h: 18, from: "top",    delay: 4.10, color: "#3DA84A" },
  { tx: 122, by:  74, w: 44, h: 18, from: "top",    delay: 4.35, color: "#5cc96a" },
  { tx: 170, by:  74, w: 46, h: 18, from: "top",    delay: 4.60, color: "#1F7A3A" },
  // Row 5 (4.9–5.7s)
  { tx:  42, by:  94, w: 42, h: 16, from: "top",    delay: 4.90, color: "#3DA84A" },
  { tx:  88, by:  94, w: 44, h: 16, from: "top",    delay: 5.15, color: "#1F7A3A" },
  { tx: 136, by:  94, w: 42, h: 16, from: "top",    delay: 5.40, color: "#5cc96a" },
  { tx: 182, by:  94, w: 40, h: 16, from: "top",    delay: 5.65, color: "#3DA84A" },
  // Row 6 (5.9–6.7s — getting taller)
  { tx:  60, by: 112, w: 40, h: 16, from: "top",    delay: 5.90, color: "#1F7A3A" },
  { tx: 104, by: 112, w: 42, h: 16, from: "top",    delay: 6.20, color: "#3DA84A" },
  { tx: 150, by: 112, w: 40, h: 16, from: "top",    delay: 6.50, color: "#5cc96a" },
  // Row 7 (6.9–7.6s — partial top)
  { tx:  78, by: 128, w: 38, h: 14, from: "top",    delay: 6.95, color: "#3DA84A" },
  { tx: 122, by: 128, w: 40, h: 14, from: "top",    delay: 7.30, color: "#1F7A3A" },
  // Row 8 (7.8–8.1s — capstone in progress)
  { tx:  96, by: 144, w: 36, h: 13, from: "top",    delay: 7.85, color: "#5cc96a" },
];

// Workers stand on the ground, just to the inner side of the brick pile.
// `tx` = pixel offset from the wall panel's anchored edge (same as bricks).
// They face INTO the wall so their hammer reaches the bricks.
const SIDE_WORKERS = [
  // Tall worker close to the wall — hammers the middle rows
  { tx: 274, scale: 1.00, color: "#1F7A3A", speed: 1.05, delay: 0.00 },
  // Shorter worker further from the wall
  { tx: 320, scale: 0.85, color: "#3DA84A", speed: 1.35, delay: 0.55 },
];

// Stick figure standing on the ground, swinging a hammer into the wall.
// `side` controls anchoring (left:tx vs right:tx) AND mirroring of the SVG.
function SideWorker({ side, tx, scale, color, speed, delay, idx }: {
  side: "left" | "right";
  tx: number; scale: number; color: string; speed: number; delay: number; idx: number;
}) {
  const W = Math.round(44 * scale);
  const H = Math.round(76 * scale);
  // For LEFT wall: worker stands at right edge of pile, hammer points LEFT into bricks
  //   → no mirror (default SVG has hammer on visual left side)
  // For RIGHT wall: mirror so hammer points RIGHT into the bricks on that side
  const flip = side === "right" ? "scaleX(-1)" : "scaleX(1)";
  const uid = `${side}-${idx}`;

  return (
    <div
      className="absolute opacity-0 pointer-events-none"
      style={{
        [side === "right" ? "right" : "left"]: tx - W / 2,
        bottom: 4,
        width: W,
        height: H,
        transition: `opacity 0.6s ease ${delay + 0.2}s`,
      }}
      data-worker={uid}
    >
      <svg
        viewBox="0 0 44 76"
        width={W}
        height={H}
        style={{ transform: flip, overflow: "visible", display: "block" }}
      >
        {/* Soft glow (visible on hover) */}
        <circle cx="22" cy="40" r="30" fill={color} opacity="0" className={`worker-glow-${uid}`}/>
        {/* Hard hat brim */}
        <rect x="8" y="12" width="28" height="3" rx="1.5" fill={color} opacity="0.95"/>
        {/* Hard hat dome */}
        <path d="M11 12 Q22 2 33 12 Z" fill={color} opacity="0.95"/>
        {/* Head */}
        <circle cx="22" cy="18" r="6.5" fill="#FAF7F2" stroke={color} strokeWidth="1.6"/>
        {/* Torso (slight forward lean for hammering pose) */}
        <line x1="22" y1="24" x2="23" y2="48" stroke={color} strokeWidth="3" strokeLinecap="round"/>
        {/* Bracing arm — resting on the wall, slightly forward */}
        <line x1="23" y1="30" x2="6" y2="40" stroke={color} strokeWidth="2.2" strokeLinecap="round"/>
        {/* Hammer arm (animated swing) */}
        <g style={{ transformOrigin: "22px 30px" }} className={`swing-arm-${uid}`}>
          {/* Upper arm */}
          <line x1="22" y1="30" x2="10" y2="22" stroke={color} strokeWidth="2.2" strokeLinecap="round"/>
          {/* Hammer handle */}
          <line x1="10" y1="22" x2="2"  y2="14" stroke="#3a2a1a" strokeWidth="2.5" strokeLinecap="round"/>
          {/* Hammer head */}
          <rect x="-4" y="6" width="11" height="12" rx="1.5" fill="#1C1916"/>
          <rect x="-4" y="6" width="11" height="3" rx="1.5" fill="#3DA84A" opacity="0.9"/>
          {/* Impact flash dot (at hammer tip) */}
          <circle cx="-3" cy="14" r="4" fill={color} opacity="0" className={`spark-${uid}`}/>
        </g>
        {/* Legs */}
        <line x1="23" y1="48" x2="16" y2="68" stroke={color} strokeWidth="3" strokeLinecap="round"/>
        <line x1="23" y1="48" x2="30" y2="68" stroke={color} strokeWidth="3" strokeLinecap="round"/>
        {/* Boots */}
        <line x1="16" y1="68" x2="10" y2="70" stroke="#1C1916" strokeWidth="3" strokeLinecap="round"/>
        <line x1="30" y1="68" x2="36" y2="70" stroke="#1C1916" strokeWidth="3" strokeLinecap="round"/>
      </svg>

      <style>{`
        .is-visible [data-worker="${uid}"] { opacity: 1 !important; }
        .is-visible .swing-arm-${uid} {
          animation: swing-${uid} ${speed}s ease-in-out infinite;
          animation-delay: ${delay}s;
        }
        .is-visible .spark-${uid} {
          animation: spark-${uid} ${speed}s ease-out infinite;
          animation-delay: ${delay}s;
        }
        .group:hover .is-visible .swing-arm-${uid} {
          animation-duration: ${(speed * 0.45).toFixed(2)}s !important;
        }
        .group:hover .is-visible .spark-${uid} {
          animation-duration: ${(speed * 0.45).toFixed(2)}s !important;
        }
        .group:hover .worker-glow-${uid} {
          animation: glow-${uid} 1.4s ease-in-out infinite;
        }
        @keyframes swing-${uid} {
          0%   { transform: rotate(-65deg); }
          38%  { transform: rotate(50deg);  }
          48%  { transform: rotate(50deg);  }
          70%  { transform: rotate(-65deg); }
          100% { transform: rotate(-65deg); }
        }
        @keyframes spark-${uid} {
          0%, 36% { opacity: 0; transform: scale(0.4); }
          42%     { opacity: 0.95; transform: scale(1.6); }
          54%     { opacity: 0; transform: scale(0.6); }
          100%    { opacity: 0; transform: scale(0.4); }
        }
        @keyframes glow-${uid} {
          0%, 100% { opacity: 0.05; }
          50%      { opacity: 0.18; }
        }
      `}</style>
    </div>
  );
}

// Flatbed delivery truck — drives back and forth across the scene
// continuously, carrying a stack of bricks. Wheels spin. Dust kicks
// up behind it. On hover, the whole route speeds up.
function DeliveryTruck() {
  return (
    <div
      className="absolute opacity-0 pointer-events-none"
      style={{ bottom: 4, left: 0, right: 0, height: 70, transition: "opacity 1s ease 0.3s" }}
      data-truck
    >
      <div className="truck-mover absolute" style={{ bottom: 0, willChange: "left" }}>
        <div className="truck-flipper" style={{ transformOrigin: "center bottom" }}>
          <svg
            viewBox="-10 0 170 80"
            width="150"
            height="70"
            style={{ display: "block", overflow: "visible" }}
          >
            {/* Dust trail behind the truck */}
            <circle cx="-2" cy="68" r="0" fill="#3DA84A" opacity="0" className="truck-dust-1"/>
            <circle cx="-10" cy="70" r="0" fill="#5cc96a" opacity="0" className="truck-dust-2"/>
            <circle cx="-18" cy="68" r="0" fill="#1F7A3A" opacity="0" className="truck-dust-3"/>

            {/* Flatbed body */}
            <rect x="18" y="42" width="84" height="16" rx="2" fill="#1F7A3A"/>
            <rect x="18" y="42" width="84" height="3" rx="1.5" fill="#3DA84A"/>
            {/* Side rail */}
            <line x1="18" y1="42" x2="18" y2="32" stroke="#1F7A3A" strokeWidth="2" strokeLinecap="round"/>
            <line x1="102" y1="42" x2="102" y2="32" stroke="#1F7A3A" strokeWidth="2" strokeLinecap="round"/>

            {/* Cargo bricks — stacked on the flatbed */}
            {/* Bottom row */}
            <rect x="22" y="30" width="14" height="12" rx="1" fill="#3DA84A"/>
            <rect x="38" y="30" width="14" height="12" rx="1" fill="#1F7A3A"/>
            <rect x="54" y="30" width="14" height="12" rx="1" fill="#5cc96a"/>
            <rect x="70" y="30" width="14" height="12" rx="1" fill="#3DA84A"/>
            <rect x="86" y="30" width="14" height="12" rx="1" fill="#1F7A3A"/>
            {/* Top row (offset) */}
            <rect x="30" y="20" width="14" height="10" rx="1" fill="#1F7A3A"/>
            <rect x="46" y="20" width="14" height="10" rx="1" fill="#3DA84A"/>
            <rect x="62" y="20" width="14" height="10" rx="1" fill="#5cc96a"/>
            <rect x="78" y="20" width="14" height="10" rx="1" fill="#1F7A3A"/>
            {/* Capstone brick */}
            <rect x="54" y="12" width="14" height="8" rx="1" fill="#3DA84A"/>
            <rect x="68" y="12" width="14" height="8" rx="1" fill="#5cc96a"/>

            {/* Cab */}
            <rect x="102" y="26" width="32" height="32" rx="3" fill="#3DA84A"/>
            <rect x="102" y="26" width="32" height="4" rx="2" fill="#1F7A3A"/>
            {/* Cab window */}
            <rect x="108" y="32" width="20" height="14" rx="1.5" fill="#FAF7F2" opacity="0.92"/>
            <line x1="118" y1="32" x2="118" y2="46" stroke="#1F7A3A" strokeWidth="1" opacity="0.6"/>
            {/* Door handle */}
            <rect x="114" y="50" width="6" height="2" rx="1" fill="#1F7A3A"/>

            {/* Front bumper + headlight */}
            <rect x="134" y="46" width="5" height="14" rx="1" fill="#1C1916"/>
            <circle cx="136" cy="38" r="2.5" fill="#FAF7F2"/>
            <circle cx="136" cy="38" r="3.5" fill="#FAF7F2" opacity="0.35" className="truck-headlight"/>

            {/* Wheel arch indicator under cab */}
            <line x1="102" y1="58" x2="138" y2="58" stroke="#1C1916" strokeWidth="1.5"/>

            {/* Wheels (rotating) */}
            <g style={{ transformOrigin: "32px 64px" }} className="truck-wheel">
              <circle cx="32" cy="64" r="8" fill="#1C1916" stroke="#3DA84A" strokeWidth="1.5"/>
              <circle cx="32" cy="64" r="2.5" fill="#3DA84A"/>
              <line x1="32" y1="56" x2="32" y2="72" stroke="#3DA84A" strokeWidth="1.5"/>
              <line x1="24" y1="64" x2="40" y2="64" stroke="#3DA84A" strokeWidth="1.5"/>
            </g>
            <g style={{ transformOrigin: "62px 64px" }} className="truck-wheel">
              <circle cx="62" cy="64" r="8" fill="#1C1916" stroke="#3DA84A" strokeWidth="1.5"/>
              <circle cx="62" cy="64" r="2.5" fill="#3DA84A"/>
              <line x1="62" y1="56" x2="62" y2="72" stroke="#3DA84A" strokeWidth="1.5"/>
              <line x1="54" y1="64" x2="70" y2="64" stroke="#3DA84A" strokeWidth="1.5"/>
            </g>
            <g style={{ transformOrigin: "92px 64px" }} className="truck-wheel">
              <circle cx="92" cy="64" r="8" fill="#1C1916" stroke="#3DA84A" strokeWidth="1.5"/>
              <circle cx="92" cy="64" r="2.5" fill="#3DA84A"/>
              <line x1="92" y1="56" x2="92" y2="72" stroke="#3DA84A" strokeWidth="1.5"/>
              <line x1="84" y1="64" x2="100" y2="64" stroke="#3DA84A" strokeWidth="1.5"/>
            </g>
            <g style={{ transformOrigin: "120px 64px" }} className="truck-wheel">
              <circle cx="120" cy="64" r="8" fill="#1C1916" stroke="#3DA84A" strokeWidth="1.5"/>
              <circle cx="120" cy="64" r="2.5" fill="#3DA84A"/>
              <line x1="120" y1="56" x2="120" y2="72" stroke="#3DA84A" strokeWidth="1.5"/>
              <line x1="112" y1="64" x2="128" y2="64" stroke="#3DA84A" strokeWidth="1.5"/>
            </g>
          </svg>
        </div>
      </div>

      <style>{`
        .is-visible [data-truck] { opacity: 1 !important; }
        /* Drive across the scene, pause at each end for loading */
        .is-visible .truck-mover {
          animation: drive 22s ease-in-out infinite;
        }
        /* Flip horizontally at each turnaround */
        .is-visible .truck-flipper {
          animation: flip 22s linear infinite;
        }
        /* Wheels keep spinning */
        .is-visible .truck-wheel {
          animation: wheelRoll 1.2s linear infinite;
        }
        /* Headlight pulses subtly */
        .is-visible .truck-headlight {
          animation: headlight 2.4s ease-in-out infinite;
        }
        /* Dust kicks up continuously */
        .is-visible .truck-dust-1 { animation: dust 1.4s ease-out infinite; }
        .is-visible .truck-dust-2 { animation: dust 1.4s ease-out infinite; animation-delay: 0.35s; }
        .is-visible .truck-dust-3 { animation: dust 1.4s ease-out infinite; animation-delay: 0.7s; }

        /* ── Hover: truck speeds up dramatically ── */
        .group:hover .is-visible .truck-mover { animation-duration: 9s !important; }
        .group:hover .is-visible .truck-flipper { animation-duration: 9s !important; }
        .group:hover .is-visible .truck-wheel { animation-duration: 0.35s !important; }
        .group:hover .is-visible .truck-dust-1,
        .group:hover .is-visible .truck-dust-2,
        .group:hover .is-visible .truck-dust-3 {
          animation-duration: 0.55s !important;
        }

        @keyframes drive {
          0%, 4%   { left: -170px; }                    /* loading at far left */
          46%      { left: calc(100% + 20px); }         /* driven off right */
          50%, 54% { left: calc(100% + 20px); }         /* unloading off-stage */
          96%      { left: -170px; }                    /* back at start */
          100%     { left: -170px; }
        }
        @keyframes flip {
          0%, 49.5%   { transform: scaleX(1); }         /* heading right */
          50%, 99.5%  { transform: scaleX(-1); }        /* heading left */
          100%        { transform: scaleX(1); }
        }
        @keyframes wheelRoll { to { transform: rotate(360deg); } }
        @keyframes headlight {
          0%, 100% { opacity: 0.25; r: 3.5; }
          50%      { opacity: 0.6;  r: 5; }
        }
        @keyframes dust {
          0%   { r: 0;  opacity: 0;    }
          40%  { r: 6;  opacity: 0.55; }
          100% { r: 12; opacity: 0;    }
        }
      `}</style>
    </div>
  );
}

// Side panel — bricks + workers, anchored to one edge of the scene
function SideBricks({ side }: { side: "left" | "right" }) {
  return (
    <div
      className="absolute top-0 bottom-0"
      style={{ [side]: 0, width: "44%", overflow: "hidden" }}
    >
      {/* Bricks */}
      {SIDE_BRICKS.map((b, i) => {
        const startY = b.from === "bottom" ? 30 : b.from === "top" ? -40 : 0;
        const rawStartX = b.from === "left" ? -50 : b.from === "right" ? 50 : 0;
        const startX = side === "right" ? -rawStartX : rawStartX;
        return (
          <span
            key={`${side}-brick-${i}`}
            className="absolute rounded-sm opacity-0 transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              [side === "right" ? "right" : "left"]: b.tx,
              bottom: b.by,
              width: b.w,
              height: b.h,
              backgroundColor: b.color,
              transform: `translate(${startX}px, ${startY}px) scale(0.5)`,
              transitionDelay: `${b.delay}s`,
            }}
            data-brick
          />
        );
      })}

      {/* Workers — hammering into the inner edge of the wall */}
      {SIDE_WORKERS.map((w, i) => (
        <SideWorker key={`${side}-worker-${i}`} side={side} {...w} idx={i} />
      ))}
    </div>
  );
}

function ConstructionMaterials() {
  const ref = useRef<HTMLDivElement>(null);

  // One-shot reveal: once the scene enters the viewport, animations
  // start and NEVER stop (no toggling off when scrolled away).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative h-52 md:h-64 overflow-hidden select-none group w-full"
    >
      {/* Subtle ground line */}
      <div
        className="absolute left-0 right-0 h-px bg-foreground/10"
        style={{ bottom: 4 }}
        aria-hidden
      />

      {/* Left wall (bricks + workers) */}
      <SideBricks side="left" />

      {/* Right wall (bricks + workers, mirrored) */}
      <SideBricks side="right" />

      {/* Delivery truck driving back and forth across the bottom */}
      <DeliveryTruck />

      {/* Header label at the top of the scene (no hover effect on text) */}
      <div className="absolute top-0 left-0 right-0 flex flex-col items-center pt-3 gap-1 pointer-events-none z-10">
        <p
          className="text-[10px] font-bold uppercase tracking-[0.32em] text-muted-foreground/40 opacity-0 transition-opacity duration-700 px-4 text-center"
          data-site-label
        >
          Building Infrastructure
        </p>
        <p
          className="text-[9px] font-medium uppercase tracking-[0.22em] text-muted-foreground/25 opacity-0 transition-opacity duration-700 delay-100 px-4 text-center"
          data-site-label-2
        >
          One Project at a Time
        </p>
      </div>

      <style>{`
        .is-visible [data-brick] {
          opacity: 0.85 !important;
          transform: translate(0, 0) scale(1) !important;
        }
        /* Hover: bricks brighten and gently lift, wave-style by row */
        .group:hover .is-visible [data-brick] {
          opacity: 1 !important;
          filter: brightness(1.15) saturate(1.1);
          transform: translateY(-2px) scale(1.02) !important;
          transition: transform 350ms cubic-bezier(0.22,1,0.36,1),
                      filter 250ms ease,
                      opacity 250ms ease !important;
        }
        .is-visible [data-site-label],
        .is-visible [data-site-label-2] {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
}

export default function Projects() {
  const { data: projects = [] } = useListProjects();

  const content = usePageContent("projects", {
    heroHeading: "Development Portfolio",
    heroSub: "Our projects reflect the three areas we work in: green city development, sustainable real estate and sustainability advisory. They span different stages, and we believe in being transparent about where each one stands.",
    showMap: true,
  });
  const { data: settings } = useGetSiteSettings();
  const DEFAULT_MARQUEE = [
    "Active Development Projects",
    "Mixed-Use Infrastructure",
    "Residential Excellence",
    "Public-Private Partnerships",
    "Feasibility to Completion",
    "Visionary Urban Design",
    "Jeremi DCL Portfolio",
  ];
  const marqueeMessages = settings?.projectsMarqueeMessages?.length ? settings.projectsMarqueeMessages : DEFAULT_MARQUEE;

  const displayProjects = projects.length > 0 ? projects : [
    { id: 1, slug: "mock-1", title: "Visionary Development 1", location: "Abuja, Nigeria", status: "concept", heroImage: null, projectType: "Residential" },
    { id: 2, slug: "mock-2", title: "Visionary Development 2", location: "Lagos, Nigeria", status: "active", heroImage: null, projectType: "Mixed-Use" },
    { id: 3, slug: "mock-3", title: "Visionary Development 3", location: "Kano, Nigeria", status: "feasibility", heroImage: null, projectType: "Infrastructure" },
  ];

  return (
    <Layout>
      <ContactPopup />

      {/* Hero */}
      <section className="pt-52 pb-6 bg-muted/30" style={{ overflow: "visible" }}>
        <div className="container mx-auto px-6 md:px-12 max-w-4xl" style={{ overflow: "visible" }}>
          <Breadcrumbs />
          <Reveal>
            {/* "Development" — green, no slide, 3 project images fan LEFT
                "Portfolio"   — indigo, no slide, 2 icons fanning ABOVE */}
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers(content.heroHeading, [
                {
                  word: "Development",
                  bg: "#3DA84A",
                },
                {
                  word: "Portfolio",
                  bg: "#3DA84A",
                },
              ])}
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
              {content.heroSub}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Construction materials visual */}
      {content.showMap !== false && <ConstructionMaterials />}

      {/* Project list */}
      <section className="pt-20 pb-24">
        <div className="container mx-auto px-6 md:px-12">

          {/* Section heading with hover words */}
          <Reveal>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-20" style={{ overflow: "visible" }}>
              <HoverWord
                bg="#3DA84A"
              >
                Active
              </HoverWord>
              {" "}
              <HoverWord
                bg="#3DA84A"
              >
                Developments
              </HoverWord>
            </h2>
          </Reveal>

          <div className="flex flex-col gap-24">
            {displayProjects.map((project, i) => (
              <Reveal key={project.id} delay={100}>
                <Link href={`/projects/${project.slug}`} className="group block grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
                  <div className={`lg:col-span-7 ${i % 2 === 1 ? 'lg:order-last' : ''}`}>
                    <div className="aspect-[16/9] lg:aspect-[4/3] overflow-hidden bg-muted">
                      {project.heroImage ? (
                        <img
                          src={resolveImage(project.heroImage)}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 group-active:scale-105"
                        />
                      ) : (
                        <img
                          src={`/images/project-${(i % 3) + 1}.png`}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 group-active:scale-105"
                        />
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-5 space-y-6">
                    <Reveal delay={50}>
                      <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                        <span>{project.projectType}</span>
                        <span className="w-1 h-1 rounded-full bg-primary" />
                        <span className="text-primary">{project.status.replace('-', ' ')}</span>
                      </div>
                    </Reveal>
                    <Reveal delay={100}>
                      <h2 className="text-3xl lg:text-5xl font-display font-bold group-hover:text-primary group-active:text-primary transition-colors leading-tight">
                        {project.title}
                      </h2>
                    </Reveal>
                    <Reveal delay={150}>
                      <p className="text-xl text-muted-foreground">{project.location}</p>
                    </Reveal>
                    <Reveal delay={200}>
                      <div className="pt-6 border-t border-border mt-6">
                        <span className="inline-flex items-center font-bold uppercase tracking-wider text-sm text-primary">
                          Explore Project <span className="ml-2 group-hover:translate-x-2 group-active:translate-x-2 transition-transform">→</span>
                        </span>
                      </div>
                    </Reveal>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Green ticker — projects page specific */}
      <div className="overflow-hidden bg-[#3DA84A] py-3.5 select-none" aria-hidden="true">
        <div className="flex whitespace-nowrap marquee-track" style={{ animationDuration: "26s" }}>
          {[...Array(2)].map((_, di) => (
            <div key={di} className="flex shrink-0 items-center gap-10 pr-10">
              {marqueeMessages.map((text, ti) => (
                <span key={`${di}-${ti}`} className="text-sm font-bold uppercase tracking-[0.25em] text-black">
                  {text}
                  <span className="mx-7 text-black/35">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
