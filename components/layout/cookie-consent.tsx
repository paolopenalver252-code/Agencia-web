"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CONSENT_EVENT, analyticsAvailable, getConsent, openConsent, setConsent } from "@/lib/analytics";
import { afterIntro } from "@/lib/intro";

/**
 * Aviso de cookies de analítica (PostHog). Aparece mientras el visitante no
 * haya elegido, después de la intro y sin tapar nada importante (abajo a la
 * izquierda; en móvil, a lo ancho). Aceptar y rechazar pesan lo mismo. Solo
 * existe donde la analítica funciona (producción, en el dominio de la web): en
 * local o en una preview no hay cookies y no se muestra.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!analyticsAvailable()) return;
    let cancel = () => {};
    if (getConsent() === null) cancel = afterIntro(() => setOpen(true));
    const onChange = (e: Event) => {
      cancel();
      setOpen(Boolean((e as CustomEvent<{ open: boolean }>).detail?.open));
    };
    document.addEventListener(CONSENT_EVENT, onChange);
    return () => {
      cancel();
      document.removeEventListener(CONSENT_EVENT, onChange);
    };
  }, []);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookies-title"
      aria-describedby="cookies-text"
      className="fade-in fixed inset-x-3 bottom-3 z-40 border border-ink bg-white p-4 sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[26rem] md:p-6"
    >
      <p id="cookies-title" className="font-medium tracking-[-0.01em] text-ink">
        Cookies de analítica
      </p>
      <p id="cookies-text" className="t-small mt-2 text-muted">
        <span className="md:hidden">Si las aceptas, medimos las visitas con PostHog, en servidores de la UE. Puedes cambiarlo en el pie. </span>
        <span className="max-md:hidden">
          Si las aceptas, usamos PostHog, con servidores en la Unión Europea, para saber qué páginas se visitan, cuánto
          tiempo, de dónde llegan las visitas y desde qué tipo de dispositivo. Sin grabaciones ni datos de los
          formularios. Puedes cambiarlo cuando quieras desde el pie de página.{" "}
        </span>
        <Link href="/privacidad#cookies" className="link-underline text-ink">
          Política de privacidad
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 md:mt-5 gap-3">
        <Button variant="secondary" onClick={() => setConsent("denied")}>
          Rechazar
        </Button>
        <Button variant="secondary" onClick={() => setConsent("granted")}>
          Aceptar
        </Button>
      </div>
    </div>
  );
}

const noop = () => () => {};

/** Enlace del pie para volver a abrir el aviso. Solo donde hay analítica. */
export function CookieSettingsLink({ className }: { className?: string }) {
  // Depende del dominio: solo se sabe en el navegador (en el servidor, no se pinta).
  const available = useSyncExternalStore(noop, analyticsAvailable, () => false);
  if (!available) return null;
  return (
    <li>
      <button type="button" onClick={openConsent} className={className}>
        Cookies
      </button>
    </li>
  );
}
