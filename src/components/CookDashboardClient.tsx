'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, Search, Play, Users, ListChecks, X } from 'lucide-react';
import CookHeader from '@/components/CookHeader';
import { CATEGORY_INFO, CATEGORY_ORDER, getYoutubeThumbnail } from '@/lib/recipeUtils';
import { loadFavorites, saveFavorites } from '@/lib/cartStorage';
import { RecipeCategory, RecipeItem } from '@/types/recipe';

interface CookDashboardClientProps {
  recipes: RecipeItem[];
}

export default function CookDashboardClient({ recipes }: CookDashboardClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | RecipeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(next);
    saveFavorites(next);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: recipes.length };
    for (const cat of CATEGORY_ORDER) {
      counts[cat] = recipes.filter((r) => r.category === cat).length;
    }
    return counts;
  }, [recipes]);

  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recipes.filter((r) => {
      if (selectedCategory !== 'all' && r.category !== selectedCategory) return false;
      if (onlyFavorites && !favorites.includes(r.id)) return false;
      if (!q) return true;
      const inTitle = r.title.toLowerCase().includes(q);
      const inChannel = r.channel.toLowerCase().includes(q);
      const inIngredients = r.ingredients.some((ing) =>
        ing.name.toLowerCase().includes(q)
      );
      return inTitle || inChannel || inIngredients;
    });
  }, [recipes, selectedCategory, searchQuery, onlyFavorites, favorites]);

  return (
    <div className="theme-dark-chef min-h-screen pb-16 text-stone-100">
      <CookHeader variant="dark" />

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        {/* 검색 & 찜 필터 */}
        <section className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="요리명, 재료(예: 대파, 돼지고기), 채널 검색..."
              className="ui-dark-input pl-10 pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="검색어 지우기"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold backdrop-blur-md transition-all whitespace-nowrap ${
              onlyFavorites
                ? 'border-orange-400/50 bg-orange-500/20 text-orange-200 shadow-[0_4px_16px_rgba(234,88,12,0.2)]'
                : 'border-white/15 bg-white/[0.08] text-stone-200 hover:border-orange-400/50 hover:bg-white/[0.12]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${
                onlyFavorites ? 'fill-brand text-brand' : 'text-stone-400'
              }`}
            />
            <span>찜한 요리 ({favorites.length})</span>
          </button>
        </section>

        {/* 4대 카테고리 탭 */}
        <section className="mb-6 flex flex-wrap gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition-all whitespace-nowrap sm:min-h-[44px] sm:px-4 sm:text-sm ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white shadow-[0_6px_18px_rgba(234,88,12,0.35)]'
                : 'border border-white/15 bg-white/[0.07] text-stone-200 backdrop-blur-md hover:border-orange-400/50 hover:bg-white/[0.12]'
            }`}
          >
            전체 ({categoryCounts.all})
          </button>
          {CATEGORY_ORDER.map((cat) => {
            const info = CATEGORY_INFO[cat];
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition-all whitespace-nowrap sm:min-h-[44px] sm:px-4 sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-[#EA580C] to-[#F97316] text-white shadow-[0_6px_18px_rgba(234,88,12,0.35)]'
                    : 'border border-white/15 bg-white/[0.07] text-stone-200 backdrop-blur-md hover:border-orange-400/50 hover:bg-white/[0.12]'
                }`}
              >
                {info.name} ({categoryCounts[cat] ?? 0})
              </button>
            );
          })}
        </section>

        {/* 현재 선택 카테고리 요약 */}
        {selectedCategory !== 'all' && (
          <div className="ui-dark-card-soft mb-5 px-4 py-3 text-sm text-orange-100 break-keep">
            <span className="font-bold text-orange-300">{CATEGORY_INFO[selectedCategory].name}</span>
            <span className="mx-2 text-orange-400/40">|</span>
            <span>{CATEGORY_INFO[selectedCategory].description}</span>
          </div>
        )}

        {/* 레시피 카드 목록 */}
        {filteredRecipes.length === 0 ? (
          <div className="ui-dark-card flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-base font-bold text-stone-100 break-keep">
              조건에 맞는 레시피가 없습니다.
            </p>
            <p className="mt-1 text-sm text-stone-400 break-keep">
              검색어를 바꾸거나 전체 카테고리를 선택해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setOnlyFavorites(false);
              }}
              className="ui-btn-primary mt-5 w-full sm:w-auto"
            >
              전체 레시피 보기
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRecipes.map((recipe) => {
              const isFav = favorites.includes(recipe.id);
              return (
                <Link
                  key={recipe.id}
                  href={`/recipe/${recipe.id}`}
                  className="ui-dark-card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-orange-400/45 hover:shadow-[0_16px_40px_rgba(234,88,12,0.2)]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-stone-900">
                    <img
                      src={getYoutubeThumbnail(recipe.videoId)}
                      alt={recipe.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-lg border border-white/20 bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md whitespace-nowrap">
                        {recipe.categoryName}
                      </span>
                      {recipe.isShort && (
                        <span className="rounded-lg border border-white/25 bg-gradient-to-r from-[#EA580C]/90 to-[#F97316]/90 px-2 py-1 text-xs font-bold text-white backdrop-blur-md whitespace-nowrap">
                          쇼츠
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, recipe.id)}
                      aria-label={isFav ? '찜 해제' : '찜하기'}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-xs backdrop-blur-md transition-colors hover:bg-black/75"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav ? 'fill-brand text-brand' : 'text-stone-200'
                        }`}
                      />
                    </button>
                    <div className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm">
                      <Play className="h-3.5 w-3.5 fill-white" />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-stone-100 group-hover:text-orange-300 break-keep">
                        {recipe.title}
                      </h2>
                      <p className="mt-1 text-xs text-stone-400 truncate">
                        {recipe.channel || 'YouTube'}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs font-semibold text-stone-300">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Users className="h-3.5 w-3.5 text-orange-400" />
                        {recipe.baseServings}인분 기준
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <ListChecks className="h-3.5 w-3.5 text-orange-400" />
                        재료 {recipe.ingredients.length}개 · {recipe.steps.length}단계
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
