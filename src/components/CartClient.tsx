'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import CookHeader from '@/components/CookHeader';
import {
  aggregateCartEntries,
  clearCart,
  loadCartEntries,
  loadPurchasedMap,
  removeRecipeEntriesFromCart,
  savePurchasedMap,
} from '@/lib/cartStorage';
import { formatIngredientQuantity } from '@/lib/recipeUtils';
import { CartRawEntry } from '@/types/recipe';

export default function CartClient() {
  const [entries, setEntries] = useState<CartRawEntry[]>([]);
  const [purchasedMap, setPurchasedMap] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setEntries(loadCartEntries());
    setPurchasedMap(loadPurchasedMap());
    setHydrated(true);
  }, []);

  const aggregated = useMemo(
    () => aggregateCartEntries(entries, purchasedMap),
    [entries, purchasedMap]
  );

  const uniqueRecipes = useMemo(() => {
    const map = new Map<string, { recipeId: string; recipeTitle: string; servings: number }>();
    for (const e of entries) {
      map.set(e.recipeId, {
        recipeId: e.recipeId,
        recipeTitle: e.recipeTitle,
        servings: e.servings,
      });
    }
    return Array.from(map.values());
  }, [entries]);

  const togglePurchased = (key: string) => {
    const next = { ...purchasedMap, [key]: !purchasedMap[key] };
    setPurchasedMap(next);
    savePurchasedMap(next);
    window.dispatchEvent(new Event('cook-cart-updated'));
  };

  const handleRemoveAggregatedItem = (entryIds: string[], name: string) => {
    const next = removeRecipeEntriesFromCart(entryIds);
    setEntries(next);
    window.dispatchEvent(new Event('cook-cart-updated'));
    toast.success(`'${name}' 항목을 장바구니에서 삭제했습니다.`);
  };

  const handleClearAll = () => {
    clearCart();
    setEntries([]);
    setPurchasedMap({});
    window.dispatchEvent(new Event('cook-cart-updated'));
    toast.success('장바구니를 모두 비웠습니다.');
  };

  const purchasedCount = aggregated.filter((x) => x.purchased).length;

  return (
    <div className="theme-light-cart min-h-screen pb-20 text-body-dark">
      <CookHeader variant="light" subtitle="장보기 합산 리스트" />

      <main className="mx-auto max-w-3xl px-4 pt-5 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-stone-600 hover:text-brand-dark whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>레시피 더 보기</span>
          </Link>

          {aggregated.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-600 hover:border-red-300 hover:text-red-600 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>전체 비우기</span>
            </button>
          )}
        </div>

        <h1 className="mb-4 text-xl sm:text-2xl font-extrabold tracking-tight text-body-dark">
          장보기 장바구니
        </h1>

        {!hydrated ? (
          <div className="ui-card p-8 text-center text-sm text-stone-500">
            장바구니를 불러오는 중입니다...
          </div>
        ) : aggregated.length === 0 ? (
          <div className="ui-card flex flex-col items-center justify-center px-6 py-16 text-center">
            <ShoppingBag className="mb-3 h-10 w-10 text-stone-300" />
            <p className="text-base font-bold text-body-dark break-keep">
              장바구니가 비어 있습니다.
            </p>
            <p className="mt-1 text-sm text-stone-500 break-keep">
              레시피 상세 화면에서 없는 재료를 체크해 담으면 같은 재료끼리 수량이 자동 합산됩니다.
            </p>
            <Link href="/" className="ui-btn-primary mt-5 w-full sm:w-auto">
              레시피 둘러보기
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 상단 요약 */}
            <section className="ui-card-soft flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm font-bold text-brand-dark break-keep">
                총 {aggregated.length}개 재료 · 구매 완료 {purchasedCount}개
              </div>
              <div className="text-xs text-stone-600 break-keep">
                같은 재료는 요리별 인분에 맞춰 자동 합산되었습니다.
              </div>
            </section>

            {/* 합산 재료 리스트 */}
            <section className="ui-card p-4 sm:p-5">
              <h2 className="mb-3 text-base sm:text-lg font-bold text-body-dark">
                합산된 필요 재료
              </h2>

              <ul className="divide-y divide-stone-100">
                {aggregated.map((item) => {
                  const qtyLabel = formatIngredientQuantity(
                    item.totalAmount,
                    item.unit
                  );
                  return (
                    <li
                      key={item.key}
                      className={`py-3 transition-opacity ${
                        item.purchased ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => togglePurchased(item.key)}
                          className="flex flex-1 items-start gap-3 text-left"
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              item.purchased
                                ? 'border-brand bg-brand text-white'
                                : 'border-stone-300 bg-white'
                            }`}
                          >
                            {item.purchased && <Check className="h-3.5 w-3.5" />}
                          </span>

                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-sm sm:text-base font-bold text-body-dark break-keep ${
                                  item.purchased ? 'line-through' : ''
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="rounded-lg bg-brand-surface px-2.5 py-0.5 text-sm font-extrabold text-brand-dark whitespace-nowrap">
                                {qtyLabel}
                              </span>
                            </div>

                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {item.sources.map((src) => (
                                <Link
                                  key={src.entryId}
                                  href={`/recipe/${src.recipeId}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600 hover:bg-stone-200 whitespace-nowrap"
                                >
                                  {src.recipeTitle} ({src.servings}인분) ·{' '}
                                  {formatIngredientQuantity(src.amount, src.unit)}
                                </Link>
                              ))}
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveAggregatedItem(
                              item.sources.map((s) => s.entryId),
                              item.name
                            )
                          }
                          aria-label={`${item.name} 삭제`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* 담긴 요리 목록 */}
            <section className="ui-card p-4 sm:p-5">
              <h2 className="mb-3 text-base sm:text-lg font-bold text-body-dark">
                선택한 요리 ({uniqueRecipes.length})
              </h2>
              <div className="flex flex-wrap gap-2">
                {uniqueRecipes.map((r) => (
                  <Link
                    key={r.recipeId}
                    href={`/recipe/${r.recipeId}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm font-bold text-body-dark hover:border-brand hover:text-brand-dark whitespace-nowrap"
                  >
                    <span>{r.recipeTitle}</span>
                    <span className="text-xs font-semibold text-brand-dark">
                      {r.servings}인분
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* 향후 확장 슬롯: 주간 식단표 & 주문 연동 */}
            <section className="ui-card border-dashed border-stone-300 bg-stone-50/70 p-4 sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sm font-bold text-body-dark">
                    <CalendarDays className="h-4 w-4 text-brand" />
                    <span>주간 식단표 · 식재료 주문 연동 (예정)</span>
                  </div>
                  <p className="mt-1 text-xs text-stone-500 break-keep">
                    향후 주간 식단표에서 요리를 고르면 부족한 재료가 이 장바구니로 자동 합산되며, 외부 장보기/주문 시스템과 연동할 수 있도록 데이터 구조가 준비되어 있습니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toast.info('주문 시스템 연동 기능은 다음 단계에서 연결될 예정입니다.')
                  }
                  className="ui-btn-outline w-full sm:w-auto whitespace-nowrap"
                >
                  주문 연동 준비중
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
