import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  useAdminListTeam,
  getAdminListTeamQueryKey,
  useAdminUpdateTeamMember,
  useAdminDeleteTeamMember,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SortableList } from "@/components/sortable-list";

export default function TeamList() {
  const [search, setSearch] = useState("");
  const { data: members, isLoading } = useAdminListTeam({ query: { queryKey: getAdminListTeamQueryKey() } });
  const updateMember = useAdminUpdateTeamMember();
  const deleteMember = useAdminDeleteTeamMember();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [ordered, setOrdered] = useState<typeof members>([]);
  useEffect(() => {
    if (members) setOrdered([...members].sort((a, b) => a.sortOrder - b.sortOrder));
  }, [members]);

  const filtered = (ordered ?? []).filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleActive = (id: number, current: boolean) => {
    updateMember.mutate(
      { id, data: { active: !current } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminListTeamQueryKey() });
          toast({ title: !current ? "Member activated" : "Member hidden" });
        },
        onError: () => toast({ title: "Update failed", variant: "destructive" }),
      },
    );
  };

  const handleDelete = (id: number) => {
    deleteMember.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminListTeamQueryKey() });
          toast({ title: "Team member deleted" });
        },
        onError: () => toast({ title: "Delete failed", variant: "destructive" }),
      },
    );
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
      next.map((m, idx) => {
        const newOrder = idx * 10;
        if (m.sortOrder === newOrder) return null;
        return updateMember.mutateAsync({ id: m.id, data: { sortOrder: newOrder } });
      }),
    )
      .then(() => {
        toast({ title: "Order saved" });
      })
      .catch(() => {
        setOrdered(prev);
        toast({ title: "Reorder failed", variant: "destructive" });
      })
      .finally(() => {
        savingRef.current = false;
        queryClient.invalidateQueries({ queryKey: getAdminListTeamQueryKey() });
      });
  };

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Team</h2>
          <Link href="/team/new">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              New Member
            </Button>
          </Link>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search team..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="rounded-md border bg-card p-2">
          {isLoading ? (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="h-24 text-center flex items-center justify-center text-muted-foreground">No team members found.</div>
          ) : (
            <SortableList
              items={filtered}
              disabled={search.trim().length > 0}
              onReorder={(next) => handleReorder(next as NonNullable<typeof ordered>)}
              className="space-y-1"
              renderItem={(m) => {
                const src = m.photo?.startsWith("/objects/") ? `/api/storage${m.photo}` : m.photo;
                return (
                  <div className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                    {src ? (
                      <img src={src} alt={m.name} className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-muted" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{m.name}</div>
                      <div className="text-sm text-muted-foreground truncate">{m.title}</div>
                    </div>
                    <Switch checked={m.active} onCheckedChange={() => handleToggleActive(m.id, m.active)} />
                    <Link href={`/team/${m.id}`}>
                      <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                    </Link>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete {m.name}?</AlertDialogTitle>
                          <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(m.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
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
