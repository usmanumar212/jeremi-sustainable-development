import { Link, useLocation } from "wouter";
import { ChevronRight } from "lucide-react";

const LABEL_MAP: Record<string, string> = {
  "/about":          "About",
  "/projects":       "Projects",
  "/sustainability":  "Sustainability & Innovation",
  "/partnerships":   "Partnerships & Investment",
  "/insights":       "Insights",
  "/contact":        "Contact",
};

function prettifySlug(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

interface BreadcrumbsProps {
  onDark?: boolean;
}

export function Breadcrumbs({ onDark }: BreadcrumbsProps) {
  const [location] = useLocation();
  if (location === "/") return null;

  const segments = location.split("/").filter(Boolean);
  const crumbs: { label: string; href: string; isLast: boolean }[] = [
    { label: "Home", href: "/", isLast: false },
  ];

  let path = "";
  segments.forEach((seg, i) => {
    path += `/${seg}`;
    const label = LABEL_MAP[path] ?? prettifySlug(seg);
    crumbs.push({ label, href: path, isLast: i === segments.length - 1 });
  });

  const mutedCls  = onDark ? "text-white/50 hover:text-white" : "text-muted-foreground hover:text-foreground";
  const activeCls = onDark ? "text-white"                     : "text-primary";

  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em]">
        {crumbs.map((crumb) => (
          <li key={crumb.href} className="flex items-center gap-1.5">
            {crumb.href !== "/" && (
              <ChevronRight
                className={`w-3 h-3 shrink-0 ${onDark ? "text-white/25" : "text-muted-foreground/40"}`}
              />
            )}
            {crumb.isLast ? (
              <span className={activeCls}>{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className={`transition-colors ${mutedCls}`}>
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
