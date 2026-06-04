import { useEffect, useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Save, Loader2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { FileUploadField } from "@/components/file-upload-field";

type ContentBlock = {
  heading: string;
  body1: string;
  body2: string;
  image: string;
  imageSide: "left" | "right";
};

const DEFAULT_BLOCKS: ContentBlock[] = [
  {
    heading: "Sustainable Construction",
    body1: "The traditional construction industry is one of the heaviest global emitters. We are redefining the paradigm by prioritizing low-carbon materials, advanced structural engineering, and circular lifecycle principles.",
    body2: "From sourcing local timber to implementing passive cooling designs, our structures work with the African climate, not against it.",
    image: "/images/insight-1.png",
    imageSide: "left",
  },
  {
    heading: "Future African Cities",
    body1: "Urbanization in Africa is occurring at an unprecedented rate. Without strategic intervention, this growth leads to congestion and resource strain.",
    body2: "We design mixed-use urban transformations that prioritize walkability, green density, and smart connectivity. We are building micro-cities that breathe.",
    image: "/images/insight-2.png",
    imageSide: "right",
  },
  {
    heading: "Energy & Climate Resilience",
    body1: "True development requires absolute energy independence. We embed renewable energy arrays, micro-grids, and water reclamation systems into the DNA of our projects.",
    body2: "By decoupling from fragile centralized systems, our developments ensure continuity, lower operational costs, and absolute climate resilience.",
    image: "/images/insight-3.png",
    imageSide: "left",
  },
];

const DEFAULTS = {
  heroHeading: "Sustainability & Innovation",
  heroSub: "Charting the course for climate-resilient infrastructure and the future of African cities.",
  showEcosystem: true,
  blocks: DEFAULT_BLOCKS,
};

export default function SustainabilityEditor() {
  const { data: page, isLoading } = useAdminGetPageContent("sustainability", { query: { queryKey: getAdminGetPageContentQueryKey("sustainability") } });
  const upsert = useAdminUpsertPageContent();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(DEFAULTS);
  useEffect(() => { if (page) setForm({ ...DEFAULTS, ...(page.content as Partial<typeof DEFAULTS>) }); }, [page]);

  const set = <K extends keyof typeof DEFAULTS>(k: K, v: typeof DEFAULTS[K]) => setForm((f) => ({ ...f, [k]: v }));

  const updateBlock = (idx: number, patch: Partial<ContentBlock>) =>
    setForm((f) => ({ ...f, blocks: f.blocks.map((b, i) => (i === idx ? { ...b, ...patch } : b)) }));
  const addBlock = () =>
    setForm((f) => ({
      ...f,
      blocks: [
        ...f.blocks,
        { heading: "New Section", body1: "", body2: "", image: "", imageSide: "left" },
      ],
    }));
  const removeBlock = (idx: number) =>
    setForm((f) => ({ ...f, blocks: f.blocks.filter((_, i) => i !== idx) }));
  const moveBlock = (idx: number, dir: -1 | 1) =>
    setForm((f) => {
      const next = [...f.blocks];
      const j = idx + dir;
      if (j < 0 || j >= next.length) return f;
      [next[idx], next[j]] = [next[j], next[idx]];
      return { ...f, blocks: next };
    });

  const handleSave = () => {
    upsert.mutate({ key: "sustainability", data: { content: form } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminGetPageContentQueryKey("sustainability") });
        queryClient.invalidateQueries({ queryKey: getGetPageContentQueryKey("sustainability") });
        toast({ title: "Sustainability page saved" });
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
            <h2 className="text-3xl font-bold tracking-tight">Sustainability Page</h2>
            <p className="text-muted-foreground mt-1">Hero text and focus area cards.</p>
          </div>
          <Button onClick={handleSave} disabled={upsert.isPending} className="flex items-center gap-2">
            {upsert.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hero</CardTitle>
            <CardDescription>The animated hover-words ("Sustainability", "Innovation") only fire when those exact words appear in your heading. Other words show as plain text.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <L label="Heading"><Input value={form.heroHeading} onChange={(e) => set("heroHeading", e.target.value)} /></L>
            <L label="Sub-headline"><Textarea value={form.heroSub} onChange={(e) => set("heroSub", e.target.value)} rows={3} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ecosystem Diagram</CardTitle>
            <CardDescription>The animated ecosystem SVG between the hero and the focus areas. Contents are not editable; you can show or hide the whole section.</CardDescription>
          </CardHeader>
          <CardContent>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={form.showEcosystem} onCheckedChange={(v) => setForm((f) => ({ ...f, showEcosystem: v }))} /> Show the ecosystem diagram
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Content Sections</CardTitle>
            <CardDescription>Image + text blocks shown on the page. Each section has a heading, two paragraphs, an image, and a choice of which side the image sits on. Drag arrows to reorder. These only show when no Focus Areas are published.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {form.blocks.map((block, idx) => (
              <div key={idx} className="border rounded p-4 space-y-3 bg-card">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-muted-foreground">Section {idx + 1}</span>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" onClick={() => moveBlock(idx, -1)} disabled={idx === 0}>↑</Button>
                    <Button variant="ghost" size="sm" onClick={() => moveBlock(idx, 1)} disabled={idx === form.blocks.length - 1}>↓</Button>
                    <Button variant="ghost" size="sm" onClick={() => removeBlock(idx)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <L label="Heading"><Input value={block.heading} onChange={(e) => updateBlock(idx, { heading: e.target.value })} /></L>
                <L label="Paragraph 1"><Textarea rows={3} value={block.body1} onChange={(e) => updateBlock(idx, { body1: e.target.value })} /></L>
                <L label="Paragraph 2"><Textarea rows={3} value={block.body2} onChange={(e) => updateBlock(idx, { body2: e.target.value })} /></L>
                <L label="Image"><FileUploadField value={block.image} onChange={(v) => updateBlock(idx, { image: v })} /></L>
                <label className="flex items-center gap-3 text-sm">
                  <Switch
                    checked={block.imageSide === "right"}
                    onCheckedChange={(v) => updateBlock(idx, { imageSide: v ? "right" : "left" })}
                  />
                  Image on the right (off = left)
                </label>
              </div>
            ))}
            <Button variant="outline" onClick={addBlock} className="w-full">
              <Plus className="h-4 w-4 mr-2" /> Add section
            </Button>
            <p className="text-xs text-muted-foreground">Remember to click <strong>Save</strong> at the top after editing sections.</p>
          </CardContent>
        </Card>

      </div>
    </AdminLayout>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><label className="text-sm font-medium">{label}</label>{children}</div>;
}
