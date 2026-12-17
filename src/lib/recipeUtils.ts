import { RecipeCategory } from '@/types/recipe';

export const CATEGORY_INFO: Record<
  RecipeCategory,
  { id: RecipeCategory; name: string; description: string }
> = {
  meal: {
    id: 'meal',
    name: '식사',
    description: '한 그릇으로 든든한 볶음밥 · 덮밥 · 면요리',
  },
  soup: {
    id: 'soup',
    name: '국물요리',
    description: '속을 따뜻하게 채워주는 찌개 · 국 · 탕',
  },
  main: {
    id: 'main',
    name: '일품요리',
    description: '식탁의 주인공이 되는 메인 요리',
  },
  side: {
    id: 'side',
    name: '반찬',
    description: '매일 꺼내 먹기 좋은 밑반찬 · 볶음',
  },
};

export const CATEGORY_ORDER: RecipeCategory[] = ['meal', 'soup', 'main', 'side'];

export function scaleAmount(
  amount: number | null,
  baseServings: number,
  targetServings: number
): number | null {
  if (amount === null || baseServings <= 0) return null;
  const scaled = (amount * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

export function formatNumberClean(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  // 소수점 둘째 자리까지 불필요한 0 제거
  return String(Number(rounded.toFixed(2)));
}

export function formatIngredientQuantity(
  amount: number | null,
  unit: string
): string {
  if (amount === null) return unit || '적당량';
  return `${formatNumberClean(amount)}${unit}`;
}

export function getYoutubeThumbnail(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
