import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Heart, Plus, Sparkles, X } from 'lucide-react';
import {
  BANNERS,
  CATEGORY_META,
  COMBO_OFFERS,
  HERO_SLIDES,
  LOOKBOOK_MODELS,
  PRODUCTS,
  getProductById,
} from './data/catalog';
import type {
  CartItem,
  ComboOffer,
  Product,
  ProductCategory,
  ProductColorVariant,
} from './types/store';
import { Navbar } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { Studio3DSection } from './components/Studio3DSection';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { Footer } from './components/Footer';

const CATEGORY_TABS: Array<{ id: ProductCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Pieces (17)' },
  { id: 'hoodies', label: 'Hoodies (5)' },
  { id: 'tshirts', label: 'T-Shirts (5)' },
  { id: 'trackpants', label: 'Track Pants (4)' },
  { id: 'jackets', label: 'Jackets (3)' },
];

export function App() {
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>(
    'featured'
  );
  const [modalState, setModalState] = useState<{
    product: Product | null;
    color?: ProductColorVariant;
    mode: 'gallery' | '3d';
  }>({ product: null, mode: 'gallery' });
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([
    'hoodie-black-oversized',
    'jacket-black-bomber',
  ]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [comboAddedId, setComboAddedId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? [...PRODUCTS]
        : PRODUCTS.filter((p) => p.category === activeCategory);

    if (sortBy === 'price-asc') base.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') base.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') base.sort((a, b) => b.rating - a.rating);
    return base;
  }, [activeCategory, sortBy]);

  const wishlistProducts = useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const openProduct = (
    product: Product,
    open3D = false,
    color?: ProductColorVariant
  ) => {
    setModalState({ product, color, mode: open3D ? '3d' : 'gallery' });
  };

  const openProductById = (productId: string, open3D = false) => {
    const p = getProductById(productId);
    if (p) openProduct(p, open3D);
  };

  const handleAddToCart = ({
    product,
    color,
    size,
    quantity,
  }: {
    product: Product;
    color: ProductColorVariant;
    size: string;
    quantity: number;
  }) => {
    const itemId = `${product.id}__${color.id}__${size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          name: product.name,
          categoryLabel: CATEGORY_META[product.category].shortLabel,
          image: product.images.front,
          price: product.price,
          colorName: color.name,
          colorHex: color.hex,
          size,
          quantity,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleAddCombo = (combo: ComboOffer) => {
    const itemId = `combo__${combo.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: itemId,
          comboId: combo.id,
          name: combo.title,
          categoryLabel: 'Curated Combo Set',
          image: combo.image,
          price: combo.price,
          colorName: 'Multi-Piece Edit',
          colorHex: '#141413',
          size: 'L',
          quantity: 1,
        },
      ];
    });
    setComboAddedId(combo.id);
    window.setTimeout(() => setComboAddedId(null), 1600);
    setCartOpen(true);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-alabaster text-obsidian">
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
      />

      <main>
        {/* 1. Full-Bleed Editorial Hero Carousel (5 Looks) */}
        <HeroCarousel
          slides={HERO_SLIDES}
          onShopCategory={setActiveCategory}
          onInspectProduct={openProductById}
        />

        {/* Editorial Marquee Strip */}
        <div className="overflow-hidden border-y border-stone-250/80 bg-obsidian py-3 text-alabaster">
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap text-[10px] font-medium uppercase tracking-wideplus">
            {[
              '480gsm Brushed French Terry',
              '280gsm Combed Supima Jersey',
              '14oz Okayama Selvedge Denim',
              'Matte Water-Repellent Twill',
              'Live 3D Garment Inspection',
              '5 Editorial Views Per Product',
              '480gsm Brushed French Terry',
              '280gsm Combed Supima Jersey',
              '14oz Okayama Selvedge Denim',
              'Matte Water-Repellent Twill',
              'Live 3D Garment Inspection',
              '5 Editorial Views Per Product',
            ].map((text, idx) => (
              <span key={idx} className="inline-flex items-center gap-10">
                {text}
                <span className="h-1 w-1 rounded-full bg-alabaster/40" />
              </span>
            ))}
          </div>
        </div>

        {/* 2. Shop by Category Visual Tiles */}
        <section className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wideplus text-taupe">
                Curated Wardrobes
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-obsidian sm:text-3xl">
                Shop by Category
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="editorial-underline hidden text-[11px] font-semibold uppercase tracking-editorial text-obsidian sm:inline-block"
            >
              View All 17 Pieces
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {(
              [
                {
                  key: 'hoodies',
                  img: '/assets/images/hoodies/black-oversized-lifestyle.jpg',
                },
                {
                  key: 'tshirts',
                  img: '/assets/images/tshirts/brown-streetwear-tee-lifestyle.jpg',
                },
                {
                  key: 'trackpants',
                  img: '/assets/images/trackpants/black-athletic-track-lifestyle.jpg',
                },
                {
                  key: 'jackets',
                  img: '/assets/images/jackets/black-bomber-jacket-lifestyle.jpg',
                },
              ] as const
            ).map(({ key, img }) => {
              const meta = CATEGORY_META[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActiveCategory(key);
                    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group relative aspect-[3/4] overflow-hidden bg-studio text-left"
                >
                  <img
                    src={img}
                    alt={meta.label}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-luxe group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5">
                    <p className="text-[9px] font-medium uppercase tracking-wideplus text-alabaster/75">
                      {meta.count} Pieces
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-semibold text-alabaster sm:text-xl">
                      {meta.shortLabel}
                    </h3>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-editorial text-alabaster/90">
                      Explore
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Full Product Catalog Grid */}
        <section
          id="catalog"
          className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pb-20 sm:px-8 lg:px-12"
        >
          <div className="flex flex-col justify-between gap-5 border-b border-stone-250 pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wideplus text-taupe">
                AW26 Archive Collection
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
                {activeCategory === 'all' ? 'All Menswear Essentials' : CATEGORY_META[activeCategory].label}
              </h2>
              <p className="mt-1.5 max-w-lg text-xs text-taupe">
                {activeCategory === 'all'
                  ? 'Hover any piece to preview on-model styling, or open Quick View for all 5 studio angles plus interactive 3D inspection.'
                  : CATEGORY_META[activeCategory].description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="border border-stone-250 bg-alabaster px-3.5 py-2 text-[11px] font-medium uppercase tracking-wider text-obsidian focus:border-obsidian focus:outline-none"
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-2">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`whitespace-nowrap px-5 py-2.5 text-[10px] font-semibold uppercase tracking-editorial transition ${
                    active
                      ? 'bg-obsidian text-alabaster'
                      : 'border border-stone-250 bg-transparent text-charcoal hover:border-obsidian hover:text-obsidian'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Grid */}
          <div className="mt-8 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onOpenProduct={openProduct}
              />
            ))}
          </div>
        </section>

        {/* 4. Interactive 3D Atelier Section */}
        <Studio3DSection products={PRODUCTS} onInspectProduct={openProduct} />

        {/* 5. Full-Width Editorial Campaign Banner */}
        <section className="relative h-[58vh] min-h-[420px] max-h-[640px] w-full overflow-hidden bg-obsidian">
          <img
            src={BANNERS.seasonCampaign.image}
            alt={BANNERS.seasonCampaign.alt}
            className="h-full w-full object-cover object-center"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/35 to-obsidian/15" />
          <div className="absolute inset-0 mx-auto flex max-w-[1440px] flex-col items-start justify-end px-5 pb-12 sm:px-8 sm:pb-16 lg:px-12">
            <p className="text-[10px] font-semibold uppercase tracking-wideplus text-stone-250">
              Campaign Film · AW26
            </p>
            <h2 className="mt-2 max-w-xl font-display text-3xl font-semibold leading-tight text-alabaster sm:text-5xl">
              Engineered for Movement. Cut for Permanence.
            </h2>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-alabaster/80 sm:text-sm">
              Raw Okayama denim layered over marl French terry and ripstop cargo volumes built for
              transitional climates.
            </p>
            <button
              type="button"
              onClick={() => openProductById('jacket-denim', false)}
              className="mt-6 inline-flex items-center gap-2 bg-alabaster px-7 py-3.5 text-[11px] font-semibold uppercase tracking-editorial text-obsidian transition hover:bg-stone-150"
            >
              Shop the Campaign Look
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* 6. Curated Combo Offers */}
        <section
          id="combos"
          className="mx-auto max-w-[1440px] scroll-mt-24 px-5 py-20 sm:px-8 lg:px-12"
        >
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wideplus text-espresso">
                <Sparkles className="h-3.5 w-3.5" />
                Curated Sets · Up to 22% Off
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
                Complete Outfit Combos
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-taupe">
              Tonal wardrobes paired by our studio stylists. One-click sets shipped in signature
              linen garment bags.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {COMBO_OFFERS.map((combo) => {
              const justAdded = comboAddedId === combo.id;
              return (
                <article
                  key={combo.id}
                  className="group flex flex-col overflow-hidden border border-stone-250 bg-alabaster"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-studio">
                    <img
                      src={combo.image}
                      alt={combo.imageAlt}
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-luxe group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-3.5 top-3.5 bg-obsidian px-3 py-1 text-[9px] font-semibold uppercase tracking-editorial text-alabaster">
                      {combo.badge}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-semibold text-obsidian">
                        {combo.title}
                      </h3>
                      <div className="text-right">
                        <span className="block text-lg font-semibold text-obsidian">
                          ${combo.price}
                        </span>
                        <span className="text-[11px] text-taupe line-through">
                          ${combo.originalPrice}
                        </span>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs text-taupe">{combo.subtitle}</p>

                    <ul className="mt-4 space-y-1.5 border-t border-stone-250/80 pt-4 text-[11px] text-charcoal">
                      {combo.includedLabels.map((label) => (
                        <li key={label} className="flex items-center gap-2">
                          <Check className="h-3.5 w-3.5 shrink-0 text-espresso" />
                          <span>{label}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => handleAddCombo(combo)}
                      className={`mt-6 flex w-full items-center justify-center gap-2 py-3.5 text-[10px] font-semibold uppercase tracking-editorial transition ${
                        justAdded
                          ? 'bg-espresso text-alabaster'
                          : 'bg-obsidian text-alabaster hover:bg-charcoal'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added Set to Bag
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add Complete Set — ${combo.price}
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 7. Lookbook Models Grid */}
        <section
          id="lookbook"
          className="border-t border-stone-250/80 bg-stone-150/45 py-20"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wideplus text-taupe">
                  Editorial Lookbook
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
                  Worn in Proportion
                </h2>
              </div>
              <p className="max-w-sm text-xs text-taupe">
                Real sizing references across our studio models. Select any look to inspect the
                featured garment.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {LOOKBOOK_MODELS.map((look) => (
                <article key={look.id} className="group flex flex-col">
                  <div
                    onClick={() => openProductById(look.productIds[0], false)}
                    className="relative aspect-[3/4] cursor-pointer overflow-hidden bg-studio"
                  >
                    <img
                      src={look.image}
                      alt={look.imageAlt}
                      className="h-full w-full object-cover object-top transition-transform duration-700 ease-luxe group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/75 via-obsidian/20 to-transparent p-4">
                      <span className="text-[9px] font-medium uppercase tracking-editorial text-alabaster/80">
                        {look.name} · {look.height} · {look.wearingSize}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-obsidian">{look.lookTitle}</h3>
                    <button
                      type="button"
                      onClick={() => openProductById(look.productIds[0], false)}
                      className="editorial-underline text-[10px] font-semibold uppercase tracking-editorial text-obsidian"
                    >
                      Shop Look
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Fabric Craftsmanship Banner */}
        <section
          id="craftsmanship"
          className="relative grid grid-cols-1 bg-obsidian text-alabaster lg:grid-cols-2"
        >
          <div className="relative min-h-[320px] overflow-hidden lg:min-h-[460px]">
            <img
              src={BANNERS.fabricCraft.image}
              alt={BANNERS.fabricCraft.alt}
              className="h-full w-full object-cover object-center"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-16">
            <p className="text-[10px] font-semibold uppercase tracking-wideplus text-stone-250">
              Material Architecture
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Custom-Milled Textiles Built to Hold Silhouette
            </h2>
            <p className="mt-4 max-w-md text-xs leading-relaxed text-alabaster/75 sm:text-[13px]">
              Every KOVA garment begins at the yarn level — from 480gsm organic French terry that
              never bags, to matte Japanese water-repellent twill and 14oz rope-dyed Okayama denim.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-5 border-t border-alabaster/15 pt-7">
              <div>
                <span className="font-display text-2xl font-semibold sm:text-3xl">480</span>
                <span className="mt-1 block text-[10px] uppercase tracking-editorial text-alabaster/60">
                  GSM Terry
                </span>
              </div>
              <div>
                <span className="font-display text-2xl font-semibold sm:text-3xl">14oz</span>
                <span className="mt-1 block text-[10px] uppercase tracking-editorial text-alabaster/60">
                  Raw Denim
                </span>
              </div>
              <div>
                <span className="font-display text-2xl font-semibold sm:text-3xl">100%</span>
                <span className="mt-1 block text-[10px] uppercase tracking-editorial text-alabaster/60">
                  Traceable
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer onSelectCategory={setActiveCategory} />

      {/* Product Detail + 5-Photo Gallery + Live 3D Modal */}
      <ProductDetailModal
        product={modalState.product}
        initialColor={modalState.color}
        initialMode={modalState.mode}
        isWishlisted={modalState.product ? wishlist.includes(modalState.product.id) : false}
        onToggleWishlist={toggleWishlist}
        onClose={() => setModalState((s) => ({ ...s, product: null }))}
        onAddToCart={handleAddToCart}
      />

      {/* Shopping Bag Drawer */}
      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
      />

      {/* Search Overlay */}
      <SearchOverlay
        open={searchOpen}
        products={PRODUCTS}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => openProduct(p, false)}
      />

      {/* Saved Wishlist Drawer */}
      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
            onClick={() => setWishlistOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-alabaster shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-250 px-6 py-5">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-obsidian" />
                <h2 className="text-xs font-semibold uppercase tracking-editorial text-obsidian">
                  Saved Pieces ({wishlistProducts.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="flex h-8 w-8 items-center justify-center text-obsidian"
                aria-label="Close wishlist"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {wishlistProducts.length === 0 ? (
                <p className="py-16 text-center text-xs text-taupe">
                  No saved items yet. Tap the heart icon on any piece to build your shortlist.
                </p>
              ) : (
                <div className="space-y-4">
                  {wishlistProducts.map((p) => (
                    <div key={p.id} className="flex gap-4 border-b border-stone-250 pb-4">
                      <img
                        src={p.images.front}
                        alt={p.name}
                        className="h-24 w-20 cursor-pointer bg-studio object-cover"
                        onClick={() => {
                          setWishlistOpen(false);
                          openProduct(p, false);
                        }}
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-taupe">
                            {p.category}
                          </p>
                          <h4 className="text-[13px] font-medium text-obsidian">{p.name}</h4>
                          <p className="text-xs font-semibold text-obsidian">${p.price}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setWishlistOpen(false);
                              openProduct(p, false);
                            }}
                            className="bg-obsidian px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-editorial text-alabaster"
                          >
                            Select Size
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="border border-stone-250 px-3 py-1.5 text-[10px] uppercase tracking-wider text-taupe hover:text-obsidian"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
