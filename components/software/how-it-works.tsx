"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HowStage } from "@/components/software/how-stage";
import { Arrow } from "@/components/ui/arrow";
import { Swipe } from "@/components/ui/swipe";
import { Words } from "@/components/ui/words";
import { HOW_STEPS, PRODUCTS, productHref } from "@/lib/content/software";
import { cn } from "@/lib/utils";

function State({ built }: { built: boolean }) {
  return (
    <span className="t-small inline-flex items-center gap-2 text-muted">
      <span aria-hidden className={cn("size-2 rounded-full border border-brand", built && "bg-brand")} />
      {built ? "Construido" : "Previsto"}
    </span>
  );
}

/**
 * «Cómo funciona»: una solicitud, de principio a fin. En tableta y ordenador el
 * escenario se queda fijo y la ficha se completa con el paso que cruza el centro
 * de la pantalla; en teléfono, cinco tarjetas que se deslizan. Sin JS, la ficha
 * sale completa (paso 5) y los textos se leen igual.
 */
export function HowItWorks() {
  const list = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(HOW_STEPS.length);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const items = [...el.children];
    let first = true;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setStep(items.indexOf(hit.target) + 1);
        else if (first) setStep(entries[0].boundingClientRect.top > 0 ? 1 : items.length);
        first = false;
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  return (
    <section id="como-funciona" aria-labelledby="como-title" className="section-y bg-surface">
      <div className="shell">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-end lg:gap-10">
          <h2 id="como-title" className="d-1 lg:col-span-6" data-reveal="words">
            <Words>Así funciona.</Words>
          </h2>
          <p className="t-lead max-w-[42ch] text-muted lg:col-span-5 lg:col-start-8" data-reveal>
            El recorrido de una solicitud, desde que te escriben hasta que la atiendes. Como aún está en desarrollo, cada
            paso dice si ya está construido.
          </p>
        </div>

        <div className="mt-8 md:hidden">
          <Swipe label="Cómo funciona, paso a paso">
            {HOW_STEPS.map((s, i) => (
              <li key={s.title} className="flex flex-col">
                <HowStage step={i + 1} zoom="[zoom:0.56]" sizes="82vw" className="h-[19.5rem] rounded-(--radius-image)" />
                <h3 className="d-4 mt-5">{s.title}</h3>
                <p className="mt-2 text-ink-soft">{s.text}</p>
                <p className="mt-3">
                  <State built={s.built} />
                </p>
              </li>
            ))}
          </Swipe>
        </div>

        <div className="mt-20 hidden grid-cols-12 gap-x-8 md:grid lg:gap-x-10">
          <div className="relative col-span-5 lg:col-span-4">
            <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-line-strong" />
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-px origin-top bg-brand transition-transform duration-1000 ease-(--ease-out-expo)"
              style={{ transform: `scaleY(${step / HOW_STEPS.length})` }}
            />
            <ol ref={list}>
              {HOW_STEPS.map((s, i) => (
                <li key={s.title} aria-current={step === i + 1 ? "step" : undefined} className="flex min-h-[max(24rem,46svh)] lg:min-h-[62svh] flex-col justify-center pl-7 lg:pl-9">
                  <h3 className={cn("d-3 transition-colors duration-500", step === i + 1 ? "text-ink" : "text-muted")}>{s.title}</h3>
                  <p className={cn("mt-4 max-w-[34ch] transition-colors duration-500", step === i + 1 ? "text-ink-soft" : "text-muted")}>{s.text}</p>
                  <p className="mt-5">
                    <State built={s.built} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <div className="col-span-7 lg:col-span-8">
            <HowStage
              step={step}
              zoom="[zoom:0.72] lg:[zoom:0.96] xl:[zoom:1.08] [@media(max-height:46rem)]:![zoom:0.76]"
              sizes="(min-width: 1280px) 50rem, 60vw"
              className="sticky top-[max(6rem,calc(50svh-15rem))] h-[min(30rem,calc(100svh-8rem))] lg:top-[max(6rem,calc(50svh-21rem))] lg:h-[min(42rem,calc(100svh-8rem))] rounded-(--radius-image)"
            />
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 md:mt-10 md:flex-row md:items-center md:justify-between">
          <p className="t-small text-muted">Pantallas de muestra. Los nombres y los datos son ficticios.</p>
          <Link href={`${productHref(PRODUCTS[0])}#estado-title`} className="group inline-flex items-center gap-2.5 self-start font-medium max-md:min-h-12">
            <span className="link-line">En qué punto está el CRM</span>
            <Arrow className="arrow-nudge" />
          </Link>
        </div>
      </div>
    </section>
  );
}
