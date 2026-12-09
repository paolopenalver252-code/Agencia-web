// Se ejecuta en el navegador antes de que la página sea interactiva (convención
// de Next.js, la que indica la guía de PostHog). Arranca la analítica solo si el
// visitante ya la aceptó: sin consentimiento, fuera de producción o fuera del
// dominio no carga nada (lib/analytics.ts). PostHog se importa en diferido y
// cuando el navegador está libre, para no competir con la carga de la página.
import { startAnalytics } from "@/lib/analytics";

const idle = (fn: () => void) => {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(fn, { timeout: 3000 });
  else setTimeout(fn, 1500);
};

idle(() => void startAnalytics());
