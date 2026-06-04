import { useEffect } from "react";
import { useLocation, useParams, Link } from "wouter";
import {
  useAdminGetPartner,
  getAdminGetPartnerQueryKey,
  useAdminCreatePartner,
  useAdminUpdatePartner,
  getAdminListPartnersQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { FileUploadField } from "@/components/file-upload-field";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  logo: z.string().optional(),
  website: z.string().optional(),
  active: z.boolean().default(true),
  sortOrder: z.number().default(0),
});

type FormValues = z.infer<typeof formSchema>;

export default function PartnerForm() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const isNew = !params.id || params.id === "new";
  const id = isNew ? 0 : Number(params.id);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const create = useAdminCreatePartner();
  const update = useAdminUpdatePartner();

  const { data: partner, isLoading } = useAdminGetPartner(id, {
    query: { enabled: !isNew && !!id, queryKey: getAdminGetPartnerQueryKey(id) },
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", logo: "", website: "", active: true, sortOrder: 0 },
  });

  useEffect(() => {
    if (partner && !isNew) {
      form.reset({
        name: partner.name,
        logo: partner.logo || "",
        website: partner.website || "",
        active: partner.active,
        sortOrder: partner.sortOrder,
      });
    }
  }, [partner, isNew, form]);

  const onSubmit = (data: FormValues) => {
    const handlers = {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListPartnersQueryKey() });
        toast({ title: isNew ? "Partner created" : "Partner updated" });
        setLocation("/partners");
      },
      onError: () => toast({ title: "Save failed", variant: "destructive" }),
    };
    if (isNew) create.mutate({ data }, handlers);
    else update.mutate({ id, data }, handlers);
  };

  const isPending = create.isPending || update.isPending;

  if (!isNew && isLoading) {
    return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/partners"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
            <h2 className="text-3xl font-bold tracking-tight">{isNew ? "New Partner" : "Edit Partner"}</h2>
          </div>
          <Button onClick={form.handleSubmit(onSubmit)} disabled={isPending} className="flex items-center gap-2">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </Button>
        </div>

        <Form {...form}>
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Name</FormLabel><FormControl><Input placeholder="e.g. Mente Architects" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="website" render={({ field }) => (
                  <FormItem><FormLabel>Website</FormLabel><FormControl><Input placeholder="https://example.com" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="logo" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Logo</FormLabel>
                    <FormControl><FileUploadField value={field.value} onChange={field.onChange} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="sortOrder" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sort Order</FormLabel>
                      <FormControl><Input type="number" {...field} onChange={(e) => field.onChange(parseInt(e.target.value) || 0)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="active" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <FormLabel className="text-base">Active</FormLabel>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )} />
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}
