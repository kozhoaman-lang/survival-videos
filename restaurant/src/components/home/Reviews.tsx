"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { reviews } from "@/data/reviews";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IconArrowLeft, IconArrowRight, IconStar } from "@/components/ui/Icons";
import { cn } from "@/lib/format";

const AUTOPLAY_MS = 7000;

export function Reviews() {
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);

  const paginate = useCallback((dir: number) => {
    setState(([i]) => [(i + dir + reviews.length) % reviews.length, dir]);
  }, []);

  const goTo = (i: number) => setState(([cur]) => [i, i > cur ? 1 : -1]);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => paginate(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, paginate]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) paginate(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) paginate(-1);
  };

  const review = reviews[index];

  return (
    <Section aria-labelledby="reviews-title" className="bg-wine text-white">
      <Container>
        <SectionHeading
          eyebrow="Отзывы"
          title="Что говорят наши гости"
          className="[&_p:first-child]:text-white/70"
        />

        <Reveal
          delay={0.1}
          className="relative mx-auto mt-12 max-w-3xl"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div
            role="region"
            aria-roledescription="карусель"
            aria-label="Отзывы гостей"
            className="relative min-h-[300px] overflow-hidden sm:min-h-[260px]"
          >
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.figure
                key={review.id}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ x: d >= 0 ? 80 : -80, opacity: 0 }),
                  center: { x: 0, opacity: 1 },
                  exit: (d: number) => ({ x: d >= 0 ? -80 : 80, opacity: 0 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={onDragEnd}
                aria-roledescription="слайд"
                aria-label={`${index + 1} из ${reviews.length}`}
                className="cursor-grab text-center active:cursor-grabbing"
              >
                <div className="flex justify-center gap-1 text-[#F5C26B]" aria-label={`Оценка ${review.rating} из 5`}>
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <IconStar key={i} className="size-5" />
                  ))}
                </div>
                <blockquote className="mt-6 font-serif text-[22px] leading-snug md:text-[28px]">
                  «{review.text}»
                </blockquote>
                <figcaption className="mt-8 text-white/75">
                  <span className="font-medium text-white">{review.author}</span>
                  <span className="mx-2" aria-hidden>·</span>
                  {review.source}, {review.date}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Предыдущий отзыв"
              className="inline-flex size-12 items-center justify-center rounded-full border border-white/40 transition-colors hover:bg-white hover:text-wine"
            >
              <IconArrowLeft />
            </button>
            <div className="flex gap-2">
              {reviews.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Отзыв ${i + 1}`}
                  aria-current={i === index}
                  className="flex size-6 items-center justify-center"
                >
                  <span
                    className={cn(
                      "h-2 rounded-full bg-white transition-all duration-300",
                      i === index ? "w-6" : "w-2 opacity-40",
                    )}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Следующий отзыв"
              className="inline-flex size-12 items-center justify-center rounded-full border border-white/40 transition-colors hover:bg-white hover:text-wine"
            >
              <IconArrowRight />
            </button>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
