import { address, contacts, hours } from "@/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IconClock, IconPhone, IconPin } from "@/components/ui/Icons";

const { lat, lng } = address.coords;
const d = 0.006;
const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d}%2C${lat - d / 2}%2C${lng + d}%2C${lat + d / 2}&layer=mapnik&marker=${lat}%2C${lng}`;
const routeHref = `https://yandex.ru/maps/?rtext=~${lat},${lng}&rtt=auto`;

export function Location() {
  return (
    <Section aria-labelledby="location-title">
      <Container>
        <SectionHeading eyebrow="Контакты" title="Как нас найти" />

        <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-[400px_1fr] lg:gap-8">
          <Reveal className="flex flex-col gap-6 rounded-2xl bg-card p-6 shadow-card md:p-8">
            <div className="flex gap-4">
              <IconPin className="mt-1 size-6 shrink-0 text-wine" />
              <div>
                <h3 className="text-2xl">Адрес</h3>
                <p className="mt-2">{address.full}</p>
                <p className="text-ink/60">{address.metro}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <IconClock className="mt-1 size-6 shrink-0 text-wine" />
              <div className="flex-1">
                <h3 className="text-2xl">Часы работы</h3>
                <dl className="mt-2 space-y-1">
                  {hours.map((h) => (
                    <div key={h.days} className="flex justify-between gap-4">
                      <dt className="text-ink/60">{h.days}</dt>
                      <dd className="font-medium">{h.time}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <div className="flex gap-4">
              <IconPhone className="mt-1 size-6 shrink-0 text-wine" />
              <div>
                <h3 className="text-2xl">Телефон</h3>
                <a href={contacts.phoneHref} className="mt-2 inline-block hover:text-wine">
                  {contacts.phone}
                </a>
              </div>
            </div>
            <div className="mt-auto flex flex-col gap-3 pt-2 xs:flex-row lg:flex-col xl:flex-row">
              <ButtonLink href="/booking" className="flex-1">Забронировать</ButtonLink>
              <ButtonLink href={routeHref} variant="secondary" className="flex-1">
                Построить маршрут
              </ButtonLink>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="min-h-[360px] overflow-hidden rounded-2xl bg-[#efe6dd] shadow-card lg:min-h-[480px]">
            <iframe
              title={`Карта: ${address.full}`}
              src={mapSrc}
              loading="lazy"
              className="size-full min-h-[360px] border-0 grayscale-[35%] lg:min-h-[480px]"
            />
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}
