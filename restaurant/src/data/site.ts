/**
 * Общие данные ресторана: название, контакты, адрес, часы работы, навигация.
 * Меняйте здесь — значения подтянутся на всех страницах.
 */

export const site = {
  name: "Гранат",
  tagline: "Ресторан авторской кухни",
  description:
    "«Гранат» — ресторан авторской кухни в центре города. Сезонные продукты от фермеров, открытый огонь, домашняя выпечка и тёплая атмосфера для ужина с близкими.",
  url: "https://granat-restaurant.ru",
  locale: "ru_RU",
} as const;

export const contacts = {
  phone: "+7 (495) 123-45-67",
  phoneHref: "tel:+74951234567",
  whatsapp: "https://wa.me/74951234567",
  email: "hello@granat-restaurant.ru",
  instagram: "https://instagram.com/granat.restaurant",
  telegram: "https://t.me/granat_restaurant",
} as const;

export const address = {
  street: "ул. Пречистенка, 12",
  city: "Москва",
  metro: "м. Кропоткинская, 5 минут пешком",
  full: "Москва, ул. Пречистенка, 12",
  coords: { lat: 55.7419, lng: 37.5975 },
} as const;

export type WorkingHours = {
  days: string;
  time: string;
  /** Формат schema.org для SEO */
  schema: string;
};

export const hours: WorkingHours[] = [
  { days: "Пн — Чт", time: "12:00 — 23:00", schema: "Mo-Th 12:00-23:00" },
  { days: "Пт — Сб", time: "12:00 — 01:00", schema: "Fr-Sa 12:00-01:00" },
  { days: "Вс", time: "12:00 — 22:00", schema: "Su 12:00-22:00" },
];

export type NavItem = { label: string; href: string };

export const navigation: NavItem[] = [
  { label: "Главная", href: "/" },
  { label: "Меню", href: "/menu" },
  { label: "О нас", href: "/about" },
  { label: "Бронирование", href: "/booking" },
];

export const bookingHref = "/booking";
