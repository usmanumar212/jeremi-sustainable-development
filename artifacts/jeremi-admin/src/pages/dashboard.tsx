import { useGetAdminStats, getGetAdminStatsQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderKanban, Lightbulb, Mail, Users, Handshake, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetAdminStats({ query: { queryKey: getGetAdminStatsQueryKey() } });

  const statCards = [
    {
      title: "Projects",
      value: stats?.totalProjects || 0,
      subValue: `${stats?.publishedProjects || 0} published`,
      icon: FolderKanban,
      link: "/projects"
    },
    {
      title: "Insights",
      value: stats?.totalInsights || 0,
      subValue: `${stats?.publishedInsights || 0} published`,
      icon: Lightbulb,
      link: "/insights"
    },
    {
      title: "Contacts Inbox",
      value: stats?.totalContacts || 0,
      subValue: `${stats?.unreadContacts || 0} unread`,
      icon: Mail,
      link: "/contacts",
      highlight: (stats?.unreadContacts || 0) > 0
    },
    {
      title: "Team Members",
      value: stats?.totalTeam || 0,
      icon: Users,
      link: "/team"
    },
    {
      title: "Partners",
      value: stats?.totalPartners || 0,
      icon: Handshake,
      link: "/partners"
    }
  ];

  return (
    <AdminLayout>
      <div className="flex-1 space-y-6 p-6 md:p-8 pt-6">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-4 w-4 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-1/4 mb-1" />
                  <Skeleton className="h-3 w-1/2" />
                </CardContent>
              </Card>
            ))
          ) : (
            statCards.map((stat, index) => (
              <Card key={index} className={stat.highlight ? "border-primary/50 shadow-sm" : ""}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.highlight ? "text-primary" : "text-muted-foreground"}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  {stat.subValue && (
                    <p className={`text-xs ${stat.highlight ? "text-primary font-medium" : "text-muted-foreground"}`}>
                      {stat.subValue}
                    </p>
                  )}
                  <div className="mt-4">
                    <Link href={stat.link} className="text-xs text-primary hover:underline font-medium">
                      Manage {stat.title.toLowerCase()} &rarr;
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 mt-6">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-4">
              <Link href="/projects/new">
                <Button className="flex items-center gap-2">
                  <FolderKanban className="w-4 h-4" />
                  New Project
                </Button>
              </Link>
              <Link href="/insights/new">
                <Button variant="secondary" className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  New Insight
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
