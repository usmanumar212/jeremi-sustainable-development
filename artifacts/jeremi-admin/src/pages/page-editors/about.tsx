import { useEffect, useRef, useState } from "react";
import {
  useAdminGetPageContent,
  getAdminGetPageContentQueryKey,
  getGetPageContentQueryKey,
  useAdminUpsertPageContent,
  useAdminListApproachItems,
  getAdminListApproachItemsQueryKey,
  getListApproachItemsQueryKey,
  useAdminCreateApproachItem,
  useAdminUpdateApproachItem,
  useAdminDeleteApproachItem,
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
import { SortableList } from "@/components/sortable-list";
import { FileUploadField } from "@/components/file-upload-field";

const DEFAULTS = {
  heroEyebrow: "About Jeremi DCL",
  heroSub1: "Jeremi Development Company Limited is a Nigerian sustainable development company focused on green cities, energy transition, agro-industrialisation and the infrastructure Africa will need for the next fifty years.",
  heroSub2: "We exist because development done with intention — sustainably, practically, with a long view — can genuinely change places for the better. That conviction is why we started, and it shapes everything we do.",
  storyEyebrow: "Our Story",
  storyImage: "/images/insight-1.png",
  storyBody1: "Africa is at a turning point.\n\nThe continent is urbanising faster than anywhere else on earth. The demand for energy is growing. Agricultural output is rising, but most of the economic value from that output still leaves Africa as raw material, processed elsewhere. And the climate is shifting in ways that make every development decision more consequential than it was a decade ago.\n\nThere is a version of Africa's development future that responds to all of this well — green cities that are genuinely designed as such, energy systems built around renewables from the start, agro-industrial infrastructure that captures value locally, and communities built to resilience standards that account for climate realities.",
  storyBody2: "There is another version where the continent builds as it always has — fast, reactive, disconnected from energy and climate realities, and locking in problems that will be expensive to fix.\n\nJeremi was established to work towards the first version. Practically, project by project, partnership by partnership.",
  approachEyebrow: "Our Approach",
  esgEyebrow: "ESG & Sustainability",
  esgBody1: "Sustainability at Jeremi is not a reporting framework or a communications exercise. It is the way we design, plan and evaluate every project we work on.",
  esgBody2: "Our work is guided by the UN Sustainable Development Goals — particularly SDG 7 (clean energy), SDG 9 (infrastructure and industrialisation), SDG 11 (sustainable cities), SDG 13 (climate action) and SDG 2 (food systems and agro-industrial development). We don't use those goals as labels. We use them as a practical checklist: is what we are building actually contributing to these outcomes?",
  esgBody3: "We believe sustainable development should be measurable. Not just intentions and frameworks, but real projects that reduce energy dependency, support food systems, strengthen communities and leave places better than they were found.",
  leadershipIntro: "",
  heroHeading: "Building for the Long Term",
  marquee: [
    "Sustainable Development",
    "Urban Transformation",
    "Infrastructure Planning",
    "Climate-Conscious Design",
    "Community Resilience",
    "Long-Term Value",
    "Jeremi DCL — Building Africa",
  ] as string[],
};

export default function AboutEditor() {
  const { data: page, isLoading } = useAdminGetPageContent("about", {
    query: { queryKey: getAdminGetPageContentQueryKey("about") },
  });
  const upsert = useAdminUpsertPageContent();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(DEFAULTS);

  useEffect(() => {
    if (page) {
      const c = page.content as Partial<typeof DEFAULTS>;
      setForm({ ...DEFAULTS, ...c });
    }
  }, [page]);

  const set = <K extends keyof typeof DEFAULTS>(k: K, v: typeof DEFAULTS[K]) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = () => {
    upsert.mutate(
      { key: "about", data: { content: form } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetPageContentQueryKey("about") });
          queryClient.invalidateQueries({ queryKey: getGetPageContentQueryKey("about") });
          toast({ title: "About page saved" });
        },
        onError: () => toast({ title: "Save failed", variant: "destructive" }),
      },
    );
  };

  if (isLoading) return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">About Page</h2>
            <p className="text-muted-foreground mt-1">Edit hero, story and ESG copy. Hover/animation words are preserved by design.</p>
          </div>
          <Button onClick={handleSave} disabled={upsert.isPending} className="flex items-center gap-2">
            {upsert.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </Button>
        </div>

        <Card>
          <CardHeader><CardTitle>Hero</CardTitle><CardDescription>Top of the page.</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <Field label="Eyebrow"><Input value={form.heroEyebrow} onChange={(e) => set("heroEyebrow", e.target.value)} /></Field>
            <Field label="Heading"><Input value={form.heroHeading} onChange={(e) => set("heroHeading", e.target.value)} /></Field>
            <Field label="Sub-headline 1"><Textarea value={form.heroSub1} onChange={(e) => set("heroSub1", e.target.value)} rows={3} /></Field>
            <Field label="Sub-headline 2"><Textarea value={form.heroSub2} onChange={(e) => set("heroSub2", e.target.value)} rows={3} /></Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sliding ticker</CardTitle>
            <CardDescription>The green sliding text bar below the hero. One phrase per line.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={form.marquee.join("\n")}
              onChange={(e) => set("marquee", e.target.value.split("\n"))}
              rows={8}
              placeholder="One phrase per line"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Our Story</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Field label="Eyebrow"><Input value={form.storyEyebrow} onChange={(e) => set("storyEyebrow", e.target.value)} /></Field>
            <Field label="Image"><FileUploadField value={form.storyImage} onChange={(v) => set("storyImage", v)} /></Field>
            <Field label="Paragraph 1"><Textarea value={form.storyBody1} onChange={(e) => set("storyBody1", e.target.value)} rows={4} /></Field>
            <Field label="Paragraph 2"><Textarea value={form.storyBody2} onChange={(e) => set("storyBody2", e.target.value)} rows={4} /></Field>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Our Approach</CardTitle>
            <CardDescription>Eyebrow heading, plus the 4 cards below (managed separately).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Field label="Eyebrow"><Input value={form.approachEyebrow} onChange={(e) => set("approachEyebrow", e.target.value)} /></Field>
          </CardContent>
        </Card>

        <ApproachItemsManager />

        <Card>
          <CardHeader>
            <CardTitle>Leadership intro</CardTitle>
            <CardDescription>Optional short paragraph shown above the leadership grid. Leave blank to hide.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea value={form.leadershipIntro} onChange={(e) => set("leadershipIntro", e.target.value)} rows={3} placeholder="e.g. The team guiding Jeremi DCL's strategy and projects across Africa." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Leadership team members</CardTitle>
            <CardDescription>Add, edit, reorder or remove the team members shown in the leadership grid.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <a href="/admin/team">Manage team members →</a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>ESG &amp; Sustainability</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Field label="Eyebrow"><Input value={form.esgEyebrow} onChange={(e) => set("esgEyebrow", e.target.value)} /></Field>
            <Field label="Paragraph 1"><Textarea value={form.esgBody1} onChange={(e) => set("esgBody1", e.target.value)} rows={3} /></Field>
            <Field label="Paragraph 2"><Textarea value={form.esgBody2} onChange={(e) => set("esgBody2", e.target.value)} rows={3} /></Field>
            <Field label="Paragraph 3"><Textarea value={form.esgBody3} onChange={(e) => set("esgBody3", e.target.value)} rows={3} /></Field>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

const APPROACH_ICONS = ["Building2", "Network", "CloudRain", "TrendingUp", "Leaf", "Factory", "MapPin", "Zap", "Lightbulb"];

function ApproachItemsManager() {
  const { data: items = [], isLoading } = useAdminListApproachItems({ query: { queryKey: getAdminListApproachItemsQueryKey() } });
  const create = useAdminCreateApproachItem();
  const update = useAdminUpdateApproachItem();
  const del = useAdminDeleteApproachItem();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getAdminListApproachItemsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListApproachItemsQueryKey() });
  };

  const [ordered, setOrdered] = useState<typeof items>([]);
  useEffect(() => { setOrdered([...items].sort((a, b) => a.sortOrder - b.sortOrder)); }, [items]);

  const handleAdd = () => {
    create.mutate(
      { data: { title: "New Approach", body: "Description...", icon: "Building2", sortOrder: ordered.length * 10 } },
      { onSuccess: () => { invalidate(); toast({ title: "Added" }); }, onError: () => toast({ title: "Add failed", variant: "destructive" }) },
    );
  };

  const handleField = (id: number, field: string, value: string | boolean) => {
    update.mutate({ id, data: { [field]: value } }, { onSuccess: invalidate });
  };

  const handleDelete = (id: number) => {
    del.mutate({ id }, { onSuccess: () => { invalidate(); toast({ title: "Deleted" }); } });
  };

  const savingRef = useRef(false);
  const handleReorder = (next: typeof ordered) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setOrdered(next);
    Promise.all(next.map((p, idx) => update.mutateAsync({ id: p.id, data: { sortOrder: idx * 10 } })))
      .then(() => toast({ title: "Order saved" }))
      .catch(() => toast({ title: "Reorder failed", variant: "destructive" }))
      .finally(() => { savingRef.current = false; invalidate(); });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Approach Cards</CardTitle>
        <CardDescription>The card grid under "Our Approach". Drag to reorder.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? <div className="py-8 text-center text-muted-foreground">Loading...</div> : (
          <SortableList
            items={ordered}
            onReorder={handleReorder}
            className="space-y-3"
            renderItem={(item) => (
              <div className="border rounded p-3 space-y-2 bg-card">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <select
                    className="border rounded px-2 py-1.5 text-sm bg-background"
                    value={item.icon}
                    onChange={(e) => handleField(item.id, "icon", e.target.value)}
                  >
                    {APPROACH_ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
                  </select>
                  <Input className="md:col-span-2" placeholder="Title" defaultValue={item.title} onBlur={(e) => e.target.value !== item.title && handleField(item.id, "title", e.target.value)} />
                </div>
                <Textarea placeholder="Body" rows={2} defaultValue={item.body} onBlur={(e) => e.target.value !== item.body && handleField(item.id, "body", e.target.value)} />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch checked={item.active} onCheckedChange={(v) => handleField(item.id, "active", v)} /> Active
                  </label>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          />
        )}
        <Button variant="outline" onClick={handleAdd} className="w-full"><Plus className="h-4 w-4 mr-2" /> Add card</Button>
      </CardContent>
    </Card>
  );
}
