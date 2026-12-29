import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { CartItem } from '../types/store';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 200;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const shipping = subtotal === 0 || remaining === 0 ? 0 : 14;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    setCheckedOut(true);
    window.setTimeout(() => {
      onClearCart();
    }, 600);
  };

  const handleClose = () => {
    setCheckedOut(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div
        className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
        onClick={handleClose}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-alabaster shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-250 px-6 py-5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-obsidian" />
            <h2 className="text-xs font-semibold uppercase tracking-editorial text-obsidian">
              Your Bag ({items.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-8 w-8 items-center justify-center text-obsidian transition hover:opacity-60"
            aria-label="Close shopping bag"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {!checkedOut && items.length > 0 && (
          <div className="border-b border-stone-250/80 bg-studio px-6 py-3">
            <p className="text-[11px] text-charcoal">
              {remaining === 0 ? (
                <span className="font-semibold text-obsidian">
                  Complimentary Express Shipping unlocked.
                </span>
              ) : (
                <>
                  Add <span className="font-semibold text-obsidian">${remaining}</span> more for
                  complimentary express shipping.
                </>
              )}
            </p>
            <div className="mt-2 h-1 w-full bg-stone-250">
              <div
                className="h-full bg-obsidian transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="h-12 w-12 text-obsidian" strokeWidth={1.3} />
              <h3 className="mt-4 font-display text-2xl font-semibold text-obsidian">
                Order Confirmed
              </h3>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-taupe">
                Thank you for choosing KOVA. Your order confirmation and tracking link have been
                prepared.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 bg-obsidian px-8 py-3 text-[11px] font-semibold uppercase tracking-editorial text-alabaster"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-taupe/60" strokeWidth={1.2} />
              <h3 className="mt-4 text-sm font-medium text-obsidian">Your bag is empty</h3>
              <p className="mt-1 max-w-xs text-xs text-taupe">
                Explore our heavyweight hoodies, streetwear tees, tailored track pants, and
                architectural outerwear.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 border border-obsidian px-7 py-2.5 text-[10px] font-semibold uppercase tracking-editorial text-obsidian transition hover:bg-obsidian hover:text-alabaster"
              >
                Browse Collection
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-stone-250/80">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-studio">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-taupe">
                          {item.categoryLabel}
                        </p>
                        <h4 className="text-[13px] font-medium text-obsidian">{item.name}</h4>
                        <div className="mt-1 flex items-center gap-2 text-[11px] text-taupe">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-stone-250"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>{item.colorName}</span>
                          <span>·</span>
                          <span>Size {item.size}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="text-taupe transition hover:text-obsidian"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-stone-250">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          className="px-2.5 py-1 text-xs text-obsidian hover:bg-stone-150"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-[11px] font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          className="px-2.5 py-1 text-xs text-obsidian hover:bg-stone-150"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-[13px] font-semibold text-obsidian">
                        ${item.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {!checkedOut && items.length > 0 && (
          <div className="border-t border-stone-250 bg-alabaster px-6 py-5">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-taupe">
                <span>Subtotal</span>
                <span className="text-obsidian">${subtotal}</span>
              </div>
              <div className="flex justify-between text-taupe">
                <span>Express Shipping</span>
                <span className="text-obsidian">{shipping === 0 ? 'Free' : `$${shipping}`}</span>
              </div>
              <div className="flex justify-between border-t border-stone-250 pt-3 text-sm font-semibold text-obsidian">
                <span>Estimated Total</span>
                <span>${total}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-5 flex w-full items-center justify-center gap-2 bg-obsidian py-3.5 text-[11px] font-semibold uppercase tracking-editorial text-alabaster transition hover:bg-charcoal"
            >
              Proceed to Checkout
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
