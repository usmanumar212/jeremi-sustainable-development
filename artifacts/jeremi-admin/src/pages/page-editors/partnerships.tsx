import { useEffect, useRef, useState } from "react";
import {
  useAdminGetPageContent,
  getAdminGetPageContentQueryKey,
  getGetPageContentQueryKey,
  useAdminUpsertPageContent,
  useAdminListCollaborationTypes,
  getAdminListCollaborationTypesQueryKey,
  getListCollaborationTypesQueryKey,
  useAdminCreateCollaborationType,
  useAdminUpdateCollaborationType,
  useAdminDeleteCollaborationType,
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

const DEFAULTS = {
  heroEyebrow: "Partnerships & Investment",
  heroHeading: "Partnering for Long-Term Impact",
  heroSub: "Aligned partners, shared vision and practical implementation across Africa.",
  whyEyebrow: "Why Partner With Jeremi DCL",
  whyHeading: "Aligned for sustainable development across Africa",
  whyBody1: "Jeremi DCL seeks partnerships with organisations, institutions, technical experts and investors aligned with long-term sustainable development and infrastructure transformation across Africa.",
  whyBody2: "Our approach combines local understanding with future-focused development thinking and practical implementation strategy.",
  collaborationEyebrow: "Types of Collaboration",
  partnersEyebrow: "Existing Relationships",
  partnersHeading: "Our Collaborators",
  ctaHeading: "Initiate a Conversation",
  ctaBody: "We welcome dialogue with partners, institutions and investors aligned with long-term development across Africa.",
};

const ICONS = ["Building2", "Network", "Lightbulb", "Settings2", "Leaf", "Factory", "MapPin", "Users"];

export default function PartnershipsEditor() {
  const { data: page, isLoading } = useAdminGetPageContent("partnerships", { query: { queryKey: getAdminGetPageContentQueryKey("partnerships") } });
  const upsert = useAdminUpsertPageContent();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(DEFAULTS);
  useEffect(() => { if (page) setForm({ ...DEFAULTS, ...(page.content as Partial<typeof DEFAULTS>) }); }, [page]);

  const set = <K extends keyof typeof DEFAULTS>(k: K, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = () => {
    upsert.mutate({ key: "partnerships", data: { content: form } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminGetPageContentQueryKey("partnerships") });
        queryClient.invalidateQueries({ queryKey: getGetPageContentQueryKey("partnerships") });
        toast({ title: "Partnerships page saved" });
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
            <h2 className="text-3xl font-bold tracking-tight">Partnerships Page</h2>
            <p className="text-muted-foreground mt-1">Hero, intro copy, collaboration types and CTA.</p>
          </div>
          <Button onClick={handleSave} disabled={upsert.isPending} className="flex items-center gap-2">
            {upsert.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hero</CardTitle>
            <CardDescription>The animated hover-words ("Partnering", "Impact") only fire when those exact words appear in your heading.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <L label="Eyebrow"><Input value={form.heroEyebrow} onChange={(e) => set("heroEyebrow", e.target.value)} /></L>
            <L label="Heading"><Input value={form.heroHeading} onChange={(e) => set("heroHeading", e.target.value)} /></L>
            <L label="Sub-headline"><Textarea value={form.heroSub} onChange={(e) => set("heroSub", e.target.value)} rows={3} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Why Partner</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <L label="Eyebrow"><Input value={form.whyEyebrow} onChange={(e) => set("whyEyebrow", e.target.value)} /></L>
            <L label="Heading"><Input value={form.whyHeading} onChange={(e) => set("whyHeading", e.target.value)} /></L>
            <L label="Paragraph 1"><Textarea value={form.whyBody1} onChange={(e) => set("whyBody1", e.target.value)} rows={3} /></L>
            <L label="Paragraph 2"><Textarea value={form.whyBody2} onChange={(e) => set("whyBody2", e.target.value)} rows={3} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Types of Collaboration</CardTitle>
            <CardDescription>Eyebrow heading and the card grid below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <L label="Eyebrow"><Input value={form.collaborationEyebrow} onChange={(e) => set("collaborationEyebrow", e.target.value)} /></L>
          </CardContent>
        </Card>

        <CollaborationTypesManager />

        <Card>
          <CardHeader>
            <CardTitle>Existing Relationships</CardTitle>
            <CardDescription>Eyebrow and "Our Collaborators" heading shown above the partner logo grid.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <L label="Eyebrow"><Input value={form.partnersEyebrow} onChange={(e) => set("partnersEyebrow", e.target.value)} /></L>
            <L label="Heading"><Input value={form.partnersHeading} onChange={(e) => set("partnersHeading", e.target.value)} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Partner logos</CardTitle>
            <CardDescription>Add, edit, reorder or remove the collaborator logos shown in the grid.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <a href="/admin/partners">Manage partner logos →</a>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>"Initiate a Conversation" CTA</CardTitle>
            <CardDescription>The final section above the footer with a button to the contact page.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <L label="Heading"><Input value={form.ctaHeading} onChange={(e) => set("ctaHeading", e.target.value)} /></L>
            <L label="Body text"><Textarea value={form.ctaBody} onChange={(e) => set("ctaBody", e.target.value)} rows={3} /></L>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );

  function L({ label, children }: { label: string; children: React.ReactNode }) {
    return <div className="space-y-1.5"><label className="text-sm font-medium">{label}</label>{children}</div>;
  }
}

function CollaborationTypesManager() {
  const { data: items = [], isLoading } = useAdminListCollaborationTypes({ query: { queryKey: getAdminListCollaborationTypesQueryKey() } });
  const create = useAdminCreateCollaborationType();
  const update = useAdminUpdateCollaborationType();
  const del = useAdminDeleteCollaborationType();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getAdminListCollaborationTypesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getListCollaborationTypesQueryKey() });
  };

  const [ordered, setOrdered] = useState<typeof items>([]);
  useEffect(() => { setOrdered([...items].sort((a, b) => a.sortOrder - b.sortOrder)); }, [items]);

  const savingRef = useRef(false);
  const handleReorder = (next: typeof ordered) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setOrdered(next);
    Promise.all(next.map((p, idx) => update.mutateAsync({ id: p.id, data: { sortOrder: idx * 10 } })))
      .then(() => toast({ title: "Order saved" }))
      .finally(() => { savingRef.current = false; invalidate(); });
  };

  return (
    <Card>
      <CardHeader><CardTitle>Collaboration Cards</CardTitle><CardDescription>Drag to reorder.</CardDescription></CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? <div className="py-8 text-center text-muted-foreground">Loading...</div> : (
          <SortableList items={ordered} onReorder={handleReorder} className="space-y-3" renderItem={(item) => (
            <div className="border rounded p-3 space-y-2 bg-card">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <select className="border rounded px-2 py-1.5 text-sm bg-background" value={item.icon} onChange={(e) => update.mutate({ id: item.id, data: { icon: e.target.value } }, { onSuccess: invalidate })}>
                  {ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
                </select>
                <Input className="md:col-span-2" defaultValue={item.title} onBlur={(e) => e.target.value !== item.title && update.mutate({ id: item.id, data: { title: e.target.value } }, { onSuccess: invalidate })} />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <Switch checked={item.active} onCheckedChange={(v) => update.mutate({ id: item.id, data: { active: v } }, { onSuccess: invalidate })} /> Active
                </label>
                <Button variant="ghost" size="sm" onClick={() => del.mutate({ id: item.id }, { onSuccess: () => { invalidate(); toast({ title: "Deleted" }); } })} className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )} />
        )}
        <Button variant="outline" onClick={() => create.mutate({ data: { title: "New collaboration", icon: "Building2", sortOrder: ordered.length * 10 } }, { onSuccess: () => { invalidate(); toast({ title: "Added" }); } })} className="w-full">
          <Plus className="h-4 w-4 mr-2" /> Add card
        </Button>
      </CardContent>
    </Card>
  );
}
