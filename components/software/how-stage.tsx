import Image from "next/image";
import scene from "@/public/images/escenarios/crm-ficha.webp";
import { cn } from "@/lib/utils";

const EASE = "transition-[opacity,transform] duration-700 ease-(--ease-out-expo)";
const PANEL = "absolute rounded-xl bg-white shadow-(--shadow-device)";

/** Un dato de la ficha: una línea gris hasta que le llega su paso. */
function Slot({ on, delay = 0, bar = "w-32", children }: { on: boolean; delay?: number; bar?: string; children: React.ReactNode }) {
  return (
    <span className="relative flex min-h-5 min-w-0 items-center">
      <span className={cn("absolute left-0 h-2 rounded-full bg-[#e9edf1] transition-opacity duration-500", bar, on && "opacity-0")} />
      <span className={cn("relative min-w-0 flex-1", EASE, !on && "translate-y-1.5 opacity-0")} style={{ transitionDelay: on ? `${delay}ms` : "0ms" }}>
        {children}
      </span>
    </span>
  );
}

/** Pieza suelta que acompaña a un solo paso. */
function Piece({ on, className, children }: { on: boolean; className: string; children: React.ReactNode }) {
  return (
    <div className={cn(PANEL, EASE, on ? "delay-200" : "translate-y-5 scale-[0.96] opacity-0", className)}>
      {children}
    </div>
  );
}

function Avatar({ children, dark = false }: { children: string; dark?: boolean }) {
  return (
    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[0.625rem] font-semibold", dark ? "bg-[#123a5a] text-white" : "bg-[#dfe8f0] text-[#123a5a]")}>
      {children}
    </span>
  );
}

const DATA = [
  ["Llega desde", "Tu web"],
  ["Necesita", "Una primera reunión"],
];
const HISTORY = [
  ["Llamada", "Quiere venir con su socia.", "Hoy, 10:20"],
  ["Email", "Le enviamos la información.", "Ayer, 12:45"],
];
const TEAM = [
  ["LR", "Lucía R."],
  ["AV", "Andrés V."],
  ["CM", "Carmen M."],
];
const WEEK = [["L", "12"], ["M", "13"], ["X", "14"], ["J", "15"], ["V", "16"]];

/**
 * Escenario de «Cómo funciona»: la misma ficha en los cinco pasos (`step`, 1 a 5),
 * que se va llenando. Decorativo (lo cuenta el texto de al lado) y con datos
 * ficticios. Las medidas son de un lienzo de 35 × 33 rem que se escala con `zoom`.
 */
export function HowStage({ step, className, zoom, sizes }: { step: number; className?: string; zoom: string; sizes: string }) {
  return (
    <div aria-hidden className={cn("relative isolate grid select-none place-items-center overflow-hidden bg-[#2c4f77]", className)}>
      <Image src={scene} alt="" fill sizes={sizes} className="-z-10 object-cover object-bottom" />
      <div className={cn("relative h-[33rem] w-[35rem] text-[0.8125rem] leading-5 text-[#4b545e]", zoom)}>
        {/* 1. La solicitud, en la web */}
        <div className={cn(PANEL, EASE, "left-[6.5rem] top-[4.5rem] z-10 w-[22rem] overflow-hidden", step > 1 && "-translate-y-16 scale-[0.94] opacity-0")}>
          <div className="flex h-9 items-center gap-1.5 border-b border-[#e3e6ea] bg-[#f7f8f9] px-3.5">
            <span className="size-2 rounded-full bg-[#d3dae1]" />
            <span className="size-2 rounded-full bg-[#d3dae1]" />
            <span className="size-2 rounded-full bg-[#d3dae1]" />
            <span className="ml-2 text-xs text-[#66707b]">Tu web</span>
          </div>
          <div className="p-6">
            <p className="text-[1.25rem] font-semibold tracking-tight text-[#0b0f14]">¿Hablamos?</p>
            <p className="mt-5 text-xs text-[#66707b]">Nombre</p>
            <p className="mt-1.5 rounded-md border border-[#dfe4e9] px-3 py-2 text-[#0b0f14]">Marta Ibáñez</p>
            <p className="mt-4 text-xs text-[#66707b]">¿Qué necesitas?</p>
            <p className="mt-1.5 h-20 rounded-md border border-[#dfe4e9] px-3 py-2 text-[#0b0f14]">Me gustaría tener una primera reunión con vosotros.</p>
            <p className="mt-5 rounded-md bg-[#173d63] py-2.5 text-center font-medium text-white">Enviar</p>
          </div>
        </div>

        {/* 2 a 5. La ficha */}
        <div className={cn(PANEL, EASE, "left-[4.5rem] top-6 w-[26rem]", step < 2 ? "translate-y-16 scale-[0.96] opacity-0" : "delay-100")}>
          <div className="flex items-center gap-3.5 p-6 pb-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#173d63] text-sm font-semibold text-white">MI</span>
            <div className="min-w-0 flex-1">
              <p className="text-[1.1875rem] font-semibold leading-6 tracking-tight text-[#0b0f14]">Marta Ibáñez</p>
              <p>Clienta nueva</p>
            </div>
          </div>
          <div className="space-y-2.5 border-t border-[#e9edf1] px-6 py-4">
            {DATA.map(([k, v], i) => (
              <div key={k} className="grid grid-cols-[7rem_1fr]">
                <span className="text-[#66707b]">{k}</span>
                <Slot on={step >= 2} delay={350 + i * 90}>
                  <span className="text-[#0b0f14]">{v}</span>
                </Slot>
              </div>
            ))}
            <div className="grid h-7 grid-cols-[7rem_1fr] items-center">
              <span className="text-[#66707b]">Responsable</span>
              <Slot on={step >= 3} delay={300} bar="w-24">
                <span className="flex items-center gap-2 text-[#0b0f14]">
                  <Avatar dark>LR</Avatar>
                  Lucía R.
                </span>
              </Slot>
            </div>
          </div>
          <div className="border-t border-[#e9edf1] px-6 py-4">
            <p className="text-xs font-medium text-[#66707b]">Historial</p>
            {HISTORY.map(([kind, text, when], i) => (
              <div key={kind} className="mt-3 h-10">
                <Slot on={step >= 4} delay={150 + i * 140} bar={i ? "w-52" : "w-64"}>
                  <span className="flex justify-between text-xs text-[#66707b]">
                    <span className="font-medium text-[#0b0f14]">{kind}</span>
                    {when}
                  </span>
                  <span className="block">{text}</span>
                </Slot>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-[7rem_1fr] border-t border-[#e9edf1] px-6 py-4">
            <span className="text-[#66707b]">Siguiente paso</span>
            <Slot on={step >= 5} delay={300} bar="w-40">
              <span className="font-medium text-[#0b0f14]">Reunión, jueves a las 10:00</span>
            </Slot>
          </div>
        </div>

        {/* Lo que acompaña a cada paso */}
        <Piece on={step === 2} className="left-[17.5rem] top-[16.5rem] flex w-[16.5rem] items-center gap-3 p-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#edf3ef] text-[#3f614c]">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <span>
            <span className="block font-medium text-[#0b0f14]">No está repetida</span>
            Es la primera vez que escribe.
          </span>
        </Piece>
        <Piece on={step === 3} className="left-[20.5rem] top-[15.5rem] w-[13.5rem] p-2">
          <span className="block px-2.5 pb-1.5 pt-2 text-xs text-[#66707b]">Tu equipo</span>
          {TEAM.map(([k, name], i) => (
            <span key={k} className={cn("flex items-center gap-2.5 rounded-lg px-2.5 py-2", i === 0 && "bg-[#edf3f7] font-medium text-[#0b0f14]")}>
              <Avatar dark={i === 0}>{k}</Avatar>
              {name}
            </span>
          ))}
        </Piece>
        <Piece on={step === 5} className="left-[17rem] top-[26.75rem] w-[17.5rem] p-4">
          <span className="flex justify-between">
            {WEEK.map(([d, n]) => (
              <span key={d} className={cn("grid w-11 justify-items-center rounded-lg py-1.5", d === "J" ? "bg-[#173d63] text-white" : "text-[#66707b]")}>
                <span className="text-[0.6875rem]">{d}</span>
                <span className="text-[0.9375rem] font-semibold">{n}</span>
              </span>
            ))}
          </span>
        </Piece>
      </div>
    </div>
  );
}
