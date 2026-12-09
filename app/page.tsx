import { Hero } from "@/components/home/hero";
import { Approach } from "@/components/home/approach";
import { ServicesOverview } from "@/components/home/services-overview";
import { ScrollLine } from "@/components/home/scroll-line";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { MethodTimeline } from "@/components/home/method-timeline";
import { Reasons } from "@/components/home/reasons";
import { Faq } from "@/components/sections/faq";
import { FinalCta } from "@/components/sections/final-cta";

export default function Home() {
  return (
    <>
      <Hero />
      {/* La línea de scroll recorre estas dos secciones */}
      <ScrollLine>
        <Approach />
        <ServicesOverview />
      </ScrollLine>
      <FeaturedProjects />
      <MethodTimeline />
      <Reasons />
      <Faq limit={6} />
      <FinalCta />
    </>
  );
}
