import { useState, useEffect } from "react";
import {
  useAdminGetSiteSettings,
  getAdminGetSiteSettingsQueryKey,
  useAdminUpdateSiteSettings,
  getGetSiteSettingsQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plus, Trash2, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { SortableList } from "@/components/sortable-list";

interface Row {
  id: string;
  text: string;
}

let rid = 0;
const mkId = () => `m${++rid}`;

export default function SettingsPage() {
  const { data: settings, isLoading } = useAdminGetSiteSettings({
    query: { queryKey: getAdminGetSiteSettingsQueryKey() },
  });
  const update = useAdminUpdateSiteSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (settings) setRows(settings.carouselMessages.map((text) => ({ id: mkId(), text })));
  }, [settings]);

  const updateRow = (id: string, text: string) =>
    setRows((arr) => arr.map((r) => (r.id === id ? { ...r, text } : r)));
  const removeRow = (id: string) => setRows((arr) => arr.filter((r) => r.id !== id));
  const addRow = () => setRows((arr) => [...arr, { id: mkId(), text: "" }]);

  const handleSave = () => {
    const cleaned = rows.map((r) => r.text.trim()).filter(Boolean);
    update.mutate(
      { data: { carouselMessages: cleaned } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetSiteSettingsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetSiteSettingsQueryKey() });
          toast({ title: "Settings saved" });
          setRows(cleaned.map((text) => ({ id: mkId(), text })));
        },
        onError: () => toast({ title: "Save failed", variant: "destructive" }),
      },
    );
  };

  if (isLoading) {
    return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Site Settings</h2>
            <p className="text-muted-foreground mt-1">Edit site-wide content shown on every page.</p>
          </div>
          <Button onClick={handleSave} disabled={update.isPending} className="flex items-center gap-2">
            {update.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Header Carousel</CardTitle>
            <CardDescription>
              Short messages that rotate in the green band above the site header. Drag the handle to reorder. Keep each line short — the typical width fits ~60 characters.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <SortableList
              items={rows}
              onReorder={setRows}
              className="space-y-2"
              renderItem={(row) => (
                <div className="flex items-center gap-2 w-full">
                  <Input
                    value={row.text}
                    onChange={(e) => updateRow(row.id, e.target.value)}
                    placeholder="Carousel message"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeRow(row.id)}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            />
            <Button variant="outline" onClick={addRow} className="flex items-center gap-2 w-full">
              <Plus className="h-4 w-4" /> Add message
            </Button>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
