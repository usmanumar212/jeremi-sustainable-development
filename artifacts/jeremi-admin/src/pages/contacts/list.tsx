import { useState } from "react";
import {
  useAdminListContacts,
  getAdminListContactsQueryKey,
  useAdminUpdateContact,
  useAdminDeleteContact,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, MailOpen, Trash2, Search, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function ContactsList() {
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const { data: items, isLoading } = useAdminListContacts({ query: { queryKey: getAdminListContactsQueryKey() } });
  const update = useAdminUpdateContact();
  const del = useAdminDeleteContact();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const filtered = items?.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.subject.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const toggleRead = (id: number, current: boolean) => {
    update.mutate({ id, data: { read: !current } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListContactsQueryKey() });
      },
    });
  };

  const handleDelete = (id: number) => {
    del.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListContactsQueryKey() });
        toast({ title: "Contact deleted" });
      },
    });
  };

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Contacts</h2>
          <p className="text-muted-foreground mt-1">Inquiries from the public website.</p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search contacts..." className="pl-8" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No contacts found.</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => {
              const isExpanded = expandedId === c.id;
              return (
                <Card key={c.id} className={!c.read ? "border-primary/40" : ""}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => {
                          setExpandedId(isExpanded ? null : c.id);
                          if (!c.read) toggleRead(c.id, false);
                        }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          {!c.read && <Badge>New</Badge>}
                          <span className="font-semibold">{c.name}</span>
                          <span className="text-muted-foreground text-sm">&lt;{c.email}&gt;</span>
                          {c.organisation && <span className="text-muted-foreground text-sm">· {c.organisation}</span>}
                        </div>
                        <div className="text-sm font-medium">{c.subject}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {new Date(c.createdAt).toLocaleString()}
                        </div>
                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t whitespace-pre-wrap text-sm">{c.message}</div>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <a href={`mailto:${c.email}?subject=Re: ${encodeURIComponent(c.subject)}`}>
                          <Button variant="ghost" size="icon" title="Reply by email">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </a>
                        <Button variant="ghost" size="icon" onClick={() => toggleRead(c.id, c.read)} title={c.read ? "Mark unread" : "Mark read"}>
                          {c.read ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete contact?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently remove the message from {c.name}.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(c.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
