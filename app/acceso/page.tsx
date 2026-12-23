import { Mark } from "@/components/brand/mark";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/seo";
import { PRODUCTS, productContactHref } from "@/lib/content/software";
import { whatsappHref } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Acceso de clientes",
  description: "El acceso al software de Potenaris es por invitación.",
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
          Acceso con invitación.
        </h1>
        <p className="t-lead rise-in mt-6 max-w-[52ch] text-ink-soft">
          Potenaris CRM está en acceso anticipado, solo para empresas invitadas. Estamos preparando la entrada en
          app.potenaris.com para las primeras. Si quieres ser una de ellas, escríbenos y te lo enseñamos.
        </p>
        <div className="rise-in mt-9 flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <Button href={productContactHref(PRODUCTS[0])} size="lg" arrow>
            Solicitar información
          </Button>
          <Button href={whatsappHref()} external size="lg" variant="secondary" arrow="external">
            Ya soy cliente, necesito ayuda
          </Button>
        </div>
      </div>
    </section>
  );
}
