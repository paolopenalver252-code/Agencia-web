"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { sendContact } from "@/app/contacto/actions";
import { Field, Input, Select, Textarea, describedBy } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Arrow } from "@/components/ui/arrow";
import {
  EMPTY_VALUES,
  INTERESTS,
  SECTORS,
  type ContactField,
  type ContactState,
} from "@/lib/contact-schema";
import { mailtoHref, whatsappHref, SHOW_PROJECTS } from "@/lib/site";
import { PRODUCTS } from "@/lib/content/software";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const FIELD_ORDER: ContactField[] = ["name", "email", "phone", "business", "sector", "website", "interests", "message", "consent"];

export function ContactForm() {
  const [state, formAction, pending] = useActionState<ContactState, FormData>(sendContact, { status: "idle" });
  const elapsedRef = useRef<HTMLInputElement>(null);
  const mountedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const errors = state.status === "invalid" ? state.errors : {};
  const values = state.status === "invalid" || state.status === "fallback" ? state.values : EMPTY_VALUES;
  // En teléfono, lo opcional espera plegado: el formulario empieza con lo justo
  const [more, setMore] = useState(false);
  const extra = more || errors.phone || errors.sector || values.phone || values.sector || values.website ? undefined : "form-extra";
  const errorCount = Object.keys(errors).length;

  // Tiempo de cumplimentación para el filtro antispam, con el reloj monótono
  // del navegador: no depende de la hora del sistema ni de la del servidor.
  useEffect(() => {
    mountedAt.current = performance.now();
    // Desde la página de un producto (?interes=<slug>), su casilla ya va marcada
    const slug = new URLSearchParams(window.location.search).get("interes");
    const interest = PRODUCTS.find((p) => p.slug === slug)?.interest;
    const box = formRef.current?.querySelector<HTMLInputElement>(`input[name="interests"][value="${interest}"]`);
    if (interest && box) box.checked = true;
  }, []);
  // El clic del botón llega antes del envío (también con Intro: envío implícito).
  const stampElapsed = () => {
    if (elapsedRef.current && mountedAt.current) {
      elapsedRef.current.value = String(Math.round(performance.now() - mountedAt.current));
    }
  };

  // Gestión del foco: primer campo con error, o el mensaje de resultado.
  useEffect(() => {
    if (state.status === "invalid") {
      const first = FIELD_ORDER.find((f) => errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else if (state.status === "success" || state.status === "fallback") {
      // Solo el envío correcto (no la alternativa por email o WhatsApp) y sin ningún dato del formulario
      if (state.status === "success") track("contact_form_submitted", { form: "contacto" });
      const el = resultRef.current;
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="scroll-mt-28 border-t-[0.625rem] border-brand pt-8 outline-none">
        <p className="font-medium text-success">Solicitud enviada</p>
        <h2 className="d-2 mt-4 max-w-[18ch]">
          {state.name ? `Gracias, ${state.name}.` : "Gracias."} Ya tenemos tu mensaje.
        </h2>
        <p className="t-lead mt-5 max-w-[46ch] text-muted">
          Te responderemos personalmente{state.email ? ` a ${state.email}` : ""} para concretar lo que necesitas y
          preparar la propuesta. Si lo prefieres, también puedes escribirnos por WhatsApp.
        </p>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <Button href={SHOW_PROJECTS ? "/proyectos" : "/servicios"} arrow>
            {SHOW_PROJECTS ? "Ver proyectos" : "Ver servicios"} mientras tanto
          </Button>
          <Button href={whatsappHref()} external variant="secondary" arrow="external">
            WhatsApp
          </Button>
        </div>
      </div>
    );
  }

  if (state.status === "fallback") {
    return (
      <div ref={resultRef} tabIndex={-1} role="alert" data-placement="formulario_alternativa" className="scroll-mt-28 border-t-[0.625rem] border-brand pt-8 outline-none">
        <p className="font-medium text-brand">Un paso más</p>
        <h2 className="d-3 mt-4 max-w-[26ch]">No hemos podido enviar el formulario automáticamente.</h2>
        <p className="t-lead mt-5 max-w-[46ch] text-muted">
          Tu mensaje está listo. Elige cómo enviárnoslo y se abrirá con todo lo que has escrito:
        </p>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <Button href={mailtoHref(`Solicitud de propuesta: ${state.values.business}`, state.summary)} arrow>
            Enviar por email
          </Button>
          <Button href={whatsappHref(state.summary)} external variant="secondary" arrow="external">
            Enviar por WhatsApp
          </Button>
        </div>
        <details className="mt-8 border-t border-line pt-5">
          <summary className="cursor-pointer text-[0.9375rem] font-medium">Ver el mensaje</summary>
          <pre className="t-xs mt-4 whitespace-pre-wrap bg-mist p-5 font-sans text-ink-soft">{state.summary}</pre>
        </details>
      </div>
    );
  }

  return (
    <form ref={formRef} action={formAction} noValidate aria-describedby="form-nota" className="relative flex flex-col gap-7">
      {errorCount > 0 ? (
        <div role="alert" className="rounded-xl border border-danger/20 bg-danger-tint px-5 py-4 text-danger">
          {errorCount === 1 ? "Hay un campo por revisar." : `Hay ${errorCount} campos por revisar.`}
        </div>
      ) : null}

      {/* Antispam: invisible para personas, visible para bots */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company_url">No rellenes este campo</label>
        <input id="company_url" name="company_url" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={elapsedRef} type="hidden" name="elapsed_ms" defaultValue="" />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field id="name" label="Nombre" error={errors.name}>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            defaultValue={values.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={describedBy("name", errors.name)}
          />
        </Field>
        <Field id="email" label="Email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            defaultValue={values.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={describedBy("email", errors.email)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field id="business" label="Empresa o negocio" error={errors.business}>
          <Input
            id="business"
            name="business"
            autoComplete="organization"
            required
            defaultValue={values.business}
            aria-invalid={Boolean(errors.business)}
            aria-describedby={describedBy("business", errors.business)}
          />
        </Field>
        <Field id="phone" label="Teléfono" optional error={errors.phone} className={extra}>
          <Input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue={values.phone}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={describedBy("phone", errors.phone)}
          />
        </Field>
      </div>

      {extra ? (
        <button type="button" onClick={() => setMore(true)} className="form-more -my-2 flex min-h-12 items-center gap-2.5 self-start text-left font-medium text-brand md:hidden">
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0" fill="none">
            <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          Añadir teléfono, sector o web actual
        </button>
      ) : null}

      <div className={cn("grid grid-cols-1 gap-6 sm:grid-cols-2", extra)}>
        <Field id="sector" label="Sector" optional error={errors.sector}>
          <Select
            id="sector"
            name="sector"
            defaultValue={values.sector}
            aria-invalid={Boolean(errors.sector)}
            aria-describedby={describedBy("sector", errors.sector)}
          >
            <option value="">Elige una opción</option>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="website" label="Web actual" optional hint="Si tienes web, ficha de Google o redes.">
          <Input
            id="website"
            name="website"
            inputMode="url"
            autoComplete="url"
            placeholder="tuempresa.es"
            defaultValue={values.website}
            aria-describedby={describedBy("website", undefined, "Si tienes web, ficha de Google o redes.")}
          />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 flex w-full items-baseline justify-between text-[0.9375rem] font-medium">
          ¿Qué necesitas?
          <span className="t-xs font-normal text-muted">Opcional</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((interest) => (
            <label key={interest} className="group relative cursor-pointer">
              <input
                type="checkbox"
                name="interests"
                value={interest}
                defaultChecked={values.interests.includes(interest)}
                className="peer absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="flex min-h-11 items-center rounded-full border border-line-strong px-4 py-2 text-[1rem] transition-colors duration-200 group-hover:border-ink peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2">
                {interest}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="message" label="Cuéntanos tu proyecto" optional>
        <Textarea
          id="message"
          name="message"
          rows={5}
          maxLength={2000}
          placeholder="Por ejemplo: nuestra web tiene años, no explica bien los servicios y casi nadie nos escribe por ahí."
          defaultValue={values.message}
        />
      </Field>

      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3.5">
          <input
            type="checkbox"
            name="consent"
            defaultChecked={values.consent}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={describedBy("consent", errors.consent)}
            className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--color-brand)]"
          />
          <span className="t-small text-ink-soft">
            He leído la{" "}
            <Link href="/privacidad" className="font-medium text-brand underline underline-offset-4">
              política de privacidad
            </Link>{" "}
            y acepto que Potenaris use estos datos para responder a mi solicitud.
          </span>
        </label>
        {errors.consent ? (
          <p id="consent-error" className="t-small pl-8 text-danger">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col items-start gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p id="form-nota" className="t-small max-w-[34ch] text-muted">
          Sin compromiso. Te responde una persona, no un sistema automático.
        </p>
        <button
          type="submit"
          onClick={stampElapsed}
          disabled={pending}
          aria-busy={pending}
          className="group inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-brand px-8 text-[1.0625rem] font-medium text-white transition-colors duration-300 hover:bg-brand-hover disabled:cursor-progress disabled:opacity-70 sm:w-auto"
        >
          {pending ? (
            <>
              <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Enviando…
            </>
          ) : (
            <>
              Solicitar propuesta
              <Arrow className="arrow-nudge" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
