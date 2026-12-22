import { Mark } from "@/components/brand/mark";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Acceso de clientes",
  description: "El acceso al software de Potenaris todavía no está abierto.",
  path: "/acceso",
  noindex: true,
});

/**
 * Estado temporal de «Iniciar sesión». Sin formulario a propósito: aquí no hay
 * autenticación ni se finge. La real está en el portal, app.potenaris.com; cuando
 * abra, basta con definir NEXT_PUBLIC_APP_URL (lib/site.ts) y esta página redirige.
 */
export default function AccesoPage() {
  return (
    <section aria-labelledby="acceso-title" className="flex min-h-[92svh] items-center bg-stage pb-20 pt-32 md:pt-40">
      <div className="shell">
        <Mark className="rise-in h-16 md:h-24" />
        <h1 id="acceso-title" className="d-1 rise-in mt-10 max-w-[13ch]">
          El acceso de clientes aún no está abierto.
        </h1>
        <p className="t-lead rise-in mt-6 max-w-[52ch] text-ink-soft">
          Desde aquí entrarás a app.potenaris.com con tu cuenta, al espacio de tu empresa y al software que tengas contratado.
          Se abrirá con el primer producto, Potenaris CRM, que está en desarrollo.
        </p>
        <div className="rise-in mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <Button href="/software/crm" size="lg" arrow>
            Ver cómo va el CRM
          </Button>
          <Button href={whatsappHref()} external size="lg" variant="secondary" arrow="external">
            Ya soy cliente, necesito ayuda
          </Button>
        </div>
      </div>
    </section>
  );
}
