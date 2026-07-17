"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Mail, MessageCircle, MapPin } from "lucide-react";
import { staggerReveal } from "@/lib/gsap";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const STEPS = [
  {
    n: "01",
    title: "Recibimos su solicitud",
    text: "Revisamos su situación actual y el nivel del sistema que mejor encaja.",
  },
  {
    n: "02",
    title: "Respondemos en <2h laborables",
    text: "Le contactamos con disponibilidad concreta, sin cuestionarios eternos.",
  },
  {
    n: "03",
    title: "Hablamos de su clínica",
    text: "Una conversación breve, sin compromiso, para confirmar que podemos ayudar.",
  },
];

const CHANNELS = [
  { icon: Mail, label: "potenaris@gmail.com", href: "mailto:potenaris@gmail.com" },
  { icon: MessageCircle, label: "+34 640 10 67 10", href: "https://wa.me/34640106710" },
];

export function ContactInfo() {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!rootRef.current) return;
      staggerReveal(rootRef.current, rootRef.current.querySelectorAll("[data-reveal]"), {
        stagger: 0.08,
        reducedMotion,
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] }
  );

  return (
    <div ref={rootRef} className="flex flex-col gap-12">
      <div className="flex flex-col gap-8">
        {STEPS.map((s) => (
          <div key={s.n} data-reveal className="flex gap-5">
            <span className="font-mono text-[12px] text-fg-faint">{s.n}</span>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-[15px] font-medium text-fg">{s.title}</h3>
              <p className="max-w-[36ch] text-[14px] leading-[1.6] text-fg-muted">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div data-reveal className="flex flex-col gap-4 border-t border-border pt-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg-faint">
          Contacto directo
        </p>
        {CHANNELS.map((c) => (
          <a
            key={c.label}
            href={c.href}
            className="group flex items-center gap-3 text-[15px] text-fg-muted transition-colors hover:text-fg"
          >
            <span className="flex size-9 items-center justify-center rounded-full border border-border text-accent-400 transition-colors group-hover:border-border-accent">
              <c.icon className="size-4" />
            </span>
            {c.label}
          </a>
        ))}
        <div className="flex items-center gap-3 text-[14px] text-fg-faint">
          <span className="flex size-9 items-center justify-center rounded-full border border-border">
            <MapPin className="size-4" />
          </span>
          Trabajamos de forma remota con clínicas de toda España
        </div>
      </div>
    </div>
  );
}
