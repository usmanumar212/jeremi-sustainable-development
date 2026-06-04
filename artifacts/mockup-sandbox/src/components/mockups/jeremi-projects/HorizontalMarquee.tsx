import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import "./_group.css";

const PROJECTS = [
  { img: "/__mockup/images/project-1.png", tag: "Urban Transformation", title: "Lekki Coastal District", location: "Lagos, Nigeria", year: "2024", scale: "420 ha" },
  { img: "/__mockup/images/project-2.png", tag: "Industrial Ecosystem", title: "Aba Manufacturing Spine", location: "Abia State", year: "2025", scale: "180 ha" },
  { img: "/__mockup/images/project-3.png", tag: "Future Community", title: "Abuja Highland Estate", location: "FCT, Nigeria", year: "2026", scale: "96 ha" },
  { img: "/__mockup/images/project-1.png", tag: "Mixed-Use", title: "Port Harcourt Waterfront", location: "Rivers", year: "2026", scale: "240 ha" },
  { img: "/__mockup/images/project-2.png", tag: "Logistics", title: "Kano Dryport Corridor", location: "Kano", year: "2027", scale: "310 ha" },
];

function Card({ project, progress, index, total }: { project: (typeof PROJECTS)[number]; progress: any; index: number; total: number }) {
  const center = (index + 0.5) / total;
  const distance = useTransform(progress, (v: number) => Math.abs(v - center));
  const scale = useTransform(distance, [0, 0.25], [1, 0.86]);
  const opacity = useTransform(distance, [0, 0.35], [1, 0.4]);
  const y = useTransform(distance, [0, 0.25], [0, 24]);
  const sScale = useSpring(scale, { stiffness: 120, damping: 20 });
  const sOpacity = useSpring(opacity, { stiffness: 120, damping: 20 });
  const sY = useSpring(y, { stiffness: 120, damping: 20 });

  return (
    <motion.div
      style={{ scale: sScale, opacity: sOpacity, y: sY }}
      className="relative shrink-0 w-[520px] h-[640px] rounded-[24px] overflow-hidden border border-[var(--line)] group"
    >
      <img src={project.img} alt={project.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />

      <div className="absolute top-6 left-6 right-6 flex items-start justify-between">
        <span className="eyebrow">{project.tag}</span>
        <span className="eyebrow text-white/40">0{index + 1} / 0{total}</span>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-7">
        <h3 className="display text-[32px] font-bold leading-[1.05] text-white mb-4">{project.title}</h3>
        <div className="flex items-center justify-between">
          <div className="flex gap-4 text-[12px] text-white/70">
            <span>{project.location}</span>
            <span className="text-[var(--gold)]">●</span>
            <span>{project.year}</span>
            <span className="text-[var(--gold)]">●</span>
            <span>{project.scale}</span>
          </div>
          <div className="size-11 rounded-full bg-[var(--gold)] text-black grid place-items-center group-hover:rotate-45 transition-transform duration-500">
            <ArrowUpRight size={18} />
          </div>
        </div>
        <div className="h-px bg-white/10 mt-5 overflow-hidden">
          <motion.div style={{ scaleX: sOpacity, transformOrigin: "left" }} className="h-full bg-[var(--gold)]" />
        </div>
      </div>
    </motion.div>
  );
}

export function HorizontalMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: wrapRef as any });
  const xProgress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  // Horizontal-on-vertical-scroll: simulate by mapping scroll → x translate
  const totalWidth = PROJECTS.length * 560 - 1200;
  const trackX = useTransform(scrollYProgress, [0, 1], [0, -totalWidth]);
  const progressBar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div className="jeremi-stage relative">
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: "url(/__mockup/images/construction-bg.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg)] via-[var(--bg)]/85 to-[var(--bg)] pointer-events-none" />

      <div ref={wrapRef} className="relative h-screen overflow-y-auto overflow-x-hidden snap-y snap-mandatory">
        {/* Tall scroll container, content pinned */}
        <div className="relative" style={{ height: `${PROJECTS.length * 60}vh` }}>
          <div className="sticky top-0 h-screen flex flex-col justify-center">
            <div className="max-w-[1200px] mx-auto w-full px-12 pb-8 flex items-end justify-between">
              <div>
                <div className="eyebrow mb-3">Selected Works — 03</div>
                <h2 className="display text-5xl font-bold leading-[1.05]">
                  Scroll the portfolio.
                </h2>
              </div>
              <p className="text-sm text-[var(--muted)] max-w-xs text-right">
                Vertical scroll drives a horizontal reel. Cards rescale as they cross center stage.
              </p>
            </div>

            <div className="relative overflow-hidden">
              <motion.div style={{ x: trackX }} className="flex gap-10 px-[calc((100vw-520px)/2)] py-6">
                {PROJECTS.map((p, i) => (
                  <Card key={i} project={p} progress={xProgress} index={i} total={PROJECTS.length} />
                ))}
              </motion.div>
            </div>

            <div className="max-w-[1200px] mx-auto w-full px-12 pt-8">
              <div className="h-px bg-white/10 relative overflow-hidden">
                <motion.div style={{ width: progressBar }} className="absolute inset-y-0 left-0 bg-[var(--gold)]" />
              </div>
              <div className="flex justify-between mt-3 text-[11px] tracking-[0.2em] uppercase text-white/40">
                <span>Drag · Scroll · Explore</span>
                <span>{PROJECTS.length} projects</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
