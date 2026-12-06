"use client";

import { motion } from "framer-motion";
import type { Dish } from "@/data/menu";
import { tagLabels } from "@/data/menu";
import { formatPrice, cn } from "@/lib/format";
import { SmartImage } from "./SmartImage";

type Props = {
  dish: Dish;
  /** Для первых карточек на экране — грузим изображение приоритетно */
  priority?: boolean;
  className?: string;
};

export function DishCard({ dish, priority, className }: Props) {
  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-card transition-shadow duration-300 hover:shadow-card-hover",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#efe6dd]">
        <SmartImage
          src={dish.image}
          alt={dish.name}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 45vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {dish.tags && dish.tags.length > 0 && (
          <ul className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {dish.tags.map((tag) => (
              <li
                key={tag}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-sm",
                  tag === "popular" && "bg-wine text-white",
                  tag === "vegetarian" && "bg-olive text-white",
                  tag === "spicy" && "bg-white/90 text-wine",
                  tag === "new" && "bg-white/90 text-ink",
                )}
              >
                {tagLabels[tag]}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="text-2xl">{dish.name}</h3>
        <p className="mt-2 text-[15px] text-ink/65">{dish.description}</p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-5">
          {dish.weight ? (
            <span className="text-sm text-ink/45">{dish.weight}</span>
          ) : (
            <span />
          )}
          <span className="font-serif text-2xl font-semibold text-wine">
            {formatPrice(dish.price)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
