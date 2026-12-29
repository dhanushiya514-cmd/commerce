import React, { useEffect, useState } from 'react';
import {
  X,
  Star,
  Check,
  Heart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Box,
  Image as ImageIcon,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { ImageViewKey, Product, ProductColorVariant } from '../types/store';
import { Garment3DViewer } from './Garment3DViewer';

interface ProductDetailModalProps {
  product: Product | null;
  initialColor?: ProductColorVariant;
  initialMode?: 'gallery' | '3d';
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onClose: () => void;
  onAddToCart: (payload: {
    product: Product;
    color: ProductColorVariant;
    size: string;
    quantity: number;
  }) => void;
}

const VIEW_LABELS: Array<{ key: ImageViewKey; label: string }> = [
  { key: 'front', label: 'Front' },
  { key: 'back', label: 'Back' },
  { key: 'side', label: 'Side' },
  { key: 'fabric', label: 'Fabric' },
  { key: 'lifestyle', label: 'On Model' },
];

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  initialColor,
  initialMode = 'gallery',
  isWishlisted,
  onToggleWishlist,
  onClose,
  onAddToCart,
}) => {
  const [viewMode, setViewMode] = useState<'gallery' | '3d'>(initialMode);
  const [activeView, setActiveView] = useState<ImageViewKey>('front');
  const [selectedColor, setSelectedColor] = useState<ProductColorVariant | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColor(initialColor || product.colors[0]);
    setSelectedSize(product.sizes.includes('L') ? 'L' : product.sizes[Math.floor(product.sizes.length / 2)]);
    setViewMode(initialMode);
    setActiveView('front');
    setQuantity(1);
    setZoomed(false);
    setAddedToast(false);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, initialColor, initialMode, onClose]);

  if (!product || !selectedColor) return null;

  const activeIdx = VIEW_LABELS.findIndex((v) => v.key === activeView);
  const stepView = (dir: -1 | 1) => {
    const nextIdx = (activeIdx + dir + VIEW_LABELS.length) % VIEW_LABELS.length;
    setActiveView(VIEW_LABELS[nextIdx].key);
  };

  const handleAdd = () => {
    onAddToCart({
      product,
      color: selectedColor,
      size: selectedSize,
      quantity,
    });
    setAddedToast(true);
    window.setTimeout(() => setAddedToast(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/65 p-0 backdrop-blur-sm sm:p-4 lg:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative grid h-full w-full max-w-[1260px] grid-cols-1 overflow-y-auto bg-alabaster shadow-2xl sm:max-h-[92vh] lg:grid-cols-[1.22fr_1fr] lg:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-alabaster/90 text-obsidian shadow-sm backdrop-blur-md transition hover:bg-obsidian hover:text-alabaster"
          aria-label="Close product view"
        >
          <X className="h-4 w-4" />
        </button>

        {/* LEFT: Synchronized 5-View Gallery & Interactive 3D Viewer */}
        <div className="flex flex-col bg-studio lg:h-full lg:overflow-hidden">
          {/* Mode Switch Bar */}
          <div className="flex items-center justify-between border-b border-stone-250/70 px-4 py-3 sm:px-6">
            <div className="inline-flex bg-stone-150 p-1">
              <button
                type="button"
                onClick={() => setViewMode('gallery')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-editorial transition ${
                  viewMode === 'gallery'
                    ? 'bg-obsidian text-alabaster'
                    : 'text-charcoal hover:text-obsidian'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Photos (5)
              </button>
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-editorial transition ${
                  viewMode === '3d'
                    ? 'bg-obsidian text-alabaster'
                    : 'text-charcoal hover:text-obsidian'
                }`}
              >
                <Box className="h-3.5 w-3.5" />
                3D Studio
              </button>
            </div>
            <span className="hidden text-[10px] font-medium uppercase tracking-wider text-taupe sm:inline">
              {viewMode === 'gallery'
                ? `${VIEW_LABELS[activeIdx].label} View`
                : `Live PBR · ${selectedColor.name}`}
            </span>
          </div>

          {/* Primary Canvas */}
          <div className="relative min-h-[380px] flex-1 overflow-hidden sm:min-h-[460px] lg:min-h-0">
            {viewMode === '3d' ? (
              <Garment3DViewer
                modelType={product.modelType}
                fabricType={product.fabricType}
                color={selectedColor}
                productName={product.name}
                hasGraphic={product.hasGraphic}
                colorVariants={product.colors}
                onColorSelect={setSelectedColor}
              />
            ) : (
              <>
                <div
                  className={`relative h-full w-full overflow-hidden ${
                    zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                  }`}
                  onClick={() => setZoomed((z) => !z)}
                >
                  <img
                    src={product.images[activeView]}
                    alt={`${product.name} — ${VIEW_LABELS[activeIdx].label}`}
                    className={`h-full w-full transition-transform duration-500 ease-luxe ${
                      activeView === 'lifestyle'
                        ? 'object-cover object-top'
                        : activeView === 'fabric'
                        ? 'object-cover object-center'
                        : 'object-cover object-center sm:object-contain'
                    } ${zoomed ? 'scale-150' : 'scale-100'}`}
                  />
                </div>

                {/* Prev / Next Gallery Arrows */}
                <button
                  type="button"
                  onClick={() => stepView(-1)}
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-alabaster/85 text-obsidian backdrop-blur-sm transition hover:bg-obsidian hover:text-alabaster"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepView(1)}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-alabaster/85 text-obsidian backdrop-blur-sm transition hover:bg-obsidian hover:text-alabaster"
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-alabaster/90 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-wider text-obsidian backdrop-blur-sm"
                >
                  <ZoomIn className="h-3 w-3" />
                  {zoomed ? 'Reset' : 'Zoom'}
                </button>
              </>
            )}
          </div>

          {/* 5-View Thumbnail Strip */}
          <div className="grid grid-cols-5 gap-2 border-t border-stone-250/70 bg-alabaster p-3 sm:px-5">
            {VIEW_LABELS.map((item) => {
              const active = viewMode === 'gallery' && activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setViewMode('gallery');
                    setActiveView(item.key);
                    setZoomed(false);
                  }}
                  className={`group relative flex flex-col overflow-hidden border transition ${
                    active ? 'border-obsidian' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden bg-studio">
                    <img
                      src={product.images[item.key]}
                      alt={`${product.name} ${item.label} thumbnail`}
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="py-1 text-center text-[9px] font-semibold uppercase tracking-wider text-obsidian">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Product Details & Purchase Controls */}
        <div className="flex flex-col p-6 sm:p-8 lg:h-full lg:overflow-y-auto">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-editorial text-taupe">
            <span>{product.category}</span>
            <span>·</span>
            <span>{product.gsmOrWeight}</span>
            {product.badge && (
              <>
                <span>·</span>
                <span className="text-espresso">{product.badge}</span>
              </>
            )}
          </div>

          <h2 className="mt-2 pr-8 font-display text-2xl font-semibold tracking-tight text-obsidian sm:text-3xl">
            {product.name}
          </h2>
          <p className="mt-1 text-xs text-taupe">{product.subtitle}</p>

          {/* Price & Rating */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-stone-250 pb-5">
            <div className="flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-obsidian">${product.price}</span>
              {product.compareAtPrice && (
                <span className="text-sm text-taupe line-through">${product.compareAtPrice}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-obsidian">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-obsidian text-obsidian" />
                ))}
              </div>
              <span className="font-semibold">{product.rating.toFixed(1)}</span>
              <span className="text-taupe">({product.reviewCount})</span>
            </div>
          </div>

          {/* Color Selector (Synced with 3D model) */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider">
              <span className="font-semibold text-obsidian">Color</span>
              <span className="text-taupe">{selectedColor.name}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
              {product.colors.map((variant) => {
                const active = variant.id === selectedColor.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedColor(variant)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                      active
                        ? 'border-obsidian ring-2 ring-obsidian ring-offset-2 ring-offset-alabaster'
                        : 'border-stone-250 hover:border-obsidian/50'
                    }`}
                    style={{ backgroundColor: variant.hex }}
                    title={variant.name}
                    aria-label={`Choose color ${variant.name}`}
                  >
                    {active && (
                      <Check
                        className={`h-3.5 w-3.5 ${
                          ['#EDEBE5', '#F0EDE7', '#F2F0EC', '#E3DACB', '#E4DED3', '#ECE7DE', '#E6DEC8', '#CFC7BA', '#D0C2B0', '#CBBCA9'].includes(
                            variant.hex.toUpperCase()
                          )
                            ? 'text-obsidian'
                            : 'text-alabaster'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] text-taupe">
              Color selection updates the interactive 3D garment studio live.
            </p>
          </div>

          {/* Size Selector */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider">
              <span className="font-semibold text-obsidian">Select Size</span>
              <span className="text-taupe">{product.fit}</span>
            </div>
            <div className="mt-2.5 grid grid-cols-5 gap-2 sm:grid-cols-6">
              {product.sizes.map((size) => {
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`border py-2.5 text-xs font-medium tracking-wider transition ${
                      active
                        ? 'border-obsidian bg-obsidian text-alabaster'
                        : 'border-stone-250 bg-transparent text-obsidian hover:border-obsidian'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to Bag */}
          <div className="mt-6 flex items-stretch gap-3">
            <div className="flex items-center border border-stone-250">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-3 text-sm text-obsidian transition hover:bg-stone-150"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-8 text-center text-xs font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="px-3.5 py-3 text-sm text-obsidian transition hover:bg-stone-150"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex flex-1 items-center justify-center gap-2 py-3.5 text-[11px] font-semibold uppercase tracking-editorial transition ${
                addedToast
                  ? 'bg-espresso text-alabaster'
                  : 'bg-obsidian text-alabaster hover:bg-charcoal'
              }`}
            >
              {addedToast ? (
                <>
                  <Check className="h-4 w-4" />
                  Added to Bag
                </>
              ) : (
                `Add to Bag — $${product.price * quantity}`
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="flex w-12 items-center justify-center border border-stone-250 text-obsidian transition hover:border-obsidian"
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Description & Craft Specs */}
          <p className="mt-6 text-[13px] leading-relaxed text-charcoal">{product.description}</p>

          <div className="mt-5 grid grid-cols-2 gap-3 border-y border-stone-250 py-4 text-[11px]">
            <div>
              <span className="block uppercase tracking-wider text-taupe">Fabric Weight</span>
              <span className="mt-0.5 block font-semibold text-obsidian">{product.gsmOrWeight}</span>
            </div>
            <div>
              <span className="block uppercase tracking-wider text-taupe">Composition</span>
              <span className="mt-0.5 block font-semibold text-obsidian">{product.composition}</span>
            </div>
          </div>

          <ul className="mt-4 space-y-2">
            {product.details.map((detail) => (
              <li key={detail} className="flex items-start gap-2 text-xs text-charcoal">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-espresso" />
                <span>{detail}</span>
              </li>
            ))}
          </ul>

          {/* Service Assurances */}
          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-stone-250 pt-5 text-center text-[10px] text-taupe">
            <div className="flex flex-col items-center gap-1.5">
              <Truck className="h-4 w-4 text-obsidian" />
              <span>Free Shipping $200+</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RotateCcw className="h-4 w-4 text-obsidian" />
              <span>30-Day Returns</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-obsidian" />
              <span>2-Year Stitch Care</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
