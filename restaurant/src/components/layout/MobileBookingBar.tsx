"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { bookingHref, contacts } from "@/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { IconPhone } from "@/components/ui/Icons";

/** Закреплённая панель бронирования внизу экрана на мобильных */
export function MobileBookingBar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith(bookingHref)) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden"
        >
          <div className="flex gap-3">
            <ButtonLink href={bookingHref} className="flex-1">
              Забронировать стол
            </ButtonLink>
            <a
              href={contacts.phoneHref}
              aria-label={`Позвонить: ${contacts.phone}`}
              className="inline-flex size-[52px] shrink-0 items-center justify-center rounded-lg border border-wine text-wine transition-colors hover:bg-wine hover:text-white"
            >
              <IconPhone />
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
