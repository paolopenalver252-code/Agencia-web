"use client";

import { useLenis } from "@/hooks/useLenis";

/**
 * Mounts the site's single scroll controller (see `useLenis`). Rendered
 * once in `app/layout.tsx`, above every route — every existing GSAP
 * ScrollTrigger instance in the already-migrated 2D UI relies on there
 * being exactly one of these.
 */
export function ScrollProvider({ children }: { children: React.ReactNode }) {
  useLenis();
  return <>{children}</>;
}
