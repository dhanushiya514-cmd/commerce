import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Box } from 'lucide-react';
import type { HeroSlide, ProductCategory } from '../types/store';

interface HeroCarouselProps {
  slides: HeroSlide[];
  onShopCategory: (category: ProductCategory | 'all') => void;
  onInspectProduct: (productId: string, open3D?: boolean) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  slides,
  onShopCategory,
  onInspectProduct,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const activeSlide = slides[activeIndex];
  const isDark = activeSlide.theme === 'dark';

  const prev = () => setActiveIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setActiveIndex((i) => (i + 1) % slides.length);

  return (
    <section
      id="top"
      className="relative mt-[88px] h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-stone-150 sm:h-[82vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured collections"
    >
      {/* Background Slides */}
      {slides.map((slide, idx) => {
        const active = idx === activeIndex;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-luxe ${
              active ? 'z-10 opacity-100' : 'z-0 opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image}
              alt={slide.imageAlt}
              className={`h-full w-full object-cover object-[72%_center] sm:object-center ${
                active ? 'animate-slow-zoom' : ''
              }`}
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
            {/* Editorial gradient overlay ensuring crisp typography legibility on mobile & desktop */}
            <div
              className={`absolute inset-0 ${
                slide.theme === 'dark'
                  ? 'bg-gradient-to-r from-obsidian/80 via-obsidian/45 to-obsidian/10 sm:via-obsidian/35 sm:to-transparent'
                  : 'bg-gradient-to-r from-alabaster/90 via-alabaster/58 to-transparent sm:from-alabaster/80 sm:via-alabaster/35'
              }`}
            />
          </div>
        );
      })}

      {/* Editorial Copy Container */}
      <div className="relative z-20 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-5 pb-16 sm:justify-center sm:px-8 sm:pb-0 lg:px-12">
        <div
          key={activeSlide.id}
          className="max-w-xl animate-fade-in"
        >
          <p
            className={`mb-3 text-[11px] font-semibold uppercase tracking-wideplus ${
              isDark ? 'text-stone-250' : 'text-espresso'
            }`}
          >
            {activeSlide.eyebrow}
          </p>
          <h1
            className={`font-display text-4xl font-semibold leading-[1.03] tracking-tight sm:text-5xl lg:text-[64px] ${
              isDark ? 'text-alabaster' : 'text-obsidian'
            }`}
          >
            {activeSlide.title}
          </h1>
          <p
            className={`mt-4 max-w-md text-sm leading-relaxed sm:text-[15px] ${
              isDark ? 'text-alabaster/85' : 'text-charcoal/90'
            }`}
          >
            {activeSlide.subtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onShopCategory(activeSlide.ctaCategory);
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`group inline-flex items-center gap-2.5 px-7 py-3.5 text-[11px] font-semibold uppercase tracking-editorial transition ${
                isDark
                  ? 'bg-alabaster text-obsidian hover:bg-stone-150'
                  : 'bg-obsidian text-alabaster hover:bg-charcoal'
              }`}
            >
              {activeSlide.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onInspectProduct(activeSlide.featuredProductId, true)}
              className={`inline-flex items-center gap-2 border px-6 py-3.5 text-[11px] font-semibold uppercase tracking-editorial backdrop-blur-sm transition ${
                isDark
                  ? 'border-alabaster/60 text-alabaster hover:bg-alabaster/15'
                  : 'border-obsidian/40 bg-alabaster/50 text-obsidian hover:bg-alabaster'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              View in 3D
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Controls: Slide Dots + Prev/Next */}
      <div className="absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:bottom-8 sm:px-8 lg:px-12">
        <div className="flex items-center gap-2.5">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="group flex items-center py-2"
              aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
            >
              <span
                className={`block h-[2px] transition-all duration-500 ${
                  idx === activeIndex
                    ? isDark
                      ? 'w-10 bg-alabaster'
                      : 'w-10 bg-obsidian'
                    : isDark
                    ? 'w-5 bg-alabaster/40 group-hover:bg-alabaster/70'
                    : 'w-5 bg-obsidian/30 group-hover:bg-obsidian/60'
                }`}
              />
            </button>
          ))}
          <span
            className={`ml-2 text-[11px] font-medium tabular-nums tracking-wider ${
              isDark ? 'text-alabaster/80' : 'text-obsidian/70'
            }`}
          >
            0{activeIndex + 1} / 0{slides.length}
          </span>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={prev}
            className={`flex h-10 w-10 items-center justify-center border transition ${
              isDark
                ? 'border-alabaster/30 bg-obsidian/30 text-alabaster hover:bg-alabaster hover:text-obsidian'
                : 'border-obsidian/25 bg-alabaster/60 text-obsidian hover:bg-obsidian hover:text-alabaster'
            } backdrop-blur-sm`}
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            className={`flex h-10 w-10 items-center justify-center border transition ${
              isDark
                ? 'border-alabaster/30 bg-obsidian/30 text-alabaster hover:bg-alabaster hover:text-obsidian'
                : 'border-obsidian/25 bg-alabaster/60 text-obsidian hover:bg-obsidian hover:text-alabaster'
            } backdrop-blur-sm`}
            aria-label="Next slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
