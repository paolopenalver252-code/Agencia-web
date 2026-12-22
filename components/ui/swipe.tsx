"use client";

import { Children, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Lista que en teléfono se desliza con el dedo (scroll nativo con ajuste, bloque
 * «MÓVIL» de globals.css) y a partir de 48rem se comporta según `className`. Los
 * puntos solo indican la posición; sin JS la lista se desliza igual.
 */
export function Swipe({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const count = Children.count(children);

  useEffect(() => {
    const el = list.current;
    if (!el || !matchMedia("(max-width: 47.99rem)").matches) return;
    const items = [...el.children];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setAt(items.indexOf(e.target));
      },
      { root: el, threshold: 0.75 },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <ul ref={list} aria-label={label} className={cn("swipe", className)}>
        {children}
      </ul>
      <div aria-hidden className="mt-6 flex gap-1.5 md:hidden">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={cn("h-1 rounded-full transition-[width,background-color] duration-300", i === at ? "w-6 bg-brand" : "w-1.5 bg-line-strong")} />
        ))}
      </div>
    </>
  );
}
