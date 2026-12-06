import Link from "next/link";
import { address, contacts, hours, navigation, site } from "@/data/site";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { IconInstagram, IconTelegram, IconWhatsApp } from "@/components/ui/Icons";

const socials = [
  { label: "Instagram", href: contacts.instagram, Icon: IconInstagram },
  { label: "Telegram", href: contacts.telegram, Icon: IconTelegram },
  { label: "WhatsApp", href: contacts.whatsapp, Icon: IconWhatsApp },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink pb-24 text-white/80 sm:pb-0">
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:py-20">
        <div className="max-w-sm">
          <Link href="/" className="font-serif text-3xl font-semibold text-white">
            {site.name}
          </Link>
          <p className="mt-4 text-[15px] leading-relaxed text-white/60">{site.description}</p>
          <ButtonLink href="/booking" size="sm" className="mt-6">
            Забронировать стол
          </ButtonLink>
        </div>

        <nav aria-label="Навигация в подвале">
          <h2 className="mb-5 font-sans text-sm font-semibold uppercase tracking-[0.18em] text-white">
            Разделы
          </h2>
          <ul className="space-y-3 text-[15px]">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-5 font-sans text-sm font-semibold uppercase tracking-[0.18em] text-white">
            Часы работы
          </h2>
          <dl className="space-y-3 text-[15px]">
            {hours.map((h) => (
              <div key={h.days} className="flex justify-between gap-4 lg:block">
                <dt className="text-white/50">{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <address className="not-italic">
          <h2 className="mb-5 font-sans text-sm font-semibold uppercase tracking-[0.18em] text-white">
            Контакты
          </h2>
          <ul className="space-y-3 text-[15px]">
            <li>{address.full}</li>
            <li>
              <a href={contacts.phoneHref} className="transition-colors hover:text-white">
                {contacts.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${contacts.email}`} className="break-all transition-colors hover:text-white">
                {contacts.email}
              </a>
            </li>
          </ul>
          <ul className="mt-6 flex gap-3">
            {socials.map(({ label, href, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-ink"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
        </address>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-sm text-white/40 sm:flex-row sm:justify-between">
          <p>© {year} {site.name}. Все права защищены.</p>
          <p>Ресторан авторской кухни</p>
        </Container>
      </div>
    </footer>
  );
}
