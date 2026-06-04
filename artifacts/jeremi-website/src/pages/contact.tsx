import { Layout } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { HoverWord } from "@/components/hover-word";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitContact } from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Linkedin, Instagram } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  organisation: z.string().optional(),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Contact() {
  const { toast } = useToast();
  const submitMutation = useSubmitContact();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      organisation: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    submitMutation.mutate({ data }, {
      onSuccess: () => {
        toast({
          title: "Message Received",
          description: "Thank you for reaching out. Our team will contact you shortly.",
        });
        form.reset();
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Submission Failed",
          description: "There was an error sending your message. Please try again.",
        });
      },
    });
  };

  return (
    <Layout>
      <section className="pt-52 pb-24 bg-foreground text-background">
        <div className="container mx-auto px-6 md:px-12 max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-16">

          {/* Left: info */}
          <div style={{ overflow: "visible" }}>
            <Breadcrumbs onDark />
            <Reveal>
              {/* "Talk" — sky blue, Phone + Mail icons fan above */}
              <h1 className="text-4xl md:text-6xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
                Let's{" "}
                <HoverWord
                  bg="#0EA5E9"
                >
                  Talk
                </HoverWord>
                .
              </h1>
            </Reveal>

            <Reveal delay={80}>
              <div className="space-y-5 text-lg text-background/70 leading-relaxed mb-16 max-w-lg">
                <p>We're a small team and we take every conversation seriously. If you're reaching out, you'll hear from someone directly.</p>
                <p>Whether you're working on green development, sustainable real estate, green infrastructure or sustainability strategy in Africa, we are genuinely interested in talking.</p>
              </div>
            </Reveal>

            <div className="space-y-12">
              <div style={{ overflow: "visible" }}>
                <Reveal delay={100}>
                  {/* "Headquarters" — amber, MapPin icon above */}
                  <h3 className="text-sm font-bold uppercase tracking-widest text-background/50 mb-4" style={{ overflow: "visible" }}>
                    <HoverWord
                      bg="#F59E0B"
                      text="#000"
                    >
                      Headquarters
                    </HoverWord>
                  </h3>
                </Reveal>
                <Reveal delay={150}>
                  <p className="text-xl">Plot 135 Cadastral Zone C10, <br />Wumba District, Abuja, Nigeria</p>
                </Reveal>
              </div>

              <div style={{ overflow: "visible" }}>
                <Reveal delay={200}>
                  {/* "Direct" — sky blue, Phone + Mail icons above */}
                  <h3 className="text-sm font-bold uppercase tracking-widest text-background/50 mb-4" style={{ overflow: "visible" }}>
                    <HoverWord
                      bg="#0EA5E9"
                    >
                      Direct
                    </HoverWord>
                    {" "}Lines
                  </h3>
                </Reveal>
                <Reveal delay={250}>
                  <p className="text-xl mb-2 hover:text-white transition-colors">
                    <a href="mailto:info@jeremi.ltd">info@jeremi.ltd</a>
                  </p>
                </Reveal>
                <Reveal delay={300}>
                  <p className="text-xl">
                    <a href="tel:+2349114499999" className="hover:text-white transition-colors">+234 911 449 9999</a>
                  </p>
                </Reveal>
              </div>

              <div>
                <Reveal delay={350}>
                  <h3 className="text-sm font-bold uppercase tracking-widest text-background/50 mb-5">Follow Us</h3>
                </Reveal>
                <Reveal delay={400}>
                  <div className="flex items-center gap-5">
                    <a
                      href="https://www.linkedin.com/company/jeremi-development/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      className="inline-flex items-center justify-center h-11 w-11 border border-background/20 text-background/60 hover:text-white hover:border-white transition-colors"
                    >
                      <Linkedin className="h-4 w-4" strokeWidth={1.6} />
                    </a>
                    <a
                      href="https://www.instagram.com/jeremi_dcl/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      className="inline-flex items-center justify-center h-11 w-11 border border-background/20 text-background/60 hover:text-white hover:border-white transition-colors"
                    >
                      <Instagram className="h-4 w-4" strokeWidth={1.6} />
                    </a>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>

          {/* Right: form */}
          <Reveal delay={200} className="bg-background text-foreground p-8 md:p-12 shadow-2xl">
            <h2 className="text-2xl font-display font-bold mb-8" style={{ overflow: "visible" }}>
              Send an{" "}
              {/* "Inquiry" — indigo, no slide, 2 icons above */}
              <HoverWord
                bg="#6366F1"
              >
                Inquiry
              </HoverWord>
            </h2>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary bg-transparent" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="organisation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Organisation</FormLabel>
                        <FormControl>
                          <Input placeholder="Company Name" className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary bg-transparent" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john@example.com" className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary bg-transparent" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="How can we help?" className="border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary bg-transparent" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs uppercase tracking-widest text-muted-foreground">Message</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Please provide details..."
                          className="min-h-[150px] border-0 border-b border-border rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary bg-transparent resize-y"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-14 text-base"
                  disabled={submitMutation.isPending}
                >
                  {submitMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </Form>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
}
