import React from "react";
import { Link, useLocation } from "wouter";
import { useAdminListContacts, getAdminListContactsQueryKey } from "@workspace/api-client-react";
import { 
  LayoutDashboard, 
  FolderKanban, 
  Lightbulb, 
  Users, 
  Handshake, 
  Mail,
  Menu,
  Settings,
  FileText,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth, useLogout } from "@/lib/auth";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: contacts } = useAdminListContacts({ query: { queryKey: getAdminListContactsQueryKey() } });
  const { data: user } = useAuth();
  const logout = useLogout();

  const unreadCount = contacts?.filter(c => !c.read).length || 0;

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/projects", label: "Projects", icon: FolderKanban },
    { href: "/insights", label: "Insights", icon: Lightbulb },
    { href: "/team", label: "Team", icon: Users },
    { href: "/partners", label: "Partners", icon: Handshake },
    { href: "/contacts", label: "Contacts", icon: Mail, badge: unreadCount },
  ];

  const pageItems = [
    { href: "/pages/about", label: "About" },
    { href: "/pages/projects", label: "Projects" },
    { href: "/pages/sustainability", label: "Sustainability" },
    { href: "/pages/partnerships", label: "Partnerships" },
    { href: "/pages/insights", label: "Insights" },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center gap-2 px-2">
        <div className="h-8 w-8 rounded-sm bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-bold text-lg leading-none">J</span>
        </div>
        <span className="font-semibold text-lg tracking-tight">Jeremi CMS</span>
      </div>
      
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} className={`flex items-center justify-between px-3 py-2.5 rounded-md transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'}`}>
              <div className="flex items-center gap-3">
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </div>
              {item.badge && item.badge > 0 ? (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          )
        })}
        <div className="mt-4 pt-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-sidebar-foreground/60">
            <FileText className="h-3.5 w-3.5" /> Page Content
          </div>
          {pageItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center px-3 py-2 rounded-md text-sm transition-colors ${isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'}`}>
                <span className="pl-6">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mt-auto border-t border-sidebar-border pt-4 space-y-1">
        <Link href="/settings" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors">
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </Link>
        {user ? (
          <div className="px-3 pt-2 pb-1 text-xs text-sidebar-foreground/60 truncate" title={user.email}>
            {user.email}
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors text-left"
        >
          <LogOut className="h-4 w-4" />
          <span>{logout.isPending ? "Signing out…" : "Sign out"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full flex-col lg:flex-row bg-background">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6 lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button size="icon" variant="ghost" className="lg:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0 border-r bg-sidebar">
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-sm bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm leading-none">J</span>
          </div>
          <span className="font-semibold tracking-tight">Jeremi CMS</span>
        </div>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-sidebar lg:flex flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0">
        {children}
      </main>
    </div>
  );
}
