"use client";

import { useEffect } from "react";
import { onAnalyticsReady, track } from "@/lib/analytics";

/**
 * Registra `project_viewed` al abrir la página de un caso (una vez por visita a
 * la página; si el visitante acepta las cookies estando en ella, entonces). No
 * pinta nada.
 */
export function ProjectView({ project, kind }: { project: string; kind: string }) {
  useEffect(() => onAnalyticsReady(() => track("project_viewed", { project, kind, source: "case_page" })), [project, kind]);
  return null;
}
