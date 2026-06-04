import sdgLogo from "@assets/logo-en_1780426591615.svg";

export const SDG_GOALS_URL = "https://sdgs.un.org/goals";

export function SdgLogo({ className }: { className?: string }) {
  return (
    <a
      href={SDG_GOALS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="United Nations Sustainable Development Goals"
      className={
        "inline-flex shrink-0 items-center rounded border border-black/10 bg-white px-1.5 py-1 shadow-sm transition-transform hover:scale-[1.05] " +
        (className ?? "")
      }
    >
      <img
        src={sdgLogo}
        alt="UN Sustainable Development Goals"
        className="h-4 w-auto"
      />
    </a>
  );
}

export function SdgBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <a
      href={SDG_GOALS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {label}
    </a>
  );
}
