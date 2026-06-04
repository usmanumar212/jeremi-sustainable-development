import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { SdgBadge, SdgLogo } from "@/components/sdg";
import {
  motion,
  animate,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  useInView,
  type MotionValue,
  AnimatePresence,
} from "framer-motion";
import { Layout } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { resolveImage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FloatingUI } from "@/components/floating-ui";
import { AnimatedIconStrip } from "@/components/animated-icon-strip";
import { useListProjects, useListInsights, useListPartners } from "@workspace/api-client-react";
import { ArrowRight, Building2, Network, Factory, Leaf, MapPin, TrendingUp, Users, Landmark, Zap, Calendar, Clock, Globe, CheckCircle2 } from "lucide-react";
import { HoverWord } from "@/components/hover-word";
import { renderHeadingWithHovers } from "@/components/editable-heading";

// ──────────────────────────────────────────────────────────────────
// TypewriterText — types the given string character-by-character when
// the element first enters the viewport.
// ──────────────────────────────────────────────────────────────────
function TypewriterText({
  text,
  className = "",
  speed = 50,
  startDelay = 0,
}: {
  text: string;
  className?: string;
  speed?: number;
  startDelay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5% 0px" });
  const [displayed, setDisplayed] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    let i = 0;
    let timer: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) clearInterval(timer);
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [inView, text, speed, startDelay]);

  return (
    <span ref={ref} className={className}>
      {displayed || "\u00A0"}
      {inView && displayed.length > 0 && displayed.length < text.length && (
        <span
          className="inline-block w-0.5 h-[0.85em] bg-current align-middle ml-0.5"
          style={{ animation: "blink 0.8s ease-in-out infinite" }}
        />
      )}
    </span>
  );
}

// ──────────────────────────────────────────────────────────────────
// AfricaHoverWord — interactive "Africa" in the hero heading.
// Appears after the "in " typewriter finishes, then on hover the word
// slides RIGHT and 3 site images spring out to the LEFT of it.
// ──────────────────────────────────────────────────────────────────
// "in " = 3 chars × 45 ms/char + 2370 ms startDelay = 2505 ms before Africa appears
const AFRICA_APPEAR_DELAY = 2505;

function AfricaHoverWord() {
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const t = window.setTimeout(() => setVisible(true), AFRICA_APPEAR_DELAY);
    return () => window.clearTimeout(t);
  }, []);

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(dismissTimer.current);
    setHovered(true);
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setHovered(false);
  };
  const onTap = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    e.preventDefault();
    clearTimeout(dismissTimer.current);
    setHovered((prev) => {
      const next = !prev;
      if (next) dismissTimer.current = setTimeout(() => setHovered(false), 2000);
      return next;
    });
  };

  return (
    <span
      className="inline-block relative"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 0.4s ease",
        overflow: "visible",
      }}
    >
      {/* The word — just appears, no slide; green pill on hover */}
      <span
        className="cursor-pointer"
        style={{
          display: "inline-block",
          backgroundColor: hovered ? "#3DA84A" : "transparent",
          color: hovered ? "#fff" : "inherit",
          padding: hovered ? "0 0.32em" : "0",
          borderRadius: "0.22em",
          transition: "background-color 0.28s ease, color 0.28s ease, padding 0.28s ease",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
        }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerUp={onTap}
      >
        Africa
      </span>
    </span>
  );
}

// ──────────────────────────────────────────────────────────────────
// DevelopmentHoverWord — interactive "Development" in Section 2.
// On hover: word slides LEFT, 3 construction images spring out to
// the RIGHT (into the gap between "Development" and "Beyond").
// ──────────────────────────────────────────────────────────────────
// Construction orange — vivid, recognisable
const DEV_COLOR = "#E8720C";

function DevelopmentHoverWord() {
  const [hovered, setHovered] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const onPointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(dismissTimer.current);
    setHovered(true);
  };
  const onPointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setHovered(false);
  };
  const onTap = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    e.preventDefault();
    clearTimeout(dismissTimer.current);
    setHovered((prev) => {
      const next = !prev;
      if (next) dismissTimer.current = setTimeout(() => setHovered(false), 2000);
      return next;
    });
  };

  return (
    <span
      className="inline-block relative"
      style={{ overflow: "visible" }}
    >
      {/* Word — just appears, no slide; construction colour pill on hover */}
      <span
        className="cursor-pointer"
        style={{
          display: "inline-block",
          backgroundColor: hovered ? DEV_COLOR : "transparent",
          color: hovered ? "#fff" : "inherit",
          padding: hovered ? "0 0.35em" : "0",
          borderRadius: "0.22em",
          transition: "background-color 0.28s ease, color 0.28s ease, padding 0.28s ease",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
        }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerUp={onTap}
      >
        Development
      </span>
    </span>
  );
}

// ──────────────────────────────────────────────────────────────────
// ScrollLitParagraph — each word fades from dim to full opacity as
// the section scrolls past its threshold in the viewport.
// ──────────────────────────────────────────────────────────────────
function ScrollLitParagraph({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "center 0.4"] });
  const [progress, setProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", setProgress);
  const words = text.split(" ");

  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((word, i) => {
        const lit = progress >= i / words.length - 0.05;
        return (
          <span key={i} className="transition-opacity duration-500" style={{ opacity: lit ? 1 : 0.2 }}>
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </p>
  );
}

// Shared inline-video wrapper: forces muted+play on mount so the browser
// never falls back to showing a play button (some browsers ignore the
// `muted` attribute when set declaratively if the source loads late).
// Decorative background video — full HD Lagos skyline on every device.
// On mobile with iOS Low Power Mode enabled the OS may briefly show its
// native play icon (no web API can override that); in every other case
// the video autoplays silently with no controls.
function SilentAutoVideo({
  src,
  className,
}: {
  src: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    const tryPlay = () => v.play().catch(() => {});
    tryPlay();
    v.addEventListener("canplay", tryPlay);
    v.addEventListener("loadedmetadata", tryPlay);
    return () => {
      v.removeEventListener("canplay", tryPlay);
      v.removeEventListener("loadedmetadata", tryPlay);
    };
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      controls={false}
      disablePictureInPicture
      disableRemotePlayback
      data-decorative="true"
      aria-hidden="true"
      tabIndex={-1}
      poster="/videos/hero-poster.jpg"
      className={`pointer-events-none select-none ${className ?? ""}`}
      style={{ WebkitUserSelect: "none", objectFit: "cover" }}
      src={src}
    />
  );
}

const pillars = [
  {
    num: "01",
    eyebrow: "Area One",
    icon: Network,
    title: "Green City Development",
    body: "Planning and developing communities where green systems, clean energy, water management and productive land use are built in from the start, not retrofitted after the fact.",
    sdgs: "SDG 11: Sustainable Cities · SDG 13: Climate Action",
    image: "/images/project-1.png",
  },
  {
    num: "02",
    eyebrow: "Area Two",
    icon: Building2,
    title: "Sustainable Real Estate",
    body: "Homes and mixed-use developments built to be durable, climate-conscious and genuinely liveable, designed for the heat, water availability and energy reality of African cities.",
    sdgs: "SDG 11: Sustainable Cities · SDG 3: Good Health & Wellbeing",
    image: "/images/insight-1.png",
  },
  {
    num: "03",
    eyebrow: "Area Three",
    icon: Leaf,
    title: "Sustainability Advisory",
    body: "Helping organisations think through the sustainability and ESG dimensions of their development work, from strategy to practical implementation.",
    sdgs: "SDG 17: Partnerships for the Goals",
    image: "/images/insight-2.png",
  },
];

const marqueeWords = [
  "Abuja",
  "Lagos",
  "Kano",
  "Port Harcourt",
  "Accra",
  "Nairobi",
  "Kigali",
  "Cape Town",
  "Dakar",
  "Addis Ababa",
];

function ScrollInvertSection() {
  // Magnify-style dark section. Background is transparent — the parent
  // DarkScrollZone provides a smoothly transitioning background color.
  const headRef = useRef<HTMLHeadingElement>(null);
  const headInView = useInView(headRef, { once: true, margin: "-12% 0px" });

  return (
    <section className="relative text-[hsl(40,20%,95%)] overflow-hidden">
      {/* Giant faded numeral as a backdrop element */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-[-2vw] md:right-[2vw] font-display font-bold leading-none select-none text-[35vw] md:text-[28vw] text-white/[0.035]"
      >
        01
      </div>

      <div className="container relative mx-auto px-6 md:px-12 py-32 md:py-48 max-w-6xl">
        {/* Top labels */}
        <Reveal>
          <div className="flex items-start justify-between mb-12 md:mb-20 text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] text-white/40">
            <span>[ Approach · 01 ]</span>
            <span className="hidden md:inline">Three Areas · One Direction</span>
          </div>
        </Reveal>

        {/* Overline */}
        <Reveal from="left">
          <p className="text-xs md:text-sm font-bold uppercase tracking-[0.25em] text-white/50 mb-10 md:mb-14">
            A Different Approach
          </p>
        </Reveal>

        {/* Headline — each line animates individually so they feel like separate beats.
            "Development" and "that earns" slide in from the left; "its place." from the right. */}
        <h2
          ref={headRef}
          className="font-display font-bold leading-[0.95] tracking-tight text-5xl sm:text-6xl md:text-7xl lg:text-8xl"
        >
          <motion.span
            className="block text-white"
            initial={{ opacity: 0, x: -56 }}
            animate={headInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            Development
          </motion.span>
          <motion.span
            className="block text-white/55"
            initial={{ opacity: 0, x: -56 }}
            animate={headInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.13 }}
          >
            that earns
          </motion.span>
          <motion.span
            className="block italic font-medium text-white/25"
            initial={{ opacity: 0, x: 56 }}
            animate={headInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.26 }}
          >
            its place.
          </motion.span>
        </h2>

        {/* Subtitle — slides in from the right for contrast with the left-leaning headline */}
        <Reveal delay={200} from="right">
          <div className="mt-16 md:mt-24 max-w-xl space-y-5 text-base md:text-lg leading-relaxed text-white/55">
            <p>Africa does not need more development. It needs development that is designed for where Africa is going, not where it has been.</p>
            <p>That means green cities that function as green cities, not just developments with a few solar panels and a garden. It means infrastructure that is planned from the foundations up, designed for the long term rather than added as an afterthought when systems fail.</p>
            <p>And it means taking the SDG framework seriously, not as a reporting exercise, but as a set of real goals that development should measurably contribute to.</p>
            <p className="italic text-center text-[#3DA84A] font-medium">We consider how energy, agriculture, mobility, housing, climate resilience and economic activity interact. The developments that work are the ones that treat them as connected.</p>
          </div>
        </Reveal>

        {/* CTA — scale-in so it feels like a moment of arrival */}
        <Reveal delay={350} from="scale">
          <div className="mt-12 md:mt-16">
            <Link href="/about">
              <Button
                variant="outline"
                className="h-12 px-8 bg-transparent border-white/40 text-white hover:bg-white hover:text-black transition-colors"
              >
                Our Company Story
              </Button>
            </Link>
          </div>
        </Reveal>

        {/* Bottom labels */}
        <Reveal delay={400} from="up">
          <div className="mt-24 md:mt-32 flex items-end justify-between text-[10px] md:text-xs font-bold uppercase tracking-[0.25em] text-white/40">
            <span>Approach</span>
            <span className="hidden md:inline">[ Green Cities · Real Estate · Green Infrastructure · Advisory ]</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function VideoShowcase() {
  // Lives inside the DarkScrollZone — transparent background, white text.
  // Inline autoplay video (Linear-style) showcasing latest updates.
  // The video container "rises" into view from below as the user scrolls
  // (Magnify-style): scroll progress drives a translateY + scale + opacity
  // transform so the video gently emerges from the bottom of the section.
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: videoProgress } = useScroll({
    target: videoWrapRef,
    offset: ["start end", "end center"],
  });
  const videoSmooth = useSpring(videoProgress, {
    stiffness: 80,
    damping: 30,
    mass: 0.7,
  });
  const videoY = useTransform(videoSmooth, [0, 1], ["18%", "0%"]);
  const videoScale = useTransform(videoSmooth, [0, 1], [0.88, 1]);
  const videoOpacity = useTransform(videoSmooth, [0, 0.4, 1], [0, 0.7, 1]);
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="container mx-auto px-6 md:px-12 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
          <Reveal from="left">
            <div>
              <p className="text-xs md:text-sm font-bold uppercase tracking-[0.25em] text-white/50 mb-4">
                Latest Updates
              </p>
              <h2 className="font-display font-bold leading-[0.95] tracking-tight text-4xl md:text-5xl lg:text-6xl text-white max-w-2xl">
                A look at what we are building.
              </h2>
            </div>
          </Reveal>
          <Reveal delay={100} from="right">
            <Link href="/projects" className="inline-flex items-center font-bold uppercase tracking-wider text-sm text-white/70 hover:text-white transition-colors">
              See All Projects <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <motion.div
          ref={videoWrapRef}
          style={{ y: videoY, scale: videoScale, opacity: videoOpacity }}
          className="relative rounded-2xl overflow-hidden ring-1 ring-white/10 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] origin-bottom"
        >
          <SilentAutoVideo
            src="/videos/hero.mp4"
            className="w-full h-auto block"
          />
        </motion.div>
      </div>
    </section>
  );
}

function DarkScrollZone() {
  // Wraps the dark sections (Approach + VideoShowcase). The background
  // color smoothly interpolates with scroll. The zone has generous top
  // and bottom padding (~40vh each) which acts as a lead-in / lead-out
  // buffer: the bg starts morphing from white to black well before the
  // dark content appears, and starts morphing back to white well after
  // it ends — so the user never sees a hard seam between sections, just
  // a long, smooth ambient transition. Scroll progress is also smoothed
  // through a spring for a buttery feel.
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  // Responsive spring — light enough that the color tracks scroll closely
  // (no "scroll a lot before anything happens" feel), but still smooth.
  const smoothed = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 25,
    mass: 0.6,
  });
  // Top transition only: hold white, fade to black, then stay black forever.
  // Both top and bottom of the zone meet adjacent sections at a hard line.
  const backgroundColor = useTransform(
    smoothed,
    [0, 0.08, 0.18, 1],
    [
      "hsl(40, 20%, 98%)",
      "hsl(40, 20%, 98%)",
      "hsl(20, 10%, 6%)",
      "hsl(20, 10%, 6%)",
    ],
  );
  return (
    <motion.div
      ref={ref}
      style={{ backgroundColor }}
      className="relative pt-[18vh]"
    >
      <ScrollInvertSection />
      <AnimatedIconStrip />
      <VideoShowcase />
    </motion.div>
  );
}

function Marquee() {
  return (
    <div className="relative overflow-hidden py-12 select-none" aria-hidden="true">
      <div className="flex marquee-track whitespace-nowrap">
        {[...Array(2)].map((_, dupIdx) => (
          <div key={dupIdx} className="flex shrink-0 items-center gap-12 pr-12">
            {marqueeWords.map((word, i) => (
              <span
                key={`${dupIdx}-${i}`}
                className="text-5xl md:text-7xl lg:text-8xl font-display font-bold text-foreground/10 hover:text-foreground/30 transition-colors duration-500"
              >
                {word}
                <span className="mx-12 text-primary/30">•</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  // Track scroll progress through the hero. As the user scrolls down past
  // the hero, the background image drifts downward more slowly than the
  // content above it, producing a parallax depth effect.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Wheel + touch intercept: any scroll attempt while the viewport is inside
  // the hero section jumps immediately to the next section. This prevents
  // slow partial scrolling out of the hero while keeping the parallax alive.
  useEffect(() => {
    let jumping = false;

    const jumpToNext = () => {
      if (jumping || !sectionRef.current) return;
      jumping = true;
      const from = window.scrollY;
      const to = sectionRef.current.offsetTop + sectionRef.current.offsetHeight;
      // Use framer-motion's animate() to drive window.scrollY manually.
      // This fires scroll events on every frame, so useScroll tracks it and
      // the parallax (imageY, contentOpacity) plays in full over the duration.
      animate(from, to, {
        duration: 1.4,
        ease: [0.76, 0, 0.24, 1],
        onUpdate: (v) => window.scrollTo(0, v),
        onComplete: () => { jumping = false; },
      });
    };

    const handleWheel = (e: WheelEvent) => {
      if (!sectionRef.current) return;
      const heroBottom = sectionRef.current.offsetTop + sectionRef.current.offsetHeight;
      if (e.deltaY > 0 && window.scrollY < heroBottom - 60) {
        e.preventDefault();
        jumpToNext();
      }
    };

    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => { touchStartY = e.touches[0].clientY; };
    const handleTouchEnd = (e: TouchEvent) => {
      if (!sectionRef.current) return;
      const heroBottom = sectionRef.current.offsetTop + sectionRef.current.offsetHeight;
      const delta = touchStartY - e.changedTouches[0].clientY;
      if (delta > 8 && window.scrollY < heroBottom - 60) jumpToNext();
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);
  // Background image translates 0 → 22% of its own height as the hero
  // scrolls out of view. The image itself is rendered at 125% height so
  // there's headroom for the movement without exposing empty space.
  // Background moves DOWN (positive y) at a slower rate than the page scrolls
  // UP — the net visual result is the video drifting upward more slowly than
  // the section, creating genuine depth. Range widened to 38% so the effect
  // is clearly visible over the 1.4 s animated jump.
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
  // Content drifts upward faster than the background — reinforces the layers.
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  // Fade out halfway through the scroll so the hero clears before the
  // next section appears.
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[hsl(20,10%,6%)] min-h-screen flex items-center overflow-hidden"
    >
      {/* Layer 0 — solid fallback colour shown before video loads */}
      <div className="absolute inset-0 bg-[hsl(20,10%,6%)] z-0" />

      {/* Layer 1 — parallax video (deepest, slowest) */}
      <motion.div
        aria-hidden="true"
        style={{ y: imageY }}
        className="absolute -top-[12%] left-0 w-full h-[125%] z-[1] will-change-transform"
      >
        <SilentAutoVideo
          src="/videos/hero.mp4"
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Layer 2 — base dim: knocks the video down to a cinematic level */}
      <div className="absolute inset-0 z-[2] bg-black/55" />

      {/* Layer 3 — gradient stack (matches stae-verse-explorer style):
          heavy dark at bottom so text always sits on black,
          moderate dark at top for the nav bar read,
          transparent window in the middle so video 'shows through'. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.10) 28%, rgba(0,0,0,0.10) 56%, rgba(0,0,0,0.75) 82%, rgba(0,0,0,0.92) 100%)",
        }}
      />

      {/* Layer 4 — edge vignette: darkens the horizontal periphery so
          the eye is naturally drawn to the centre of frame. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[4] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)",
        }}
      />
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="container relative z-10 mx-auto px-6 md:px-12 text-center max-w-5xl"
      >
          <Reveal>
            <span className="inline-block py-1 px-3 border border-white/20 bg-white/10 backdrop-blur-md rounded-full text-white text-xs font-bold tracking-widest uppercase mb-6">
              A New Paradigm
            </span>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="text-[2rem] sm:text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white leading-[1.2] md:leading-[1.08] mb-6">
              <span className="block md:whitespace-nowrap">
                <TypewriterText text="Designing the Future" startDelay={300} speed={45} />
              </span>
              <span className="block md:whitespace-nowrap">
                <TypewriterText text="of Sustainable Development" startDelay={1200} speed={45} />
              </span>
              <span className="block md:whitespace-nowrap" style={{ overflow: "visible" }}>
                <TypewriterText text="in " startDelay={2370} speed={45} />
                <AfricaHoverWord />
              </span>
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <div className="max-w-3xl mx-auto mb-10 space-y-4">
              <p className="text-lg md:text-xl text-white/70 leading-relaxed">
                Jeremi Sustainable Development Company is a Nigerian development company focused on green cities, sustainable real estate and the kind of sustainable infrastructure Africa needs in the decades ahead.
              </p>
              <p className="text-lg md:text-xl text-white/70 leading-relaxed">
                Africa's next wave of growth has to be built on different foundations: renewable energy, responsible land use, productive ecosystems and communities designed to last.
              </p>
            </div>
          </Reveal>
          <Reveal delay={300}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/projects">
                <Button size="lg" className="h-14 px-8 text-base bg-white text-black hover:bg-white/90 hover:scale-[1.03] active:scale-[0.97] transition-transform">
                  Explore Our Projects
                </Button>
              </Link>
              <Link href="/partnerships">
                <Button size="lg" variant="outline" className="h-14 px-8 text-base border-white text-white hover:bg-white/10 hover:text-white bg-transparent hover:scale-[1.03] active:scale-[0.97] transition-transform">
                  Partner With Us
                </Button>
              </Link>
            </div>
          </Reveal>
      </motion.div>
    </section>
  );
}

// ──────────────────────────────────────────────────────────────────
// Pinned scroll-storytelling: 4 pillars cycle through a sticky stage
// while the user scrolls. Each pillar has its own photo background,
// numeral, title, body, and icon. A progress bar + step indicator
// hint at progress through the story.
// ──────────────────────────────────────────────────────────────────
function PillarLayer({
  pillar,
  index,
  total,
  progress,
}: {
  pillar: (typeof pillars)[number];
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const inStart = Math.max(0, start - 0.06);
  const inMid = start + 0.04;
  const outMid = end - 0.04;
  const outEnd = Math.min(1, end + 0.06);
  const opacity = useTransform(
    progress,
    [inStart, inMid, outMid, outEnd],
    [index === 0 ? 1 : 0, 1, 1, index === total - 1 ? 1 : 0],
  );
  const y = useTransform(progress, [start, end], ["6%", "-6%"]);
  const scale = useTransform(progress, [start, end], [1.06, 1]);
  const textY = useTransform(progress, [inStart, inMid, outMid, outEnd], [40, 0, 0, -40]);
  const Icon = pillar.icon;
  return (
    <motion.div style={{ opacity }} className="absolute inset-0">
      <motion.div style={{ y, scale }} className="absolute -inset-[5%] will-change-transform">
        <img
          src={pillar.image}
          alt=""
          className="w-full h-full object-cover"
          draggable={false}
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-black/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
      <motion.div
        style={{ y: textY }}
        className="absolute inset-0 flex items-center will-change-transform"
      >
        <div className="container mx-auto px-6 md:px-12 max-w-6xl">
          <div className="max-w-2xl text-white">
            <div className="flex items-center gap-4 mb-6 md:mb-8">
              <span className="text-[#3DA84A] text-[10px] md:text-xs font-bold uppercase tracking-[0.3em]">
                {pillar.eyebrow}
              </span>
              <span className="h-px w-10 md:w-16 bg-[#3DA84A]/60" />
            </div>
            <div className="flex items-end gap-5 md:gap-8 mb-6 md:mb-8">
              <span className="font-display font-bold text-[26vw] md:text-[14rem] leading-[0.78] text-white/15 select-none">
                {pillar.num}
              </span>
              <div className="h-12 w-12 md:h-16 md:w-16 border border-white/30 flex items-center justify-center shrink-0 mb-3 md:mb-6">
                <Icon className="h-5 w-5 md:h-7 md:w-7" strokeWidth={1.4} />
              </div>
            </div>
            <h3 className="font-display font-bold text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight mb-6">
              {pillar.title}
            </h3>
            <p className="text-base md:text-lg text-white/70 leading-relaxed max-w-xl">
              {pillar.body}
            </p>
            <div className="mt-5 md:mt-6 flex flex-wrap items-center gap-2">
              <SdgLogo />
              {pillar.sdgs.split(" · ").map((sdg) => (
                <SdgBadge
                  key={sdg}
                  label={sdg}
                  className="inline-block rounded-full border border-[#3DA84A]/40 bg-[#3DA84A]/10 px-3 py-1 text-[10px] md:text-xs font-bold uppercase tracking-[0.12em] text-[#3DA84A] transition-colors hover:bg-[#3DA84A]/20"
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function PillarsScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const smoothed = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 28,
    mass: 0.55,
  });
  const [activeIdx, setActiveIdx] = useState(0);
  useMotionValueEvent(smoothed, "change", (v) => {
    const next = Math.min(pillars.length - 1, Math.max(0, Math.floor(v * pillars.length)));
    if (next !== activeIdx) setActiveIdx(next);
  });
  const barScaleX = useTransform(smoothed, [0, 1], [0, 1]);

  return (
    <section
      ref={ref}
      className="relative bg-[hsl(20,10%,6%)]"
      style={{ height: `${pillars.length * 100}vh` }}
      aria-label="What we build: pillars of practice"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {pillars.map((p, i) => (
          <PillarLayer
            key={p.num}
            pillar={p}
            index={i}
            total={pillars.length}
            progress={smoothed}
          />
        ))}

        {/* Top label strip */}
        <div className="pointer-events-none absolute top-28 md:top-32 left-6 md:left-12 right-6 md:right-12 z-30 flex items-center justify-between text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-white/55">
          <span>Three Areas, One Direction</span>
          <span className="hidden md:inline">Three Areas · One Direction</span>
        </div>

        {/* Bottom progress + step indicator */}
        <div className="absolute bottom-8 md:bottom-12 left-6 md:left-12 right-6 md:right-12 z-30">
          <div className="flex items-center justify-between mb-3 text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] text-white/50">
            <span className="tabular-nums">
              {String(activeIdx + 1).padStart(2, "0")} / {String(pillars.length).padStart(2, "0")}
            </span>
            <span className="hidden sm:inline">Scroll to advance</span>
            <div className="flex items-center gap-2">
              {pillars.map((_, i) => (
                <span
                  key={i}
                  className={`block h-[2px] transition-all duration-500 ${
                    i <= activeIdx ? "w-8 bg-[#3DA84A]" : "w-4 bg-white/25"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="h-[2px] bg-white/10 relative overflow-hidden">
            <motion.div
              style={{ scaleX: barScaleX, transformOrigin: "left" }}
              className="absolute inset-0 bg-[#3DA84A]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}



// ──────────────────────────────────────────────────────────────────
// Nigeria scroll-build map.
// A ~380vh tall sticky section. As the user scrolls, framer-motion
// drives pathLength (0→1) so the outline traces itself in gold.
// City markers appear in sequence, each with two expanding pulse
// rings for active sites. Dashed network lines appear near the end.
// ──────────────────────────────────────────────────────────────────

// ~60-point Nigeria outline, clockwise from SW corner (Badagry).
// Coordinates derived from real lon/lat:
//   x = (lon - 2.67) * 40   |   y = (13.89 - lat) * 43.7
// Captures the Niger Delta lobe (south-center), the SE point near
// Calabar, the eastern Cameroon mountain border, the Lake Chad
// notch (NE), the long Sahel northern border, and the near-straight
// Benin Republic border on the west. ViewBox 0 0 485 420.
const NIGERIA_PATH =
  // SW corner → southern coast → Niger Delta → SE corner (Calabar)
  "M 3 329 L 29 326 L 47 327 L 61 331 L 73 336 L 85 351 L 97 380 L 105 371 " +
  "L 113 402 L 125 408 L 137 412 L 153 410 L 173 408 L 185 408 L 197 410 L 221 415 " +
  "L 225 404 L 239 391 " +
  // East border (Cameroon mountains) heading north
  "L 246 367 L 261 332 L 275 308 L 285 281 L 301 288 L 313 303 L 333 308 L 341 301 " +
  "L 353 284 L 363 257 L 385 229 L 399 196 L 413 179 L 425 161 L 433 139 L 445 126 " +
  "L 457 114 L 473 104 L 479 80 " +
  // Lake Chad notch (NE)
  "L 461 65 L 457 58 L 461 48 L 475 37 L 461 26 L 447 21 L 433 8 " +
  // Northern Sahel border heading west
  "L 419 26 L 405 31 L 385 34 L 361 25 L 337 21 L 313 24 L 285 41 L 253 36 " +
  "L 229 35 L 193 26 L 172 29 L 145 13 L 113 11 L 73 19 L 52 10 L 33 7 " +
  // NW corner → west border (Benin Republic) heading south back to start
  "L 35 35 L 31 61 L 6 96 L 5 148 L 3 192 L 3 235 L 1 279 Z";

// City positions on the same scale. Each city has its own narrative
// stage that activates as the dot pings in.
const NIGERIA_CITIES = [
  { name: "Lagos",  role: "Coastal HQ",          x: 29,  y: 322, active: true, labelLeft: true,  t: [0.16, 0.20] as [number, number] },
  { name: "Ogun",   role: "Industrial Corridor", x: 27,  y: 294, active: true, labelLeft: false, t: [0.30, 0.34] as [number, number] },
  { name: "Abuja",  role: "Federal Capital",     x: 193, y: 211, active: true, labelLeft: false, t: [0.43, 0.47] as [number, number] },
  { name: "Niger",  role: "Central Heartland",   x: 155, y: 187, active: true, labelLeft: true,  t: [0.56, 0.60] as [number, number] },
  { name: "Jigawa", role: "Northern Frontier",   x: 267, y: 96,  active: true, labelLeft: false, t: [0.69, 0.73] as [number, number] },
];

// 5 narrative stages — intro, one per active city, then the stats outro.
// Each stage's hold window is aligned with its city's ping so the text
// switches in sync with what you see on the map.
// `t` is [fadeInStart, fullyVisible, holdEnd, fadeOutEnd].
const MAP_STAGES: Array<{
  eyebrow: string;
  title: string;
  body: string;
  t: [number, number, number, number];
  stats?: boolean;
}> = [
  {
    eyebrow: "Where We Build",
    title: "Rooted\nin Nigeria.",
    body: "From the Lagos coast to the northern frontier. Five states, one operational corridor, watch it build itself as you scroll.",
    t: [0.00, 0.02, 0.10, 0.13],
  },
  {
    eyebrow: "Lagos · Lagos State",
    title: "Coastal HQ.",
    body: "Our operational base. Active developments along the Lekki coast and Ikoyi corridor: mixed-use towers, urban renewal and waterfront residences.",
    t: [0.13, 0.16, 0.24, 0.27],
  },
  {
    eyebrow: "Ogun · Ogun State",
    title: "Industrial\nCorridor.",
    body: "Nigeria's manufacturing gateway. Sustainable industrial and residential schemes along the Lagos to Ogun growth belt.",
    t: [0.27, 0.30, 0.37, 0.40],
  },
  {
    eyebrow: "Abuja · FCT",
    title: "Federal\nCapital.",
    body: "Developments across the city: the Wumba District master plan, a diplomatic quarter and government-led infrastructure advisory.",
    t: [0.40, 0.43, 0.50, 0.53],
  },
  {
    eyebrow: "Niger · Niger State",
    title: "Central\nHeartland.",
    body: "At the centre of the country. Land, water and power assets anchoring green city development and sustainable real estate.",
    t: [0.53, 0.56, 0.63, 0.66],
  },
  {
    eyebrow: "Jigawa · Jigawa State",
    title: "Northern\nFrontier.",
    body: "Opening up the north. Climate-resilient housing and green infrastructure built for the realities of the Sahel.",
    t: [0.66, 0.69, 0.78, 0.81],
  },
  {
    eyebrow: "The Footprint",
    title: "Five states,\none vision.",
    body: "An integrated network connecting coast, capital and the north, laying the groundwork for Africa's most ambitious urban future.",
    t: [0.81, 0.84, 1.0, 1.0],
    stats: true,
  },
];

function NigeriaScrollMap() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // Path draws from 0 → 1 fairly quickly so the outline is mostly
  // complete by the time the user reaches the northern cities.
  const pathDrawn   = useTransform(scrollYProgress, [0.05, 0.55], [0, 1]);
  const pathOpacity = useTransform(scrollYProgress, [0.02, 0.06], [0, 1]);
  // Subtle fill fades in once most of the outline is drawn.
  const fillOpacity = useTransform(scrollYProgress, [0.50, 0.70], [0, 0.11]);
  // Network lines appear once all 4 active cities are visible.
  const linesOpacity = useTransform(scrollYProgress, [0.74, 0.84], [0, 1]);
  // Overall section fade-in (avoids a hard cut when it enters viewport).
  const sectionOpacity = useTransform(scrollYProgress, [0, 0.03], [0, 1]);

  // City opacities — one hook per city (hooks can't be in loops).
  const c0 = useTransform(scrollYProgress, NIGERIA_CITIES[0].t, [0, 1]);
  const c1 = useTransform(scrollYProgress, NIGERIA_CITIES[1].t, [0, 1]);
  const c2 = useTransform(scrollYProgress, NIGERIA_CITIES[2].t, [0, 1]);
  const c3 = useTransform(scrollYProgress, NIGERIA_CITIES[3].t, [0, 1]);
  const c4 = useTransform(scrollYProgress, NIGERIA_CITIES[4].t, [0, 1]);
  const cityOpacities = [c0, c1, c2, c3, c4];

  // Narrative stage opacities — short non-overlapping cross-fades so each
  // stage holds at full opacity (no permanently dimmed text).
  const s0 = useTransform(scrollYProgress, MAP_STAGES[0].t, [0, 1, 1, 0]);
  const s1 = useTransform(scrollYProgress, MAP_STAGES[1].t, [0, 1, 1, 0]);
  const s2 = useTransform(scrollYProgress, MAP_STAGES[2].t, [0, 1, 1, 0]);
  const s3 = useTransform(scrollYProgress, MAP_STAGES[3].t, [0, 1, 1, 0]);
  const s4 = useTransform(scrollYProgress, MAP_STAGES[4].t, [0, 1, 1, 0]);
  const s5 = useTransform(scrollYProgress, MAP_STAGES[5].t, [0, 1, 1, 0]);
  const s6 = useTransform(scrollYProgress, MAP_STAGES[6].t, [0, 1, 1, 1]);
  const stageOpacities = [s0, s1, s2, s3, s4, s5, s6];

  // ── Convoy bulldozer that drives Lagos → Abuja → Kano along the route,
  //    visually constructing the corridor as you scroll.
  const dozerX = useTransform(
    scrollYProgress,
    [0.10, 0.24, 0.43, 0.56, 0.72],
    [29, 27, 193, 155, 267],
  );
  const dozerY = useTransform(
    scrollYProgress,
    [0.10, 0.24, 0.43, 0.56, 0.72],
    [322, 294, 211, 187, 96],
  );
  const dozerOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.12, 0.78, 0.84],
    [0, 1, 1, 0],
  );

  // ── Tower-crane "rise" per active city — masts grow from the ground up
  //    as the city's stage approaches, then sit at full height.
  const lagosCrane  = useTransform(scrollYProgress, [0.13, 0.18], [0, 1]);
  const ogunCrane   = useTransform(scrollYProgress, [0.27, 0.32], [0, 1]);
  const abujaCrane  = useTransform(scrollYProgress, [0.40, 0.45], [0, 1]);
  const nigerCrane  = useTransform(scrollYProgress, [0.53, 0.58], [0, 1]);
  const jigawaCrane = useTransform(scrollYProgress, [0.66, 0.71], [0, 1]);

  return (
    <section
      ref={ref}
      className="relative bg-[hsl(20,10%,6%)]"
      style={{ height: "340vh" }}
    >
      <motion.div
        style={{ opacity: sectionOpacity }}
        className="sticky top-0 h-[100dvh] flex items-center overflow-hidden"
      >
        <div className="container mx-auto px-6 md:px-12 w-full relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-16 items-center">

            {/* ── Left: cross-fading narrative stages ── */}
            <div className="relative h-36 sm:h-44 md:h-auto">
              {MAP_STAGES.map((stage, si) => (
                <motion.div
                  key={si}
                  style={{ opacity: stageOpacities[si] }}
                  className="absolute inset-0 flex flex-col justify-center"
                >
                  <span className="block text-[11px] font-bold uppercase tracking-[0.3em] text-[#3DA84A] mb-4">
                    {stage.eyebrow}
                  </span>
                  <h2
                    className="font-display font-bold text-white leading-[0.95] mb-5"
                    style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", whiteSpace: "pre-line" }}
                  >
                    {stage.title}
                  </h2>
                  <p className="text-white/90 leading-relaxed max-w-sm text-base">
                    {stage.body}
                  </p>
                  {stage.stats && (
                    <div className="mt-8 flex gap-8">
                      {[["5", "States"], ["10+", "Projects"], ["100%", "Active"]].map(([n, l]) => (
                        <div key={l}>
                          <span className="block font-display font-bold text-[#3DA84A] text-4xl leading-none">{n}</span>
                          <span className="text-white/75 text-[10px] uppercase tracking-wider mt-1 block">{l}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* ── Right: SVG Nigeria map ── */}
            <div className="relative flex items-center justify-center">
              <svg
                viewBox="-5 -5 495 430"
                className="w-full max-h-[42vh] sm:max-h-[48vh] md:max-h-[72vh]"
                aria-hidden="true"
                overflow="visible"
              >
                <defs>
                  {/* Blueprint dot grid */}
                  <pattern id="ng-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="1" fill="rgba(61,168,74,0.65)" />
                  </pattern>
                  {/* Construction crosshatch */}
                  <pattern id="ng-blueprint" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 0 20 L 40 20" stroke="rgba(61,168,74,0.22)" strokeWidth="0.6" />
                    <path d="M 20 0 L 20 40" stroke="rgba(61,168,74,0.22)" strokeWidth="0.6" />
                  </pattern>
                  {/* Tight glow for the drawn outline (less diffuse, more visible) */}
                  <filter id="ng-path-glow" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="1.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  {/* Glow for active city skylines */}
                  <filter id="ng-city-glow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Background textures */}
                <rect x="-10" y="-10" width="510" height="450" fill="url(#ng-blueprint)" />
                <rect x="-10" y="-10" width="510" height="450" fill="url(#ng-dots)" />

                {/* Always-on faint country silhouette (gives the shape a constant
                    base presence so the map is visible even before drawing). */}
                <path d={NIGERIA_PATH} fill="#3DA84A" fillOpacity={0.22} stroke="none" />

                {/* Country fill (deepens once outline is mostly drawn) */}
                <motion.path
                  d={NIGERIA_PATH}
                  fill="#1F7A3A"
                  stroke="none"
                  style={{ fillOpacity }}
                />

                {/* ★ The self-drawing outline (brighter & thicker) ★ */}
                <motion.path
                  d={NIGERIA_PATH}
                  fill="none"
                  stroke="#3DA84A"
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#ng-path-glow)"
                  style={{ pathLength: pathDrawn, opacity: pathOpacity }}
                />

                {/* Dashed network lines between cities */}
                <motion.g style={{ opacity: linesOpacity }}>
                  {/* Lagos ↔ Ogun */}
                  <line x1="29" y1="322" x2="27" y2="294"
                    stroke="#1F7A3A" strokeWidth="0.9" strokeDasharray="5 5" strokeOpacity="0.5" />
                  {/* Ogun ↔ Abuja */}
                  <line x1="27" y1="294" x2="193" y2="211"
                    stroke="#1F7A3A" strokeWidth="0.9" strokeDasharray="5 5" strokeOpacity="0.5" />
                  {/* Abuja ↔ Niger */}
                  <line x1="193" y1="211" x2="155" y2="187"
                    stroke="#1F7A3A" strokeWidth="0.9" strokeDasharray="5 5" strokeOpacity="0.5" />
                  {/* Niger ↔ Jigawa */}
                  <line x1="155" y1="187" x2="267" y2="96"
                    stroke="#1F7A3A" strokeWidth="0.9" strokeDasharray="5 5" strokeOpacity="0.5" />
                  {/* Abuja ↔ Jigawa */}
                  <line x1="193" y1="211" x2="267" y2="96"
                    stroke="#1F7A3A" strokeWidth="0.7" strokeDasharray="3 7" strokeOpacity="0.3" />
                  {/* Lagos ↔ Abuja */}
                  <line x1="29" y1="322" x2="193" y2="211"
                    stroke="#1F7A3A" strokeWidth="0.7" strokeDasharray="3 7" strokeOpacity="0.3" />
                </motion.g>

                {/* City markers — mini gold skylines rising from a foundation
                    line. Reinforces the "we are BUILDING Nigeria" metaphor. */}
                {NIGERIA_CITIES.map((city, i) => {
                  const cx = city.x;
                  const cy = city.y;
                  const labelLeft = city.labelLeft ?? cx > 380;
                  const lx = cx + (labelLeft ? -22 : 22);
                  const anchor = labelLeft ? "end" : "start";
                  return (
                    <motion.g key={city.name} style={{ opacity: cityOpacities[i] }}>
                      {/* Pulse rings — only for active cities (the construction
                          "energy"). Centered at the city foundation. */}
                      {city.active && (
                        <>
                          <motion.circle
                            cx={cx} cy={cy} r={8}
                            fill="none" stroke="#3DA84A" strokeWidth="1.5"
                            animate={{ r: [8, 28], opacity: [0.9, 0] }}
                            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
                          />
                          <motion.circle
                            cx={cx} cy={cy} r={5}
                            fill="none" stroke="#3DA84A" strokeWidth="1"
                            animate={{ r: [5, 18], opacity: [0.7, 0] }}
                            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut", delay: 0.8 }}
                          />
                        </>
                      )}

                      {/* Mini skyline — buildings rising from the foundation.
                          For active cities: 4-tower skyline + crane spike.
                          For planning cities: single short tower under scaffold. */}
                      <g filter={city.active ? "url(#ng-city-glow)" : undefined}>
                        {/* Foundation line */}
                        <line
                          x1={cx - 16} y1={cy} x2={cx + 16} y2={cy}
                          stroke="#3DA84A" strokeWidth={city.active ? 1.8 : 1.2}
                          strokeOpacity={city.active ? 1 : 0.55}
                        />
                        {city.active ? (
                          <>
                            {/* 4 towers of varying heights */}
                            <rect x={cx - 12} y={cy - 12} width={4} height={12} fill="#3DA84A" opacity="0.85" />
                            <rect x={cx - 6}  y={cy - 22} width={5} height={22} fill="#3DA84A" />
                            <rect x={cx + 1}  y={cy - 16} width={4} height={16} fill="#3DA84A" opacity="0.9" />
                            <rect x={cx + 7}  y={cy - 9}  width={4} height={9}  fill="#3DA84A" opacity="0.8" />
                            {/* Crane spike + cross-arm on tallest tower */}
                            <line x1={cx - 3.5} y1={cy - 22} x2={cx - 3.5} y2={cy - 30}
                              stroke="#3DA84A" strokeWidth="1" />
                            <line x1={cx - 8} y1={cy - 28} x2={cx + 2} y2={cy - 28}
                              stroke="#3DA84A" strokeWidth="1" />
                            {/* Tiny "antenna" dot at crane tip */}
                            <circle cx={cx - 8} cy={cy - 28} r="1" fill="#3DA84A" />
                          </>
                        ) : (
                          <>
                            {/* Planning-phase: scaffold outline */}
                            <rect x={cx - 4} y={cy - 9} width={8} height={9}
                              fill="none" stroke="#A08055" strokeWidth="1" strokeDasharray="2 2" />
                            <rect x={cx - 4} y={cy - 9} width={8} height={5}
                              fill="#A08055" opacity="0.4" />
                          </>
                        )}
                      </g>

                      {/* City name label */}
                      <text
                        x={lx} y={cy - 6}
                        fill="rgba(255,255,255,0.98)"
                        fontSize="12"
                        fontFamily="'DM Sans', sans-serif"
                        fontWeight="700"
                        textAnchor={anchor}
                      >
                        {city.name}
                      </text>
                      {/* Status badge */}
                      <text
                        x={lx} y={cy + 6}
                        fill={city.active ? "#3DA84A" : "rgba(61,168,74,0.85)"}
                        fontSize="8"
                        fontFamily="'DM Sans', sans-serif"
                        fontWeight="700"
                        letterSpacing="1"
                        textAnchor={anchor}
                      >
                        {city.active ? "● BUILDING" : "▲ PLANNING"}
                      </text>
                    </motion.g>
                  );
                })}

                {/* ── Tower cranes rising at active cities ── */}
                {(
                  [
                    { x: 29,  y: 322, scale: lagosCrane,  flip: false }, // Lagos (label left, jib right)
                    { x: 27,  y: 294, scale: ogunCrane,   flip: true  }, // Ogun (label right, jib left)
                    { x: 193, y: 211, scale: abujaCrane,  flip: true  }, // Abuja
                    { x: 155, y: 187, scale: nigerCrane,  flip: false }, // Niger (label left, jib right)
                    { x: 267, y: 96,  scale: jigawaCrane, flip: true  }, // Jigawa
                  ] as const
                ).map((c, i) => {
                  // jib direction: +1 = jib extends right, -1 = jib extends left
                  const d = c.flip ? -1 : 1;
                  return (
                    <motion.g
                      key={`crane-${i}`}
                      style={{
                        transformOrigin: `${c.x}px ${c.y}px`,
                        transformBox: "fill-box",
                        scaleY: c.scale,
                        opacity: c.scale,
                      }}
                      filter="url(#ng-city-glow)"
                    >
                      {/* Mast */}
                      <line
                        x1={c.x} y1={c.y}
                        x2={c.x} y2={c.y - 46}
                        stroke="#3DA84A" strokeWidth="1.6"
                      />
                      {/* Mast lattice cross-braces */}
                      <line x1={c.x - 2} y1={c.y - 12} x2={c.x + 2} y2={c.y - 18} stroke="#3DA84A" strokeWidth="0.5" opacity="0.7" />
                      <line x1={c.x - 2} y1={c.y - 24} x2={c.x + 2} y2={c.y - 30} stroke="#3DA84A" strokeWidth="0.5" opacity="0.7" />
                      <line x1={c.x - 2} y1={c.y - 36} x2={c.x + 2} y2={c.y - 42} stroke="#3DA84A" strokeWidth="0.5" opacity="0.7" />
                      {/* Operator cab */}
                      <rect x={c.x - 2} y={c.y - 50} width="4" height="4" fill="#3DA84A" />
                      {/* Jib (working arm) */}
                      <line
                        x1={c.x} y1={c.y - 48}
                        x2={c.x + d * 22} y2={c.y - 48}
                        stroke="#3DA84A" strokeWidth="1.3"
                      />
                      {/* Counter-jib (short, opposite side) */}
                      <line
                        x1={c.x} y1={c.y - 48}
                        x2={c.x - d * 8} y2={c.y - 48}
                        stroke="#3DA84A" strokeWidth="1.2"
                      />
                      {/* A-frame above cab */}
                      <line x1={c.x} y1={c.y - 50} x2={c.x + d * 10} y2={c.y - 56} stroke="#3DA84A" strokeWidth="0.8" />
                      <line x1={c.x} y1={c.y - 50} x2={c.x - d * 5}  y2={c.y - 56} stroke="#3DA84A" strokeWidth="0.8" />
                      <line x1={c.x + d * 10} y1={c.y - 56} x2={c.x + d * 18} y2={c.y - 48} stroke="#3DA84A" strokeWidth="0.6" opacity="0.7" />
                      <line x1={c.x - d * 5}  y1={c.y - 56} x2={c.x - d * 8}  y2={c.y - 48} stroke="#3DA84A" strokeWidth="0.6" opacity="0.7" />
                      {/* Hoist cable + hook (animated sway) */}
                      <motion.g
                        animate={{ x: [0, d * 6, 0] }}
                        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: i * 0.7 }}
                      >
                        <line
                          x1={c.x + d * 16} y1={c.y - 48}
                          x2={c.x + d * 16} y2={c.y - 22}
                          stroke="#3DA84A" strokeWidth="0.6" opacity="0.85"
                        />
                        <rect x={c.x + d * 16 - 1.5} y={c.y - 23} width="3" height="2" fill="#3DA84A" />
                      </motion.g>
                    </motion.g>
                  );
                })}

                {/* ── Construction convoy: gold bulldozer drives the corridor
                       Lagos → Abuja → Kano as you scroll, "building" the route. */}
                <motion.g style={{ x: dozerX, y: dozerY, opacity: dozerOpacity }}>
                  {/* Faint route-trail dust behind the dozer */}
                  <motion.circle
                    cx={-14} cy={2} r={5}
                    fill="#3DA84A" opacity={0.18}
                    animate={{ r: [4, 7, 4], opacity: [0.25, 0.05, 0.25] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <motion.circle
                    cx={-22} cy={1} r={3}
                    fill="#3DA84A" opacity={0.12}
                    animate={{ r: [3, 5, 3], opacity: [0.2, 0.03, 0.2] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                  />

                  {/* Bulldozer silhouette (side view, ~26x14, centered on city) */}
                  <g transform="translate(-13, -7)" filter="url(#ng-city-glow)">
                    {/* Tracks */}
                    <rect x="2" y="10" width="22" height="3" rx="1.5" fill="#3DA84A" />
                    {/* Track wheels */}
                    <circle cx="5"  cy="11.5" r="1.4" fill="hsl(20,10%,6%)" stroke="#3DA84A" strokeWidth="0.6" />
                    <circle cx="12" cy="11.5" r="1.4" fill="hsl(20,10%,6%)" stroke="#3DA84A" strokeWidth="0.6" />
                    <circle cx="19" cy="11.5" r="1.4" fill="hsl(20,10%,6%)" stroke="#3DA84A" strokeWidth="0.6" />
                    {/* Main body */}
                    <rect x="5" y="5" width="14" height="5" fill="#3DA84A" />
                    {/* Operator cab */}
                    <rect x="10" y="1" width="6" height="4" fill="#3DA84A" />
                    <line x1="11" y1="2.5" x2="15" y2="2.5" stroke="hsl(20,10%,6%)" strokeWidth="0.8" />
                    {/* Exhaust stack with animated puff */}
                    <rect x="17.5" y="2" width="1.2" height="3" fill="#3DA84A" />
                    <motion.circle
                      cx={18.1} cy={0}
                      r={1.2} fill="#3DA84A" opacity={0.5}
                      animate={{ cy: [0, -4, -8], opacity: [0.6, 0.2, 0], r: [1, 1.8, 2.4] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
                    />
                    {/* Push arms */}
                    <line x1="19" y1="8" x2="24" y2="10" stroke="#3DA84A" strokeWidth="0.8" />
                    {/* Front blade */}
                    <path d="M 23 4 L 26 6 L 26 11 L 23 12 Z" fill="#3DA84A" />
                  </g>
                </motion.g>
              </svg>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

const FEATURED_MOCK = [
  { id: -1, slug: "featured-1", title: "Eko Luxury Residences", location: "Lagos, Nigeria", status: "in-progress", heroImage: null },
  { id: -2, slug: "featured-2", title: "Abuja Tech Hub Campus", location: "Abuja, Nigeria", status: "concept", heroImage: null },
  { id: -3, slug: "featured-3", title: "Kano Industrial Corridor", location: "Kano, Nigeria", status: "feasibility", heroImage: null },
];

const QUIZ_STEPS = [
  {
    q: "What brings you to Jeremi DCL?",
    opts: [
      { id: "a", icon: TrendingUp, title: "Investment", desc: "Seeking development opportunities" },
      { id: "b", icon: Users, title: "Partnership", desc: "Co-develop a major project" },
      { id: "c", icon: Landmark, title: "Municipal", desc: "Representing a public authority" },
      { id: "d", icon: MapPin, title: "Exploring", desc: "Early research and discovery" },
    ],
  },
  {
    q: "Which sector excites you most?",
    opts: [
      { id: "a", icon: Building2, title: "Real Estate", desc: "Residential & mixed-use" },
      { id: "b", icon: Network, title: "Infrastructure", desc: "Roads, utilities & systems" },
      { id: "c", icon: Factory, title: "Industrial", desc: "Logistics & production hubs" },
      { id: "d", icon: Leaf, title: "Sustainability", desc: "Green & renewable projects" },
    ],
  },
  {
    q: "What's your development timeline?",
    opts: [
      { id: "a", icon: Zap, title: "Ready Now", desc: "Prepared to commit immediately" },
      { id: "b", icon: Calendar, title: "6–12 Months", desc: "Planning within the year" },
      { id: "c", icon: Clock, title: "1–3 Years", desc: "Mid-term planning horizon" },
      { id: "d", icon: Globe, title: "Long Range", desc: "Visionary, future-focused" },
    ],
  },
];

type QuizProfile = { title: string; tagline: string; desc: string };

const QUIZ_PROFILES: Record<string, QuizProfile> = {
  a: {
    title: "Strategic Impact Investor",
    tagline: "Capital meets purpose. Africa awaits.",
    desc: "Your investment vision aligns with Jeremi DCL's project pipeline. We're building developments that deliver strong financial returns and lasting community impact across Nigeria.",
  },
  b: {
    title: "Development Co-Creator",
    tagline: "The best projects begin with the right partner.",
    desc: "Joint development with Jeremi DCL means shared expertise, local insight, and a co-creation model that produces landmark projects. Let's map where our strengths align.",
  },
  c: {
    title: "Urban Transformation Leader",
    tagline: "Great cities are built by great decisions.",
    desc: "We work with municipal leaders to turn master plans into living, thriving ecosystems. Jeremi DCL brings the expertise and delivery track record that government partnerships demand.",
  },
  d: {
    title: "Future Builder",
    tagline: "Every landmark began as a question.",
    desc: "Your curiosity is the starting point. Whether mapping investment territory or exploring a new sector, Jeremi DCL's team can guide your journey from exploration to execution.",
  },
};

function InvestorQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const current = QUIZ_STEPS[step];
  const profile = done ? QUIZ_PROFILES[answers[0]] : null;

  const handleNext = () => {
    if (!selected) return;
    const next = [...answers, selected];
    setAnswers(next);
    setSelected(null);
    if (step < QUIZ_STEPS.length - 1) {
      setStep(step + 1);
    } else {
      setDone(true);
    }
  };

  const reset = () => {
    setStep(0);
    setAnswers([]);
    setSelected(null);
    setDone(false);
  };

  return (
    <section className="py-32 relative overflow-hidden" style={{ background: "#1C1916" }}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(31,122,58,0.20) 0%, transparent 70%)" }}
      />
      <div className="container mx-auto px-6 md:px-12 max-w-3xl relative z-10">
        <Reveal>
          <div className="text-center mb-14">
            <span
              className="inline-block text-[10px] font-bold uppercase tracking-[0.4em] px-3.5 py-1.5 rounded-full border mb-5"
              style={{ color: "#3DA84A", borderColor: "#3DA84A40", background: "#1F7A3A18" }}
            >
              Development Profile
            </span>
            {/* "path" — MapPin + Compass icons spring up */}
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4" style={{ overflow: "visible" }}>
              Find your{" "}
              <HoverWord
                bg="#3DA84A"
              >
                path
              </HoverWord>
              {" "}with<br className="hidden md:block" /> Jeremi DCL
            </h2>
            <p className="text-white/50 text-base max-w-md mx-auto">
              Answer three questions. We'll match you with the right conversation.
            </p>
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key={`step-${step}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-center gap-2 mb-8">
                {QUIZ_STEPS.map((_, i) => (
                  <div
                    key={i}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: i === step ? 24 : 6,
                      height: 6,
                      background: i <= step ? "#3DA84A" : "rgba(255,255,255,0.15)",
                    }}
                  />
                ))}
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/40 text-center mb-4">
                Question {step + 1} of {QUIZ_STEPS.length}
              </p>
              <h3 className="text-2xl md:text-3xl font-display font-bold text-white text-center mb-10">
                {current.q}
              </h3>
              <div className="grid grid-cols-2 gap-4 mb-10">
                {current.opts.map(({ id, icon: Icon, title, desc }) => {
                  const isSel = selected === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setSelected(id)}
                      className="group relative text-left p-5 rounded-2xl border transition-all duration-300 outline-none hover:scale-[1.02]"
                      style={{
                        background: isSel
                          ? "linear-gradient(135deg, rgba(31,122,58,0.35) 0%, rgba(15,40,25,0.5) 100%)"
                          : "rgba(255,255,255,0.03)",
                        borderColor: isSel ? "#3DA84A" : "rgba(255,255,255,0.08)",
                        boxShadow: isSel ? "0 0 32px rgba(61,168,74,0.18), inset 0 1px 0 rgba(61,168,74,0.2)" : "none",
                      }}
                    >
                      <div
                        className="size-10 rounded-xl grid place-items-center mb-3 transition-colors duration-300"
                        style={{ background: isSel ? "rgba(61,168,74,0.25)" : "rgba(255,255,255,0.06)" }}
                      >
                        <Icon size={18} color={isSel ? "#3DA84A" : "rgba(255,255,255,0.5)"} strokeWidth={1.8} />
                      </div>
                      <p className="font-bold text-sm text-white mb-1">{title}</p>
                      <p className="text-xs text-white/45 leading-relaxed">{desc}</p>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-center">
                <button
                  onClick={handleNext}
                  disabled={!selected}
                  className="group inline-flex items-center gap-3 font-bold text-sm rounded-full px-8 py-4 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_8px_32px_rgba(61,168,74,0.35)] hover:scale-[1.03] active:scale-[0.97]"
                  style={{
                    background: selected
                      ? "linear-gradient(135deg, #3DA84A 0%, #1F7A3A 100%)"
                      : "rgba(255,255,255,0.08)",
                    color: selected ? "#0B1A10" : "rgba(255,255,255,0.4)",
                  }}
                >
                  {step < QUIZ_STEPS.length - 1 ? "Continue" : "See My Profile"}
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="text-center"
            >
              <div
                className="relative overflow-hidden rounded-3xl p-8 md:p-12 mb-8"
                style={{
                  background: "linear-gradient(135deg, rgba(31,122,58,0.22) 0%, rgba(10,25,15,0.9) 100%)",
                  border: "1px solid rgba(61,168,74,0.3)",
                  boxShadow: "0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(31,122,58,0.12)",
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full pointer-events-none"
                  style={{ background: "radial-gradient(circle, rgba(61,168,74,0.35) 0%, transparent 70%)" }}
                />
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
                  className="relative size-16 rounded-2xl grid place-items-center mx-auto mb-6"
                  style={{ background: "rgba(61,168,74,0.2)", border: "1px solid rgba(61,168,74,0.4)" }}
                >
                  <CheckCircle2 size={28} color="#3DA84A" strokeWidth={1.5} />
                </motion.div>
                <p className="text-xs font-bold uppercase tracking-[0.35em] mb-3" style={{ color: "#3DA84A" }}>
                  Your Profile
                </p>
                <h3 className="text-3xl md:text-4xl font-display font-bold text-white mb-3 leading-tight">
                  {profile?.title}
                </h3>
                <p className="text-lg text-white/55 italic mb-6">{profile?.tagline}</p>
                <p className="text-white/65 text-base leading-relaxed max-w-lg mx-auto mb-8">
                  {profile?.desc}
                </p>
                <div className="flex items-center justify-center gap-8 mb-8 pt-6 border-t border-white/10">
                  {[["5", "Active States"], ["10+", "Projects Pipeline"], ["Pan-African", "Vision"]].map(([n, l]) => (
                    <div key={l} className="text-center">
                      <span className="block font-display font-bold text-2xl text-white leading-none mb-1">{n}</span>
                      <span className="text-white/40 text-[10px] uppercase tracking-wider">{l}</span>
                    </div>
                  ))}
                </div>
                <Link href="/contact">
                  <button
                    className="group inline-flex items-center gap-3 font-bold text-base rounded-full px-8 py-4 transition-all duration-300 hover:shadow-[0_8px_32px_rgba(61,168,74,0.45)] hover:scale-[1.03] active:scale-[0.97]"
                    style={{ background: "linear-gradient(135deg, #3DA84A 0%, #1F7A3A 100%)", color: "#0B1A10" }}
                  >
                    Start the Conversation
                    <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </button>
                </Link>
              </div>
              <button
                onClick={reset}
                className="text-xs text-white/30 hover:text-white/60 transition-colors underline underline-offset-2"
              >
                Retake the assessment
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default function Home() {
  const { data: projects = [] } = useListProjects({ featured: true });
  const { data: insights = [] } = useListInsights({ limit: 3 });
  // Partners hook is reserved for future use
  useListPartners();


  return (
    <Layout>
      {/* Section 1: Hero — full-bleed parallax background image with dark
          overlay behind the headline + CTAs. */}
      <HeroSection />

      {/* Section 2: Intro Panel + Marquee */}
      <section className="min-h-screen flex flex-col justify-center pt-24 md:pt-32 pb-8 bg-background">
        <div className="container mx-auto px-6 md:px-12 max-w-4xl text-center">
          <Reveal from="left">
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
              <span className="block" style={{ overflow: "visible" }}>
                <DevelopmentHoverWord />
              </span>
              <span className="block">
                <TypewriterText text="Beyond Buildings" speed={60} />
              </span>
            </h2>
          </Reveal>
          <div className="space-y-6">
            <ScrollLitParagraph
              text="Most people think of development as putting up buildings. It starts much earlier than that, with soil and food production, with the way a city manages water, with how people will get around in the decades ahead."
              className="text-xl md:text-2xl text-muted-foreground leading-relaxed"
            />
            <ScrollLitParagraph
              text="Jeremi was set up to work on those harder questions. How do you plan a green city that actually functions as one? How do you build real estate that stays liveable as the climate changes? How do you design infrastructure that serves people and places well over the long term?"
              className="text-xl md:text-2xl text-muted-foreground leading-relaxed"
            />
            <ScrollLitParagraph
              text="We work across sustainable real estate and green city development. What holds all of it together is a commitment to building in ways that serve people and places well over the long term and that contribute, practically, to the SDG goals Africa has signed up to."
              className="text-xl md:text-2xl text-muted-foreground leading-relaxed"
            />
          </div>
        </div>
        <Reveal delay={100}>
          <Marquee />
        </Reveal>
      </section>

      {/* Section 3: Pinned scroll-storytelling — 4 pillars cycle through
          a sticky stage as the user scrolls. */}
      <PillarsScrollStory />

      {/* Section 3b: Interactive Nigeria map — outline draws itself as
          the user scrolls; city dots ping in; network lines appear. */}
      <NigeriaScrollMap />

      {/* Section 3c: Green ticker — sits between Nigeria map and Featured Projects */}
      <div className="overflow-hidden bg-[#3DA84A] py-3.5 select-none" aria-hidden="true">
        <div
          className="flex whitespace-nowrap marquee-track"
          style={{ animationDuration: "26s" }}
        >
          {[...Array(2)].map((_, di) => (
            <div key={di} className="flex shrink-0 items-center gap-10 pr-10">
              {[
                "Real Estate Development",
                "Sustainable Infrastructure",
                "Urban Transformation",
                "Industrial Ecosystems",
                "Future-Ready Communities",
                "Nigeria · Africa",
                "Design Tomorrow Today",
              ].map((text, ti) => (
                <span
                  key={`${di}-${ti}`}
                  className="text-sm font-bold uppercase tracking-[0.25em] text-white"
                >
                  {text}
                  <span className="mx-7 text-white/35">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Section 4: Featured Projects */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <Reveal from="left">
              {/* "Projects" — three project images fan up-left */}
              <h2 className="text-3xl md:text-5xl font-display font-bold" style={{ overflow: "visible" }}>
                {renderHeadingWithHovers("Featured Projects", [
                  {
                    word: "Projects",
                    bg: "#E8720C",
                  },
                ])}
              </h2>
            </Reveal>
            <Reveal delay={100} from="right">
              <Link href="/projects" className="inline-flex items-center font-bold uppercase tracking-wider text-sm hover:text-primary transition-colors">
                View All Projects <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...projects, ...FEATURED_MOCK].slice(0, 3).map((project, i) => (
              <Reveal key={project.id} delay={i * 100}>
                <Link href={`/projects/${project.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden mb-6 bg-muted">
                    <img
                      src={resolveImage(project.heroImage) ?? `/images/project-${(i % 3) + 1}.png`}
                      alt={project.title}
                      className="w-full h-full object-cover transition-all duration-[900ms] ease-out scale-100 group-hover:scale-110 group-active:scale-110 saturate-90 group-hover:saturate-125 group-active:saturate-125"
                    />
                    {/* Strong dark veil that fully covers on hover/tap */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/55 group-active:bg-black/55 transition-colors duration-500" />
                    {/* Always-on bottom gradient for legibility of any text underneath the photo */}
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

                    {/* Hover/tap content: large centered "VIEW PROJECT" reveal */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-500">
                      <span className="block text-xs font-bold uppercase tracking-[0.3em] mb-3 translate-y-2 group-hover:translate-y-0 group-active:translate-y-0 transition-transform duration-500">
                        Case Study
                      </span>
                      <span className="flex items-center gap-3 text-2xl md:text-3xl font-display font-bold translate-y-2 group-hover:translate-y-0 group-active:translate-y-0 transition-transform duration-500 delay-75">
                        View Project
                        <ArrowRight className="h-6 w-6 -translate-x-2 group-hover:translate-x-0 group-active:translate-x-0 transition-transform duration-500 delay-150" />
                      </span>
                    </div>

                    {/* Top accent line that draws across on hover */}
                    <div className="absolute top-0 left-0 h-[3px] w-0 bg-primary group-hover:w-full group-active:w-full transition-all duration-700" />
                    {/* Corner brackets reveal on hover for editorial feel */}
                    <div className="pointer-events-none absolute inset-4 border border-white/0 group-hover:border-white/40 group-active:border-white/40 transition-colors duration-500" />
                  </div>
                  <Reveal delay={i * 60 + 80}>
                    <div className="space-y-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{project.status.replace('-', ' ')}</span>
                      <h3 className="text-2xl font-display font-bold group-hover:text-primary group-active:text-primary transition-colors">{project.title}</h3>
                      <p className="text-muted-foreground">{project.location}</p>
                    </div>
                  </Reveal>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Dark scroll zone — bg smoothly fades white→black→white
          as the user scrolls through the Approach + Video Showcase sections. */}
      <DarkScrollZone />

      {/* Section 5c: Green reverse ticker — between video and insights */}
      <div className="overflow-hidden bg-[#3DA84A] py-3.5 select-none" aria-hidden="true">
        <div className="flex whitespace-nowrap marquee-track-reverse" style={{ animationDuration: "26s" }}>
          {[...Array(2)].map((_, di) => (
            <div key={di} className="flex shrink-0 items-center gap-10 pr-10">
              {[
                "Strategic Investment",
                "Sustainable Design",
                "Community Development",
                "Infrastructure Planning",
                "Urban Renewal",
                "Climate-Resilient Growth",
                "Partner With Jeremi DCL",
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

      {/* Section 6: Insights Preview */}
      <section className="py-24 md:py-32 bg-background">
        <div className="container mx-auto px-6 md:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <Reveal from="left">
              {/* "Insights" — two icons (Lightbulb indigo + TrendingUp green) */}
              <h2 className="text-3xl md:text-5xl font-display font-bold" style={{ overflow: "visible" }}>
                {renderHeadingWithHovers("Latest Insights", [
                  {
                    word: "Insights",
                    bg: "#6366F1",
                  },
                ])}
              </h2>
            </Reveal>
            <Reveal delay={100} from="right">
              <Link href="/insights" className="inline-flex items-center font-bold uppercase tracking-wider text-sm hover:text-primary transition-colors">
                Read All Insights <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {(insights.length === 0
              ? [
                  { id: -1, slug: "mock-1", title: "The Future of Sustainable Urban Density", excerpt: "How strategic vertical development and integrated green spaces are redefining the modern African metropolis for the next century of growth.", category: "thought-leadership", heroImage: null },
                  { id: -2, slug: "mock-2", title: "Why Climate-Conscious Cities Win", excerpt: "An exploration of how resilience-led design becomes the long-term competitive advantage of African urban economies.", category: "thought-leadership", heroImage: null },
                  { id: -3, slug: "mock-3", title: "Designing Cities for a Hotter Climate", excerpt: "How heat, water and density are reshaping the way African cities are planned, built and made liveable for the century ahead.", category: "thought-leadership", heroImage: null },
                ]
              : insights.slice(0, 3)
            ).map((insight, i) => (
              <Reveal key={insight.id} delay={i * 100}>
                <Link href={`/insights/${insight.slug}`} className="group block">
                  <div className="relative aspect-[16/9] overflow-hidden mb-6 bg-muted">
                    <img
                      src={resolveImage(insight.heroImage) ?? `/images/insight-${(i % 3) + 1}.png`}
                      alt={insight.title}
                      className="w-full h-full object-cover transition-all duration-[900ms] ease-out scale-100 group-hover:scale-110 group-active:scale-110 saturate-90 group-hover:saturate-125 group-active:saturate-125"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/55 group-active:bg-black/55 transition-colors duration-500" />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity duration-500">
                      <span className="block text-xs font-bold uppercase tracking-[0.3em] mb-3 translate-y-2 group-hover:translate-y-0 group-active:translate-y-0 transition-transform duration-500">
                        Read Article
                      </span>
                      <span className="flex items-center gap-3 text-2xl md:text-3xl font-display font-bold translate-y-2 group-hover:translate-y-0 group-active:translate-y-0 transition-transform duration-500 delay-75">
                        Open Insight
                        <ArrowRight className="h-6 w-6 -translate-x-2 group-hover:translate-x-0 group-active:translate-x-0 transition-transform duration-500 delay-150" />
                      </span>
                    </div>
                    <div className="absolute top-0 left-0 h-[3px] w-0 bg-primary group-hover:w-full group-active:w-full transition-all duration-700" />
                    <div className="pointer-events-none absolute inset-4 border border-white/0 group-hover:border-white/40 group-active:border-white/40 transition-colors duration-500" />
                  </div>
                  <Reveal delay={i * 80 + 60}>
                    <span className="text-xs font-bold uppercase tracking-widest text-primary mb-3 block">{insight.category.replace('-', ' ')}</span>
                    <h3 className="text-2xl font-display font-bold mb-3 group-hover:text-primary transition-colors">{insight.title}</h3>
                    <p className="text-muted-foreground line-clamp-2">{insight.excerpt}</p>
                  </Reveal>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Investor quiz */}
      <InvestorQuiz />

      {/* Section 8: Final CTA */}
      <section className="py-32 bg-primary text-primary-foreground text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/hero.png')] opacity-10 bg-cover bg-center mix-blend-overlay"></div>
        {/* Darkening overlay to soften the brightness of the green */}
        <div aria-hidden="true" className="absolute inset-0 bg-black/50"></div>
        <div className="container relative z-10 mx-auto px-6 md:px-12 max-w-3xl">
          <Reveal>
            {/* "Build" — mixed: two construction/project images + Building2 icon */}
            <h2 className="text-4xl md:text-6xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers("Let's Build What Comes Next", [
                {
                  word: "Build",
                  bg: "#111111",
                },
              ])}
            </h2>
          </Reveal>
          <Reveal delay={150} from="up">
            <p className="text-xl text-primary-foreground/80 mb-12">
              If you are working on sustainable development, green cities or green infrastructure in Africa, we would like to hear from you.
            </p>
          </Reveal>
          <Reveal delay={300} from="scale">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/contact">
                <Button size="lg" className="h-14 px-10 text-base bg-background text-foreground hover:bg-background/90 hover:scale-[1.03] active:scale-[0.97] transition-transform">
                  Contact Us
                </Button>
              </Link>
              <Link href="/partnerships">
                <Button size="lg" variant="outline" className="h-14 px-10 text-base border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground bg-transparent hover:scale-[1.03] active:scale-[0.97] transition-transform">
                  Discuss a Partnership
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Floating UI: right-edge green progress rail, centred scroll hint,
          contact CTA pop-up, and the back-to-top + social cluster. */}
      <FloatingUI />
    </Layout>
  );
}
