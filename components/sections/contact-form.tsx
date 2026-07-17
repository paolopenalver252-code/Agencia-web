"use client";

import { useRef } from "react";
import Script from "next/script";
import { Label, Input, Textarea, Select } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const CALENDLY_URL = "https://calendly.com/potenaris/new-meeting";

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget: (options: { url: string }) => void;
    };
  }
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);

  function handleReservar() {
    const data = formRef.current ? new FormData(formRef.current) : null;
    const name = data?.get("name")?.toString().trim();
    const email = data?.get("email")?.toString().trim();

    const url = new URL(CALENDLY_URL);
    if (name) url.searchParams.set("name", name);
    if (email) url.searchParams.set("email", email);

    if (typeof window !== "undefined" && window.Calendly) {
      window.Calendly.initPopupWidget({ url: url.toString() });
    } else if (typeof window !== "undefined") {
      window.open(url.toString(), "_blank", "noopener,noreferrer");
    }
  }

  return (
    <>
      <link href="https://assets.calendly.com/assets/external/widget.css" rel="stylesheet" />
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />

      <SpotlightCard className="bg-noise rounded-[32px] p-8 md:p-10">
        <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2.5">
              <Label htmlFor="name">Nombre completo</Label>
              <Input id="name" name="name" required autoComplete="name" />
            </div>
            <div className="flex flex-col gap-2.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2.5">
              <Label htmlFor="clinic">Nombre de la clínica o centro</Label>
              <Input id="clinic" name="clinic" required />
            </div>
            <div className="flex flex-col gap-2.5">
              <Label htmlFor="phone" optional>
                Teléfono
              </Label>
              <Input id="phone" name="phone" type="tel" autoComplete="tel" />
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <Label htmlFor="interest">Qué le interesa</Label>
            <Select id="interest" name="interest" defaultValue="auditoria" required>
              <option value="auditoria">Auditoría de visibilidad y reservas</option>
              <option value="presencia">Presencia digital profesional</option>
              <option value="automatizacion">Sistema de reservas automatizado</option>
              <option value="crecimiento">Sistema de crecimiento mensual</option>
              <option value="no-seguro">Aún no lo tengo claro</option>
            </Select>
          </div>

          <div className="flex flex-col gap-2.5">
            <Label htmlFor="message" optional>
              Cuéntenos brevemente su situación
            </Label>
            <Textarea
              id="message"
              name="message"
              rows={4}
              placeholder="Ej. Recibimos pocas reservas nuevas y no sabemos si es un problema de visibilidad o de proceso..."
            />
          </div>

          <div className="mt-2 flex flex-col items-start gap-4">
            <Button type="button" size="lg" className="w-full sm:w-auto" onClick={handleReservar}>
              Reservar
            </Button>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-fg-faint">
              Respondemos en menos de 2h laborables · Sin compromiso
            </p>
          </div>
        </form>
      </SpotlightCard>
    </>
  );
}
