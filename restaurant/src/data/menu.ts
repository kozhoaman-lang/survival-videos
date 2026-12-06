import { unsplash } from "./images";

export type MenuCategoryId =
  | "starters"
  | "salads"
  | "soups"
  | "mains"
  | "pasta"
  | "desserts"
  | "drinks";

export type MenuCategory = { id: MenuCategoryId; label: string };

export type Dish = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategoryId;
  image: string;
  /** Граммовка / объём */
  weight?: string;
  tags?: ("popular" | "vegetarian" | "spicy" | "new")[];
};

export const menuCategories: MenuCategory[] = [
  { id: "starters", label: "Закуски" },
  { id: "salads", label: "Салаты" },
  { id: "soups", label: "Супы" },
  { id: "mains", label: "Основные блюда" },
  { id: "pasta", label: "Паста и ризотто" },
  { id: "desserts", label: "Десерты" },
  { id: "drinks", label: "Напитки" },
];

export const tagLabels: Record<NonNullable<Dish["tags"]>[number], string> = {
  popular: "Хит",
  vegetarian: "Вегетарианское",
  spicy: "Острое",
  new: "Новинка",
};

export const dishes: Dish[] = [
  // Закуски
  {
    id: "burrata",
    name: "Буррата с томатами",
    description: "Сливочная буррата, томаты черри, базилик и масло с копчёным перцем.",
    price: 890,
    weight: "220 г",
    category: "starters",
    image: unsplash("photo-1608897013039-887f21d8c804", 900),
    tags: ["vegetarian", "popular"],
  },
  {
    id: "tartare",
    name: "Тартар из говядины",
    description: "Мраморная говядина, желток, каперсы, хрустящий багет на закваске.",
    price: 1150,
    weight: "180 г",
    category: "starters",
    image: unsplash("photo-1546964124-0cce460f38ef", 900),
  },
  {
    id: "bruschetta",
    name: "Брускетта с печёным перцем",
    description: "Хлеб на закваске, печёный перец, рикотта и мёд с тимьяном.",
    price: 620,
    weight: "160 г",
    category: "starters",
    image: unsplash("photo-1572695157366-5e585ab2b69f", 900),
    tags: ["vegetarian"],
  },

  // Салаты
  {
    id: "beet-salad",
    name: "Салат с печёной свёклой",
    description: "Свёкла с углей, козий сыр, грецкий орех и гранатовый соус.",
    price: 720,
    weight: "240 г",
    category: "salads",
    image: unsplash("photo-1512621776951-a57141f2eefd", 900),
    tags: ["vegetarian", "popular"],
  },
  {
    id: "caesar",
    name: "Цезарь с цыплёнком",
    description: "Романо, цыплёнок на гриле, пармезан, анчоусный соус и крутоны.",
    price: 790,
    weight: "260 г",
    category: "salads",
    image: unsplash("photo-1546793665-c74683f339c1", 900),
  },
  {
    id: "green-bowl",
    name: "Зелёный салат с авокадо",
    description: "Листья, авокадо, огурец, эдамаме и цитрусовая заправка.",
    price: 680,
    weight: "230 г",
    category: "salads",
    image: unsplash("photo-1540189549336-e6e99c3679fe", 900),
    tags: ["vegetarian", "new"],
  },

  // Супы
  {
    id: "borscht",
    name: "Борщ с томлёной говядиной",
    description: "Наваристый борщ, говяжья щека, сметана и пампушки с чесноком.",
    price: 590,
    weight: "350 г",
    category: "soups",
    image: unsplash("photo-1547592166-23ac45744acd", 900),
    tags: ["popular"],
  },
  {
    id: "tom-yum",
    name: "Том ям с морепродуктами",
    description: "Креветки, мидии, кальмар, кокосовое молоко и лемонграсс.",
    price: 790,
    weight: "350 г",
    category: "soups",
    image: unsplash("photo-1569562211093-4ed0d0758f12", 900),
    tags: ["spicy"],
  },

  // Основные
  {
    id: "ribeye",
    name: "Рибай на открытом огне",
    description: "Стейк сухой выдержки 28 дней, соус демиглас и печёный картофель.",
    price: 2890,
    weight: "300 г",
    category: "mains",
    image: unsplash("photo-1600891964092-4316c288032e", 900),
    tags: ["popular"],
  },
  {
    id: "duck",
    name: "Утиная ножка конфи",
    description: "Томлёная утка, пюре из сельдерея и вишнёвый соус.",
    price: 1390,
    weight: "320 г",
    category: "mains",
    image: unsplash("photo-1432139555190-58524dae6a55", 900),
  },
  {
    id: "salmon",
    name: "Лосось с цитрусовым соусом",
    description: "Филе лосося, спаржа, молодой картофель и соус беурре блан.",
    price: 1490,
    weight: "290 г",
    category: "mains",
    image: unsplash("photo-1467003909585-2f8a72700288", 900),
  },

  // Паста
  {
    id: "carbonara",
    name: "Карбонара",
    description: "Спагетти, гуанчале, желток, пекорино романо и чёрный перец.",
    price: 790,
    weight: "280 г",
    category: "pasta",
    image: unsplash("photo-1612874742237-6526221588e3", 900),
    tags: ["popular"],
  },
  {
    id: "risotto",
    name: "Ризотто с белыми грибами",
    description: "Арборио, белые грибы, пармезан и трюфельное масло.",
    price: 920,
    weight: "270 г",
    category: "pasta",
    image: unsplash("photo-1476124369491-e7addf5db371", 900),
    tags: ["vegetarian"],
  },

  // Десерты
  {
    id: "cheesecake",
    name: "Баскский чизкейк",
    description: "Карамельная корочка, нежная сердцевина и соус из лесных ягод.",
    price: 490,
    weight: "150 г",
    category: "desserts",
    image: unsplash("photo-1578985545062-69928b1d9587", 900),
    tags: ["popular"],
  },
  {
    id: "pavlova",
    name: "Павлова с гранатом",
    description: "Хрустящая меренга, маскарпоне, гранат и свежие ягоды.",
    price: 520,
    weight: "140 г",
    category: "desserts",
    image: unsplash("photo-1488477181946-6428a0291777", 900),
    tags: ["new"],
  },

  // Напитки
  {
    id: "lemonade",
    name: "Гранатовый лимонад",
    description: "Свежий гранат, лайм, мята и газированная вода.",
    price: 390,
    weight: "400 мл",
    category: "drinks",
    image: unsplash("photo-1513558161293-cdaf765ed2fd", 900),
  },
  {
    id: "flat-white",
    name: "Флэт уайт",
    description: "Двойной ристретто на зерне нашей обжарки и бархатное молоко.",
    price: 290,
    weight: "200 мл",
    category: "drinks",
    image: unsplash("photo-1509042239860-f550ce710b93", 900),
  },
];

/** id блюд, которые показываются на главной в блоке «Популярные блюда» */
export const featuredDishIds = ["ribeye", "burrata", "carbonara", "cheesecake"];

export const featuredDishes = featuredDishIds
  .map((id) => dishes.find((d) => d.id === id))
  .filter((d): d is Dish => Boolean(d));
