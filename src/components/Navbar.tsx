import React, { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, Heart, X } from 'lucide-react';
import type { ProductCategory } from '../types/store';

interface NavbarProps {
  activeCategory: ProductCategory | 'all';
  onSelectCategory: (cat: ProductCategory | 'all') => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  cartCount: number;
  wishlistCount: number;
}

const NAV_LINKS: Array<{ label: string; value: ProductCategory | 'all' }> = [
  { label: 'Collection', value: 'all' },
  { label: 'Hoodies', value: 'hoodies' },
  { label: 'T-Shirts', value: 'tshirts' },
  { label: 'Track Pants', value: 'trackpants' },
  { label: 'Jackets', value: 'jackets' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onSelectCategory,
  onOpenSearch,
  onOpenCart,
  onOpenWishlist,
  cartCount,
  wishlistCount,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (val: ProductCategory | 'all') => {
    onSelectCategory(val);
    setMobileOpen(false);
    const el = document.getElementById('catalog');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-obsidian py-1.5 text-center text-[10px] font-medium uppercase tracking-wideplus text-alabaster">
        Complimentary Express Shipping Over $200 · AW26 Architectural Drop Live
      </div>

      {/* Main Nav Bar */}
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'border-b border-stone-250/80 bg-alabaster/95 backdrop-blur-md shadow-[0_2px_20px_rgba(20,20,19,0.04)]'
            : 'bg-alabaster/80 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center text-obsidian lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-xl font-bold tracking-[0.26em] text-obsidian sm:text-2xl"
            >
              KOVA
            </a>
          </div>

          {/* Center: Desktop Category Links */}
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const isActive = activeCategory === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleNavClick(item.value)}
                  className={`editorial-underline text-[11px] font-medium uppercase tracking-editorial transition ${
                    isActive ? 'text-obsidian' : 'text-taupe hover:text-obsidian'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <a
              href="#combos"
              className="editorial-underline text-[11px] font-medium uppercase tracking-editorial text-taupe transition hover:text-obsidian"
            >
              Combos
            </a>
            <a
              href="#studio-3d"
              className="editorial-underline text-[11px] font-medium uppercase tracking-editorial text-taupe transition hover:text-obsidian"
            >
              3D Studio
            </a>
          </nav>

          {/* Right: Utility Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex h-9 w-9 items-center justify-center text-obsidian transition hover:opacity-65"
              aria-label="Search products"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative flex h-9 w-9 items-center justify-center text-obsidian transition hover:opacity-65"
              aria-label="Saved items"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-obsidian px-1 text-[9px] font-semibold text-alabaster">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex h-9 items-center gap-1.5 px-1.5 text-obsidian transition hover:opacity-65"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
              <span className="text-[11px] font-semibold tracking-wider">
                ({cartCount})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-obsidian/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-80 max-w-[85vw] flex-col bg-alabaster px-6 py-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-250 pb-4">
              <span className="font-display text-xl font-bold tracking-[0.26em]">KOVA</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-8 w-8 items-center justify-center text-obsidian"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-8 flex flex-col gap-5">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => handleNavClick(item.value)}
                  className={`text-left text-sm font-medium uppercase tracking-editorial ${
                    activeCategory === item.value ? 'text-obsidian' : 'text-taupe'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <a
                href="#combos"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium uppercase tracking-editorial text-taupe"
              >
                Combo Offers
              </a>
              <a
                href="#lookbook"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium uppercase tracking-editorial text-taupe"
              >
                Lookbook
              </a>
              <a
                href="#studio-3d"
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium uppercase tracking-editorial text-taupe"
              >
                3D Atelier
              </a>
            </div>
            <div className="mt-auto border-t border-stone-250 pt-5 text-xs text-taupe">
              Architectural Menswear · Free returns within 30 days
            </div>
          </aside>
        </div>
      )}
    </header>
  );
};
