import { Hero } from "@/components/home/Hero";
import { AboutTeaser } from "@/components/home/AboutTeaser";
import { PopularDishes } from "@/components/home/PopularDishes";
import { Gallery } from "@/components/home/Gallery";
import { Reviews } from "@/components/home/Reviews";
import { Location } from "@/components/home/Location";

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutTeaser />
      <PopularDishes />
      <Gallery />
      <Reviews />
      <Location />
    </>
  );
}
