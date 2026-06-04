import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  Building2,
  Leaf,
  Factory,
  Network,
  Compass,
  Sun,
} from "lucide-react";

const GREEN = "#1F7A3A";
const GREEN_BRIGHT = "#3DA84A";

const ITEMS = [
  { Icon: Building2, label: "Real Estate" },
  { Icon: Leaf,      label: "Sustainability" },
  { Icon: Network,   label: "Infrastructure" },
  { Icon: Factory,   label: "Industry" },
  { Icon: Compass,   label: "Advisory" },
  { Icon: Sun,       label: "Renewables" },
] as const;

export function AnimatedIconStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });

  return (
    <section className="relative py-10 md:py-14">
      <div className="container mx-auto px-6 md:px-12 max-w-6xl">
        <div className="flex items-center gap-4 mb-6 md:mb-8">
          <span
            className="h-px flex-1"
            style={{ background: `${GREEN_BRIGHT}55` }}
          />
          <span
            className="text-[10px] md:text-xs font-bold uppercase tracking-[0.35em]"
            style={{ color: GREEN_BRIGHT }}
          >
            What We Build
          </span>
          <span
            className="h-px flex-1"
            style={{ background: `${GREEN_BRIGHT}55` }}
          />
        </div>

        <div
          ref={ref}
          className="grid grid-cols-3 md:grid-cols-6 gap-5 md:gap-8"
        >
          {ITEMS.map(({ Icon, label }, i) => (
            <motion.div
              key={label}
              initial={{
                opacity: 0,
                y: 50,
                scale: 0.55,
                rotate: i % 2 === 0 ? -25 : 25,
                filter: "blur(8px)",
              }}
              animate={
                inView
                  ? { opacity: 1, y: 0, scale: 1, rotate: 0, filter: "blur(0px)" }
                  : {}
              }
              transition={{
                delay: i * 0.12,
                duration: 0.75,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group flex flex-col items-center gap-3 text-center"
            >
              <motion.div
                animate={
                  inView
                    ? {
                        y: [0, -4, 0],
                        rotate: [0, i % 2 === 0 ? 4 : -4, 0],
                      }
                    : {}
                }
                transition={{
                  duration: 4 + i * 0.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.2,
                }}
                whileHover={{ scale: 1.12, rotate: 0 }}
                className="relative size-14 md:size-16 rounded-2xl grid place-items-center border"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(31,122,58,0.18) 0%, rgba(15,40,25,0.4) 100%)",
                  borderColor: `${GREEN_BRIGHT}30`,
                  boxShadow: `inset 0 1px 0 ${GREEN_BRIGHT}20`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    boxShadow: `0 0 22px ${GREEN_BRIGHT}55, 0 0 4px ${GREEN_BRIGHT}88`,
                  }}
                />
                <Icon
                  size={22}
                  strokeWidth={1.8}
                  color={GREEN_BRIGHT}
                  className="transition-colors group-hover:text-white"
                />
              </motion.div>
              <span
                className="text-[10px] md:text-xs font-bold uppercase tracking-[0.18em] text-white/70 group-hover:text-white transition-colors"
              >
                {label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
