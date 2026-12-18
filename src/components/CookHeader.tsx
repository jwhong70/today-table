'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShoppingBasket } from 'lucide-react';
import {
  aggregateCartEntries,
  loadCartEntries,
  loadPurchasedMap,
} from '@/lib/cartStorage';

interface CookHeaderProps {
  subtitle?: string;
  variant?: 'dark' | 'light';
}

export default function CookHeader({
  subtitle,
  variant = 'dark',
}: CookHeaderProps) {
  const [cartCount, setCartCount] = useState(0);

  const refreshCount = () => {
    const entries = loadCartEntries();
    const purchased = loadPurchasedMap();
    const agg = aggregateCartEntries(entries, purchased);
    setCartCount(agg.filter((item) => !item.purchased).length);
  };

  useEffect(() => {
    refreshCount();
    const handler = () => refreshCount();
    window.addEventListener('cook-cart-updated', handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener('cook-cart-updated', handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const isLight = variant === 'light';

  return (
    <header
      className={
        isLight
          ? 'sticky top-0 z-30 border-b border-white/70 bg-white/70 backdrop-blur-xl shadow-[0_4px_24px_rgba(234,88,12,0.05)]'
          : 'sticky top-0 z-30 border-b border-white/10 bg-[#12100E]/75 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.35)]'
      }
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex flex-col">
          <span
            className={`text-xl sm:text-2xl font-extrabold tracking-tight select-none ${
              isLight ? 'text-brand-dark' : 'text-orange-300'
            }`}
          >
            오늘의 식탁
          </span>
          <span
            className={`text-xs break-keep ${
              isLight ? 'text-stone-600' : 'text-stone-400'
            }`}
          >
            {subtitle || '유튜브 레시피 북 · 인분 조절 & 장보기 합산'}
          </span>
        </Link>

        <Link
          href="/cart"
          className={
            isLight
              ? 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/90 bg-white/80 px-3.5 py-2 text-sm font-bold text-body-dark shadow-xs backdrop-blur-md transition-all hover:border-brand/60 hover:bg-white hover:text-brand-dark whitespace-nowrap'
              : 'inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-bold text-stone-100 backdrop-blur-md transition-all hover:border-orange-400/50 hover:bg-white/15 whitespace-nowrap'
          }
        >
          <ShoppingBasket className="h-4 w-4 text-brand" />
          <span>장바구니</span>
          {cartCount > 0 && (
            <span className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-gradient-to-r from-[#EA580C] to-[#F97316] px-1.5 py-0.5 text-xs font-extrabold text-white shadow-xs">
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
