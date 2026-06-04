import { Layout } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { ContactPopup } from "@/components/floating-ui";
import { SdgBadge, SdgLogo } from "@/components/sdg";
import { useParams, Link } from "wouter";
import { useGetProject, getGetProjectQueryKey } from "@workspace/api-client-react";
import { resolveImage } from "@/lib/utils";
import { ArrowLeft, Zap } from "lucide-react";

// Per-project metadata that lives outside the DB schema:
// project number, energy descriptor, and SDG data.
const PROJECT_META: Record<string, {
  number: string;
  energy: string;
  projectStatus: string;
  sdgBadges: string[];
  sdgContribution: string;
}> = {
  "suleja-green-city": {
    number: "01",
    energy: "Renewable-integrated from master plan stage",
    projectStatus:
      "Concept stage. Site and feasibility analysis are the next steps. We are open to conversations with investors, development partners and technical specialists who share a long-term view of green development in the Abuja corridor.",
    sdgBadges: ["SDG 7", "SDG 11", "SDG 13"],
    sdgContribution:
      "Suleja Green City directly contributes to SDG 7 (clean energy), SDG 11 (sustainable cities and communities) and SDG 13 (climate action). It is also designed to contribute to SDG 3 (health and wellbeing) through its air quality, green space and walkability design.",
  },
  "sustainable-housing-renovation": {
    number: "02",
    energy: "Solar integration, energy efficiency as standard",
    projectStatus:
      "Active development across multiple sites. We welcome conversations about specific residential opportunities, renovation programmes and partnership opportunities.",
    sdgBadges: ["SDG 7", "SDG 11", "SDG 13"],
    sdgContribution:
      "Sustainable residential development contributes to SDG 7 (clean energy through solar integration), SDG 11 (sustainable communities) and SDG 13 (climate action through energy efficiency and passive design).",
  },
};

// Render a text field that uses newlines as paragraph/bullet separators.
// If lines start with "–" they render as a styled bullet list.
// Otherwise each double-newline-separated block renders as a paragraph.
function RichText({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  const isBulletList = lines.every(l => l.startsWith("–") || l.startsWith("-"));

  if (isBulletList) {
    return (
      <ul className={`space-y-3 ${className}`}>
        {lines.map((l, i) => (
          <li key={i} className="flex gap-3 text-muted-foreground leading-relaxed">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            <span>{l.replace(/^[–-]\s*/, "")}</span>
          </li>
        ))}
      </ul>
    );
  }

  // Paragraph mode: split on blank lines (double \n in original)
  const paras = text.split(/\n\n+/).map(p => p.trim()).filter(Boolean);
  return (
    <div className={`space-y-5 ${className}`}>
      {paras.map((p, i) => (
        <p key={i} className="text-muted-foreground leading-relaxed">
          {p}
        </p>
      ))}
    </div>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();

  const isMock = slug?.startsWith("mock-");

  const { data: project, isLoading } = useGetProject(slug || "", {
    query: {
      enabled: !!slug && !isMock,
      queryKey: getGetProjectQueryKey(slug || ""),
    },
  });

  const displayProject = isMock
    ? {
        title: "Visionary Development",
        location: "Abuja, Nigeria",
        status: "concept",
        projectType: "Residential",
        summary:
          "A visionary development redefining urban living in the heart of Africa.",
        vision:
          "To create a seamless blend of natural environments and high-density living, ensuring minimal ecological impact while maximising human connection.",
        keyFeatures:
          "– Solar integration\n– Water reclamation\n– Smart grid connectivity\n– Cross-laminated timber structures",
        sustainabilityStrategy:
          "Net-zero energy footprint by 2030, localised supply chains for materials, and comprehensive urban greening.",
        heroImage: null,
      }
    : project;

  const meta = slug ? PROJECT_META[slug] : undefined;

  if (isLoading && !isMock) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!displayProject) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center">
          <div>
            <h1 className="text-4xl font-display font-bold mb-4">Project Not Found</h1>
            <Link href="/projects" className="text-primary hover:underline">
              Return to Projects
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <ContactPopup />

      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px] flex items-end pb-24">
        <div className="absolute inset-0 z-0">
          {displayProject.heroImage ? (
            <img
              src={resolveImage(displayProject.heroImage)}
              alt={displayProject.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src="/images/project-1.png"
              alt={displayProject.title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/50 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        </div>

        <div className="container relative z-10 mx-auto px-6 md:px-12">
          <Reveal>
            <Link
              href="/projects"
              className="inline-flex items-center text-white/70 hover:text-white mb-8 text-sm font-bold uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Projects
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-white/80 mb-4">
              {meta && (
                <>
                  <span className="text-white/40">Project {meta.number}</span>
                  <span className="w-1 h-1 rounded-full bg-white/30" />
                </>
              )}
              <span>{displayProject.projectType}</span>
              <span className="w-1 h-1 rounded-full bg-primary" />
              <span className="text-primary capitalize">
                {displayProject.status.replace("-", " ")}
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white mb-4">
              {displayProject.title}
            </h1>
            <p className="text-xl text-white/90">{displayProject.location}</p>
          </Reveal>
        </div>
      </section>

      {/* Main content */}
      <section className="py-24">
        <div className="container mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">

            {/* ── Left sidebar ── */}
            <div className="lg:col-span-4 space-y-10">
              {/* Overview */}
              <Reveal>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground border-b border-border pb-4 mb-6">
                  Project Overview
                </h3>
                <p className="text-lg leading-relaxed font-medium">{displayProject.summary}</p>
              </Reveal>

              {/* Meta fields */}
              {meta && (
                <Reveal delay={50}>
                  <dl className="space-y-5 text-sm">
                    <div>
                      <dt className="font-bold uppercase tracking-widest text-muted-foreground text-[10px] mb-1">Status</dt>
                      <dd className="font-semibold capitalize text-primary">
                        {displayProject.status.replace("-", " ")}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold uppercase tracking-widest text-muted-foreground text-[10px] mb-1">Location</dt>
                      <dd className="font-medium">{displayProject.location}</dd>
                    </div>
                    <div>
                      <dt className="font-bold uppercase tracking-widest text-muted-foreground text-[10px] mb-1 flex items-center gap-1.5">
                        <Zap className="h-3 w-3" /> Energy
                      </dt>
                      <dd className="font-medium">{meta.energy}</dd>
                    </div>
                    {meta.sdgBadges.length > 0 && (
                      <div>
                        <dt className="font-bold uppercase tracking-widest text-muted-foreground text-[10px] mb-3">
                          Aligned SDGs
                        </dt>
                        <dd className="flex flex-wrap items-center gap-2">
                          <SdgLogo />
                          {meta.sdgBadges.map((sdg) => (
                            <SdgBadge
                              key={sdg}
                              label={sdg}
                              className="inline-block rounded-full border border-[#3DA84A]/30 bg-[#3DA84A]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3DA84A] transition-colors hover:bg-[#3DA84A]/15"
                            />
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                </Reveal>
              )}
            </div>

            {/* ── Right main content ── */}
            <div className="lg:col-span-8 space-y-16">

              {displayProject.vision && (
                <Reveal>
                  <h2 className="text-3xl font-display font-bold mb-6">The Development Vision</h2>
                  <RichText text={displayProject.vision} />
                </Reveal>
              )}

              {displayProject.keyFeatures && (
                <Reveal>
                  <h2 className="text-3xl font-display font-bold mb-6">Key Features</h2>
                  <RichText text={displayProject.keyFeatures} />
                </Reveal>
              )}

              {displayProject.sustainabilityStrategy && (
                <Reveal>
                  <h2 className="text-3xl font-display font-bold mb-6">Sustainability Strategy</h2>
                  <div className="bg-muted/50 p-8 border-l-2 border-primary">
                    <RichText text={displayProject.sustainabilityStrategy} />
                  </div>
                </Reveal>
              )}

              {meta?.projectStatus && (
                <Reveal>
                  <h2 className="text-3xl font-display font-bold mb-6">Project Status</h2>
                  <p className="text-muted-foreground leading-relaxed">{meta.projectStatus}</p>
                </Reveal>
              )}

              {meta?.sdgContribution && (
                <Reveal>
                  <h2 className="text-3xl font-display font-bold mb-6">SDG Contribution</h2>
                  <div className="flex flex-wrap items-center gap-2 mb-6">
                    <SdgLogo />
                    {meta.sdgBadges.map((sdg) => (
                      <SdgBadge
                        key={sdg}
                        label={sdg}
                        className="inline-block rounded-full border border-[#3DA84A]/30 bg-[#3DA84A]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3DA84A] transition-colors hover:bg-[#3DA84A]/15"
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{meta.sdgContribution}</p>
                </Reveal>
              )}

              <Reveal>
                <div className="border-t border-border pt-10">
                  <p className="text-sm text-muted-foreground mb-6 font-medium">
                    Interested in this project? We welcome conversations with investors, development
                    partners and technical specialists.
                  </p>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 font-bold uppercase tracking-wider text-sm text-primary hover:opacity-70 transition-opacity"
                  >
                    Get in touch <span>→</span>
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
