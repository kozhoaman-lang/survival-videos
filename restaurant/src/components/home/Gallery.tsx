"use client";

import { motion } from "framer-motion";
import { gallery } from "@/data/images";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SmartImage } from "@/components/ui/SmartImage";
import { fadeUp, stagger } from "@/lib/motion";
import { cn } from "@/lib/format";

/** Мозаика для 6 фото: 2 колонки на мобильном, 4×3 на десктопе */
const layout = [
  "col-span-2 lg:row-span-2",
  "",
  "lg:row-span-2",
  "",
  "lg:col-span-2",
  "col-span-2",
];

export function Gallery() {
  return (
    <Section aria-labelledby="gallery-title">
      <Container>
        <SectionHeading
          eyebrow="Атмосфера"
          title="Место, где хочется задержаться"
          description="Мягкий свет, живой огонь на кухне и музыка, под которую легко говорить."
        />
        <motion.ul
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger(0.08)}
          className="mt-14 grid grid-flow-dense auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] md:gap-4 lg:mt-16 lg:auto-rows-[240px] lg:grid-cols-4"
        >
          {gallery.map((img, i) => (
            <motion.li
              key={img.src}
              variants={fadeUp}
              className={cn(
                "group relative overflow-hidden rounded-2xl bg-[#efe6dd]",
                layout[i],
              )}
            >
              <SmartImage
                src={img.src}
                alt={img.alt}
                fill
                sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <p className="pointer-events-none absolute bottom-4 left-4 right-4 translate-y-2 text-sm text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {img.alt}
              </p>
            </motion.li>
          ))}
        </motion.ul>
      </Container>
    </Section>
  );
}
