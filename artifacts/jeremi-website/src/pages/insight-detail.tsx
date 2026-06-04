import { Layout } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { useParams, Link } from "wouter";
import { useGetInsight, getGetInsightQueryKey } from "@workspace/api-client-react";
import { resolveImage } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";

export default function InsightDetail() {
  const { slug } = useParams<{ slug: string }>();
  
  const isMock = slug?.startsWith("mock-");
  
  const { data: insight, isLoading } = useGetInsight(slug || "", {
    query: { 
      enabled: !!slug && !isMock,
      queryKey: getGetInsightQueryKey(slug || "")
    }
  });

  const displayInsight = isMock ? {
    title: "The Future of Sustainable Urban Density",
    category: "article",
    publishedAt: new Date().toISOString(),
    content: "<p>Urbanization in Africa is occurring at an unprecedented rate. Without strategic intervention, this growth leads to congestion and resource strain. We design mixed-use urban transformations that prioritize walkability, green density, and smart connectivity.</p><p>The traditional construction industry is one of the heaviest global emitters. We are redefining the paradigm by prioritizing low-carbon materials, advanced structural engineering, and circular lifecycle principles. From sourcing local timber to implementing passive cooling designs, our structures work with the African climate, not against it.</p>",
    heroImage: null
  } : insight;

  if (isLoading && !isMock) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!displayInsight) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center">
          <div>
            <h1 className="text-4xl font-display font-bold mb-4">Insight Not Found</h1>
            <Link href="/insights" className="text-primary hover:underline">Return to Insights</Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="pt-32 pb-24">
        <div className="container mx-auto px-6 md:px-12 max-w-4xl">
          <Breadcrumbs />
          <Reveal>
            <Link href="/insights" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-12 text-sm font-bold uppercase tracking-wider transition-colors">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Insights
            </Link>
          </Reveal>
          
          <Reveal delay={100}>
            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-primary mb-6">
              <span>{displayInsight.category.replace('-', ' ')}</span>
              {displayInsight.publishedAt && (
                <>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span className="text-muted-foreground">
                    {new Date(displayInsight.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </>
              )}
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-12 leading-tight">
              {displayInsight.title}
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <div className="aspect-[21/9] bg-muted w-full mb-16 overflow-hidden">
              {displayInsight.heroImage ? (
                <img src={resolveImage(displayInsight.heroImage)} alt={displayInsight.title} className="w-full h-full object-cover" />
              ) : (
                <img src="/images/insight-2.png" alt={displayInsight.title} className="w-full h-full object-cover" />
              )}
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div 
              className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-display prose-headings:font-bold prose-p:text-muted-foreground prose-p:leading-relaxed prose-a:text-primary"
              dangerouslySetInnerHTML={{ __html: displayInsight.content || '' }}
            />
          </Reveal>
        </div>
      </article>
    </Layout>
  );
}
