import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  useAdminListInsights,
  getAdminListInsightsQueryKey,
  useAdminUpdateInsight,
  useAdminDeleteInsight,
  useGetPageContent,
  getGetPageContentQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SortableList } from "@/components/sortable-list";

type Category = { slug: string; label: string };
const DEFAULT_CATEGORIES: Category[] = [
  { slug: "article", label: "Article" },
  { slug: "visual-essay", label: "Visual Essay" },
  { slug: "project-update", label: "Project Update" },
];

export default function InsightsList() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const { data: items, isLoading } = useAdminListInsights({ query: { queryKey: getAdminListInsightsQueryKey() } });
  const { data: insightsPage } = useGetPageContent("insights", { query: { queryKey: getGetPageContentQueryKey("insights") } });
  const update = useAdminUpdateInsight();
  const del = useAdminDeleteInsight();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const pageCats = (insightsPage?.content as { categories?: Category[] } | undefined)?.categories;
  const categories: Category[] = Array.isArray(pageCats) && pageCats.length ? pageCats : DEFAULT_CATEGORIES;
  const tabs: Category[] = [{ slug: "all", label: "All" }, ...categories];
  const labelFor = (slug: string) =>
    categories.find((c) => c.slug === slug)?.label ?? slug;

  const [ordered, setOrdered] = useState<typeof items>([]);
  useEffect(() => {
    if (items) setOrdered([...items].sort((a, b) => a.sortOrder - b.sortOrder));
  }, [items]);

  const filtered = (ordered ?? [])
    .filter((i) => activeCategory === "all" || i.category === activeCategory)
    .filter((i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
    );

  const countFor = (slug: string) =>
    slug === "all" ? (ordered?.length ?? 0) : (ordered ?? []).filter((i) => i.category === slug).length;

  const togglePublish = (id: number, current: boolean) => {
    update.mutate({ id, data: { published: !current } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListInsightsQueryKey() });
        toast({ title: !current ? "Insight published" : "Insight unpublished" });
      },
      onError: () => toast({ title: "Update failed", variant: "destructive" }),
    });
  };

  const handleDelete = (id: number) => {
    del.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListInsightsQueryKey() });
        toast({ title: "Insight deleted" });
      },
      onError: () => toast({ title: "Delete failed", variant: "destructive" }),
    });
  };

  const savingRef = useRef(false);
  const handleReorder = (next: NonNullable<typeof ordered>) => {
    if (savingRef.current) {
      toast({ title: "Still saving previous order — try again in a moment" });
      return;
    }
    const prev = ordered;
    savingRef.current = true;
    setOrdered(next);
    Promise.all(
      next.map((it, idx) => {
        const newOrder = idx * 10;
        if (it.sortOrder === newOrder) return null;
        return update.mutateAsync({ id: it.id, data: { sortOrder: newOrder } });
      }),
    )
      .then(() => toast({ title: "Order saved" }))
      .catch(() => {
        setOrdered(prev);
        toast({ title: "Reorder failed", variant: "destructive" });
      })
      .finally(() => {
        savingRef.current = false;
        queryClient.invalidateQueries({ queryKey: getAdminListInsightsQueryKey() });
      });
  };

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Insights</h2>
          <Link href="/insights/new">
            <Button className="flex items-center gap-2"><Plus className="w-4 h-4" /> New Insight</Button>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b">
          {tabs.map((tab) => {
            const active = activeCategory === tab.slug;
            return (
              <button
                key={tab.slug}
                onClick={() => setActiveCategory(tab.slug)}
                className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
                <span className="ml-2 text-xs text-muted-foreground">({countFor(tab.slug)})</span>
                {active && <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary" />}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search insights..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="rounded-md border bg-card p-2">
          {isLoading ? (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">No insights found.</div>
          ) : (
            <SortableList
              items={filtered}
              disabled={search.trim().length > 0}
              onReorder={(next) => handleReorder(next as NonNullable<typeof ordered>)}
              className="space-y-1"
              renderItem={(i) => (
                <div className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{i.title}</div>
                    <Badge variant="outline" className="mt-1">{labelFor(i.category)}</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mr-2">
                    <span>Published</span>
                    <Switch checked={i.published} onCheckedChange={() => togglePublish(i.id, i.published)} />
                  </div>
                  <Link href={`/insights/${i.id}`}><Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button></Link>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete "{i.title}"?</AlertDialogTitle>
                        <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(i.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
