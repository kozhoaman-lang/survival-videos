"use client";

import { motion } from "framer-motion";
import { featuredDishes } from "@/data/menu";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { DishCard } from "@/components/ui/DishCard";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { fadeUp, stagger } from "@/lib/motion";

export function PopularDishes() {
  return (
    <Section className="bg-white/50">
      <Container>
        <SectionHeading
          eyebrow="Выбор гостей"
          title="Популярные блюда"
          description="То, ради чего к нам возвращаются снова и снова."
        />
        <motion.ul
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger(0.12)}
          className="mt-14 grid gap-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-8"
        >
          {featuredDishes.map((dish) => (
            <motion.li key={dish.id} variants={fadeUp}>
              <DishCard dish={dish} />
            </motion.li>
          ))}
        </motion.ul>
        <div className="mt-14 text-center">
          <ButtonLink href="/menu" variant="secondary">
            Всё меню
          </ButtonLink>
        </div>
      </Container>
    </Section>
  );
}
