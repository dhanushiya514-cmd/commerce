import React, { useState } from 'react';
import { ArrowRight, Box, Eye } from 'lucide-react';
import type { Product, ProductColorVariant } from '../types/store';
import { Garment3DViewer } from './Garment3DViewer';

interface Studio3DSectionProps {
  products: Product[];
  onInspectProduct: (product: Product, open3D: boolean, color: ProductColorVariant) => void;
}

const SHOWCASE_IDS = [
  'hoodie-black-oversized',
  'tshirt-brown-streetwear',
  'track-black-athletic',
  'track-cargo-pants',
  'jacket-black-bomber',
  'jacket-denim',
];

export const Studio3DSection: React.FC<Studio3DSectionProps> = ({
  products,
  onInspectProduct,
}) => {
  const showcase = products.filter((p) => SHOWCASE_IDS.includes(p.id));
  const [selectedProductId, setSelectedProductId] = useState(showcase[0]?.id ?? products[0].id);
  const selectedProduct = showcase.find((p) => p.id === selectedProductId) ?? showcase[0] ?? products[0];
  const [selectedColor, setSelectedColor] = useState<ProductColorVariant>(selectedProduct.colors[0]);

  const handleSelectProduct = (p: Product) => {
    setSelectedProductId(p.id);
    setSelectedColor(p.colors[0]);
  };

  return (
    <section
      id="studio-3d"
      className="border-y border-stone-250/80 bg-stone-150/60 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wideplus text-espresso">
              <Box className="h-3.5 w-3.5" />
              Interactive 3D Atelier
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-obsidian sm:text-4xl">
              Inspect Form, Weave &amp; Color in 360°
            </h2>
          </div>
          <p className="max-w-md text-[13px] leading-relaxed text-taupe">
            Every silhouette is rendered with real-time physically based fabric textures, studio
            shadows, and live color synchronization matching its five editorial photographs.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr_280px]">
          {/* Left: Product Switcher */}
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {showcase.map((item) => {
              const active = item.id === selectedProduct.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectProduct(item)}
                  className={`flex min-w-[230px] items-center gap-3.5 border p-2.5 text-left transition lg:min-w-0 ${
                    active
                      ? 'border-obsidian bg-obsidian text-alabaster'
                      : 'border-stone-250 bg-alabaster text-obsidian hover:border-obsidian/50'
                  }`}
                >
                  <div className="h-14 w-12 shrink-0 overflow-hidden bg-studio">
                    <img
                      src={item.images.front}
                      alt={item.name}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[9px] uppercase tracking-editorial ${
                        active ? 'text-stone-250' : 'text-taupe'
                      }`}
                    >
                      {item.category} · {item.gsmOrWeight}
                    </p>
                    <p className="truncate text-[13px] font-medium">{item.name}</p>
                    <p className={`text-[11px] ${active ? 'text-alabaster/80' : 'text-taupe'}`}>
                      ${item.price}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center: Live 3D Garment Viewport */}
          <div className="h-[460px] w-full overflow-hidden border border-stone-250 sm:h-[540px] lg:h-[580px]">
            <Garment3DViewer
              modelType={selectedProduct.modelType}
              fabricType={selectedProduct.fabricType}
              color={selectedColor}
              productName={selectedProduct.name}
              hasGraphic={selectedProduct.hasGraphic}
              colorVariants={selectedProduct.colors}
              onColorSelect={setSelectedColor}
            />
          </div>

          {/* Right: Synchronized Photography Strip */}
          <div className="flex flex-col justify-between gap-4 border border-stone-250 bg-alabaster p-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-editorial text-taupe">
                Synced Studio Views
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-obsidian">
                {selectedProduct.name}
              </h3>
              <p className="text-xs text-taupe">{selectedColor.name}</p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {(['front', 'back', 'fabric', 'lifestyle'] as const).map((viewKey) => (
                  <div key={viewKey} className="overflow-hidden bg-studio">
                    <img
                      src={selectedProduct.images[viewKey]}
                      alt={`${selectedProduct.name} ${viewKey}`}
                      className="aspect-square h-full w-full object-cover object-top"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex justify-between border-t border-stone-250 pt-3 text-xs">
                <span className="text-taupe">Material</span>
                <span className="font-medium text-obsidian">{selectedProduct.gsmOrWeight}</span>
              </div>
              <button
                type="button"
                onClick={() => onInspectProduct(selectedProduct, false, selectedColor)}
                className="flex w-full items-center justify-center gap-2 bg-obsidian py-3 text-[10px] font-semibold uppercase tracking-editorial text-alabaster transition hover:bg-charcoal"
              >
                <Eye className="h-3.5 w-3.5" />
                Full Gallery &amp; Sizes
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
