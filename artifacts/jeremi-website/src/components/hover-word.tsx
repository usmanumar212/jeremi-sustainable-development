import { useRef, useState } from "react";

export function HoverWord({
  children,
  bg,
  text = "#fff",
}: {
  children: string;
  bg: string;
  text?: string;
}) {
  const [active, setActive] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const onMouseEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(dismissTimer.current);
    setActive(true);
  };
  const onMouseLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    setActive(false);
  };
  const onTap = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") return;
    e.preventDefault();
    clearTimeout(dismissTimer.current);
    setActive((prev) => {
      const next = !prev;
      if (next) {
        dismissTimer.current = setTimeout(() => setActive(false), 2000);
      }
      return next;
    });
  };

  return (
    <span
      className="inline-block relative"
      style={{ overflow: "visible" }}
    >
      <span
        className="cursor-pointer"
        style={{
          display: "inline-block",
          backgroundColor: active ? bg : "transparent",
          color: active ? text : "inherit",
          padding: active ? "0 0.35em" : "0 0.05em",
          borderRadius: "0.22em",
          transition:
            "background-color 0.28s ease, color 0.28s ease, padding 0.28s ease",
          touchAction: "manipulation",
          WebkitTapHighlightColor: "transparent",
        }}
        onPointerEnter={onMouseEnter}
        onPointerLeave={onMouseLeave}
        onPointerUp={onTap}
      >
        {children}
      </span>
    </span>
  );
}
