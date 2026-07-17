"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Logo } from "@/components/layout/logo";
import { NAV_LINKS, CTA_LABEL, CTA_HREF } from "@/components/layout/nav-links";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { EASE_SIGNATURE } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const wrapRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const bar1Ref = useRef<HTMLSpanElement>(null);
  const bar2Ref = useRef<HTMLSpanElement>(null);
  const bar3Ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  // Close the mobile menu when the route changes — adjusted during render
  // (React's documented pattern for derived-state resets) rather than in an
  // effect, so it never causes an extra committed render.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 32);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useGSAP(
    () => {
      if (!wrapRef.current || !navRef.current) return;
      gsap.to(wrapRef.current, {
        marginTop: scrolled ? 12 : 0,
        paddingLeft: scrolled ? 8 : 0,
        paddingRight: scrolled ? 8 : 0,
        duration: 0.6,
        ease: EASE_SIGNATURE,
        overwrite: "auto",
      });
      gsap.to(navRef.current, {
        height: scrolled ? 62 : 84,
        borderRadius: scrolled ? 20 : 0,
        duration: 0.6,
        ease: EASE_SIGNATURE,
        overwrite: "auto",
      });
    },
    { dependencies: [scrolled] }
  );

  // One-shot mount reveal — the navbar is fixed and fully rendered from
  // first paint otherwise, disconnected from the rest of the site's staged-
  // arrival language (Hero's own wake sequence, mobile-menu's own stagger).
  // Short and quiet: it must never feel like it's blocking access to nav.
  useGSAP(
    () => {
      if (!navRef.current) return;
      if (reducedMotion) {
        gsap.set(navRef.current, { autoAlpha: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        navRef.current,
        { autoAlpha: 0, y: -12 },
        { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.2, ease: EASE_SIGNATURE }
      );
    },
    { dependencies: [reducedMotion] }
  );

  useGSAP(
    () => {
      if (!bar1Ref.current || !bar2Ref.current || !bar3Ref.current) return;
      gsap.to(bar1Ref.current, {
        rotate: open ? 45 : 0,
        y: open ? 6 : 0,
        duration: 0.35,
        ease: EASE_SIGNATURE,
        overwrite: "auto",
      });
      gsap.to(bar2Ref.current, { opacity: open ? 0 : 1, duration: 0.35, ease: EASE_SIGNATURE, overwrite: "auto" });
      gsap.to(bar3Ref.current, {
        rotate: open ? -45 : 0,
        y: open ? -6 : 0,
        duration: 0.35,
        ease: EASE_SIGNATURE,
        overwrite: "auto",
      });
    },
    { dependencies: [open] }
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div ref={wrapRef} className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-16">
        <nav
          ref={navRef}
          className={cn(
            "relative flex items-center justify-between border border-transparent px-5 transition-colors duration-500 md:px-6",
            scrolled && "glass-nav border-border shadow-[0_10px_40px_-14px_rgba(2,6,16,0.6)]"
          )}
        >
          <Logo />

          <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "group relative py-2 text-[14px] font-medium tracking-[-0.005em] text-fg-muted transition-colors duration-300 hover:text-fg",
                      active && "text-fg"
                    )}
                  >
                    {link.label}
                    <span
                      className={cn(
                        "pointer-events-none absolute -bottom-0.5 left-1/2 h-px w-full -translate-x-1/2 scale-x-0 bg-accent-400 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100",
                        active && "scale-x-100"
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="hidden md:block">
            <Button href={CTA_HREF} size="md">
              {CTA_LABEL}
            </Button>
          </div>

          <button
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="relative flex size-9 flex-col items-center justify-center gap-[5px] md:hidden"
          >
            <span ref={bar1Ref} className="h-px w-5 bg-fg" />
            <span ref={bar2Ref} className="h-px w-5 bg-fg" />
            <span ref={bar3Ref} className="h-px w-5 bg-fg" />
          </button>
        </nav>
      </div>

      <MobileMenu open={open} />
    </header>
  );
}
