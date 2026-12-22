"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Arrow } from "@/components/ui/arrow";
import { CLIENT_ACCESS, NAV_LINKS, PRIMARY_CTA, whatsappHref } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  // En el hero solo está «Iniciar sesión»; la acción principal aparece al dejarlo
  const [past, setPast] = useState(false);
  const quiet = pathname === "/" && !past;
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Cerrar el menú al cambiar de ruta (patrón de estado derivado en render).
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setOpen(false);
  }

  // Una línea al dejar el inicio; se retira al bajar y vuelve en cuanto se sube.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      setPast(y > window.innerHeight * 0.8);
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

  return (
    <header
      // Con el foco dentro (teclado), la cabecera no se oculta.
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-out-expo)] focus-within:transform-none",
        hidden && !open && "header-hide"
      )}
    >
      <a
        href="#contenido"
        className="absolute left-4 top-3 z-[60] -translate-y-24 rounded-xl bg-brand px-5 py-3 font-medium text-white transition-transform focus:translate-y-0"
      >
        Saltar al contenido
      </a>

      <div className={cn("relative z-50 border-b transition-[background-color,border-color] duration-300", open ? "border-transparent bg-white" : scrolled && !quiet ? "border-line bg-canvas" : scrolled ? "border-transparent max-md:border-line max-md:bg-canvas" : "border-transparent")}>
        <div className="wide relative flex h-[4.5rem] items-center justify-between gap-6">
          <Logo compact onClick={() => setOpen(false)} />

          <nav aria-label="Principal" className="absolute left-[42%] top-1/2 hidden xl:left-1/2 -translate-x-1/2 -translate-y-1/2 lg:block">
            <ul className="flex items-center gap-5 xl:gap-8">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(pathname, link.href) ? "page" : undefined}
                    className="link-underline inline-block py-1 font-medium aria-[current=page]:bg-[length:100%_1px]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Button href={CLIENT_ACCESS.href} variant="secondary" className="hidden bg-transparent px-4 md:inline-flex xl:px-5">
              {CLIENT_ACCESS.label}
            </Button>
            <Button href={PRIMARY_CTA.href} className={cn("hidden px-4 xl:px-5", !quiet && "sm:inline-flex")}>
              {PRIMARY_CTA.label}
            </Button>

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="menu-movil"
              onClick={() => setOpen((v) => !v)}
              className="-mr-3 flex h-12 min-w-12 items-center justify-center gap-3 px-3 font-medium lg:hidden"
            >
              <span className="max-md:sr-only">{open ? "Cerrar" : "Menú"}</span>
              {/* Dos trazos a 30°, como las piezas; al abrir, se cruzan */}
              <span aria-hidden className="relative block h-4 w-5">
                <span className={cn("absolute left-0 top-1 h-[2px] w-5 bg-current transition-transform duration-300", open ? "translate-y-[5px] rotate-45" : "-skew-y-[20deg]")} />
                <span className={cn("absolute bottom-0.5 left-0 h-[2px] w-5 bg-current transition-transform duration-300", open ? "-translate-y-[3px] -rotate-45" : "-skew-y-[20deg]")} />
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
        className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-white pt-[4.5rem] lg:hidden"
      >
        {/* Los enlaces suben escalonados (las animaciones CSS se reinician cada
            vez que el panel se muestra) */}
        <nav aria-label="Menú móvil" className="wide flex-1 pt-6">
          <ul>
            {[...NAV_LINKS, { label: "Contacto", href: "/contacto" }].map((link, i) => {
              const active = isActive(pathname, link.href);
              return (
                <li key={link.href} className="border-b border-line">
                  <Link href={link.href} aria-current={active ? "page" : undefined} className="flex min-h-[4.25rem] items-center justify-between gap-4 active:text-brand">
                    <span className="line" style={{ "--line-delay": `${20 + i * 35}ms` } as React.CSSProperties}>
                      <span className="d-3">{link.label}</span>
                    </span>
                    {active ? <span aria-hidden className="size-2 rounded-full bg-brand" /> : <Arrow className="text-muted" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Una sola acción; el acceso y WhatsApp, como enlaces */}
        <div className="wide fade-in pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-8" style={{ "--fade-delay": "200ms" } as React.CSSProperties}>
          <Button href={PRIMARY_CTA.href} size="lg" arrow className="w-full">
            {PRIMARY_CTA.label}
          </Button>
          <div className="mt-3 flex items-center justify-between">
            <Link href={CLIENT_ACCESS.href} className="flex min-h-12 items-center font-medium">
              {CLIENT_ACCESS.label}
            </Link>
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-2 font-medium">
              WhatsApp
              <Arrow direction="up-right" className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
