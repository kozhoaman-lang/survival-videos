"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { dishes, menuCategories, type MenuCategoryId } from "@/data/menu";
import { Container } from "@/components/ui/Container";
import { DishCard } from "@/components/ui/DishCard";
import { cn } from "@/lib/format";

type Filter = MenuCategoryId | "all";

const tabs: { id: Filter; label: string }[] = [{ id: "all", label: "Всё меню" }, ...menuCategories];

export function MenuView() {
  const [active, setActive] = useState<Filter>("all");

  const groups = useMemo(
    () =>
      menuCategories
        .filter((c) => active === "all" || c.id === active)
        .map((c) => ({ ...c, items: dishes.filter((d) => d.category === c.id) }))
        .filter((g) => g.items.length > 0),
    [active],
  );

  const select = (id: Filter) => {
    setActive(id);
    // Возвращаем к началу списка, если пользователь уже прокрутил вниз
    const anchor = document.getElementById("menu-list");
    if (anchor && anchor.getBoundingClientRect().top < 0) {
      window.scrollTo({ top: window.scrollY + anchor.getBoundingClientRect().top - 150, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Sticky-фильтр категорий под хедером */}
      <div className="sticky top-[72px] z-30 border-y border-ink/10 bg-cream/90 backdrop-blur-md lg:top-20">
        <div className="mx-auto w-full max-w-[1280px] md:px-12 xl:px-20">
          <div
            role="tablist"
            aria-label="Категории меню"
            className="flex gap-2 overflow-x-auto px-6 py-3 [scrollbar-width:none] md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab) => {
              const selected = active === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="menu-list"
                  onClick={() => select(tab.id)}
                  className={cn(
                    "relative shrink-0 rounded-full px-5 py-2.5 text-[15px] font-medium transition-colors duration-300",
                    selected ? "text-white" : "text-ink/70 hover:text-ink",
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="menu-tab-pill"
                      className="absolute inset-0 rounded-full bg-wine"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <Container id="menu-list" role="tabpanel" className="py-16 lg:py-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-20 lg:space-y-24"
          >
            {groups.map((group, gi) => (
              <section key={group.id} aria-labelledby={`cat-${group.id}`}>
                <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-ink/10 pb-4 lg:mb-10">
                  <h2 id={`cat-${group.id}`} className="text-[32px] md:text-[40px]">
                    {group.label}
                  </h2>
                  <span className="text-sm text-ink/50">
                    {group.items.length} {plural(group.items.length)}
                  </span>
                </div>
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                  {group.items.map((dish, i) => (
                    <motion.li
                      key={dish.id}
                      initial={{ opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <DishCard dish={dish} priority={gi === 0 && i < 3} />
                    </motion.li>
                  ))}
                </ul>
              </section>
            ))}
          </motion.div>
        </AnimatePresence>
      </Container>
    </>
  );
}

function plural(n: number) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "позиция";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "позиции";
  return "позиций";
}
