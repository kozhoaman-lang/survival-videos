/** Все фотографии сайта в одном месте — легко заменить на собственные. */

const unsplash = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const images = {
  hero: unsplash("photo-1414235077428-338989a2e8c0", 2400),
  about: unsplash("photo-1600565193348-f74bd3c7ccdf", 1400),
  aboutSecondary: unsplash("photo-1551218808-94e220e084d2", 1000),
} as const;

export type GalleryImage = { src: string; alt: string };

export const gallery: GalleryImage[] = [
  { src: unsplash("photo-1517248135467-4c7edcad34c4", 1400), alt: "Главный зал ресторана вечером" },
  { src: unsplash("photo-1510812431401-41d2bd2722f3", 1000), alt: "Бокалы красного вина на столе" },
  { src: unsplash("photo-1555396273-367ea4eb4db5", 1000), alt: "Уютные столики у окна" },
  { src: unsplash("photo-1466978913421-dad2ebd01d17", 1000), alt: "Шеф за работой на открытой кухне" },
  { src: unsplash("photo-1514933651103-005eec06c04b", 1000), alt: "Барная стойка с мягким светом" },
  { src: unsplash("photo-1559339352-11d035aa65de", 1400), alt: "Летняя терраса ресторана" },
];

export { unsplash };
