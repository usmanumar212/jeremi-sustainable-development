import { useEffect, useState } from "react";
import {
  useAdminGetPageContent,
  getAdminGetPageContentQueryKey,
  getGetPageContentQueryKey,
  useAdminUpsertPageContent,
  useAdminGetSiteSettings,
  getAdminGetSiteSettingsQueryKey,
  getGetSiteSettingsQueryKey,
  useAdminUpdateSiteSettings,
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
  heroHeading: "Development Portfolio",
  heroSub: "An ongoing journal of our structural interventions across the African continent.",
  showMap: true,
};
const DEFAULT_MARQUEE = [
  "Active Development Projects",
  "Mixed-Use Infrastructure",
  "Residential Excellence",
  "Public-Private Partnerships",
  "Feasibility to Completion",
  "Visionary Urban Design",
  "Jeremi DCL Portfolio",
];

interface MRow { id: string; text: string }
let rid = 0;
const mkId = () => `m${++rid}`;

export default function ProjectsEditor() {
  const { data: page, isLoading } = useAdminGetPageContent("projects", { query: { queryKey: getAdminGetPageContentQueryKey("projects") } });
  const { data: settings, isLoading: settingsLoading } = useAdminGetSiteSettings({ query: { queryKey: getAdminGetSiteSettingsQueryKey() } });
  const upsert = useAdminUpsertPageContent();
  const updateSettings = useAdminUpdateSiteSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(DEFAULTS);
  const [marquee, setMarquee] = useState<MRow[]>([]);

  useEffect(() => { if (page) setForm({ ...DEFAULTS, ...(page.content as Partial<typeof DEFAULTS>) }); }, [page]);
  useEffect(() => {
    if (settings) {
      const list = settings.projectsMarqueeMessages.length ? settings.projectsMarqueeMessages : DEFAULT_MARQUEE;
      setMarquee(list.map((text) => ({ id: mkId(), text })));
    }
  }, [settings]);

  const set = <K extends keyof typeof DEFAULTS>(k: K, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async () => {
    if (settingsLoading) {
      toast({ title: "Still loading, try again in a second" });
      return;
    }
    try {
      await upsert.mutateAsync({ key: "projects", data: { content: form } });
      const cleaned = marquee.map((r) => r.text.trim()).filter(Boolean);
      await updateSettings.mutateAsync({ data: { projectsMarqueeMessages: cleaned } });
      queryClient.invalidateQueries({ queryKey: getAdminGetPageContentQueryKey("projects") });
      queryClient.invalidateQueries({ queryKey: getGetPageContentQueryKey("projects") });
      queryClient.invalidateQueries({ queryKey: getAdminGetSiteSettingsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetSiteSettingsQueryKey() });
      toast({ title: "Projects page saved" });
    } catch {
      toast({ title: "Save failed", variant: "destructive" });
    }
  };

  if (isLoading) return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;

  const isPending = upsert.isPending || updateSettings.isPending;
  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Projects Page</h2>
            <p className="text-muted-foreground mt-1">Hero copy, section heading and the green marquee strip.</p>
          </div>
          <Button onClick={handleSave} disabled={isPending} className="flex items-center gap-2">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Hero</CardTitle>
            <CardDescription>The animated hover-words ("Development", "Portfolio") only fire when those exact words appear in your heading. Other words show as plain text.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <L label="Heading"><Input value={form.heroHeading} onChange={(e) => set("heroHeading", e.target.value)} /></L>
            <L label="Sub-headline"><Textarea value={form.heroSub} onChange={(e) => set("heroSub", e.target.value)} rows={3} /></L>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Map Visual</CardTitle>
            <CardDescription>The animated construction-materials/map section under the hero. Contents are not editable; you can show or hide the whole section.</CardDescription>
          </CardHeader>
          <CardContent>
            <label className="flex items-center gap-3 text-sm">
              <Switch checked={form.showMap} onCheckedChange={(v) => setForm((f) => ({ ...f, showMap: v }))} /> Show the project map section
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Green Marquee Strip</CardTitle>
            <CardDescription>Scrolling tags at the bottom of the page. Drag to reorder.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <SortableList
              items={marquee}
              onReorder={setMarquee}
              className="space-y-2"
              renderItem={(row) => (
                <div className="flex items-center gap-2 w-full">
                  <Input value={row.text} onChange={(e) => setMarquee((arr) => arr.map((r) => r.id === row.id ? { ...r, text: e.target.value } : r))} placeholder="Tag text" />
                  <Button type="button" variant="ghost" size="icon" onClick={() => setMarquee((arr) => arr.filter((r) => r.id !== row.id))} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            />
            <Button variant="outline" onClick={() => setMarquee((arr) => [...arr, { id: mkId(), text: "" }])} className="w-full">
              <Plus className="h-4 w-4 mr-2" /> Add tag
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
