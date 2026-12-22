"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/analytics";

/**
 * Registra `project_viewed` una vez por proyecto y visita a la página: cuando su
 * ficha lleva un segundo ocupando el centro de la pantalla. Sin consentimiento,
 * `track` no hace nada.
 */
export function ProjectView({ project, kind }: { project: string; kind: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current?.closest("article");
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (!entry.isIntersecting) return;
        timer = window.setTimeout(() => {
          track("project_viewed", { project, kind, source: "projects_page" });
          io.disconnect();
        }, 1000);
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [project, kind]);

  return <span ref={ref} hidden />;
}
