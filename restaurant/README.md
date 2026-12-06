# «Гранат» — сайт ресторана

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Framer Motion

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Структура

```
src/
  app/
    layout.tsx        общий layout: шрифты, SEO-метаданные, JSON-LD, Header/Footer
    template.tsx      мягкий переход между страницами
    globals.css       дизайн-токены (@theme): цвета, шрифты, тени
    page.tsx          главная
    menu/page.tsx     меню
    not-found.tsx, sitemap.ts, robots.ts
  components/
    layout/           Header, Footer, MobileBookingBar, Providers
    home/             Hero, AboutTeaser, PopularDishes, Gallery, Reviews, Location
    menu/             MenuView (sticky-фильтр категорий + сетка блюд)
    ui/               Button, Container, Section, SectionHeading, Reveal, DishCard, SmartImage, Icons
  data/               ВСЕ данные сайта
    site.ts           название, контакты, адрес, часы, навигация
    menu.ts           категории и блюда, популярные блюда для главной
    reviews.ts        отзывы
    images.ts         фото hero / галереи
    about.ts          текст блока «О ресторане»
  lib/                formatPrice, cn, motion-варианты
```

Фото — плейсхолдеры с Unsplash (`src/data/images.ts`, `src/data/menu.ts`); замените на свои.
Если изображение не загрузилось, показывается аккуратная заглушка.
