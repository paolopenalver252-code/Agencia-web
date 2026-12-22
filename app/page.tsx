import { Hero } from "@/components/home/hero";
import { ScrollLine } from "@/components/home/scroll-line";
import { Approach } from "@/components/home/approach";
import { ServicesOverview } from "@/components/home/services-overview";
import { SoftwareOverview } from "@/components/home/software-overview";
import { MethodOverview } from "@/components/home/method-overview";
import { Reasons } from "@/components/home/reasons";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";

export default function HomePage() {
  return (
    <>
      <Hero />
      {/* Secciones originales, conservadas tal cual por petición del propietario
          (2026-12-22). La línea de scroll recorre las dos. */}
      <ScrollLine>
        <Approach />
        <ServicesOverview />
      </ScrollLine>
      <SoftwareOverview />
      <MethodOverview />
      <Reasons />
      <Faq limit={6} />
      <FinalCta />
    </>
  );
}
