import { cn } from "@/lib/utils";

/** Flecha editorial de trazo fino. `direction="up-right"` para enlaces externos. */
export function Arrow({
  className,
  direction = "right",
}: {
  className?: string;
  direction?: "right" | "up-right" | "down";
}) {
  const rotate = direction === "up-right" ? "-rotate-45" : direction === "down" ? "rotate-90" : "";
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      className={cn("size-4 shrink-0", rotate, className)}
    >
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}
