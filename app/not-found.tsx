import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Words } from "@/components/ui/words";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe o ha cambiado de dirección.",
  alternates: { canonical: null },
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] items-center pb-20 pt-36">
      <div className="shell">
        <Eyebrow>Error 404</Eyebrow>
        <h1 className="words-load t-h1 mt-6 max-w-[24ch]">
          <Words>Esta página no existe, o ya no está aquí.</Words>
        </h1>
        <p className="t-lead mt-6 max-w-[44ch] text-muted">
          Puede que el enlace sea antiguo o que la dirección tenga un error. Desde aquí puedes volver al inicio o ir
          directamente a lo que buscabas.
        </p>
        <div className="mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <Button href="/" size="lg" arrow>
            Volver al inicio
          </Button>
          <Button href="/servicios" size="lg" variant="secondary">
            Servicios
          </Button>
          <Button href="/proyectos" size="lg" variant="secondary">
            Proyectos
          </Button>
        </div>
      </div>
    </section>
  );
}
