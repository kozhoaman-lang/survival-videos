import type { Metadata } from "next";
import { MenuView } from "@/components/menu/MenuView";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Меню",
  description:
    "Меню ресторана «Гранат»: закуски, салаты, супы, стейки на открытом огне, паста, десерты и напитки. Сезонные продукты и честные цены.",
  alternates: { canonical: "/menu" },
};

export default function MenuPage() {
  return (
    <>
      <header className="pt-36 pb-12 lg:pt-44 lg:pb-16">
        <Container>
          <SectionHeading
            as="h1"
            eyebrow="Меню"
            title="Сезонная кухня"
            description="Готовим из продуктов фермеров Подмосковья. Сообщите официанту об аллергиях — мы адаптируем блюдо."
          />
        </Container>
      </header>

      <MenuView />

      <Container className="pb-20 lg:pb-[120px]">
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-card p-8 text-center shadow-card md:p-12">
          <h2 className="text-[32px] md:text-[40px]">Ждём вас за столом</h2>
          <p className="max-w-xl text-ink/70 md:text-lg">
            Забронируйте стол заранее — особенно на вечер пятницы и субботы.
          </p>
          <ButtonLink href="/booking">Забронировать стол</ButtonLink>
        </div>
      </Container>
    </>
  );
}
