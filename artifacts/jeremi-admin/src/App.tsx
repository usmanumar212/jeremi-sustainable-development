import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import { useAuth } from "@/lib/auth";

import Dashboard from "./pages/dashboard";
import ProjectsList from "./pages/projects/list";
import ProjectForm from "./pages/projects/form";
import InsightsList from "./pages/insights/list";
import InsightForm from "./pages/insights/form";
import TeamList from "./pages/team/list";
import TeamForm from "./pages/team/form";
import PartnersList from "./pages/partners/list";
import PartnerForm from "./pages/partners/form";
import ContactsList from "./pages/contacts/list";
import SettingsPage from "./pages/settings";

import AboutEditor from "./pages/page-editors/about";
import ProjectsEditor from "./pages/page-editors/projects";
import SustainabilityEditor from "./pages/page-editors/sustainability";
import PartnershipsEditor from "./pages/page-editors/partnerships";
import InsightsEditor from "./pages/page-editors/insights";

const queryClient = new QueryClient();

function AuthedRoutes() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />

      <Route path="/projects" component={ProjectsList} />
      <Route path="/projects/new" component={ProjectForm} />
      <Route path="/projects/:id" component={ProjectForm} />

      <Route path="/insights" component={InsightsList} />
      <Route path="/insights/new" component={InsightForm} />
      <Route path="/insights/:id" component={InsightForm} />

      <Route path="/team" component={TeamList} />
      <Route path="/team/new" component={TeamForm} />
      <Route path="/team/:id" component={TeamForm} />

      <Route path="/partners" component={PartnersList} />
      <Route path="/partners/new" component={PartnerForm} />
      <Route path="/partners/:id" component={PartnerForm} />

      <Route path="/contacts" component={ContactsList} />

      <Route path="/pages/about" component={AboutEditor} />
      <Route path="/pages/projects" component={ProjectsEditor} />
      <Route path="/pages/sustainability" component={SustainabilityEditor} />
      <Route path="/pages/partnerships" component={PartnershipsEditor} />
      <Route path="/pages/insights" component={InsightsEditor} />

      <Route path="/settings" component={SettingsPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function Gate() {
  const [location, setLocation] = useLocation();
  const { data: user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user && location !== "/login") {
      setLocation("/login");
    } else if (user && location === "/login") {
      setLocation("/");
    }
  }, [user, isLoading, location, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (location === "/login") {
    return <LoginPage />;
  }

  if (!user) {
    return null;
  }

  return <AuthedRoutes />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Gate />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
