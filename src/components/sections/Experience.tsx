import { experience } from "@/data/experience";
import SectionHeader from "@/components/ui/SectionHeader";
import Timeline from "@/components/ui/Timeline";
import Reveal from "@/components/animations/Reveal";

export default function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="relative px-5 py-9 md:px-8 md:py-14">
      <div className="mx-auto max-w-[1320px]">
        <SectionHeader index={4} label="Experience" id="experience-title" title="Where I've" accent="built things." doodle="underline" />

        <Timeline className="mt-12 space-y-5 md:mt-14 md:space-y-6">
          {experience.map((job) => (
            <li key={job.role} className="relative grid gap-3 pl-9 md:grid-cols-[13rem_1fr] md:gap-0 md:pl-0">
              {/* dot */}
              <span
                aria-hidden
                data-reveal="pop"
                className={`absolute left-0 top-[1.6rem] h-[15px] w-[15px] rounded-full border-2 md:left-[13rem] ${
                  job.current ? "border-wine bg-pink" : "border-line-strong bg-cream"
                }`}
              />
              {/* meta */}
              <Reveal variant="fade" className="md:pr-10 md:pt-5 md:text-right">
                <p className="text-[0.95rem] font-medium text-wine">{job.period}</p>
                {job.duration && <p className="mt-0.5 text-[0.88rem] text-muted">{job.duration}</p>}
                {job.current && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-wine px-2.5 py-0.5 text-[0.75rem] font-medium text-cream">Current</p>
                )}
              </Reveal>
              {/* card */}
              <Reveal variant="mask" className="md:pl-12">
                <article className="rounded-[22px] border border-line bg-sand p-5 transition-[border-color,box-shadow] duration-500 hover:border-pink hover:shadow-[0_24px_50px_-32px_rgb(107_31_46/0.45)] md:p-7">
                  <h3 className="font-display text-[clamp(1.6rem,2.4vw,2.1rem)] leading-tight text-wine">{job.role}</h3>
                  <p className="mt-1 text-[0.98rem] text-ink">
                    {job.company}
                    {job.location && <span className="text-muted"> · {job.location}</span>}
                  </p>
                  <ul className="mt-4 space-y-2.5">
                    {job.points.map((pt) => (
                      <li key={pt} className="flex gap-3 text-[0.98rem] leading-relaxed text-muted">
                        <span aria-hidden className="mt-[0.62em] h-1.5 w-1.5 shrink-0 rotate-45 bg-pink" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </Timeline>
      </div>
    </section>
  );
}
