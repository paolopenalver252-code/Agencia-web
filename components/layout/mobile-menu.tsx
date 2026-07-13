"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { NAV_LINKS, CTA_LABEL, CTA_HREF } from "@/components/layout/nav-links";
import { EASE_SIGNATURE, EASE_SOFT } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

export function MobileMenu({ open }: { open: boolean }) {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      if (reducedMotion) {
        gsap.set(root, { autoAlpha: open ? 1 : 0 });
        return;
      }

      if (open) {
        gsap.set(root, { visibility: "visible" });
        gsap.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: EASE_SOFT, overwrite: "auto" });
        const links = linksRef.current?.querySelectorAll("[data-reveal]");
        if (links?.length) {
          gsap.fromTo(
            links,
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.1, stagger: 0.06, ease: EASE_SIGNATURE, overwrite: "auto" }
          );
        }
        if (ctaRef.current) {
          gsap.fromTo(
            ctaRef.current,
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.6, delay: 0.4, ease: EASE_SIGNATURE, overwrite: "auto" }
          );
        }
      } else {
        gsap.to(root, {
          autoAlpha: 0,
          duration: 0.4,
          ease: EASE_SOFT,
          overwrite: "auto",
          onComplete: () => gsap.set(root, { visibility: "hidden" }),
        });
      }
    },
    { dependencies: [open, reducedMotion] }
  );

  return (
    <div
      ref={rootRef}
      className="bg-noise invisible fixed inset-0 top-0 z-40 flex flex-col justify-between border-t border-border bg-void/98 pb-10 pt-28 opacity-0 backdrop-blur-2xl md:hidden"
    >
      <nav ref={linksRef} className="flex flex-col px-8">
        {NAV_LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <div key={link.href} data-reveal className="border-b border-border py-5">
              <Link
                href={link.href}
                className={cn(
                  "font-display text-[30px] text-fg-muted transition-colors",
                  active && "text-fg"
                )}
              >
                {link.label}
              </Link>
            </div>
          );
        })}
      </nav>

      <div ref={ctaRef} className="px-8">
        <Link
          href={CTA_HREF}
          className="flex h-14 w-full items-center justify-center rounded-full bg-fg text-[15px] font-medium text-void"
        >
          {CTA_LABEL}
        </Link>
        <p className="mt-6 text-center font-mono text-[12px] uppercase tracking-[0.2em] text-fg-faint">
          Wellness · Clínicas · Terapeutas
        </p>
      </div>
    </div>
  );
}
