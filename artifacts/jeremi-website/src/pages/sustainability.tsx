import { useRef, useEffect } from "react";
import { Layout } from "@/components/layout";
import { SdgBadge, SdgLogo } from "@/components/sdg";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Reveal } from "@/components/reveal";
import { HoverWord } from "@/components/hover-word";
import { renderHeadingWithHovers } from "@/components/editable-heading";
import { usePageContent } from "@/hooks/use-page-content";
import { useListFocusAreas } from "@workspace/api-client-react";
import { resolveImage } from "@/lib/utils";

// ─────────────────────────────────────────────
// Sustainability & Innovation Visual
// A green-energy field: trees grow up from the ground row-by-row,
// gardeners stand next to them watering, and an EV pickup truck
// drives back and forth across the bottom carrying potted saplings.
// All animations are one-shot reveal (start on scroll, never stop).
// ─────────────────────────────────────────────

// Trees — positions relative to each side panel's anchored edge.
// `tx` = horizontal offset, `by` = vertical offset from the ground.
// `type` chooses the SVG shape; `h` is the rendered height in px.
type TreeKind = "pine" | "leafy" | "bush";
const SIDE_TREES: { tx: number; by: number; h: number; type: TreeKind; color: string; trunk: string; delay: number }[] = [
  // Foreground bushes (small, appear first)
  { tx:   4, by:  6, h: 36, type: "bush",  color: "#5cc96a", trunk: "#3a2a1a", delay: 0.10 },
  { tx:  44, by:  6, h: 32, type: "bush",  color: "#3DA84A", trunk: "#3a2a1a", delay: 0.40 },
  { tx:  82, by:  6, h: 38, type: "bush",  color: "#1F7A3A", trunk: "#3a2a1a", delay: 0.70 },
  { tx: 124, by:  6, h: 34, type: "bush",  color: "#5cc96a", trunk: "#3a2a1a", delay: 1.00 },
  { tx: 168, by:  6, h: 36, type: "bush",  color: "#3DA84A", trunk: "#3a2a1a", delay: 1.30 },
  { tx: 210, by:  6, h: 32, type: "bush",  color: "#1F7A3A", trunk: "#3a2a1a", delay: 1.60 },
  // Mid-height leafy trees
  { tx:  18, by:  6, h: 72, type: "leafy", color: "#1F7A3A", trunk: "#3a2a1a", delay: 2.00 },
  { tx:  72, by:  6, h: 80, type: "leafy", color: "#3DA84A", trunk: "#3a2a1a", delay: 2.35 },
  { tx: 134, by:  6, h: 76, type: "leafy", color: "#1F7A3A", trunk: "#3a2a1a", delay: 2.70 },
  { tx: 196, by:  6, h: 82, type: "leafy", color: "#3DA84A", trunk: "#3a2a1a", delay: 3.05 },
  // Tall pine trees (back row, grow last — wall going higher)
  { tx:  36, by:  6, h: 118, type: "pine",  color: "#1F7A3A", trunk: "#3a2a1a", delay: 3.50 },
  { tx:  96, by:  6, h: 132, type: "pine",  color: "#3DA84A", trunk: "#3a2a1a", delay: 3.95 },
  { tx: 158, by:  6, h: 124, type: "pine",  color: "#1F7A3A", trunk: "#3a2a1a", delay: 4.40 },
  { tx: 220, by:  6, h: 110, type: "pine",  color: "#3DA84A", trunk: "#3a2a1a", delay: 4.85 },
  // Extra-tall back row (forest going up)
  { tx:  60, by:  6, h: 148, type: "pine",  color: "#1F7A3A", trunk: "#3a2a1a", delay: 5.40 },
  { tx: 130, by:  6, h: 156, type: "pine",  color: "#3DA84A", trunk: "#3a2a1a", delay: 5.95 },
  { tx: 196, by:  6, h: 142, type: "pine",  color: "#1F7A3A", trunk: "#3a2a1a", delay: 6.50 },
  // A final crown tree (tallest, just sprouting up)
  { tx: 110, by:  6, h: 170, type: "pine",  color: "#3DA84A", trunk: "#3a2a1a", delay: 7.20 },
];

// Gardeners stand just past the inner edge of the tree cluster,
// tending the trees with watering cans.
const SIDE_GARDENERS = [
  { tx: 268, scale: 1.00, color: "#1F7A3A", speed: 1.55, delay: 0.00 },
  { tx: 316, scale: 0.85, color: "#3DA84A", speed: 1.85, delay: 0.45 },
];

// ── Single tree SVG, grows from the ground up (scale-Y from 0 to 1)
function Tree({ side, tx, h, type, color, trunk, delay, idx }: {
  side: "left" | "right";
  tx: number; h: number; type: TreeKind; color: string; trunk: string; delay: number; idx: number;
}) {
  const uid = `${side}-tree-${idx}`;
  // Pick aspect ratio per tree type
  const aspect = type === "pine" ? 0.45 : type === "leafy" ? 0.6 : 0.85;
  const w = Math.round(h * aspect);

  return (
    <div
      className="absolute opacity-0"
      style={{
        [side === "right" ? "right" : "left"]: tx,
        bottom: 6,
        width: w,
        height: h,
        transformOrigin: "center bottom",
        transition: `opacity 0.6s ease ${delay}s, transform 1.1s cubic-bezier(0.22,1,0.36,1) ${delay}s`,
        transform: "scaleY(0) translateY(8px)",
      }}
      data-tree={uid}
    >
      {type === "pine" && (
        <svg viewBox="0 0 40 100" width={w} height={h} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
          {/* Trunk */}
          <rect x="17" y="84" width="6" height="16" rx="1" fill={trunk}/>
          {/* Three triangular layers (largest at bottom) */}
          <polygon points="20,50 4,86 36,86" fill={color} opacity="0.95"/>
          <polygon points="20,28 7,66 33,66" fill={color}/>
          <polygon points="20,8 10,42 30,42" fill={color} opacity="0.92"/>
          {/* A single leaf shimmer dot near the top */}
          <circle cx="20" cy="14" r="1.6" fill="#FAF7F2" opacity="0" className={`leaf-shimmer-${uid}`}/>
        </svg>
      )}
      {type === "leafy" && (
        <svg viewBox="0 0 40 80" width={w} height={h} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
          {/* Trunk */}
          <rect x="17" y="58" width="6" height="22" rx="1" fill={trunk}/>
          {/* Canopy — overlapping circles for a fluffy leafy look */}
          <circle cx="14" cy="36" r="14" fill={color} opacity="0.85"/>
          <circle cx="28" cy="34" r="14" fill={color} opacity="0.9"/>
          <circle cx="20" cy="22" r="13" fill={color}/>
          <circle cx="22" cy="44" r="12" fill={color} opacity="0.95"/>
          {/* Shimmer leaf */}
          <circle cx="20" cy="22" r="1.8" fill="#FAF7F2" opacity="0" className={`leaf-shimmer-${uid}`}/>
        </svg>
      )}
      {type === "bush" && (
        <svg viewBox="0 0 40 40" width={w} height={h} preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
          {/* Cluster of leafy circles */}
          <circle cx="12" cy="26" r="11" fill={color} opacity="0.9"/>
          <circle cx="28" cy="26" r="11" fill={color} opacity="0.85"/>
          <circle cx="20" cy="18" r="12" fill={color}/>
          {/* Tiny stem suggestion */}
          <rect x="19" y="34" width="2" height="6" fill={trunk}/>
        </svg>
      )}

      <style>{`
        .is-visible [data-tree="${uid}"] {
          opacity: 1 !important;
          transform: scaleY(1) translateY(0) !important;
        }
        .is-visible .leaf-shimmer-${uid} {
          animation: shimmer-${uid} 3s ease-in-out infinite;
          animation-delay: ${delay + 1}s;
        }
        /* Hover: trees gently sway and brighten */
        .group:hover .is-visible [data-tree="${uid}"] {
          animation: sway-${uid} 1.8s ease-in-out infinite;
          filter: brightness(1.15) saturate(1.15);
        }
        @keyframes shimmer-${uid} {
          0%, 100% { opacity: 0;    transform: scale(0.6); }
          50%      { opacity: 0.85; transform: scale(1.4); }
        }
        @keyframes sway-${uid} {
          0%, 100% { transform: scaleY(1) rotate(-2deg); }
          50%      { transform: scaleY(1) rotate(2deg);  }
        }
      `}</style>
    </div>
  );
}

// ── Gardener stick figure with a sun hat, holding a watering can
function Gardener({ side, tx, scale, color, speed, delay, idx }: {
  side: "left" | "right";
  tx: number; scale: number; color: string; speed: number; delay: number; idx: number;
}) {
  const W = Math.round(44 * scale);
  const H = Math.round(76 * scale);
  // Left-side gardener faces RIGHT (waters into wall to their left? no — into the trees behind them).
  // Trees are anchored to the wall's edge; gardener stands at the inner edge facing OUTWARD toward the trees.
  // For LEFT panel: trees to the left, gardener faces left → default SVG already has can on visual left side.
  // For RIGHT panel: mirror with scaleX(-1).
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
        transition: `opacity 0.6s ease ${delay + 0.3}s`,
      }}
      data-gardener={uid}
    >
      <svg
        viewBox="0 0 44 76"
        width={W}
        height={H}
        style={{ transform: flip, overflow: "visible", display: "block" }}
      >
        {/* Soft glow ring (hover) */}
        <circle cx="22" cy="40" r="30" fill={color} opacity="0" className={`gardener-glow-${uid}`}/>

        {/* Sun hat — wide brim + rounded crown */}
        <ellipse cx="22" cy="14" rx="16" ry="2.5" fill={color} opacity="0.95"/>
        <path d="M13 14 Q22 4 31 14 Z" fill={color} opacity="0.95"/>
        <ellipse cx="22" cy="13" rx="4" ry="1.5" fill="#FAF7F2" opacity="0.4"/>

        {/* Head */}
        <circle cx="22" cy="20" r="6.5" fill="#FAF7F2" stroke={color} strokeWidth="1.6"/>

        {/* Torso — slight forward lean (watering pose), animated */}
        <g style={{ transformOrigin: "22px 26px" }} className={`gardener-body-${uid}`}>
          <line x1="22" y1="26" x2="23" y2="48" stroke={color} strokeWidth="3" strokeLinecap="round"/>
          {/* Bracing arm — held out for balance */}
          <line x1="23" y1="32" x2="36" y2="42" stroke={color} strokeWidth="2.2" strokeLinecap="round"/>
          {/* Watering arm — holds can to the visual left */}
          <line x1="22" y1="32" x2="10" y2="38" stroke={color} strokeWidth="2.2" strokeLinecap="round"/>

          {/* Watering can */}
          <g style={{ transformOrigin: "8px 40px" }} className={`can-tilt-${uid}`}>
            {/* Can body */}
            <rect x="-2" y="34" width="14" height="11" rx="1.5" fill="#1F7A3A"/>
            <rect x="-2" y="34" width="14" height="2.5" rx="1" fill="#3DA84A"/>
            {/* Handle */}
            <path d="M 10 36 Q 14 38 12 44" fill="none" stroke="#1F7A3A" strokeWidth="1.5"/>
            {/* Spout */}
            <path d="M -2 38 L -8 32 L -6 30 L 0 36 Z" fill="#1F7A3A"/>
            {/* Spout rose (sprinkler head) */}
            <circle cx="-9" cy="31" r="2" fill="#3DA84A"/>

            {/* Water droplets falling from spout */}
            <circle cx="-9" cy="38" r="1.8" fill="#5cc96a" opacity="0" className={`drop-1-${uid}`}/>
            <circle cx="-11" cy="44" r="1.5" fill="#5cc96a" opacity="0" className={`drop-2-${uid}`}/>
            <circle cx="-8" cy="50" r="1.5" fill="#3DA84A" opacity="0" className={`drop-3-${uid}`}/>
            {/* Splash on the ground */}
            <ellipse cx="-10" cy="62" rx="0" ry="0" fill="#5cc96a" opacity="0" className={`splash-${uid}`}/>
          </g>
        </g>

        {/* Legs */}
        <line x1="23" y1="48" x2="16" y2="68" stroke={color} strokeWidth="3" strokeLinecap="round"/>
        <line x1="23" y1="48" x2="30" y2="68" stroke={color} strokeWidth="3" strokeLinecap="round"/>
        {/* Boots */}
        <line x1="16" y1="68" x2="10" y2="70" stroke="#3a2a1a" strokeWidth="3" strokeLinecap="round"/>
        <line x1="30" y1="68" x2="36" y2="70" stroke="#3a2a1a" strokeWidth="3" strokeLinecap="round"/>
      </svg>

      <style>{`
        .is-visible [data-gardener="${uid}"] { opacity: 1 !important; }

        /* Body bends forward gently while watering */
        .is-visible .gardener-body-${uid} {
          animation: bend-${uid} ${speed}s ease-in-out infinite;
          animation-delay: ${delay}s;
        }
        /* Can tilts forward in sync */
        .is-visible .can-tilt-${uid} {
          animation: tilt-${uid} ${speed}s ease-in-out infinite;
          animation-delay: ${delay}s;
        }
        /* Drops fall in a staggered sequence */
        .is-visible .drop-1-${uid} {
          animation: drop-${uid} ${speed}s ease-in infinite;
          animation-delay: ${delay}s;
        }
        .is-visible .drop-2-${uid} {
          animation: drop-${uid} ${speed}s ease-in infinite;
          animation-delay: ${(delay + speed * 0.15).toFixed(2)}s;
        }
        .is-visible .drop-3-${uid} {
          animation: drop-${uid} ${speed}s ease-in infinite;
          animation-delay: ${(delay + speed * 0.3).toFixed(2)}s;
        }
        .is-visible .splash-${uid} {
          animation: splash-${uid} ${speed}s ease-out infinite;
          animation-delay: ${delay}s;
        }

        /* ── Hover speeds up + glow ── */
        .group:hover .is-visible .gardener-body-${uid} {
          animation-duration: ${(speed * 0.55).toFixed(2)}s !important;
        }
        .group:hover .is-visible .can-tilt-${uid},
        .group:hover .is-visible .drop-1-${uid},
        .group:hover .is-visible .drop-2-${uid},
        .group:hover .is-visible .drop-3-${uid},
        .group:hover .is-visible .splash-${uid} {
          animation-duration: ${(speed * 0.55).toFixed(2)}s !important;
        }
        .group:hover .gardener-glow-${uid} {
          animation: glow-${uid} 1.4s ease-in-out infinite;
        }

        @keyframes bend-${uid} {
          0%, 100% { transform: rotate(0deg);   }
          40%, 60% { transform: rotate(-9deg);  }
        }
        @keyframes tilt-${uid} {
          0%, 100% { transform: rotate(0deg);   }
          40%, 60% { transform: rotate(-25deg); }
        }
        @keyframes drop-${uid} {
          0%, 35% { opacity: 0;    transform: translateY(0); }
          45%     { opacity: 0.95; transform: translateY(0); }
          75%     { opacity: 0.85; transform: translateY(16px); }
          85%     { opacity: 0;    transform: translateY(20px); }
          100%    { opacity: 0;    transform: translateY(0); }
        }
        @keyframes splash-${uid} {
          0%, 60% { rx: 0; ry: 0; opacity: 0; }
          75%     { rx: 4; ry: 1.5; opacity: 0.65; }
          100%    { rx: 8; ry: 2;   opacity: 0; }
        }
        @keyframes glow-${uid} {
          0%, 100% { opacity: 0.05; }
          50%      { opacity: 0.18; }
        }
      `}</style>
    </div>
  );
}

// ── Side panel: trees + gardeners, anchored to one edge
function SideTrees({ side }: { side: "left" | "right" }) {
  return (
    <div
      className="absolute top-0 bottom-0"
      style={{ [side]: 0, width: "44%", overflow: "hidden" }}
    >
      {SIDE_TREES.map((t, i) => (
        <Tree key={`${side}-tree-${i}`} side={side} {...t} idx={i} />
      ))}
      {SIDE_GARDENERS.map((g, i) => (
        <Gardener key={`${side}-gardener-${i}`} side={side} {...g} idx={i} />
      ))}
    </div>
  );
}

// ── Electric pickup truck — drives back and forth carrying potted saplings.
// Same movement pattern as the construction truck, themed for green delivery.
function EVTruck() {
  return (
    <div
      className="absolute opacity-0 pointer-events-none"
      style={{ bottom: 4, left: 0, right: 0, height: 70, transition: "opacity 1s ease 0.3s" }}
      data-evtruck
    >
      <div className="evtruck-mover absolute" style={{ bottom: 0, willChange: "left" }}>
        <div className="evtruck-flipper" style={{ transformOrigin: "center bottom" }}>
          <svg
            viewBox="-10 0 170 80"
            width="150"
            height="70"
            style={{ display: "block", overflow: "visible" }}
          >
            {/* Soft battery glow trail */}
            <circle cx="-2" cy="68" r="0" fill="#5cc96a" opacity="0" className="ev-glow-1"/>
            <circle cx="-12" cy="70" r="0" fill="#3DA84A" opacity="0" className="ev-glow-2"/>

            {/* Flatbed body — sleeker / lower than the dump truck */}
            <rect x="14" y="44" width="92" height="14" rx="3" fill="#1F7A3A"/>
            <rect x="14" y="44" width="92" height="2.5" rx="1" fill="#5cc96a"/>
            {/* Side rails */}
            <line x1="14" y1="44" x2="14" y2="34" stroke="#1F7A3A" strokeWidth="2" strokeLinecap="round"/>
            <line x1="106" y1="44" x2="106" y2="34" stroke="#1F7A3A" strokeWidth="2" strokeLinecap="round"/>

            {/* Cargo: row of potted saplings */}
            {[18, 38, 58, 78, 98].map((cx, i) => (
              <g key={`pot-${i}`}>
                {/* Pot */}
                <path d={`M ${cx - 6} 42 L ${cx + 8} 42 L ${cx + 6} 32 L ${cx - 4} 32 Z`} fill="#3a2a1a"/>
                {/* Sapling — trunk */}
                <line x1={cx + 1} y1="32" x2={cx + 1} y2="22" stroke="#3a2a1a" strokeWidth="1.5"/>
                {/* Leaves cluster */}
                <circle cx={cx - 2} cy="20" r="4" fill={["#3DA84A","#1F7A3A","#5cc96a","#3DA84A","#1F7A3A"][i]} opacity="0.95"/>
                <circle cx={cx + 4} cy="18" r="4" fill={["#1F7A3A","#5cc96a","#3DA84A","#1F7A3A","#5cc96a"][i]} opacity="0.92"/>
                <circle cx={cx + 1} cy="14" r="3.5" fill={["#5cc96a","#3DA84A","#1F7A3A","#5cc96a","#3DA84A"][i]}/>
              </g>
            ))}

            {/* Cab — modern, rounded */}
            <path d="M 106 28 L 106 58 L 138 58 L 138 36 Q 138 28 130 28 Z" fill="#3DA84A"/>
            <path d="M 106 28 L 106 32 L 138 32 L 138 30 Q 138 28 130 28 Z" fill="#1F7A3A"/>
            {/* Windshield */}
            <path d="M 112 33 L 134 33 L 134 46 L 112 46 Z" fill="#FAF7F2" opacity="0.9"/>
            {/* Door handle */}
            <rect x="115" y="50" width="6" height="2" rx="1" fill="#1F7A3A"/>

            {/* Front bumper + headlight (eco-blue glow) */}
            <rect x="138" y="46" width="4" height="12" rx="1" fill="#1C1916"/>
            <circle cx="140" cy="40" r="2.2" fill="#FAF7F2"/>
            <circle cx="140" cy="40" r="3.5" fill="#5cc96a" opacity="0.4" className="ev-headlight"/>

            {/* Charging port "EV" badge on the cab door */}
            <circle cx="120" cy="52" r="3" fill="#5cc96a" opacity="0.85" className="ev-badge"/>
            <text x="120" y="54" textAnchor="middle" fontSize="3.5" fill="#1C1916" fontWeight="bold" style={{ transform: "scaleX(-1)", transformOrigin: "120px 54px" }}>EV</text>

            {/* Wheel arch under cab */}
            <line x1="106" y1="58" x2="138" y2="58" stroke="#1C1916" strokeWidth="1.5"/>

            {/* Wheels (rotating) */}
            {[28, 58, 90, 122].map((cx, i) => (
              <g key={`w-${i}`} style={{ transformOrigin: `${cx}px 64px` }} className="evtruck-wheel">
                <circle cx={cx} cy="64" r="8" fill="#1C1916" stroke="#5cc96a" strokeWidth="1.5"/>
                <circle cx={cx} cy="64" r="2.5" fill="#5cc96a"/>
                <line x1={cx} y1="56" x2={cx} y2="72" stroke="#5cc96a" strokeWidth="1.5"/>
                <line x1={cx - 8} y1="64" x2={cx + 8} y2="64" stroke="#5cc96a" strokeWidth="1.5"/>
              </g>
            ))}
          </svg>
        </div>
      </div>

      <style>{`
        .is-visible [data-evtruck] { opacity: 1 !important; }
        .is-visible .evtruck-mover    { animation: evDrive 22s ease-in-out infinite; }
        .is-visible .evtruck-flipper  { animation: evFlip 22s linear infinite; }
        .is-visible .evtruck-wheel    { animation: evWheel 1.2s linear infinite; }
        .is-visible .ev-headlight     { animation: evLight 2.4s ease-in-out infinite; }
        .is-visible .ev-badge         { animation: evBadge 1.8s ease-in-out infinite; }
        .is-visible .ev-glow-1        { animation: evGlow 1.4s ease-out infinite; }
        .is-visible .ev-glow-2        { animation: evGlow 1.4s ease-out infinite; animation-delay: 0.5s; }

        /* Hover: truck speeds up dramatically */
        .group:hover .is-visible .evtruck-mover   { animation-duration: 9s !important; }
        .group:hover .is-visible .evtruck-flipper { animation-duration: 9s !important; }
        .group:hover .is-visible .evtruck-wheel   { animation-duration: 0.35s !important; }
        .group:hover .is-visible .ev-glow-1,
        .group:hover .is-visible .ev-glow-2       { animation-duration: 0.55s !important; }
        .group:hover .is-visible .ev-badge        { animation-duration: 0.7s !important; }

        @keyframes evDrive {
          0%, 4%   { left: -170px; }
          46%      { left: calc(100% + 20px); }
          50%, 54% { left: calc(100% + 20px); }
          96%      { left: -170px; }
          100%     { left: -170px; }
        }
        @keyframes evFlip {
          0%, 49.5%  { transform: scaleX(1); }
          50%, 99.5% { transform: scaleX(-1); }
          100%       { transform: scaleX(1); }
        }
        @keyframes evWheel  { to { transform: rotate(360deg); } }
        @keyframes evLight  {
          0%, 100% { opacity: 0.3; r: 3.5; }
          50%      { opacity: 0.7; r: 5.5; }
        }
        @keyframes evBadge  {
          0%, 100% { opacity: 0.5; r: 3;  }
          50%      { opacity: 1;   r: 3.6; }
        }
        @keyframes evGlow {
          0%   { r: 0;  opacity: 0;    }
          40%  { r: 6;  opacity: 0.55; }
          100% { r: 12; opacity: 0;    }
        }
      `}</style>
    </div>
  );
}

// ── Sun in the upper corner with rotating rays
function SunBadge() {
  return (
    <div className="absolute opacity-0 pointer-events-none" style={{ top: 14, right: 18, transition: "opacity 0.9s ease 0.5s" }} data-sun>
      <svg width="56" height="56" viewBox="0 0 60 60" style={{ overflow: "visible" }}>
        {/* Rays (rotating) */}
        <g style={{ transformOrigin: "30px 30px" }} className="sun-rays">
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = (i * 45 * Math.PI) / 180;
            const x1 = 30 + Math.cos(angle) * 16;
            const y1 = 30 + Math.sin(angle) * 16;
            const x2 = 30 + Math.cos(angle) * 24;
            const y2 = 30 + Math.sin(angle) * 24;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3DA84A" strokeWidth="2.2" strokeLinecap="round"/>;
          })}
        </g>
        {/* Sun core */}
        <circle cx="30" cy="30" r="11" fill="#3DA84A" opacity="0.95"/>
        <circle cx="30" cy="30" r="11" fill="none" stroke="#1F7A3A" strokeWidth="1.5"/>
        {/* Soft pulsing halo */}
        <circle cx="30" cy="30" r="14" fill="#5cc96a" opacity="0" className="sun-halo"/>
      </svg>
      <style>{`
        .is-visible [data-sun] { opacity: 1 !important; }
        .is-visible .sun-rays { animation: sunSpin 18s linear infinite; }
        .is-visible .sun-halo { animation: sunPulse 2.6s ease-in-out infinite; }
        .group:hover .is-visible .sun-rays { animation-duration: 5s !important; }
        .group:hover .is-visible .sun-halo { animation-duration: 1s !important; }
        @keyframes sunSpin { to { transform: rotate(360deg); } }
        @keyframes sunPulse {
          0%, 100% { opacity: 0.15; r: 14; }
          50%      { opacity: 0.45; r: 19; }
        }
      `}</style>
    </div>
  );
}

function SustainabilityVisual() {
  const ref = useRef<HTMLDivElement>(null);

  // One-shot reveal: animations start when the scene enters the viewport
  // and never stop after that.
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
      {/* Faint ground line */}
      <div className="absolute left-0 right-0 h-px bg-foreground/10" style={{ bottom: 4 }} aria-hidden />

      {/* Sun badge in the corner */}
      <SunBadge />

      {/* Left forest + gardeners */}
      <SideTrees side="left" />
      {/* Right forest + gardeners (mirrored) */}
      <SideTrees side="right" />

      {/* EV pickup truck driving back and forth with potted saplings */}
      <EVTruck />

      {/* Header label (no hover effect on text) */}
      <div className="absolute top-0 left-0 right-0 flex flex-col items-center pt-3 gap-1 pointer-events-none z-10">
        <p
          className="text-[10px] font-bold uppercase tracking-[0.32em] text-muted-foreground/40 opacity-0 transition-opacity duration-700 px-4 text-center"
          data-eco-label
        >
          Restoring the Land
        </p>
        <p
          className="text-[9px] font-medium uppercase tracking-[0.22em] text-muted-foreground/25 opacity-0 transition-opacity duration-700 delay-100 px-4 text-center"
          data-eco-label-2
        >
          Innovation · Climate Resilience · Green Cities
        </p>
      </div>

      <style>{`
        .is-visible [data-eco-label],
        .is-visible [data-eco-label-2] { opacity: 1 !important; }
      `}</style>
    </div>
  );
}

type ContentBlock = {
  heading: string;
  body1: string;
  body2: string;
  image: string;
  imageSide: "left" | "right";
  sectionLabel?: string;
  typeLabel?: string;
  sdgs?: string[];
};

const SUSTAINABILITY_DEFAULTS = {
  heroHeading: "Sustainability & Innovation",
  heroSub: "This page is where Jeremi explains its thinking. Not to demonstrate credentials, but because the way we approach these questions shapes every project we work on, and we think it's worth being clear about.",
  showEcosystem: true,
  blocks: [
    {
      sectionLabel: "Green Development",
      heading: "What Green Development Actually Means",
      typeLabel: "Green City & Sustainable Construction",
      body1: "Green development has become a phrase that can mean almost anything. We think it should mean something specific.\n\nA genuinely green development is one where energy systems, water management, land use, mobility and building design are all considered together from the planning stage, not added in sequence as afterthoughts. It means passive cooling built into architectural design, not air conditioning units bolted on because the building runs too hot. It means water harvested and managed on site, not just consumed from an overstretched municipal supply. It means green space that is productive and integrated, not just decorative.\n\nIn Nigerian conditions, this is not aspirational. It is practical. Buildings designed without these considerations are more expensive to run, less comfortable to live and work in, and deteriorate faster. Getting development right from the start costs less than fixing it later.",
      body2: "",
      image: "/images/insight-1.png",
      imageSide: "left",
      sdgs: ["SDG 11: Sustainable Cities", "SDG 13: Climate Action", "SDG 3: Good Health & Wellbeing"],
    },
    {
      sectionLabel: "Climate Resilience",
      heading: "Building for the Conditions That Are Coming",
      typeLabel: "Climate Resilience & Adaptation",
      body1: "Nigeria is already experiencing climate change: flooding frequency, rainfall unpredictability, temperature increases and agricultural disruption. The development community has been slower than it should be to account for this in how it designs and builds.\n\nFlood resilience built into site selection, drainage design and infrastructure planning. Building envelopes designed for the heat stress conditions of 2045, not 1985. Water supply systems designed for a drier future in the north and a wetter, more erratic one in the south. These are not theoretical concerns. They are increasingly the conditions that developments have to perform in.\n\nThe SDG framework is useful here. SDG 13 is explicit: take urgent action to combat climate change and its impacts. For development companies in Nigeria, that means building projects that are part of the solution rather than part of the problem: lower carbon, more resilient, and designed to remain functional under the climate scenarios that are now well-evidenced.",
      body2: "",
      image: "/images/project-3.png",
      imageSide: "right",
      sdgs: ["SDG 13: Climate Action", "SDG 15: Life on Land", "SDG 6: Clean Water & Sanitation"],
    },
    {
      sectionLabel: "The SDG Framework",
      heading: "Development That Contributes to Something Bigger",
      typeLabel: "",
      body1: "The United Nations Sustainable Development Goals were adopted by every member state, including Nigeria, as the framework for global development up to 2030. They cover energy, cities, industry, climate, inequality and economic growth.\n\nJeremi's work spans SDG 7 (clean and affordable energy), SDG 9 (industry, innovation and infrastructure), SDG 11 (sustainable cities), SDG 13 (climate action) and SDG 8 (decent work and economic growth).\n\nWe use this framework not as a marketing tool but as a practical reference. When we assess a project, we ask which SDGs it is genuinely contributing to, and how we can measure that contribution. Development that doesn't move these goals forward is development that is missing an opportunity.",
      body2: "",
      image: "/images/insight-2.png",
      imageSide: "left",
      sdgs: ["SDG 7", "SDG 8", "SDG 9", "SDG 11", "SDG 13"],
    },
  ] as ContentBlock[],
};

const SUSTAINABILITY_HERO_HOVERS = [
  {
    word: "Sustainability",
    bg: "#3DA84A",
  },
  {
    word: "Innovation",
    bg: "#3DA84A",
  },
];

// Per-block heading hovers. Each word appears in exactly one default block
// heading, so only those blocks light up — the rest stay plain.
const SUSTAINABILITY_BLOCK_HOVERS = [
  {
    // "What Green Development Actually Means" — single leaf-green photo
    word: "Green",
    bg: "#3DA84A",
  },
  {
    // "Turning What Africa Grows Into What Africa Earns" — two icons, amber
    word: "Grows",
    bg: "#F59E0B",
    text: "#000",
  },
  {
    // "Building for a Renewable Future" — mixed: one photo + one icon, sky
    word: "Renewable",
    bg: "#0EA5E9",
  },
];

export default function Sustainability() {
  const content = usePageContent("sustainability", SUSTAINABILITY_DEFAULTS);
  const { data: focusAreas = [] } = useListFocusAreas();
  return (
    <Layout>
      {/* Full-width green ticker — sustainability page */}
      <div className="overflow-hidden bg-[#3DA84A] py-3.5 select-none" aria-hidden="true">
        <div className="flex whitespace-nowrap marquee-track" style={{ animationDuration: "30s" }}>
          {[...Array(2)].map((_, di) => (
            <div key={di} className="flex shrink-0 items-center gap-10 pr-10">
              {[
                "Climate-Resilient Design",
                "Renewable Energy Systems",
                "Green Building Materials",
                "Circular Water Management",
                "Carbon-Neutral Infrastructure",
                "Future African Cities",
                "Jeremi DCL: Sustainability First",
              ].map((text, ti) => (
                <span key={`${di}-${ti}`} className="text-sm font-bold uppercase tracking-[0.25em] text-black">
                  {text}
                  <span className="mx-7 text-black/35">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="pt-52 pb-6 bg-muted/30" style={{ overflow: "visible" }}>
        <div className="container mx-auto px-6 md:px-12 max-w-4xl" style={{ overflow: "visible" }}>
          <Breadcrumbs />
          <Reveal>
            {/* "Sustainability" — green, slides left -20px, images burst RIGHT
                "Innovation"   — green, no slide, 2 icons fan ABOVE */}
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers(content.heroHeading, SUSTAINABILITY_HERO_HOVERS)}
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
              {content.heroSub}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Sustainability visual — between hero and content */}
      {content.showEcosystem !== false && <SustainabilityVisual />}

      {focusAreas.length > 0 ? (
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-6 md:px-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {focusAreas.map((area, i) => (
                <Reveal key={area.id} delay={i * 80}>
                  <div className="border border-border bg-card p-6 h-full">
                    {area.image ? (
                      <div className="aspect-[16/10] overflow-hidden mb-4 bg-muted">
                        <img src={resolveImage(area.image)} alt={area.title} className="w-full h-full object-cover" />
                      </div>
                    ) : null}
                    <h3 className="text-xl font-display font-bold mb-3">{area.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{area.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : (
      <section className="pt-20 pb-24">
        <div className="container mx-auto px-6 md:px-12">
          {(content.blocks.length > 0 ? content.blocks : SUSTAINABILITY_DEFAULTS.blocks).map((block, idx, arr) => {
            const imageOnRight = block.imageSide === "right";
            const isLast = idx === arr.length - 1;
            return (
              <div key={idx} className={`grid grid-cols-1 lg:grid-cols-2 gap-16 items-start ${isLast ? "" : "mb-32"}`}>
                <Reveal className={imageOnRight ? "lg:order-last" : ""}>
                  <div className="aspect-[4/3] bg-muted overflow-hidden group">
                    {block.image ? (
                      <img src={resolveImage(block.image)} alt={block.heading} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 group-active:scale-105" />
                    ) : null}
                  </div>
                </Reveal>
                <div className={`space-y-6 ${imageOnRight ? "lg:order-first" : ""}`}>
                  {block.sectionLabel && (
                    <Reveal>
                      <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">{block.sectionLabel}</p>
                    </Reveal>
                  )}
                  <Reveal delay={80}>
                    <h2 className="text-3xl font-display font-bold" style={{ overflow: "visible" }}>
                      {renderHeadingWithHovers(block.heading, SUSTAINABILITY_BLOCK_HOVERS)}
                    </h2>
                  </Reveal>
                  {block.typeLabel ? (
                    <Reveal delay={110}>
                      <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{block.typeLabel}</p>
                    </Reveal>
                  ) : null}
                  {block.body1 ? (
                    <Reveal delay={150}>
                      <div className="space-y-5">
                        {block.body1.split("\n\n").map((para, i) => (
                          <p key={i} className="text-lg text-muted-foreground leading-relaxed">{para}</p>
                        ))}
                      </div>
                    </Reveal>
                  ) : null}
                  {block.body2 ? (
                    <Reveal delay={220}>
                      <p className="text-lg text-muted-foreground leading-relaxed">{block.body2}</p>
                    </Reveal>
                  ) : null}
                  {block.sdgs && block.sdgs.length > 0 && (
                    <Reveal delay={270}>
                      <div className="pt-4 border-t border-border">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-3">Aligned SDGs</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <SdgLogo />
                          {block.sdgs.map((sdg) => (
                            <SdgBadge
                              key={sdg}
                              label={sdg}
                              className="inline-block rounded-full border border-[#3DA84A]/30 bg-[#3DA84A]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3DA84A] transition-colors hover:bg-[#3DA84A]/15"
                            />
                          ))}
                        </div>
                      </div>
                    </Reveal>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {/* Full-width green ticker — sustainability themed, sits above footer */}
      <div className="overflow-hidden bg-[#3DA84A] py-3.5 select-none" aria-hidden="true">
        <div className="flex whitespace-nowrap marquee-track" style={{ animationDuration: "30s" }}>
          {[...Array(2)].map((_, di) => (
            <div key={di} className="flex shrink-0 items-center gap-10 pr-10">
              {[
                "Climate-Resilient Design",
                "Renewable Energy Systems",
                "Circular Materials",
                "Water Reclamation",
                "Green Infrastructure",
                "Net-Zero Development",
                "Africa's Sustainable Future",
                "Regenerative Cities",
              ].map((text, ti) => (
                <span key={`${di}-${ti}`} className="text-sm font-bold uppercase tracking-[0.25em] text-white">
                  {text}
                  <span className="mx-7 text-white/35">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
