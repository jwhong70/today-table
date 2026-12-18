'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Heart,
  Minus,
  Play,
  Plus,
  ShoppingBasket,
  Sun,
} from 'lucide-react';
import { toast } from 'sonner';
import CookHeader from '@/components/CookHeader';
import {
  addIngredientsToCart,
  loadFavorites,
  saveFavorites,
} from '@/lib/cartStorage';
import {
  formatIngredientQuantity,
  getYoutubeThumbnail,
  scaleAmount,
} from '@/lib/recipeUtils';
import { RecipeItem } from '@/types/recipe';

interface RecipeDetailClientProps {
  recipe: RecipeItem;
}

export default function RecipeDetailClient({ recipe }: RecipeDetailClientProps) {
  const [servings, setServings] = useState<number>(recipe.baseServings || 2);
  const [selectedIdx, setSelectedIdx] = useState<Record<number, boolean>>({});
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [showEmbed, setShowEmbed] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [isFavorite, setIsFavorite] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    const favs = loadFavorites();
    setIsFavorite(favs.includes(recipe.id));
  }, [recipe.id]);

  useEffect(() => {
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, []);

  const toggleFavorite = () => {
    const favs = loadFavorites();
    const next = favs.includes(recipe.id)
      ? favs.filter((x) => x !== recipe.id)
      : [...favs, recipe.id];
    saveFavorites(next);
    setIsFavorite(!isFavorite);
    toast.success(!isFavorite ? '찜한 요리에 추가했습니다.' : '찜을 해제했습니다.');
  };

  const toggleWakeLock = async () => {
    if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      toast.info('현재 브라우저는 화면 꺼짐 방지를 지원하지 않습니다.');
      return;
    }
    try {
      if (wakeLockActive && wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setWakeLockActive(false);
        toast.info('화면 꺼짐 방지를 해제했습니다.');
      } else {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        setWakeLockActive(true);
        toast.success('요리 중 화면이 꺼지지 않도록 유지합니다.');
      }
    } catch {
      toast.error('화면 꺼짐 방지 설정에 실패했습니다.');
    }
  };

  const selectedIngredients = useMemo(
    () => recipe.ingredients.filter((_, idx) => Boolean(selectedIdx[idx])),
    [recipe.ingredients, selectedIdx]
  );

  const toggleIngredient = (idx: number) => {
    setSelectedIdx((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const selectAllIngredients = () => {
    const all: Record<number, boolean> = {};
    recipe.ingredients.forEach((_, idx) => {
      all[idx] = true;
    });
    setSelectedIdx(all);
  };

  const clearSelectedIngredients = () => {
    setSelectedIdx({});
  };

  const handleAddToCart = () => {
    if (selectedIngredients.length === 0) {
      toast.error('장바구니에 담을 재료를 먼저 체크해 주세요.');
      return;
    }
    addIngredientsToCart(recipe, servings, selectedIngredients);
    window.dispatchEvent(new Event('cook-cart-updated'));
    toast.success(
      `${recipe.title} (${servings}인분) 재료 ${selectedIngredients.length}개를 장바구니에 담았습니다.`
    );
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const stepTextClass =
    fontSize === 'lg'
      ? 'text-base sm:text-lg leading-relaxed'
      : fontSize === 'md'
        ? 'text-sm sm:text-base leading-relaxed'
        : 'text-sm leading-relaxed';

  return (
    <div className="theme-dark-chef min-h-screen pb-20 text-stone-100">
      <CookHeader variant="dark" subtitle={`${recipe.categoryName} · ${recipe.title}`} />

      <main className="mx-auto max-w-3xl px-2.5 pt-4 sm:px-6 sm:pt-5">
        {/* 상단 네비게이션 */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-stone-300 hover:text-orange-300 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>전체 레시피</span>
          </Link>

          <button
            type="button"
            onClick={toggleFavorite}
            className="ui-dark-glass-pill inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 text-sm font-bold whitespace-nowrap"
          >
            <Heart
              className={`h-4 w-4 ${
                isFavorite ? 'fill-brand text-brand' : 'text-stone-300'
              }`}
            />
            <span>{isFavorite ? '찜 완료' : '찜하기'}</span>
          </button>
        </div>

        {/* 요리 타이틀 */}
        <section className="mb-6">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="ui-badge-brand">{recipe.categoryName}</span>
            <span className="text-xs font-semibold text-stone-400">
              {recipe.channel || 'YouTube'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white break-keep">
            {recipe.title}
          </h1>
        </section>

        {/* ① 영상 바로가기 */}
        <section className="ui-dark-card mb-6 overflow-hidden px-3 py-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold text-stone-100">
              ① 영상 바로가기
            </h2>
            <button
              type="button"
              onClick={() => setShowEmbed((prev) => !prev)}
              className="text-xs font-bold text-orange-300 underline underline-offset-4 hover:text-orange-200 whitespace-nowrap"
            >
              {showEmbed ? '썸네일로 보기' : '화면에서 바로 재생'}
            </button>
          </div>

          {showEmbed ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${recipe.videoId}`}
                title={recipe.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : (
            <a
              href={recipe.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-stone-200"
            >
              <img
                src={getYoutubeThumbnail(recipe.videoId)}
                alt={recipe.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-lg">
                  <Play className="h-6 w-6 fill-white" />
                </div>
              </div>
            </a>
          )}

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <a
              href={recipe.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ui-btn-dark w-full sm:w-auto"
            >
              <ExternalLink className="h-4 w-4" />
              <span>유튜브 원본 영상 열기</span>
            </a>
          </div>
        </section>

        {/* ② 재료 (인분 조절 + 체크 후 장바구니 담기) */}
        <section className="ui-dark-card mb-5 px-3 py-4 sm:mb-6 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-100">
                ② 재료
              </h2>
              <p className="mt-0.5 text-xs text-stone-400 break-keep">
                없는 재료만 체크해서 장바구니에 담으면 같은 재료가 자동 합산됩니다.
              </p>
            </div>

            {/* 인분 조절기 */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-orange-400/30 bg-orange-500/15 px-3 py-2 backdrop-blur-md sm:justify-start">
              <span className="text-xs font-bold text-orange-200 whitespace-nowrap">
                인분 기준
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.max(1, s - 1))}
                  aria-label="인분 줄이기"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-brand"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[48px] text-center text-sm font-extrabold text-orange-200 whitespace-nowrap">
                  {servings}인분
                </span>
                <button
                  type="button"
                  onClick={() => setServings((s) => Math.min(12, s + 1))}
                  aria-label="인분 늘리기"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-brand"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {servings !== recipe.baseServings && (
            <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-stone-300 break-keep">
              원본 {recipe.baseServings}인분 기준에서{' '}
              <span className="font-bold text-orange-300">{servings}인분</span>{' '}
              비율로 자동 환산되었습니다.
            </div>
          )}

          {/* 전체 선택/해제 */}
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-400">
              총 {recipe.ingredients.length}개 재료 · {selectedIngredients.length}개 선택됨
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={selectAllIngredients}
                className="font-bold text-orange-300 hover:underline whitespace-nowrap"
              >
                전체 선택
              </button>
              <button
                type="button"
                onClick={clearSelectedIngredients}
                className="font-semibold text-stone-400 hover:underline whitespace-nowrap"
              >
                선택 해제
              </button>
            </div>
          </div>

          <ul className="divide-y divide-white/10">
            {recipe.ingredients.map((ing, idx) => {
              const checked = Boolean(selectedIdx[idx]);
              const scaledAmt = scaleAmount(
                ing.amount,
                recipe.baseServings,
                servings
              );
              const qtyLabel = formatIngredientQuantity(scaledAmt, ing.unit);

              return (
                <li key={`${ing.name}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => toggleIngredient(idx)}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-2.5 rounded-xl px-1.5 py-2.5 text-left transition-colors sm:gap-3 sm:px-2.5 ${
                      checked ? 'bg-orange-500/15' : 'hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          checked
                            ? 'border-brand bg-brand text-white'
                            : 'border-white/30 bg-white/5'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-sm sm:text-base font-bold text-stone-100 break-keep">
                          {ing.name}
                        </span>
                        {ing.note && (
                          <span className="text-xs text-stone-400 break-keep">
                            {ing.note}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="shrink-0 rounded-lg border border-orange-400/25 bg-orange-500/15 px-2.5 py-1 text-sm font-bold text-orange-200 whitespace-nowrap">
                      {qtyLabel}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* 장바구니 담기 액션 (모바일 1열 수직 스택) */}
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleAddToCart}
              className="ui-btn-primary w-full sm:flex-1"
            >
              <ShoppingBasket className="h-4 w-4" />
              <span>
                선택한 {selectedIngredients.length}개 재료 장바구니 담기
              </span>
            </button>
            <Link href="/cart" className="ui-dark-btn-outline w-full sm:w-auto">
              <span>장바구니 보기</span>
            </Link>
          </div>
        </section>

        {/* ③ 레시피 (단계별 조리 가이드) */}
        <section className="ui-dark-card px-3 py-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base sm:text-lg font-bold text-stone-100">
              ③ 레시피 ({recipe.steps.length}단계)
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-white/15 bg-white/[0.06] p-1">
                {(
                  [
                    ['sm', '작게'],
                    ['md', '보통'],
                    ['lg', '크게'],
                  ] as const
                ).map(([sizeKey, label]) => (
                  <button
                    key={sizeKey}
                    type="button"
                    onClick={() => setFontSize(sizeKey)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap ${
                      fontSize === sizeKey
                        ? 'bg-white/20 text-orange-200 shadow-xs'
                        : 'text-stone-400'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleWakeLock}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap ${
                  wakeLockActive
                    ? 'border-orange-400/50 bg-orange-500/20 text-orange-200'
                    : 'border-white/15 bg-white/[0.06] text-stone-300'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                <span>화면 유지</span>
              </button>
            </div>
          </div>

          <ol className="space-y-3">
            {recipe.steps.map((step, idx) => {
              const done = Boolean(completedSteps[idx]);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleStep(idx)}
                    className={`flex w-full flex-col items-start gap-2 rounded-2xl border px-3 py-3.5 text-left transition-all sm:p-4 ${
                      done
                        ? 'border-white/10 bg-white/[0.03] text-stone-500'
                        : 'border-white/12 bg-white/[0.07] text-stone-100 backdrop-blur-md hover:border-orange-400/45 hover:bg-white/[0.11]'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-extrabold whitespace-nowrap ${
                        done
                          ? 'bg-white/10 text-stone-400'
                          : 'border border-orange-400/30 bg-orange-500/20 text-orange-200'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" />}
                      <span>[{idx + 1}단계]</span>
                    </span>
                    <p
                      className={`w-full ${stepTextClass} break-keep ${
                        done ? 'line-through' : ''
                      }`}
                    >
                      {step}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      </main>
    </div>
  );
}
