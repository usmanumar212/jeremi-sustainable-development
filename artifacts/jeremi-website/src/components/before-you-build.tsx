import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import { ChevronDown, X } from "lucide-react";

// ─────────────────────────────────────────────
// Content data
// ─────────────────────────────────────────────
const AUTO_TIPS = [
  {
    title: "Before you build",
    items: ["Land status checked", "Budget range estimated", "Development goal clear"],
    note: "Then you're ready to take the next step.",
  },
  {
    title: "Development tip",
    items: ["Feasibility reviewed", "Approval needs considered", "Project direction clear"],
    note: "Strong projects begin before construction starts.",
  },
  {
    title: "Investment note",
    items: ["Location reviewed", "Access considered", "Long-term value assessed"],
    note: "Real estate value starts with strategy.",
  },
  {
    title: "Construction reminder",
    items: ["Clear plan first", "Execution strategy next", "Quality expectations defined"],
    note: "Build with structure, not guesswork.",
  },
];

const FULL_SECTIONS = [
  {
    title: "Before You Build",
    items: [
      "Land status checked",
      "Budget range estimated",
      "Intended use identified",
      "Design direction considered",
      "Approval requirements reviewed",
    ],
  },
  {
    title: "Before You Invest",
    items: [
      "Location potential reviewed",
      "Accessibility considered",
      "Development cost estimated",
      "Risk level understood",
      "Long-term value considered",
    ],
  },
  {
    title: "Before Construction Begins",
    items: [
      "Timeline mapped",
      "Project scope defined",
      "Materials and quality expectations clear",
      "Professional guidance arranged",
      "Execution plan prepared",
    ],
  },
];

// ─────────────────────────────────────────────
// Typewriter hook — types each segment in sequence
// ─────────────────────────────────────────────
function useTypewriterSequence(
  segments: string[],
  { charSpeed = 36, segmentGap = 380, startDelay = 260 } = {}
) {
  const [texts, setTexts] = useState<string[]>(() => segments.map(() => ""));
  const [activeSeg, setActiveSeg] = useState(-1);
  const [allDone, setAllDone] = useState(false);

  useEffect(() => {
    setTexts(segments.map(() => ""));
    setActiveSeg(-1);
    setAllDone(false);

    const cleanups: (() => void)[] = [];
    let cumulativeDelay = startDelay;

    segments.forEach((seg, i) => {
      const segDelay = cumulativeDelay;
      cumulativeDelay += seg.length * charSpeed + segmentGap;

      const t = setTimeout(() => {
        setActiveSeg(i);
        let c = 0;
        const iv = setInterval(() => {
          c++;
          setTexts((prev) => {
            const next = [...prev];
            next[i] = seg.slice(0, c);
            return next;
          });
          if (c >= seg.length) {
            clearInterval(iv);
            if (i === segments.length - 1) {
              setAllDone(true);
              setActiveSeg(-1);
            }
          }
        }, charSpeed);
        cleanups.push(() => clearInterval(iv));
      }, segDelay);

      cleanups.push(() => clearTimeout(t));
    });

    return () => cleanups.forEach((fn) => fn());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments.join("|")]); // re-run when tip changes

  return { texts, activeSeg, allDone };
}

// ─────────────────────────────────────────────
// AutoCard — typewriter reveal with done callback
// ─────────────────────────────────────────────
function AutoCard({
  tip,
  onExpand,
  onTypingDone,
}: {
  tip: (typeof AUTO_TIPS)[0];
  onExpand: () => void;
  onTypingDone: () => void;
}) {
  const allSegments = [...tip.items, tip.note];
  const { texts, activeSeg, allDone } = useTypewriterSequence(allSegments);

  // Notify parent the moment typing finishes
  useEffect(() => {
    if (allDone) onTypingDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allDone]);

  const itemTexts = texts.slice(0, tip.items.length);
  const noteText = texts[tip.items.length];

  return (
    <div className="p-4 pt-3.5">
      <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-[#3DA84A] mb-3.5">
        {tip.title}
      </p>

      <ul className="space-y-2.5 mb-4">
        {tip.items.map((fullItem, i) => {
          const typed = itemTexts[i];
          const isTyping = activeSeg === i;
          const isDone = typed.length === fullItem.length;
          const hasStarted = typed.length > 0;

          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: hasStarted ? 1 : 0, x: hasStarted ? 0 : -4 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2.5 text-[13px] text-[#FAF7F2]/85 min-h-[18px]"
            >
              <motion.span
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: isDone ? 1 : 0, scale: isDone ? 1 : 0.4 }}
                transition={{ type: "spring", stiffness: 450, damping: 18 }}
                className="text-[#3DA84A] text-[11px] shrink-0"
              >
                ✓
              </motion.span>
              <span>
                {typed}
                {isTyping && (
                  <span className="inline-block w-px h-[13px] bg-[#3DA84A] opacity-80 ml-px animate-pulse align-middle" />
                )}
              </span>
            </motion.li>
          );
        })}
      </ul>

      <AnimatePresence>
        {noteText.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="border-t border-white/10 pt-3 mb-3.5"
          >
            <p className="text-[11px] text-[#FAF7F2]/45 italic leading-relaxed">
              {noteText}
              {activeSeg === tip.items.length && (
                <span className="inline-block w-px h-[11px] bg-[#FAF7F2] opacity-40 ml-px animate-pulse align-middle" />
              )}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {allDone && (
          <motion.button
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={onExpand}
            className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#3DA84A] hover:text-[#5cc96a] transition-colors"
          >
            View full checklist →
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────
// FullPanel
// ─────────────────────────────────────────────
function FullPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col" style={{ maxHeight: "min(520px, calc(100vh - 140px))" }}>
      <div className="p-4 pb-3 border-b border-white/10 flex items-start justify-between shrink-0">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.35em] text-[#3DA84A] mb-1">
            Jeremi Insights
          </p>
          <p className="text-[12px] text-[#FAF7F2]/55 leading-relaxed max-w-[260px]">
            Helpful reminders before starting your real estate, construction, or development journey.
          </p>
        </div>
        <button
          onClick={onClose}
          className="ml-3 mt-0.5 text-[#FAF7F2]/35 hover:text-[#FAF7F2]/80 transition-colors shrink-0"
          aria-label="Close"
        >
          <X size={14} strokeWidth={1.8} />
        </button>
      </div>

      <div className="overflow-y-auto flex-1 p-4 space-y-5">
        {FULL_SECTIONS.map((section, si) => (
          <div key={si}>
            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-[#3DA84A] mb-2.5">
              {section.title}
            </p>
            <ul className="space-y-2">
              {section.items.map((item, ii) => (
                <motion.li
                  key={ii}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.05 + si * 0.08 + ii * 0.045,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex items-start gap-2.5 text-[12.5px] text-[#FAF7F2]/80 leading-snug"
                >
                  <span className="text-[#3DA84A] text-[11px] shrink-0 mt-0.5">✓</span>
                  {item}
                </motion.li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="shrink-0 p-4 pt-3 border-t border-white/10">
        <Link href="/contact" onClick={onClose}>
          <button className="w-full py-2.5 bg-[#3DA84A] hover:bg-[#329040] text-white text-[11px] font-bold uppercase tracking-[0.25em] rounded-xl transition-colors">
            Book a Consultation
          </button>
        </Link>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Panel animation variants — collapses back UP into the dot
// ─────────────────────────────────────────────
const panelVariants = {
  hidden: {
    opacity: 0,
    y: -18,
    scaleY: 0.85,
    filter: "blur(6px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    scaleY: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  },
  exit: {
    opacity: 0,
    scaleY: 0,
    filter: "blur(2px)",
    transition: {
      duration: 0.38,
      ease: [0.4, 0, 1, 1] as [number, number, number, number],
    },
  },
};

// ─────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────
type Mode = "pill" | "auto" | "full";

export function BeforeYouBuild({
  inHero,
  carouselVisible,
  isMenuOpen,
}: {
  inHero: boolean;
  carouselVisible: boolean;
  isMenuOpen: boolean;
}) {
  const [mode, setMode] = useState<Mode>("pill");
  const [tipIdx, setTipIdx] = useState(0);
  const cycleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Header bottom tracking
  const carouselOffset = carouselVisible && !isMenuOpen && !inHero ? 36 : 0;
  const topPx = carouselOffset + 80 + 6;

  // ── Queue the next auto tip ──
  const queueNextTip = useCallback((delayMs: number, nextIdx?: number) => {
    if (cycleTimer.current) clearTimeout(cycleTimer.current);
    cycleTimer.current = setTimeout(() => {
      setTipIdx((prev) => nextIdx ?? (prev + 1) % AUTO_TIPS.length);
      setMode("auto");
    }, delayMs);
  }, []);

  // ── First tip: 10 s after mount ──
  useEffect(() => {
    queueNextTip(180_000, 0);
    return () => {
      if (cycleTimer.current) clearTimeout(cycleTimer.current);
      if (readingTimer.current) clearTimeout(readingTimer.current);
    };
  }, [queueNextTip]);

  // ── Called by AutoCard when all characters are typed ──
  // Waits 3 s for the user to read, then collapses and queues the next tip.
  const handleTypingDone = useCallback(() => {
    if (cycleTimer.current) clearTimeout(cycleTimer.current);
    if (readingTimer.current) clearTimeout(readingTimer.current);

    readingTimer.current = setTimeout(() => {
      // Only collapse if still in auto mode (user may have clicked to full)
      setMode((m) => (m === "auto" ? "pill" : m));
      // Queue next tip 10 s after the panel collapses
      cycleTimer.current = setTimeout(() => {
        setTipIdx((prev) => (prev + 1) % AUTO_TIPS.length);
        setMode("auto");
      }, 180_000);
    }, 4_000);
  }, []);

  // ── Close full panel on outside click ──
  useEffect(() => {
    if (mode !== "full") return;
    const attach = setTimeout(() => {
      const handler = (e: MouseEvent) => {
        if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
          setMode("pill");
          queueNextTip(180_000);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, 120);
    return () => clearTimeout(attach);
  }, [mode, queueNextTip]);

  // ── Manual pill click ──
  const handlePillClick = () => {
    if (cycleTimer.current) clearTimeout(cycleTimer.current);
    if (readingTimer.current) clearTimeout(readingTimer.current);
    setMode((m) => {
      if (m === "full") {
        queueNextTip(180_000); // restart cycle when manually closing
        return "pill";
      }
      return "full";
    });
  };

  if (isMenuOpen) return null;

  return (
    <div
      ref={wrapRef}
      className="fixed left-6 md:left-12 z-[45]"
      style={{
        top: topPx,
        transition: "top 0.42s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* ── Dot / Pill button ── */}
      <motion.button
        onClick={handlePillClick}
        aria-label="Before You Build, open insights panel"
        animate={
          mode !== "pill"
            ? {
                paddingTop: 8,
                paddingBottom: 8,
                paddingLeft: 14,
                paddingRight: 14,
                backgroundColor: "rgba(28,25,22,0.92)",
                borderColor: "rgba(255,255,255,0.12)",
                boxShadow: "0 20px 25px -5px rgba(0,0,0,0.35)",
              }
            : {
                paddingTop: 5,
                paddingBottom: 5,
                paddingLeft: 5,
                paddingRight: 5,
                backgroundColor: "rgba(28,25,22,0)",
                borderColor: "rgba(255,255,255,0)",
                boxShadow: "none",
              }
        }
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-2 rounded-full border backdrop-blur-sm text-[#FAF7F2]/88 text-[10px] font-bold tracking-[0.22em] uppercase cursor-pointer overflow-visible"
      >
        {/* Green pulsing dot with glow — always visible */}
        <span className="relative flex items-center justify-center shrink-0 h-4 w-4">
          {/* Outer slow-pulsing halo for extra glow */}
          <span className="absolute rounded-full bg-[#3DA84A] opacity-20 animate-ping"
            style={{ width: 22, height: 22 }} />
          {/* Standard ping ring */}
          <span className="animate-ping absolute inline-flex rounded-full bg-[#3DA84A] opacity-55 h-3 w-3" />
          {/* Core dot */}
          <span
            className="relative inline-flex rounded-full h-3 w-3 bg-[#3DA84A]"
            style={{ boxShadow: "0 0 8px 2px rgba(61,168,74,0.6), 0 0 18px 6px rgba(61,168,74,0.18)" }}
          />
        </span>

        {/* Label + chevron — only visible when panel is open */}
        <AnimatePresence>
          {mode !== "pill" && (
            <motion.span
              key="pill-label"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap"
            >
              Before You Build
              <motion.span
                animate={{ rotate: mode === "full" ? 180 : 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="opacity-50"
              >
                <ChevronDown size={11} strokeWidth={2.5} />
              </motion.span>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      {/* ── Expandable panel — collapses back up into the dot on exit ── */}
      <AnimatePresence mode="wait">
        {mode !== "pill" && (
          <motion.div
            key={mode === "full" ? "full" : `auto-${tipIdx}`}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            style={{
              transformOrigin: "top left",
              width: "min(380px, calc(100vw - 3rem))",
            }}
            className="mt-2 bg-[#1C1916] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          >
            {mode === "auto" ? (
              <AutoCard
                tip={AUTO_TIPS[tipIdx]}
                onExpand={() => {
                  if (readingTimer.current) clearTimeout(readingTimer.current);
                  if (cycleTimer.current) clearTimeout(cycleTimer.current);
                  setMode("full");
                }}
                onTypingDone={handleTypingDone}
              />
            ) : (
              <FullPanel
                onClose={() => {
                  setMode("pill");
                  queueNextTip(180_000);
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
