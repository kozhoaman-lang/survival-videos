import { aboutTeaser } from "@/data/about";
import { images } from "@/data/images";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SmartImage } from "@/components/ui/SmartImage";

export function AboutTeaser() {
  return (
    <Section aria-labelledby="about-title">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#efe6dd] shadow-card">
            <SmartImage
              src={images.about}
              alt="Шеф выкладывает блюдо на тарелку"
              fill
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -right-4 -bottom-6 hidden w-44 rounded-2xl bg-card p-5 shadow-card-hover sm:block lg:-right-10">
            <p className="font-serif text-4xl text-wine">4.9</p>
            <p className="mt-1 text-sm text-ink/60">средняя оценка гостей на картах</p>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-olive">
              {aboutTeaser.eyebrow}
            </p>
            <h2 id="about-title" className="text-[32px] md:text-[40px]">
              {aboutTeaser.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-6 space-y-4 text-ink/75 md:text-lg">
            {aboutTeaser.text.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Reveal>
          <Reveal delay={0.2}>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-y border-ink/10 py-6">
              {aboutTeaser.stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block font-serif text-3xl text-wine md:text-4xl">{s.value}</span>
                    <span className="mt-1 block text-sm text-ink/60" aria-hidden>
                      {s.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/about" variant="secondary" className="mt-10">
              Узнать больше о нас
            </ButtonLink>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
