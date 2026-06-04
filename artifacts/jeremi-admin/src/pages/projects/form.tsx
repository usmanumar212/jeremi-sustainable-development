import { useState, useEffect } from "react";
import { useLocation, useParams, Link } from "wouter";
import { useAdminGetProject, getAdminGetProjectQueryKey, useAdminCreateProject, useAdminUpdateProject, getAdminListProjectsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  location: z.string().min(1, "Location is required"),
  projectType: z.string().min(1, "Project Type is required"),
  status: z.string().min(1, "Status is required"),
  summary: z.string().min(1, "Summary is required"),
  vision: z.string().optional(),
  keyFeatures: z.string().optional(),
  sustainabilityStrategy: z.string().optional(),
  heroImage: z.string().optional(),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  sortOrder: z.number().default(0),
});

type FormValues = z.infer<typeof formSchema>;

export default function ProjectForm() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const isNew = !params.id || params.id === "new";
  const projectId = isNew ? 0 : Number(params.id);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createProject = useAdminCreateProject();
  const updateProject = useAdminUpdateProject();

  const { data: project, isLoading: isProjectLoading } = useAdminGetProject(projectId, { 
    query: { 
      enabled: !isNew && !!projectId,
      queryKey: getAdminGetProjectQueryKey(projectId) 
    } 
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      slug: "",
      location: "",
      projectType: "",
      status: "concept",
      summary: "",
      vision: "",
      keyFeatures: "",
      sustainabilityStrategy: "",
      heroImage: "",
      published: false,
      featured: false,
      sortOrder: 0,
    },
  });

  useEffect(() => {
    if (project && !isNew) {
      form.reset({
        title: project.title,
        slug: project.slug,
        location: project.location,
        projectType: project.projectType,
        status: project.status,
        summary: project.summary,
        vision: project.vision || "",
        keyFeatures: project.keyFeatures || "",
        sustainabilityStrategy: project.sustainabilityStrategy || "",
        heroImage: project.heroImage || "",
        published: project.published,
        featured: project.featured,
        sortOrder: project.sortOrder,
      });
    }
  }, [project, isNew, form]);

  const onSubmit = (data: FormValues) => {
    if (isNew) {
      createProject.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getAdminListProjectsQueryKey() });
            toast({ title: "Project created successfully" });
            setLocation("/projects");
          },
          onError: () => toast({ title: "Failed to create project", variant: "destructive" })
        }
      );
    } else {
      updateProject.mutate(
        { id: projectId, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getAdminListProjectsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getAdminGetProjectQueryKey(projectId) });
            toast({ title: "Project updated successfully" });
            setLocation("/projects");
          },
          onError: () => toast({ title: "Failed to update project", variant: "destructive" })
        }
      );
    }
  };

  const isPending = createProject.isPending || updateProject.isPending;

  if (!isNew && isProjectLoading) {
    return <AdminLayout><div className="p-8">Loading...</div></AdminLayout>;
  }

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6 max-w-5xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/projects">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h2 className="text-3xl font-bold tracking-tight">
              {isNew ? "New Project" : "Edit Project"}
            </h2>
          </div>
          <Button 
            onClick={form.handleSubmit(onSubmit)} 
            disabled={isPending}
            className="flex items-center gap-2"
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Project
          </Button>
        </div>

        <Form {...form}>
          <form className="space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <Card>
                  <CardContent className="pt-6 space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input placeholder="Project title" {...field} 
                              onChange={(e) => {
                                field.onChange(e);
                                if (isNew) {
                                  // Auto-generate slug
                                  form.setValue('slug', e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''));
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                              <Input placeholder="project-slug" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Lagos, Nigeria" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="projectType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Project Type</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Mixed-Use, Residential" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a status" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="concept">Concept</SelectItem>
                                <SelectItem value="feasibility">Feasibility</SelectItem>
                                <SelectItem value="partnership">Partnership</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="summary"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Summary</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Brief description of the project" className="h-24" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6 space-y-6">
                    <FormField
                      control={form.control}
                      name="vision"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vision</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Detailed vision for the project" className="min-h-[150px]" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="keyFeatures"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Key Features</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Key features..." className="min-h-[150px]" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sustainabilityStrategy"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sustainability Strategy</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Sustainability strategy..." className="min-h-[150px]" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardContent className="pt-6 space-y-6">
                    <FormField
                      control={form.control}
                      name="published"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Published</FormLabel>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Featured</FormLabel>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="sortOrder"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sort Order</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="heroImage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Hero Image</FormLabel>
                          <FormControl>
                            <FileUploadField value={field.value} onChange={field.onChange} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
