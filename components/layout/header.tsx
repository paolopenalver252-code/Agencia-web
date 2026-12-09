"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Arrow } from "@/components/ui/arrow";
import { CONTACT, NAV_LINKS, PRIMARY_CTA, whatsappHref } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Cerrar el menú al cambiar de ruta (patrón de estado derivado en render).
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
  }

  // Compacta al dejar el inicio; se retira al bajar y vuelve en cuanto se sube.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 320);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";

    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [toggleRef.current, ...focusables()].filter(Boolean) as HTMLElement[];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  const raised = scrolled || open;

  return (
    <header
      // Con el foco dentro (teclado), la cabecera no se oculta.
      className={cn(
        "fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-[var(--ease-out-expo)] focus-within:transform-none md:px-5 md:pt-4",
        hidden && !open && "header-hide"
      )}
    >
      <a
        href="#contenido"
        className="absolute left-4 top-3 z-[60] -translate-y-24 rounded-full bg-brand px-5 py-3 text-sm font-medium text-white transition-transform focus:translate-y-0"
      >
        Saltar al contenido
      </a>

      {/* Barra flotante: se compacta y gana sombra al desplazarse */}
      <div
        className={cn(
          "relative z-50 mx-auto max-w-[78rem] rounded-full border bg-white/90 backdrop-blur-xl transition-[box-shadow,border-color] duration-500 ease-[var(--ease-out-expo)]",
          raised
            ? "border-line-strong shadow-[0_1px_2px_rgb(17_24_39/0.05),0_16px_40px_-24px_rgb(17_24_39/0.35)]"
            : "border-line shadow-[0_1px_2px_rgb(17_24_39/0.03)]"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-6 pl-5 pr-2 transition-[height] duration-500 ease-[var(--ease-out-expo)] md:pl-6",
            raised ? "h-14" : "h-16"
          )}
        >
          <Logo onClick={() => setOpen(false)} />

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV_LINKS.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-full px-4 py-2 text-[0.9375rem] font-medium transition-colors duration-200",
                        active ? "bg-brand-tint text-brand" : "text-ink-soft hover:bg-canvas hover:text-ink"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Button href={PRIMARY_CTA.href} size="md" className={cn("hidden sm:inline-flex", raised ? "h-10" : "h-11")}>
              {PRIMARY_CTA.label}
            </Button>

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="menu-movil"
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-canvas lg:hidden"
            >
              <span>{open ? "Cerrar" : "Menú"}</span>
              <span aria-hidden className="relative block h-3 w-[18px]">
                <span
                  className={cn(
                    "absolute left-0 top-0.5 h-[1.5px] w-[18px] rounded bg-current transition-transform duration-300",
                    open && "translate-y-[4.5px] rotate-45"
                  )}
                />
                <span
                  className={cn(
                    "absolute bottom-0.5 left-0 h-[1.5px] w-[18px] rounded bg-current transition-transform duration-300",
                    open && "-translate-y-[4.5px] -rotate-45"
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </div>

      <div
        id="menu-movil"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        hidden={!open}
        className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-surface pt-24 lg:hidden"
      >
        {/* Pantalla completa: enlaces grandes que suben escalonados (las
            animaciones CSS se reinician cada vez que el panel se muestra) */}
        <nav aria-label="Menú móvil" className="shell flex-1 pt-6">
          <ul className="border-t border-line">
            {[{ label: "Inicio", href: "/" }, ...NAV_LINKS, { label: "Contacto", href: "/contacto" }].map((link, i) => {
              const active = link.href === "/" ? pathname === "/" : isActive(pathname, link.href);
              return (
                <li key={link.href} className="border-b border-line">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className="group flex items-end justify-between gap-4 py-3.5"
                  >
                    <span className="line" style={{ "--line-delay": `${60 + i * 55}ms` } as React.CSSProperties}>
                      <span
                        className={cn(
                          "t-display text-[clamp(2.25rem,9.5vw,3.25rem)] leading-[1.15] transition-colors",
                          active ? "t-accent" : "group-hover:text-brand"
                        )}
                      >
                        {link.label}
                      </span>
                    </span>
                    <span className="t-small fade-in pb-2 tabular-nums text-muted" style={{ "--fade-delay": `${200 + i * 55}ms` } as React.CSSProperties}>
                      0{i + 1}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shell fade-in flex flex-col gap-6 pb-10 pt-10" style={{ "--fade-delay": "380ms" } as React.CSSProperties}>
          <Button href={PRIMARY_CTA.href} size="lg" arrow className="w-full">
            {PRIMARY_CTA.label}
          </Button>
          <div className="grid grid-cols-1 gap-x-6 gap-y-1 text-ink-soft xs:grid-cols-2">
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2">
              <span>WhatsApp</span>
              <Arrow direction="up-right" className="size-3.5 text-brand" />
            </a>
            <a href={`mailto:${CONTACT.email}`} className="flex min-h-11 items-center gap-2">
              <span>{CONTACT.email}</span>
              <Arrow direction="up-right" className="size-3.5 text-brand" />
            </a>
          </div>
          <p className="t-small text-muted">Trabajamos en remoto con empresas de toda España.</p>
        </div>
      </div>
    </header>
  );
}
