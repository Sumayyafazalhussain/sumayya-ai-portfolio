import { services } from "@/data/services";
import SectionHeader from "@/components/ui/SectionHeader";
import FlipCard from "@/components/ui/FlipCard";
import { Stagger } from "@/components/animations/Reveal";

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader
          index={2}
          label="Services"
          id="services-title"
          title="What I can"
          accent="build for you."
          doodle="squiggle"
          lede="Hover, tap or focus a card to see what you get."
        />
        <Stagger as="ul" gap={0.06} className="mt-12 grid grid-cols-1 gap-3 xs:grid-cols-2 md:mt-14 lg:grid-cols-4 lg:gap-4">
          {services.map((s, i) => (
            <FlipCard key={s.title} service={s} index={i} />
          ))}
        </Stagger>
      </div>
    </section>
  );
}
