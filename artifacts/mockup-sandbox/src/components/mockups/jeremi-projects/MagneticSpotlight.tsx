import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import "./_group.css";

const PROJECTS = [
  { img: "/__mockup/images/project-1.png", tag: "Urban", title: "Lekki Coastal District", meta: "Lagos · 420 ha" },
  { img: "/__mockup/images/project-2.png", tag: "Industrial", title: "Aba Manufacturing Spine", meta: "Abia · 180 ha" },
  { img: "/__mockup/images/project-3.png", tag: "Community", title: "Abuja Highland Estate", meta: "FCT · 96 ha" },
  { img: "/__mockup/images/project-1.png", tag: "Mixed-Use", title: "Port Harcourt Waterfront", meta: "Rivers · 240 ha" },
  { img: "/__mockup/images/project-2.png", tag: "Logistics", title: "Kano Dryport Corridor", meta: "Kano · 310 ha" },
  { img: "/__mockup/images/project-3.png", tag: "Eco-Village", title: "Calabar Forest Retreat", meta: "Cross River · 64 ha" },
];

function MagneticCard({
  project,
  hovered,
  hoveredAny,
  onHover,
  onLeave,
}: {
  project: (typeof PROJECTS)[number];
  hovered: boolean;
  hoveredAny: boolean;
  onHover: () => void;
  onLeave: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 200, damping: 18 });
  const sy = useSpring(my, { stiffness: 200, damping: 18 });
  const tx = useTransform(sx, (v) => v * 14);
  const ty = useTransform(sy, (v) => v * 14);

  return (
    <motion.div
      ref={ref}
      onMouseEnter={onHover}
      onMouseLeave={() => {
        mx.set(0); my.set(0);
        onLeave();
      }}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      style={{ x: tx, y: ty }}
      animate={{
        scale: hovered ? 1.04 : hoveredAny ? 0.97 : 1,
        opacity: hoveredAny && !hovered ? 0.45 : 1,
      }}
      transition={{ type: "spring", stiffness: 180, damping: 20 }}
      className="relative group cursor-pointer"
    >
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-[var(--line)]">
        <motion.img
          src={project.img}
          alt={project.title}
          animate={{ scale: hovered ? 1.1 : 1, filter: hovered ? "saturate(1.1)" : "saturate(0.85)" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

        {/* Reveal mask */}
        <motion.div
          initial={false}
          animate={{ height: hovered ? "100%" : "0%" }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--gold)]/25 via-[var(--gold)]/5 to-transparent pointer-events-none"
        />

        <div className="absolute top-4 left-4">
          <span className="text-[10px] tracking-[0.24em] uppercase font-medium px-2.5 py-1 rounded-full bg-black/40 backdrop-blur border border-white/10 text-[var(--gold)]">
            {project.tag}
          </span>
        </div>

        <motion.div
          initial={false}
          animate={{
            opacity: hovered ? 1 : 0,
            scale: hovered ? 1 : 0.6,
            rotate: hovered ? 0 : -45,
          }}
          className="absolute top-4 right-4 size-10 rounded-full bg-[var(--gold)] text-black grid place-items-center"
        >
          <ArrowUpRight size={18} />
        </motion.div>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="display text-xl font-semibold text-white leading-tight">{project.title}</h3>
          <motion.div
            initial={false}
            animate={{ height: hovered ? "auto" : 0, opacity: hovered ? 1 : 0, marginTop: hovered ? 8 : 0 }}
            className="overflow-hidden text-[12px] text-white/75"
          >
            {project.meta}
          </motion.div>
          <motion.div
            initial={false}
            animate={{ width: hovered ? "100%" : "0%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="h-px bg-[var(--gold)] mt-3"
          />
        </div>
      </div>
    </motion.div>
  );
}

export function MagneticSpotlight() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="jeremi-stage min-h-screen relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "url(/__mockup/images/construction-bg.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/85 to-[var(--bg)]" />

      <div className="relative max-w-[1200px] mx-auto px-12 py-20">
        <div className="flex items-end justify-between mb-14">
          <div>
            <div className="eyebrow mb-4">Selected Works — 02</div>
            <h2 className="display text-5xl font-bold max-w-xl leading-[1.05]">
              A portfolio shaped<br />by the land it stands on.
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
            <span className="size-2 rounded-full bg-[var(--gold)] animate-pulse" />
            Move your cursor across the grid
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {PROJECTS.map((p, i) => (
            <MagneticCard
              key={i}
              project={p}
              hovered={hovered === i}
              hoveredAny={hovered !== null}
              onHover={() => setHovered(i)}
              onLeave={() => setHovered(null)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
