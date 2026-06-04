import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  useAdminListPartners,
  getAdminListPartnersQueryKey,
  useAdminUpdatePartner,
  useAdminDeletePartner,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Plus, Search, Edit, Trash2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SortableList } from "@/components/sortable-list";

export default function PartnersList() {
  const [search, setSearch] = useState("");
  const { data: items, isLoading } = useAdminListPartners({ query: { queryKey: getAdminListPartnersQueryKey() } });
  const update = useAdminUpdatePartner();
  const del = useAdminDeletePartner();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [ordered, setOrdered] = useState<typeof items>([]);
  useEffect(() => {
    if (items) setOrdered([...items].sort((a, b) => a.sortOrder - b.sortOrder));
  }, [items]);

  const filtered = (ordered ?? []).filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const toggleActive = (id: number, current: boolean) => {
    update.mutate({ id, data: { active: !current } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListPartnersQueryKey() });
        toast({ title: !current ? "Partner activated" : "Partner hidden" });
      },
      onError: () => toast({ title: "Update failed", variant: "destructive" }),
    });
  };

  const handleDelete = (id: number) => {
    del.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListPartnersQueryKey() });
        toast({ title: "Partner deleted" });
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
      next.map((p, idx) => {
        const newOrder = idx * 10;
        if (p.sortOrder === newOrder) return null;
        return update.mutateAsync({ id: p.id, data: { sortOrder: newOrder } });
      }),
    )
      .then(() => toast({ title: "Order saved" }))
      .catch(() => {
        setOrdered(prev);
        toast({ title: "Reorder failed", variant: "destructive" });
      })
      .finally(() => {
        savingRef.current = false;
        queryClient.invalidateQueries({ queryKey: getAdminListPartnersQueryKey() });
      });
  };

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Partners</h2>
          <Link href="/partners/new">
            <Button className="flex items-center gap-2"><Plus className="w-4 h-4" /> New Partner</Button>
          </Link>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search partners..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div className="rounded-md border bg-card p-2">
          {isLoading ? (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">No partners found.</div>
          ) : (
            <SortableList
              items={filtered}
              disabled={search.trim().length > 0}
              onReorder={(next) => handleReorder(next as NonNullable<typeof ordered>)}
              className="space-y-1"
              renderItem={(p) => {
                const src = p.logo?.startsWith("/objects/") ? `/api/storage${p.logo}` : p.logo;
                return (
                  <div className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                    {src ? (
                      <img src={src} alt={p.name} className="h-10 w-16 object-contain" />
                    ) : (
                      <div className="h-10 w-16 rounded bg-muted" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{p.name}</div>
                      {p.website ? (
                        <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary inline-flex items-center gap-1 hover:underline">
                          {p.website} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : <span className="text-xs text-muted-foreground">No website</span>}
                    </div>
                    <Switch checked={p.active} onCheckedChange={() => toggleActive(p.id, p.active)} />
                    <Link href={`/partners/${p.id}`}><Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button></Link>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete {p.name}?</AlertDialogTitle>
                          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(p.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                );
              }}
            />
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
