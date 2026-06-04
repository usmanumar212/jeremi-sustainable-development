import { useEffect } from "react";
import { useLocation, useParams, Link } from "wouter";
import {
  useAdminGetInsight,
  getAdminGetInsightQueryKey,
  useAdminCreateInsight,
  useAdminUpdateInsight,
  getAdminListInsightsQueryKey,
  useGetPageContent,
  getGetPageContentQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save, Loader2, Settings, ExternalLink } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileUploadField } from "@/components/file-upload-field";

type Category = { slug: string; label: string };

const DEFAULT_CATEGORIES: Category[] = [
  { slug: "article", label: "Article" },
  { slug: "visual-essay", label: "Visual Essay" },
  { slug: "project-update", label: "Project Update" },
];

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  category: z.string().min(1, "Category is required"),
  excerpt: z.string().min(1, "Excerpt is required"),
  content: z.string().optional(),
  heroImage: z.string().optional(),
  publishedAt: z.string().optional(),
  published: z.boolean().default(false),
  sortOrder: z.number().default(0),
});

type FormValues = z.infer<typeof formSchema>;

export default function InsightForm() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const isNew = !params.id || params.id === "new";
  const id = isNew ? 0 : Number(params.id);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const create = useAdminCreateInsight();
  const update = useAdminUpdateInsight();

  const { data: item, isLoading } = useAdminGetInsight(id, {
    query: { enabled: !isNew && !!id, queryKey: getAdminGetInsightQueryKey(id) },
  });

  const { data: insightsPage } = useGetPageContent("insights", {
    query: { queryKey: getGetPageContentQueryKey("insights") },
  });
  const pageCats = (insightsPage?.content as { categories?: Category[] } | undefined)?.categories;
  const categories: Category[] = Array.isArray(pageCats) && pageCats.length ? pageCats : DEFAULT_CATEGORIES;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "", slug: "", category: categories[0]?.slug ?? "article",
      excerpt: "", content: "", heroImage: "", publishedAt: "", published: false, sortOrder: 0,
    },
  });

  useEffect(() => {
    if (item && !isNew) {
      form.reset({
        title: item.title,
        slug: item.slug,
        category: item.category,
        excerpt: item.excerpt,
        content: item.content || "",
        heroImage: item.heroImage || "",
        publishedAt: item.publishedAt ? item.publishedAt.slice(0, 10) : "",
        published: item.published,
        sortOrder: item.sortOrder,
      });
    }
  }, [item, isNew, form]);

  const onSubmit = (data: FormValues) => {
    const payload = {
      ...data,
      publishedAt: data.publishedAt ? new Date(data.publishedAt).toISOString() : null,
    };
    const handlers = {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminListInsightsQueryKey() });
        toast({ title: isNew ? "Insight created" : "Insight updated" });
        setLocation("/insights");
      },
      onError: () => toast({ title: "Save failed", variant: "destructive" }),
    };
    if (isNew) create.mutate({ data: payload }, handlers);
    else update.mutate({ id, data: payload }, handlers);
  };

  const isPending = create.isPending || update.isPending;

  if (!isNew && isLoading) {
    return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-5xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/insights"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
            <h2 className="text-3xl font-bold tracking-tight">{isNew ? "New Insight" : "Edit Insight"}</h2>
          </div>
          <Button onClick={form.handleSubmit(onSubmit)} disabled={isPending} className="flex items-center gap-2">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </Button>
        </div>

        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div className="flex items-start gap-3">
              <Settings className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Need to edit the page headings or add/rename a category tab?</p>
                <p className="text-sm text-muted-foreground">
                  Manage the hero copy and the filter tabs (Article, Visual Essay, Project Update…) from the Insights Page editor.
                </p>
              </div>
            </div>
            <Link href="/pages/insights">
              <Button variant="outline" className="shrink-0">
                Go to Insights Page editor <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Form {...form}>
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Article title" {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              if (isNew) {
                                form.setValue("slug", e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""));
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="slug" render={({ field }) => (
                        <FormItem><FormLabel>Slug</FormLabel><FormControl><Input placeholder="article-slug" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue placeholder="Choose a category" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((c) => (
                                <SelectItem key={c.slug} value={c.slug}>{c.label}</SelectItem>
                              ))}
                              {item && !categories.some((c) => c.slug === item.category) && (
                                <SelectItem value={item.category}>{item.category} (legacy)</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <FormField control={form.control} name="excerpt" render={({ field }) => (
                      <FormItem><FormLabel>Excerpt</FormLabel><FormControl><Textarea placeholder="Short summary" className="h-24" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />

                    <FormField control={form.control} name="content" render={({ field }) => (
                      <FormItem><FormLabel>Body</FormLabel><FormControl><Textarea placeholder="Full article content..." className="min-h-[300px]" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardContent className="pt-6 space-y-6">
                    <FormField control={form.control} name="heroImage" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hero Image</FormLabel>
                        <FormControl>
                          <FileUploadField value={field.value} onChange={field.onChange} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="published" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <FormLabel className="text-base">Published</FormLabel>
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="publishedAt" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Publish date</FormLabel>
                        <FormControl><Input type="date" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <p className="text-xs text-muted-foreground -mt-3">
                      Reorder the list on the Insights page with drag handles. Sort order is managed automatically.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
}
