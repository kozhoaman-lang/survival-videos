"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { images } from "@/data/images";
import { bookingHref, site } from "@/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SmartImage } from "@/components/ui/SmartImage";
import { easeOut } from "@/lib/motion";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-ink text-white"
    >
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        <SmartImage
          src={images.hero}
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-105 object-cover"
        />
      </motion.div>
      {/* Затемнение для читаемости текста */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/45 to-black/70" />

      <Container>
        <motion.div style={{ opacity: fade }} className="max-w-3xl pt-20">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: easeOut, delay: 0.1 }}
            className="mb-6 text-sm font-medium uppercase tracking-[0.3em] text-white/80"
          >
            {site.tagline} · с 2018 года
          </motion.p>
          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easeOut, delay: 0.2 }}
            className="text-5xl font-medium md:text-6xl lg:text-[64px]"
          >
            Вкус сезона на&nbsp;открытом огне
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easeOut, delay: 0.35 }}
            className="mt-6 max-w-xl text-lg text-white/85"
          >
            Фермерские продукты, домашний хлеб и вина небольших виноделен — в&nbsp;тёплом зале
            в&nbsp;самом центре Москвы.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: easeOut, delay: 0.5 }}
            className="mt-10 flex flex-col gap-4 xs:flex-row"
          >
            <ButtonLink href={bookingHref}>Забронировать стол</ButtonLink>
            <ButtonLink href="/menu" variant="light">
              Смотреть меню
            </ButtonLink>
          </motion.div>
        </motion.div>
      </Container>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
      >
        <div className="flex h-11 w-7 justify-center rounded-full border border-white/50 pt-2">
          <motion.span
            animate={{ y: [0, 10, 0], opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="h-2 w-1 rounded-full bg-white"
          />
        </div>
      </motion.div>
    </section>
  );
}
