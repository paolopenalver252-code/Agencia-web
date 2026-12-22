import Link from "next/link";
import { ServiceVisual } from "@/components/services/service-visual";
import { Arrow } from "@/components/ui/arrow";
import { Swipe } from "@/components/ui/swipe";
import { SERVICES } from "@/lib/content/services";

/** Servicios en teléfono: tres tarjetas que se deslizan; cada una entera es un enlace. */
export function ServicesSwipe() {
  return (
    <div className="shell mt-8 md:hidden">
      <Swipe label="Servicios">
        {SERVICES.map((s) => (
          <li key={s.id}>
            <Link href={`/servicios#${s.id}`} className="flex h-full flex-col rounded-2xl border border-line bg-surface p-2">
              <span className="flex h-52 items-center overflow-hidden rounded-xl bg-mist/60 px-8">
                <ServiceVisual id={s.id} className="w-full [zoom:0.68]" />
              </span>
              <span className="flex flex-1 flex-col px-3 pb-3 pt-5">
                <span className="d-4">{s.name}</span>
                <span className="mt-2 text-muted">{s.claim}</span>
                <span className="mt-auto flex items-center gap-2 pt-5 font-medium text-brand">
                  Ver el servicio
                  <Arrow />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </Swipe>
    </div>
  );
}
