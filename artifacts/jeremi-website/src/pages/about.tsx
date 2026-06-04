import { useState, useRef, useEffect, useCallback } from "react";
import { Layout } from "@/components/layout";
import { SdgBadge, SdgLogo } from "@/components/sdg";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Reveal } from "@/components/reveal";
import { HoverWord } from "@/components/hover-word";
import { resolveImage } from "@/lib/utils";
import { useListTeam, useListApproachItems } from "@workspace/api-client-react";
import { usePageContent } from "@/hooks/use-page-content";
import * as LucideIcons from "lucide-react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import {
  Building2, Network, CloudRain, TrendingUp,
} from "lucide-react";

// ─────────────────────────────────────────────
// TypewriterText — types character-by-character when in viewport
// ─────────────────────────────────────────────
type TypewriterProps = {
  text: string;
  className?: string;
  speed?: number;
  startDelay?: number;
};

function TypewriterText({ text, className = "", speed = 55, startDelay = 0 }: TypewriterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5% 0px" });
  const [displayed, setDisplayed] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    let i = 0;
    let timer: ReturnType<typeof setInterval>;
    const t = setTimeout(() => {
      timer = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) clearInterval(timer);
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(t);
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
// Approach items — each has a completely unique hover variation
// ──────────────────────────────────────────────────────────────────
type ApproachItem = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  hoverWord: string;
  hoverCfg: { bg: string; text?: string };
  body: string;
};

const approachItems: ApproachItem[] = [
  {
    icon: Building2,
    title: "Sustainable Urbanism",
    hoverWord: "Urbanism",
    hoverCfg: { bg: "#3DA84A", text: "#fff" },
    body: "Development strategies that prioritise resilience, liveability and long-term environmental performance.",
  },
  {
    icon: Network,
    title: "Infrastructure Integration",
    hoverWord: "Infrastructure",
    hoverCfg: { bg: "#3DA84A", text: "#fff" },
    body: "Considering energy, water, mobility, logistics and utility systems as part of a connected development ecosystem.",
  },
  {
    icon: CloudRain,
    title: "Climate-Conscious Thinking",
    hoverWord: "Climate-Conscious",
    hoverCfg: { bg: "#3DA84A", text: "#fff" },
    body: "Design approaches that respond to environmental realities and future climate challenges.",
  },
  {
    icon: TrendingUp,
    title: "Long-Term Value Creation",
    hoverWord: "Value",
    hoverCfg: { bg: "#3DA84A", text: "#fff" },
    body: "Building projects and systems designed to remain relevant, adaptable and economically productive over time.",
  },
];

function TitleWithHover({
  title,
  hoverWord,
  hoverCfg,
}: {
  title: string;
  hoverWord: string;
  hoverCfg: { bg: string; text?: string };
}) {
  const idx = title.indexOf(hoverWord);
  if (idx === -1) return <>{title}</>;
  const before = title.slice(0, idx);
  const after  = title.slice(idx + hoverWord.length);
  return (
    <>
      {before}
      <HoverWord bg={hoverCfg.bg} text={hoverCfg.text}>
        {hoverWord}
      </HoverWord>
      {after}
    </>
  );
}

// ──────────────────────────────────────────────────────────────────
// About hero — subtle parallax background image
// ──────────────────────────────────────────────────────────────────
function AboutHeroBg() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);

  return (
    <div ref={ref} className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
      <motion.div className="absolute inset-0" style={{ y }}>
        <img
          src="/images/construction-bg.jpg"
          alt=""
          className="w-full h-full object-cover object-top"
          style={{ opacity: 0.22 }}
        />
      </motion.div>
      {/* Fade gradient — strong at bottom, transparent at top */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, transparent 30%, hsl(var(--muted) / 0.3) 70%, hsl(var(--muted) / 0.3) 100%)",
        }}
      />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// Hero heading — per-word colour pill + optional image burst
// ──────────────────────────────────────────────────────────────────
type WordCfg = { bg: string; text: string };

const WORD_CONFIG: Record<string, WordCfg> = {
  Building: { bg: "#3DA84A", text: "#fff" },
  for: { bg: "#F59E0B", text: "#000" },
  the: { bg: "#EF4444", text: "#fff" },
  Long: { bg: "#A855F7", text: "#fff" },
  Term: { bg: "#0EA5E9", text: "#fff" },
};

function InteractiveHeading({ text, className }: { text: string; className?: string }) {
  const isReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const dismissTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const activate = useCallback((i: number) => {
    setActiveIdx(i);
  }, []);

  const deactivate = useCallback(() => {
    setActiveIdx(null);
  }, []);

  const handlePointerEnter = useCallback((e: React.PointerEvent, i: number) => {
    if (e.pointerType !== "mouse") return;
    const t = dismissTimers.current.get(i);
    if (t) clearTimeout(t);
    activate(i);
  }, [activate]);

  const handlePointerLeave = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    deactivate();
  }, [deactivate]);

  const handleTap = useCallback((e: React.PointerEvent, i: number) => {
    if (e.pointerType === "mouse") return;
    e.preventDefault();
    setActiveIdx((prev) => {
      const next = prev === i ? null : i;
      if (next !== null) {
        const existing = dismissTimers.current.get(i);
        if (existing) clearTimeout(existing);
        dismissTimers.current.set(i, setTimeout(() => setActiveIdx(null), 2000));
      }
      return next;
    });
  }, []);

  if (isReduced) return <h2 className={className}>{text}</h2>;
  const words = text.split(" ");
  return (
    <h2 className={`leading-tight ${className ?? ""}`}>
      {words.map((word, i) => {
        const cfg = WORD_CONFIG[word];
        const isActive = activeIdx === i;
        return (
          <span key={i} className="inline-block relative" style={{ overflow: "visible" }}>
            <span
              className="cursor-pointer"
              style={{
                display: "inline-block",
                backgroundColor: isActive && cfg ? cfg.bg : "transparent",
                color: isActive && cfg ? cfg.text : "inherit",
                padding: isActive && cfg ? "0 0.35em" : "0 0.12em",
                borderRadius: "0.22em",
                transition: "background-color 0.28s ease, color 0.28s ease, padding 0.28s ease",
                touchAction: "manipulation",
                WebkitTapHighlightColor: "transparent",
              }}
              onPointerEnter={(e) => handlePointerEnter(e, i)}
              onPointerLeave={handlePointerLeave}
              onPointerUp={(e) => handleTap(e, i)}
            >
              {word}
            </span>
            {i < words.length - 1 && <span className="inline-block w-[0.28em]" aria-hidden />}
          </span>
        );
      })}
    </h2>
  );
}

const ABOUT_DEFAULTS = {
  heroEyebrow: "About Jeremi DCL",
  heroSub1: "Jeremi Sustainable Development Company is a Nigerian sustainable development company focused on green cities, sustainable real estate and the infrastructure Africa will need for the next fifty years.",
  heroSub2: "We exist because development done with intention, sustainably, practically, with a long view, can genuinely change places for the better. That conviction is why we started, and it shapes everything we do.",
  storyEyebrow: "Our Story",
  storyImage: "/images/insight-1.png",
  storyBody1: "Africa is at a turning point.\n\nThe continent is urbanising faster than anywhere else on earth. The demand for energy is growing. And the climate is shifting in ways that make every development decision more consequential than it was a decade ago.\n\nThere is a version of Africa's development future that responds to all of this well: green cities that are genuinely designed as such, energy systems built around renewables from the start, and communities built to resilience standards that account for climate realities.",
  storyBody2: "There is another version where the continent builds as it always has, fast, reactive, disconnected from energy and climate realities, and locking in problems that will be expensive to fix.\n\nJeremi was established to work towards the first version. Practically, project by project, partnership by partnership.",
  approachEyebrow: "Our Approach",
  esgEyebrow: "ESG & Sustainability",
  esgBody1: "Sustainability at Jeremi is not a reporting framework or a communications exercise. It is the way we design, plan and evaluate every project we work on.",
  esgBody2: "Our work is guided by the UN Sustainable Development Goals, particularly SDG 7 (clean energy), SDG 9 (infrastructure and industrialisation), SDG 11 (sustainable cities) and SDG 13 (climate action). We don't use those goals as labels. We use them as a practical checklist: is what we are building actually contributing to these outcomes?",
  esgBody3: "We believe sustainable development should be measurable. Not just intentions and frameworks, but real projects that reduce energy dependency, strengthen communities and leave places better than they were found.",
  leadershipIntro: "",
  heroHeading: "Building for the Long Term",
  marquee: [
    "Sustainable Development",
    "Urban Transformation",
    "Infrastructure Planning",
    "Climate-Conscious Design",
    "Community Resilience",
    "Long-Term Value",
    "Jeremi DCL: Building Africa",
  ] as string[],
};

// Aligned SDGs per approach item — keyed by title (frontend-only, like the hover config)
const APPROACH_SDGS: Record<string, string> = {
  "Green City Thinking": "SDG 11: Sustainable Cities & Communities",
  "Climate-Conscious Development": "SDG 13: Climate Action",
};

const APPROACH_HOVER_BY_WORD: Record<string, ApproachItem["hoverCfg"]> = Object.fromEntries(
  approachItems.map((a) => [a.hoverWord, a.hoverCfg]),
);
const APPROACH_HOVER_WORDS = approachItems.map((a) => a.hoverWord);
function detectHoverWord(title: string): { hoverWord: string; hoverCfg: ApproachItem["hoverCfg"] } {
  for (const w of APPROACH_HOVER_WORDS) {
    if (title.includes(w)) return { hoverWord: w, hoverCfg: APPROACH_HOVER_BY_WORD[w] };
  }
  return { hoverWord: "", hoverCfg: { bg: "#3DA84A", text: "#fff" } };
}

export default function About() {
  const { data: team = [] } = useListTeam();
  const { data: apiApproach = [] } = useListApproachItems();
  const content = usePageContent("about", ABOUT_DEFAULTS);
  const leadership = team;

  const liveApproach: ApproachItem[] = apiApproach.length
    ? apiApproach.map((a) => {
        const Icon = (LucideIcons[a.icon as keyof typeof LucideIcons] as ApproachItem["icon"]) ?? Building2;
        const { hoverWord, hoverCfg } = detectHoverWord(a.title);
        return { icon: Icon, title: a.title, hoverWord, hoverCfg, body: a.body };
      })
    : approachItems;

  return (
    <Layout>
      {/* Section 1: Hero */}
      <section className="relative pt-52 pb-24 bg-muted/30 overflow-hidden" style={{ isolation: "isolate" }}>
        <div className="relative container mx-auto px-6 md:px-12 max-w-4xl text-center" style={{ overflow: "visible" }}>
          <Breadcrumbs />
          <Reveal>
            <span className="inline-block py-1 px-3 border border-primary/20 bg-primary/5 rounded-full text-primary text-xs font-bold tracking-widest uppercase mb-6">
              {content.heroEyebrow}
            </span>
          </Reveal>
          <Reveal delay={120}>
            <InteractiveHeading
              text={content.heroHeading}
              className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-8"
            />
          </Reveal>
          <Reveal delay={200}>
            <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed">
              {content.heroSub1}
            </p>
          </Reveal>
          <Reveal delay={300}>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mt-6">
              {content.heroSub2}
            </p>
          </Reveal>

        </div>
      </section>

      {/* Green ticker — about page specific (full-width, outside container) */}
      <div className="overflow-hidden bg-[#3DA84A] py-3.5 select-none" aria-hidden="true">
        <div className="flex whitespace-nowrap marquee-track-reverse" style={{ animationDuration: "28s" }}>
          {[...Array(2)].map((_, di) => (
            <div key={di} className="flex shrink-0 items-center gap-10 pr-10">
              {(content.marquee.length > 0 ? content.marquee : ABOUT_DEFAULTS.marquee).map((text, ti) => (
                <span key={`${di}-${ti}`} className="text-sm font-bold uppercase tracking-[0.25em] text-white">
                  {text}
                  <span className="mx-7 text-white/35">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Our Story */}
      <section className="py-24">
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div className="aspect-[4/5] bg-muted overflow-hidden">
              <img
                src={resolveImage(content.storyImage)}
                alt="Why Jeremi Was Established"
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-1000"
              />
            </div>
          </Reveal>
          <div className="space-y-8">
            <Reveal delay={100}>
              <span className="text-sm font-bold uppercase tracking-widest text-primary">{content.storyEyebrow}</span>
            </Reveal>
            <Reveal delay={150}>
              {/* "Jeremi" slides right 22px — subtle nudge; 3 images fan LEFT */}
              <h2 className="text-3xl md:text-4xl font-display font-bold" style={{ overflow: "visible" }}>
                Why{" "}
                <HoverWord bg="#3DA84A">
                  Jeremi
                </HoverWord>
                {" "}Was Established
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <div className="space-y-5">
                {content.storyBody1.split("\n\n").map((para, i) => (
                  <p key={i} className="text-muted-foreground leading-relaxed text-lg">
                    {para}
                  </p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={300}>
              <div className="space-y-5">
                {content.storyBody2.split("\n\n").map((para, i) => (
                  <p key={i} className="text-muted-foreground leading-relaxed text-lg">
                    {para}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 3: Our Approach */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-sm font-bold uppercase tracking-widest text-[#3DA84A] mb-12">
              <TypewriterText text={content.approachEyebrow} speed={65} />
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
            {liveApproach.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={(i + 1) * 100} className="group">
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center border border-[#3DA84A]/20 bg-[#3DA84A]/5 text-[#3DA84A] transition-all duration-500 group-hover:bg-[ group-active:bg-[#3DA84A] group-hover:text-white group-active:text-white group-hover:border-[ group-active:border-[#3DA84A] group-hover:-translate-y-1 group-active:-translate-y-1">
                    <Icon className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-2xl font-display font-bold mb-4" style={{ overflow: "visible" }}>
                    <TitleWithHover
                      title={item.title}
                      hoverWord={item.hoverWord}
                      hoverCfg={item.hoverCfg}
                    />
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">{item.body}</p>
                  {APPROACH_SDGS[item.title] && (
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <SdgLogo />
                      {APPROACH_SDGS[item.title].split(" · ").map((sdg) => (
                        <SdgBadge
                          key={sdg}
                          label={sdg}
                          className="inline-block rounded-full border border-[#3DA84A]/30 bg-[#3DA84A]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3DA84A] transition-colors hover:bg-[#3DA84A]/15"
                        />
                      ))}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Leadership */}
      <section className="py-24">
        <div className="container mx-auto px-6 md:px-12">
          <Reveal>
            {/* "Leadership" — no slide, 3 images scattered all quadrants */}
            <h2 className="text-3xl md:text-5xl font-display font-bold text-center mb-24 relative z-10" style={{ overflow: "visible" }}>
              <HoverWord bg="#1C1916" text="#FAF7F2">
                Leadership
              </HoverWord>
            </h2>
          </Reveal>
          {content.leadershipIntro ? (
            <Reveal delay={100}>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto text-center mb-16">
                {content.leadershipIntro}
              </p>
            </Reveal>
          ) : null}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {leadership.map((member, i) => (
              <Reveal key={member.id} delay={i * 100}>
                <div className="space-y-4">
                  <div className="aspect-[3/4] bg-muted mb-6">
                    {member.photo ? (
                      <img src={resolveImage(member.photo)} alt={member.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-secondary/50 text-muted-foreground/30 font-display text-6xl">
                        {member.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-display font-bold">{member.name}</h3>
                  <p className="text-sm font-bold uppercase tracking-widest text-primary">{member.title}</p>
                  <div className="space-y-3">
                    {member.bio.split("\n\n").map((para, bi) => (
                      <p key={bi} className="text-muted-foreground text-sm leading-relaxed">{para}</p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: ESG & Sustainability */}
      <section className="py-24 bg-foreground text-background">
        <div className="container mx-auto px-6 md:px-12 max-w-4xl">
          <Reveal>
            <span className="block text-center text-sm font-bold uppercase tracking-widest text-background/60 mb-6">{content.esgEyebrow}</span>
          </Reveal>
          <Reveal delay={100}>
            {/* "Sustainability" slides left 22px; image top-right, Leaf icon, image bottom-right */}
            <h2 className="text-3xl md:text-5xl font-display font-bold text-center mb-16" style={{ overflow: "visible" }}>
              <HoverWord bg="#3DA84A">
                Sustainability
              </HoverWord>
              {" "}& Responsibility
            </h2>
          </Reveal>
          <div className="border-l-2 border-background/20 pl-8 space-y-6">
            <Reveal delay={150}>
              <p className="text-lg text-background/80 leading-relaxed">
                {content.esgBody1}
              </p>
            </Reveal>
            <Reveal delay={250}>
              <p className="text-lg text-background/80 leading-relaxed">
                {content.esgBody2}
              </p>
            </Reveal>
            <Reveal delay={350}>
              <p className="text-lg text-background/80 leading-relaxed">
                {content.esgBody3}
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </Layout>
  );
}
