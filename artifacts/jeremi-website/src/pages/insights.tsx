import { Layout } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { HoverWord } from "@/components/hover-word";
import { renderHeadingWithHovers } from "@/components/editable-heading";
import { resolveImage } from "@/lib/utils";
import { Link } from "wouter";
import { useListInsights } from "@workspace/api-client-react";
import { usePageContent } from "@/hooks/use-page-content";
import { useState } from "react";
import { motion } from "framer-motion";

type Category = { slug: string; label: string };

const DEFAULT_CATEGORIES: Category[] = [
  { slug: "article", label: "Article" },
  { slug: "visual-essay", label: "Visual Essay" },
  { slug: "project-update", label: "Project Update" },
];

const INSIGHTS_DEFAULTS = {
  heroEyebrow: "Insights & Intelligence",
  heroHeading: "Perspectives on African Development",
  heroSub: "This is where Jeremi shares its thinking on green cities, climate, sustainable infrastructure and the future of development across Africa. These are the questions we work on every day. We think they're worth writing about.",
  sectionEyebrow: "Recent",
  categories: DEFAULT_CATEGORIES,
};

export default function Insights() {
  const [activeCategory, setActiveCategory] = useState("all");
  const { data: insights = [] } = useListInsights();
  const content = usePageContent("insights", INSIGHTS_DEFAULTS);
  const categories: Category[] = Array.isArray(content.categories) && content.categories.length
    ? content.categories
    : DEFAULT_CATEGORIES;
  const tabs: Category[] = [{ slug: "all", label: "All" }, ...categories];
  const labelFor = (slug: string) =>
    categories.find((c) => c.slug === slug)?.label ?? slug.replace(/-/g, " ");

  const filteredInsights = activeCategory === "all"
    ? insights
    : insights.filter((i) => i.category === activeCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-52 pb-24 bg-muted/30" style={{ overflow: "visible" }}>
        <div className="container mx-auto px-6 md:px-12 max-w-4xl" style={{ overflow: "visible" }}>
          <Breadcrumbs />
          <Reveal>
            <span className="inline-block py-1 px-3 border border-primary/20 bg-primary/5 rounded-full text-primary text-xs font-bold tracking-widest uppercase mb-6">
              {content.heroEyebrow}
            </span>
          </Reveal>
          <Reveal delay={100}>
            {/* "Perspectives" — sky blue, 2 icons above
                "African"      — green, slides right +18px, 2 project images LEFT
                "Development"  — dark charcoal, 3 images scattered */}
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers(content.heroHeading, [
                {
                  word: "Perspectives",
                  bg: "#0EA5E9",
                },
                {
                  word: "African",
                  bg: "#3DA84A",
                },
                {
                  word: "Development",
                  bg: "#1C1916",
                  text: "#FAF7F2",
                },
              ])}
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
              {content.heroSub}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Filter */}
      <section className="py-6 border-b border-border sticky top-[120px] md:top-[108px] bg-background/95 backdrop-blur-md z-[40]">
        <div className="container mx-auto px-6 md:px-12 flex gap-8 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.slug}
              onClick={() => setActiveCategory(tab.slug)}
              className={`relative text-sm font-bold uppercase tracking-widest whitespace-nowrap transition-colors pb-2 ${
                activeCategory === tab.slug ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
              {activeCategory === tab.slug && (
                <motion.span
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Insights grid */}
      <section className="py-24">
        <div className="container mx-auto px-6 md:px-12">

          {/* Section label */}
          <Reveal>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-16" style={{ overflow: "visible" }}>
              {content.sectionEyebrow}{" "}
              <HoverWord
                bg="#6366F1"
              >
                Perspectives
              </HoverWord>
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-24">
            {filteredInsights.map((insight, i) => (
              <Reveal key={insight.id} delay={(i % 2) * 100}>
                <Link href={`/insights/${insight.slug}`} className="group block">
                  <div className="aspect-[16/9] overflow-hidden mb-6 bg-muted">
                    {insight.heroImage ? (
                      <img
                        src={resolveImage(insight.heroImage)}
                        alt={insight.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 group-active:scale-105"
                      />
                    ) : (
                      <img
                        src={`/images/insight-${(i % 3) + 1}.png`}
                        alt={insight.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 group-active:scale-105"
                      />
                    )}
                  </div>
                  <Reveal delay={50}>
                    <span className="text-xs font-bold uppercase tracking-widest text-primary mb-3 block">{labelFor(insight.category)}</span>
                  </Reveal>
                  <Reveal delay={100}>
                    <h2 className="text-3xl font-display font-bold mb-4 group-hover:text-primary group-active:text-primary transition-colors">{insight.title}</h2>
                  </Reveal>
                  <Reveal delay={150}>
                    <p className="text-lg text-muted-foreground line-clamp-3">{insight.excerpt}</p>
                  </Reveal>
                </Link>
              </Reveal>
            ))}
          </div>

          {filteredInsights.length === 0 && (
            <div className="text-center py-24 text-muted-foreground">
              No insights published yet in this category. Check back soon.
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
