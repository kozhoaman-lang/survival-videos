import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center pt-32 pb-20 text-center">
      <p className="font-serif text-7xl text-wine">404</p>
      <h1 className="mt-6 text-[32px] md:text-[40px]">Страница пока готовится</h1>
      <p className="mt-4 max-w-md text-ink/70">
        Такой страницы нет или она ещё в работе. Вернитесь на главную или загляните в меню.
      </p>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <ButtonLink href="/">На главную</ButtonLink>
        <ButtonLink href="/menu" variant="secondary">Меню</ButtonLink>
      </div>
    </Container>
  );
}
