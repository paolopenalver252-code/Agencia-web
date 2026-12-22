import { Button } from "@/components/ui/button";
import { PRIMARY_CTA, whatsappHref } from "@/lib/site";
import { Words } from "@/components/ui/words";

/** Cierre común: una frase a gran tamaño y qué pasa al escribir. */
export function FinalCta({
  title = "Cuéntanos qué necesita tu empresa.",
  lead = "Te respondemos personalmente y, si encaja, te enviamos una propuesta por escrito con alcance, plazos e inversión. Sin compromiso.",
  href = PRIMARY_CTA.href,
  action = PRIMARY_CTA.label,
}: {
  title?: string;
  lead?: string;
  href?: string;
  action?: string;
}) {
  return (
    <section aria-labelledby="cierre-title" className="bg-stage py-20 md:py-36 lg:py-44">
      <div className="shell grid grid-cols-1 gap-6 md:gap-12 lg:grid-cols-12 lg:gap-10">
        <h2 id="cierre-title" className="d-close lg:col-span-11" data-reveal="words">
          <Words>{title}</Words>
        </h2>
        <div className="lg:col-span-6 lg:col-start-7" data-reveal>
          <p className="t-lead max-w-[44ch] text-ink-soft">{lead}</p>
          <div className="mt-8 flex flex-col gap-1 md:gap-3 md:flex-row md:flex-wrap">
            <Button href={href} size="lg" arrow className="md:px-8">
              {action}
            </Button>
            <Button href={whatsappHref()} external variant="secondary" size="lg" arrow="external" className="btn-soft">
              WhatsApp
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
