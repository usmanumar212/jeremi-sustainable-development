import { Layout } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SdgBadge, SdgLogo } from "@/components/sdg";
import { renderHeadingWithHovers } from "@/components/editable-heading";
import { Button } from "@/components/ui/button";
import { resolveImage } from "@/lib/utils";
import { Link } from "wouter";
import { ContactPopup } from "@/components/floating-ui";
import { useListPartners, useListCollaborationTypes } from "@workspace/api-client-react";
import { usePageContent } from "@/hooks/use-page-content";
import * as LucideIcons from "lucide-react";
import { Building2, Lightbulb, Settings2, Home } from "lucide-react";

type CollabType = {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  body?: string;
  sdgs?: string[];
};

const defaultCollaborationTypes: CollabType[] = [
  {
    icon: Building2,
    title: "Green City Development Partnerships",
    body: "Working alongside investors, master planners and infrastructure developers to plan and develop genuinely green urban communities, with renewable energy, water systems, productive land use and sustainable mobility integrated from the start.",
    sdgs: ["SDG 11", "SDG 7", "SDG 13"],
  },
  {
    icon: Home,
    title: "Sustainable Real Estate Development",
    body: "Joint development of residential and mixed-use projects with renewable energy integration, passive design and climate resilience as standard features.",
    sdgs: ["SDG 11", "SDG 7"],
  },
  {
    icon: Lightbulb,
    title: "Advisory Engagements",
    body: "Providing sustainability, SDG alignment and ESG strategy to organisations navigating complex development decisions.",
    sdgs: ["SDG 17: Partnerships for the Goals"],
  },
  {
    icon: Settings2,
    title: "Technical Collaboration",
    body: "Working with engineers, planners, energy specialists and architects who bring technical depth to the areas where we need it most.",
  },
];

const PARTNERSHIPS_DEFAULTS = {
  heroEyebrow: "Partnerships & Investment",
  heroHeading: "Partnering for Long-Term Impact",
  heroSub: "Aligned partners, shared vision and practical implementation across Africa.",
  whyEyebrow: "Why Partner With Jeremi",
  whyHeading: "Working With People Who Think Long-Term",
  whyBody1: "The transition to sustainable development in Africa, spanning green cities, clean energy and green infrastructure, is not something any single organisation can deliver alone. It requires collaboration between developers, investors, governments, technical specialists, communities and institutions.\n\nJeremi brings a specific combination to any partnership: deep focus on the areas that matter most for Africa's development future, including green city planning, sustainable real estate and green infrastructure, combined with a practical, long-term approach to project development and implementation.",
  whyBody2: "We work best with partners who are serious about sustainable outcomes, who understand the realities of developing in Nigeria and Africa, and who are building towards the same kind of future.",
  collaborationEyebrow: "How We Can Work Together",
  partnersEyebrow: "Existing Relationships",
  partnersHeading: "Who We're Already Working With",
  partnersBody: "Jeremi works alongside a focused group of technical experts, development institutions and specialist collaborators, including specialists in infrastructure engineering, renewable energy, sustainability consultancy and real estate.\n\nWe are selective. Good partnerships require alignment on objectives, a shared understanding of long-term sustainable development, and mutual respect for the complexity of working in African contexts. We'd rather work with fewer partners well than more partners poorly.",
  ctaHeading: "Initiate a Conversation",
  ctaBody: "We welcome dialogue with partners, institutions and investors aligned with long-term development across Africa.",
};

export default function Partnerships() {
  const { data: partners = [] } = useListPartners();
  const { data: apiCollab = [] } = useListCollaborationTypes();
  const content = usePageContent("partnerships", PARTNERSHIPS_DEFAULTS);
  const displayPartners = partners;
  const collaborationTypes: CollabType[] = apiCollab.length
    ? apiCollab.map((c) => ({
        icon: (LucideIcons[c.icon as keyof typeof LucideIcons] as CollabType["icon"]) ?? Building2,
        title: c.title,
      }))
    : defaultCollaborationTypes;

  return (
    <Layout>
      {/* Hero */}
      <section className="pt-52 pb-24 bg-muted/30" style={{ overflow: "visible" }}>
        <div className="container mx-auto px-6 md:px-12 max-w-4xl text-center" style={{ overflow: "visible" }}>
          <Breadcrumbs />
          <Reveal>
            <span className="inline-block py-1 px-3 border border-primary/20 bg-primary/5 rounded-full text-primary text-xs font-bold tracking-widest uppercase mb-6">
              {content.heroEyebrow}
            </span>
          </Reveal>
          <Reveal delay={100}>
            {/* "Partnering" — green, no slide, 3 images fan LEFT
                "Impact"     — orange, slides right +20px, 2 images LEFT */}
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers(content.heroHeading, [
                {
                  word: "Partnering",
                  bg: "#3DA84A",
                },
                {
                  word: "Impact",
                  bg: "#1F7A3A",
                },
              ])}
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed">
              {content.heroSub}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Section 1: Why Partner */}
      <section className="py-24">
        <div className="container mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <Reveal>
              <span className="text-sm font-bold uppercase tracking-widest text-primary mb-6 block">{content.whyEyebrow}</span>
            </Reveal>
            <Reveal delay={80}>
              {/* "People" — two icons (Users indigo + Handshake amber) spring up */}
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
                {renderHeadingWithHovers(content.whyHeading, [
                  {
                    word: "People",
                    bg: "#6366F1",
                  },
                ])}
              </h2>
            </Reveal>
          </div>
          <div className="space-y-6 text-muted-foreground text-lg leading-relaxed">
            <Reveal delay={100}>
              <div className="space-y-5">
                {content.whyBody1.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>
            <Reveal delay={180}>
              <p>{content.whyBody2}</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 2: Types of Collaboration */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-6 md:px-12">
          <Reveal>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-12">{content.collaborationEyebrow}</h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-14">
            {collaborationTypes.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={(i + 1) * 80} className="group">
                  <div className="mb-5 inline-flex h-14 w-14 items-center justify-center border border-primary/20 bg-primary/5 text-primary transition-all duration-500 group-hover:bg-primary group-active:bg-primary group-hover:text-primary-foreground group-active:text-primary-foreground group-hover:border-primary group-active:border-primary group-hover:-translate-y-1 group-active:-translate-y-1">
                    <Icon className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-xl font-display font-bold leading-tight mb-3">{item.title}</h3>
                  {item.body && (
                    <p className="text-muted-foreground leading-relaxed text-sm mb-4">{item.body}</p>
                  )}
                  {item.sdgs && item.sdgs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <SdgLogo />
                      {item.sdgs.map((sdg) => (
                        <SdgBadge
                          key={sdg}
                          label={sdg}
                          className="inline-block rounded-full border border-[#3DA84A]/30 bg-[#3DA84A]/5 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[#3DA84A] transition-colors hover:bg-[#3DA84A]/15"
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

      {/* Section 3: Existing Relationships */}
      <section className="py-24 bg-background text-foreground">
        <div className="container mx-auto px-6 md:px-12">
          <Reveal>
            <span className="block text-center text-sm font-bold uppercase tracking-widest text-foreground/50 mb-6">{content.partnersEyebrow}</span>
          </Reveal>
          <Reveal delay={100}>
            {/* "Working" — three partner/project images fan left (light bg) */}
            <h2 className="text-3xl md:text-5xl font-display font-bold text-center mb-8" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers(content.partnersHeading, [
                {
                  word: "Working",
                  bg: "#3DA84A",
                },
              ])}
            </h2>
          </Reveal>
          {content.partnersBody && (
            <Reveal delay={150}>
              <div className="max-w-2xl mx-auto text-center mb-16 space-y-4">
                {content.partnersBody.split("\n\n").map((para, i) => (
                  <p key={i} className="text-foreground/70 leading-relaxed">{para}</p>
                ))}
              </div>
            </Reveal>
          )}
          <div className={`grid gap-8 ${displayPartners.length === 2 ? "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto" : "grid-cols-2 md:grid-cols-4"}`}>
            {displayPartners.map((partner, i) => (
              <Reveal key={partner.id} delay={i * 100}>
                <div className="aspect-[3/2] bg-white border border-foreground/10 flex items-center justify-center p-8 text-center hover:scale-[1.02] transition-transform">
                  {partner.logo ? (
                    <img src={resolveImage(partner.logo)} alt={partner.name} className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="font-display font-bold text-foreground/70">{partner.name}</span>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 text-center">
        <div className="container mx-auto px-6 md:px-12 max-w-3xl" style={{ overflow: "visible" }}>
          <Reveal>
            {/* "Conversation" — mixed: one image + one MessageCircle icon spring up-right */}
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
              {renderHeadingWithHovers(content.ctaHeading, [
                {
                  word: "Conversation",
                  bg: "#E8720C",
                },
              ])}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-xl text-muted-foreground mb-12">
              {content.ctaBody}
            </p>
          </Reveal>
          <Reveal delay={180}>
            <Link href="/contact">
              <Button size="lg" className="h-14 px-10 text-base">
                Get in Touch
              </Button>
            </Link>
          </Reveal>
        </div>
      </section>
      <ContactPopup />
    </Layout>
  );
}
