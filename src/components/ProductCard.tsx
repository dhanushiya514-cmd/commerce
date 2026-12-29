import React, { useState } from 'react';
import { Heart, Eye, Box } from 'lucide-react';
import type { Product, ProductColorVariant } from '../types/store';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onOpenProduct: (product: Product, open3D?: boolean, color?: ProductColorVariant) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenProduct,
}) => {
  const [selectedColor, setSelectedColor] = useState<ProductColorVariant>(product.colors[0]);
  const [hovered, setHovered] = useState(false);

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Product Media Frame */}
      <div
        className="aspect-product relative w-full cursor-pointer overflow-hidden bg-studio"
        onClick={() => onOpenProduct(product, false, selectedColor)}
      >
        {/* Front studio view */}
        <img
          src={product.images.front}
          alt={`${product.name} front studio view`}
          className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-luxe ${
            hovered ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
          }`}
          loading="lazy"
        />
        {/* Hover reveals Lifestyle model shot */}
        <img
          src={product.images.lifestyle}
          alt={`${product.name} worn by male fashion model`}
          className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-700 ease-luxe ${
            hovered ? 'scale-105 opacity-100' : 'scale-100 opacity-0'
          }`}
          loading="lazy"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="bg-obsidian px-2.5 py-1 text-[9px] font-semibold uppercase tracking-editorial text-alabaster">
              {product.badge}
            </span>
          )}
          <span className="bg-alabaster/90 px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-obsidian backdrop-blur-sm">
            {product.gsmOrWeight}
          </span>
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-alabaster/85 text-obsidian backdrop-blur-sm transition hover:bg-obsidian hover:text-alabaster"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Action Overlay Bar */}
        <div className="absolute inset-x-3 bottom-3 flex translate-y-3 items-center gap-2 opacity-0 transition-all duration-300 ease-luxe group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenProduct(product, false, selectedColor);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 bg-obsidian/95 py-2.5 text-[10px] font-semibold uppercase tracking-editorial text-alabaster transition hover:bg-charcoal"
          >
            <Eye className="h-3.5 w-3.5" />
            Quick View
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenProduct(product, true, selectedColor);
            }}
            className="flex items-center justify-center gap-1.5 bg-alabaster/95 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-editorial text-obsidian transition hover:bg-stone-150"
            title="Inspect 3D Model"
          >
            <Box className="h-3.5 w-3.5" />
            3D
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => onOpenProduct(product, false, selectedColor)}
            className="cursor-pointer text-[13px] font-medium tracking-tight text-obsidian transition hover:opacity-70"
          >
            {product.name}
          </h3>
          <div className="flex items-baseline gap-1.5 whitespace-nowrap">
            {product.compareAtPrice && (
              <span className="text-[11px] text-taupe line-through">
                ${product.compareAtPrice}
              </span>
            )}
            <span className="text-[13px] font-semibold text-obsidian">${product.price}</span>
          </div>
        </div>
        <p className="text-[11px] text-taupe">{product.subtitle}</p>

        {/* Color Swatches */}
        <div className="mt-1.5 flex items-center gap-2">
          {product.colors.map((variant) => {
            const active = variant.id === selectedColor.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => setSelectedColor(variant)}
                className={`h-3.5 w-3.5 rounded-full border border-stone-250 transition ${
                  active ? 'ring-1 ring-obsidian ring-offset-2 ring-offset-alabaster' : 'opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: variant.hex }}
                title={variant.name}
                aria-label={`Select ${variant.name}`}
              />
            );
          })}
          <span className="ml-1 text-[10px] text-taupe">{selectedColor.name}</span>
        </div>
      </div>
    </article>
  );
};
