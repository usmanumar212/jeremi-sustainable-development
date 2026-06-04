import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  useAdminGetPageContent,
  getAdminGetPageContentQueryKey,
  getGetPageContentQueryKey,
  useAdminUpsertPageContent,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Save, Loader2, Plus, Trash2, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

type Category = { slug: string; label: string };

const DEFAULT_CATEGORIES: Category[] = [
  { slug: "article", label: "Article" },
  { slug: "visual-essay", label: "Visual Essay" },
  { slug: "project-update", label: "Project Update" },
];

const DEFAULTS = {
  heroEyebrow: "Insights & Intelligence",
  heroHeading: "A Platform for Thought Leadership",
  heroSub: "Articles, visual essays and project updates on sustainable cities, climate-conscious infrastructure and the trajectory of African development.",
  sectionEyebrow: "Recent",
  categories: DEFAULT_CATEGORIES,
};

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

export default function InsightsEditor() {
  const { data: page, isLoading } = useAdminGetPageContent("insights", { query: { queryKey: getAdminGetPageContentQueryKey("insights") } });
  const upsert = useAdminUpsertPageContent();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(DEFAULTS);
  useEffect(() => {
    if (page) {
      const incoming = (page.content as Partial<typeof DEFAULTS>) || {};
      setForm({
        ...DEFAULTS,
        ...incoming,
        categories: Array.isArray(incoming.categories) && incoming.categories.length
          ? incoming.categories
          : DEFAULT_CATEGORIES,
      });
    }
  }, [page]);

  const setText = <K extends "heroEyebrow" | "heroHeading" | "heroSub" | "sectionEyebrow">(k: K, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const updateCategory = (idx: number, patch: Partial<Category>) =>
    setForm((f) => ({
      ...f,
      categories: f.categories.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    }));

  const addCategory = () =>
    setForm((f) => ({ ...f, categories: [...f.categories, { slug: "", label: "" }] }));

  const removeCategory = (idx: number) =>
    setForm((f) => ({ ...f, categories: f.categories.filter((_, i) => i !== idx) }));

  const handleSave = () => {
    const cleaned = form.categories
      .map((c) => ({ slug: slugify(c.slug || c.label), label: c.label.trim() }))
      .filter((c) => c.slug && c.label);
    const seen = new Set<string>();
    const deduped = cleaned.filter((c) => (seen.has(c.slug) ? false : (seen.add(c.slug), true)));
    upsert.mutate({ key: "insights", data: { content: { ...form, categories: deduped } } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminGetPageContentQueryKey("insights") });
        queryClient.invalidateQueries({ queryKey: getGetPageContentQueryKey("insights") });
        toast({ title: "Insights page saved" });
      },
      onError: () => toast({ title: "Save failed", variant: "destructive" }),
    });
  };

  if (isLoading) return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Insights Page</h2>
            <p className="text-muted-foreground mt-1">Hero copy, filter tabs and category list.</p>
          </div>
          <Button onClick={handleSave} disabled={upsert.isPending} className="flex items-center gap-2">
            {upsert.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </Button>
        </div>

        <Card>
          <CardHeader><CardTitle>Hero</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <L label="Eyebrow"><Input value={form.heroEyebrow} onChange={(e) => setText("heroEyebrow", e.target.value)} /></L>
            <L label="Heading"><Input value={form.heroHeading} onChange={(e) => setText("heroHeading", e.target.value)} /></L>
            <L label="Sub-headline"><Textarea value={form.heroSub} onChange={(e) => setText("heroSub", e.target.value)} rows={3} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Recent Section</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <L label='Word before "Perspectives" eyebrow'><Input value={form.sectionEyebrow} onChange={(e) => setText("sectionEyebrow", e.target.value)} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Filter tabs / categories</CardTitle>
            <CardDescription>
              The tabs at the top of the insights page. "All" is always shown first automatically.
              The <strong>slug</strong> is the value saved on each insight — keep slugs stable to avoid breaking existing posts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {form.categories.map((c, idx) => (
              <div key={idx} className="grid grid-cols-[1fr,1fr,auto] gap-2 items-center">
                <Input
                  placeholder="Label (e.g. Article)"
                  value={c.label}
                  onChange={(e) => updateCategory(idx, { label: e.target.value })}
                  onBlur={(e) => {
                    if (!c.slug) updateCategory(idx, { slug: slugify(e.target.value) });
                  }}
                />
                <Input
                  placeholder="slug (e.g. article)"
                  value={c.slug}
                  onChange={(e) => updateCategory(idx, { slug: e.target.value })}
                />
                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => removeCategory(idx)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button variant="outline" onClick={addCategory} className="w-full">
              <Plus className="h-4 w-4 mr-2" /> Add category
            </Button>
            <p className="text-xs text-muted-foreground">
              Don't forget to click <strong>Save</strong> at the top after editing tabs.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Insight articles</CardTitle>
            <CardDescription>
              Add new articles, visual essays, project updates or any other category — edit their content, hero images, publish status and ordering.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/insights" className="flex items-center gap-2">
                <FileText className="h-4 w-4" /> Manage insights →
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-sm font-medium">{label}</label>{children}</div>;
}
