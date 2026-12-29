import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { ProductCategory } from '../types/store';

interface FooterProps {
  onSelectCategory: (cat: ProductCategory | 'all') => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCategory }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const goCat = (cat: ProductCategory | 'all') => {
    onSelectCategory(cat);
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-obsidian text-alabaster">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
          <div>
            <p className="font-display text-2xl font-bold tracking-[0.28em]">KOVA</p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-alabaster/70">
              Architectural menswear engineered in small seasonal runs. Heavyweight organic cotton
              fleece, matte technical outerwear, and timeless tonal proportions designed to endure.
            </p>
            <p className="mt-6 text-[10px] uppercase tracking-editorial text-alabaster/50">
              Copenhagen · London · Tokyo · New York
            </p>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-wideplus text-alabaster/60">
              Collections
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-alabaster/80">
              <li>
                <button type="button" onClick={() => goCat('all')} className="hover:text-white">
                  All Arrivals (17)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goCat('hoodies')} className="hover:text-white">
                  Oversized Hoodies
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goCat('tshirts')} className="hover:text-white">
                  Streetwear T-Shirts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => goCat('trackpants')}
                  className="hover:text-white"
                >
                  Track Pants &amp; Trousers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goCat('jackets')} className="hover:text-white">
                  Outerwear &amp; Jackets
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-wideplus text-alabaster/60">
              Experience
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs text-alabaster/80">
              <li>
                <a href="#combos" className="hover:text-white">
                  Curated Combo Sets
                </a>
              </li>
              <li>
                <a href="#studio-3d" className="hover:text-white">
                  3D Garment Studio
                </a>
              </li>
              <li>
                <a href="#lookbook" className="hover:text-white">
                  AW26 Lookbook
                </a>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-white">
                  Fabric Architecture
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-wideplus text-alabaster/60">
              Private Dispatch
            </h4>
            <p className="mt-4 text-xs leading-relaxed text-alabaster/70">
              Receive early access to numbered capsule drops, archive restocks, and private studio
              showings.
            </p>
            {subscribed ? (
              <div className="mt-4 inline-flex items-center gap-2 border border-alabaster/30 px-4 py-3 text-xs text-alabaster">
                <Check className="h-4 w-4" />
                Subscribed to KOVA Private Dispatch.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex border-b border-alabaster/40 pb-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-transparent text-xs text-alabaster placeholder:text-alabaster/45 focus:outline-none"
                />
                <button
                  type="submit"
                  className="ml-2 text-alabaster transition hover:translate-x-1"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-3 border-t border-alabaster/15 pt-8 text-[10px] uppercase tracking-editorial text-alabaster/45 sm:flex-row">
          <span>© 2026 KOVA Menswear Studio. All Rights Reserved.</span>
          <span>Shipping Worldwide · 30-Day Returns · SSL Encrypted</span>
        </div>
      </div>
    </footer>
  );
};
