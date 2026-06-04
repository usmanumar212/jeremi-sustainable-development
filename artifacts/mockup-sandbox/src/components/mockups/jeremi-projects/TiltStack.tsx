import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import "./_group.css";

const PROJECTS = [
  {
    img: "/__mockup/images/project-1.png",
    tag: "Urban Transformation",
    title: "Lekki Coastal District",
    location: "Lagos, Nigeria",
    year: "2024 — Ongoing",
    scale: "420 ha",
  },
  {
    img: "/__mockup/images/project-2.png",
    tag: "Industrial Ecosystem",
    title: "Aba Manufacturing Spine",
    location: "Abia State",
    year: "2025",
    scale: "180 ha",
  },
  {
    img: "/__mockup/images/project-3.png",
    tag: "Future Community",
    title: "Abuja Highland Estate",
    location: "FCT, Nigeria",
    year: "2026",
    scale: "96 ha",
  },
];

function TiltCard({
  project,
  depth,
  active,
  onHover,
  index,
}: {
  project: (typeof PROJECTS)[number];
  depth: number;
  active: boolean;
  onHover: () => void;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 120, damping: 14 });
  const ry = useSpring(useTransform(mx, [0, 1], [-14, 14]), { stiffness: 120, damping: 14 });
  const shineX = useTransform(mx, [0, 1], ["20%", "80%"]);
  const shineY = useTransform(my, [0, 1], ["10%", "90%"]);

  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        mx.set(0.5); my.set(0.5);
      }}
      onMouseEnter={onHover}
      animate={{
        y: active ? 0 : depth * 18,
        scale: active ? 1 : 1 - depth * 0.04,
        opacity: active ? 1 : 0.55 - depth * 0.08,
        zIndex: active ? 10 : 5 - depth,
      }}
      transition={{ type: "spring", stiffness: 140, damping: 18 }}
      style={{ rotateX: active ? rx : 0, rotateY: active ? ry : 0, transformPerspective: 1200 }}
      className="absolute inset-0 rounded-[28px] overflow-hidden border border-[var(--line)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] cursor-pointer"
    >
      <img src={project.img} alt={project.title} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
      <motion.div
        className="absolute inset-0 pointer-events-none mix-blend-soft-light"
        style={{
          background: active
            ? `radial-gradient(circle 280px at ${shineX.get()} ${shineY.get()}, rgba(232,192,121,0.35), transparent 60%)`
            : "none",
        }}
      />
      <div className="absolute top-6 left-6 flex items-center gap-2">
        <span className="eyebrow">{project.tag}</span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-7">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h3 className="display text-[34px] leading-[1.05] font-bold text-white mb-3">{project.title}</h3>
            <div className="flex gap-5 text-[12px] text-white/70">
              <span>{project.location}</span>
              <span className="text-[var(--gold)]">●</span>
              <span>{project.year}</span>
              <span className="text-[var(--gold)]">●</span>
              <span>{project.scale}</span>
            </div>
          </div>
          <motion.div
            animate={{ x: active ? 0 : 8, opacity: active ? 1 : 0 }}
            className="shrink-0 size-12 rounded-full bg-[var(--gold)] text-black grid place-items-center"
          >
            <ArrowUpRight size={20} />
          </motion.div>
        </div>
      </div>
      <div className="absolute top-6 right-6 eyebrow text-white/40">0{index + 1}</div>
    </motion.div>
  );
}

export function TiltStack() {
  const [active, setActive] = useState(0);
  const ordered = [...PROJECTS.slice(active), ...PROJECTS.slice(0, active)];

  return (
    <div className="jeremi-stage min-h-screen relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: "url(/__mockup/images/construction-bg.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/80 to-[var(--bg)]" />

      <div className="relative max-w-[1200px] mx-auto px-12 py-20">
        <div className="flex items-end justify-between mb-14">
          <div>
            <div className="eyebrow mb-4">Selected Works — 01</div>
            <h2 className="display text-5xl font-bold max-w-xl leading-[1.05]">
              Cities, industries and<br />communities, reimagined.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[var(--muted)] leading-relaxed">
            Hover to tilt. Click a thumbnail to bring a project to the front of the stack.
          </p>
        </div>

        <div className="grid grid-cols-[1fr_280px] gap-12 items-start">
          <div className="relative aspect-[4/3] w-full">
            {ordered.map((p, i) => {
              const realIndex = PROJECTS.indexOf(p);
              return (
                <TiltCard
                  key={p.title}
                  project={p}
                  depth={i}
                  active={i === 0}
                  index={realIndex}
                  onHover={() => i !== 0 && setActive(realIndex)}
                />
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            {PROJECTS.map((p, i) => (
              <button
                key={p.title}
                onMouseEnter={() => setActive(i)}
                className={`group text-left p-4 rounded-2xl border transition-all ${
                  active === i
                    ? "border-[var(--gold)]/50 bg-[var(--gold)]/[0.06]"
                    : "border-white/5 hover:border-white/15"
                }`}
              >
                <div className="text-[10px] tracking-[0.2em] uppercase text-[var(--gold)] mb-1">
                  0{i + 1} · {p.tag}
                </div>
                <div className="display text-base font-semibold">{p.title}</div>
                <div className="text-[11px] text-white/50 mt-1">{p.location}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
