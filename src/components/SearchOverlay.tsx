import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import type { Product } from '../types/store';

interface SearchOverlayProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  open,
  products,
  onClose,
  onSelectProduct,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 80);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-alabaster/98 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Search KOVA catalog"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 pt-8 sm:px-8">
        <div className="flex items-center justify-between border-b-2 border-obsidian pb-4">
          <div className="flex flex-1 items-center gap-3">
            <Search className="h-5 w-5 text-obsidian" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hoodies, espresso tee, cargo pants, bomber jacket..."
              className="w-full bg-transparent text-lg font-light text-obsidian placeholder:text-taupe/70 focus:outline-none sm:text-2xl"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-4 flex h-10 w-10 items-center justify-center text-obsidian hover:opacity-60"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {['Black Hoodie', 'Espresso', 'Track Pants', 'Cargo', 'Bomber', 'Denim', 'Graphic'].map(
            (term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="border border-stone-250 px-3 py-1 text-[10px] font-medium uppercase tracking-editorial text-charcoal transition hover:border-obsidian hover:text-obsidian"
              >
                {term}
              </button>
            )
          )}
        </div>

        <div className="mt-8 grid max-h-[65vh] grid-cols-2 gap-4 overflow-y-auto pb-12 sm:grid-cols-3 md:gap-6">
          {matches.length === 0 ? (
            <p className="col-span-full py-12 text-center text-sm text-taupe">
              No pieces matched "{query}". Try searching for hoodies, tees, joggers, or jackets.
            </p>
          ) : (
            matches.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  onSelectProduct(product);
                  onClose();
                }}
                className="group flex flex-col text-left"
              >
                <div className="aspect-product w-full overflow-hidden bg-studio">
                  <img
                    src={product.images.front}
                    alt={product.name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[12px] font-medium text-obsidian">{product.name}</p>
                    <p className="text-[11px] text-taupe">${product.price}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-taupe transition group-hover:text-obsidian" />
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
