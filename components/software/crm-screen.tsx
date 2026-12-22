import { SAMPLE_CONTACTS } from "@/lib/content/software";
import { cn } from "@/lib/utils";

const NAV = ["Hoy", "Contactos", "Equipo", "Actividad"];
const HISTORY = [
  ["Llamada", "Quiere repasar la propuesta con su socia.", "Hoy, 10:20"],
  ["Reunión", "Primera cita. Nos cuenta qué necesita.", "Lunes, 18:00"],
  ["Email", "Le enviamos la información.", "Viernes, 12:45"],
];

/**
 * Pantalla de Contactos de Potenaris CRM, redibujada en HTML con su sistema de
 * diseño (Potenaris Brain, CRM-Sistema-de-diseno): blanco, líneas de 1 px y
 * radios pequeños. Solo enseña módulos que ya existen. Datos ficticios: el pie
 * lo dice y no debe quitarse.
 */
export function CrmScreen({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  const [open] = SAMPLE_CONTACTS;
  return (
    <figure className={className}>
      <div
        aria-hidden
        className="grid select-none grid-cols-1 overflow-hidden rounded-lg border border-[#e3e6ea] bg-white text-[0.8125rem] leading-5 text-[#0b0f14] md:grid-cols-[9.5rem_1fr] lg:grid-cols-[11rem_1fr_17rem]"
      >
        <div className="hidden flex-col gap-0.5 border-r border-[#e3e6ea] bg-[#f7f8f9] p-3 md:flex">
          <p className="px-2 pb-4 pt-1 font-semibold">Grupo Olmo</p>
          {NAV.map((n) => (
            <p key={n} className={cn("rounded-md px-2 py-1.5", n === "Contactos" ? "bg-[#edf3f7] font-medium text-[#123a5a]" : "text-[#4b545e]")}>
              {n}
            </p>
          ))}
        </div>

        <div className="min-w-0">
          <div className="flex h-12 items-center justify-between border-b border-[#e3e6ea] px-4">
            <p className="text-[1.0625rem] font-semibold">Contactos</p>
            <p className="rounded-md bg-[#0b0f14] px-3 py-1.5 text-xs font-medium text-white">Nuevo contacto</p>
          </div>
          <div className="flex h-10 items-center gap-2 border-b border-[#e3e6ea] px-4 text-xs text-[#4b545e]">
            <span className="rounded border border-[#e3e6ea] px-2 py-0.5">Responsable es cualquiera</span>
            <span className="hidden rounded border border-[#e3e6ea] px-2 py-0.5 sm:inline">Ordenado por alta</span>
          </div>
          <div>
            <p className="grid h-9 grid-cols-[1.3fr_1fr] items-center gap-3 border-b border-[#e3e6ea] bg-[#f7f8f9] px-4 text-xs text-[#66707b] sm:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
              <span>Nombre</span>
              <span>Papel</span>
              <span className="hidden sm:block">Responsable</span>
              <span className="hidden sm:block">Última actividad</span>
            </p>
            {SAMPLE_CONTACTS.map((c, i) => (
              <p
                key={c.name}
                className={cn(
                  "grid h-10 grid-cols-[1.3fr_1fr] items-center gap-3 whitespace-nowrap border-b border-[#eff1f3] px-4 text-[#4b545e] last:border-0 sm:grid-cols-[1.4fr_1fr_1fr_1.1fr]",
                  c === open && "bg-[#edf3f7]",
                  i > 4 && "max-md:hidden"
                )}
              >
                <span className="truncate font-medium text-[#0b0f14]">{c.name}</span>
                <span className="truncate">{c.role}</span>
                <span className="hidden truncate sm:block">{c.agent}</span>
                <span className="hidden truncate sm:block">{c.last}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="hidden border-l border-[#e3e6ea] p-5 lg:block">
          <p className="text-[1.0625rem] font-semibold">{open.name}</p>
          <p className="mt-0.5 text-[#66707b]">
            {open.role} · la lleva {open.agent}
          </p>
          <p className="mt-6 border-b border-[#e3e6ea] pb-2 text-xs font-medium text-[#66707b]">Historial</p>
          {HISTORY.map(([kind, text, when]) => (
            <div key={when} className="border-b border-[#eff1f3] py-3 last:border-0">
              <p className="flex justify-between text-xs text-[#66707b]">
                <span className="font-medium text-[#0b0f14]">{kind}</span>
                {when}
              </p>
              <p className="mt-1 text-[#4b545e]">{text}</p>
            </div>
          ))}
        </div>
      </div>
      <figcaption className={cn("t-small mt-4", inverse ? "text-white/80" : "text-muted")}>
        Pantalla de Contactos, en desarrollo. Los nombres y los datos son ficticios.
      </figcaption>
    </figure>
  );
}
