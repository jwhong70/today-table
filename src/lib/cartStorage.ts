import {
  AggregatedCartItem,
  CartRawEntry,
  IngredientItem,
  RecipeItem,
} from '@/types/recipe';

const CART_ENTRIES_KEY = 'today_table_cart_entries_v1';
const CART_PURCHASED_KEY = 'today_table_purchased_v1';
const FAVORITES_KEY = 'today_table_favorites_v1';

export function loadCartEntries(): CartRawEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_ENTRIES_KEY);
    return raw ? (JSON.parse(raw) as CartRawEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveCartEntries(entries: CartRawEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_ENTRIES_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

export function loadPurchasedMap(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CART_PURCHASED_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function savePurchasedMap(map: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_PURCHASED_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function addIngredientsToCart(
  recipe: RecipeItem,
  targetServings: number,
  selectedIngredients: IngredientItem[]
): CartRawEntry[] {
  const current = loadCartEntries();
  const now = new Date().toISOString();

  // 같은 레시피의 동일 재료(name+unit)는 최신 인분/수량으로 갱신하고, 다른 레시피의 재료는 유지
  const filtered = current.filter((entry) => {
    if (entry.recipeId !== recipe.id) return true;
    return !selectedIngredients.some(
      (ing) => ing.name.trim() === entry.name.trim() && ing.unit.trim() === entry.unit.trim()
    );
  });

  const additions: CartRawEntry[] = selectedIngredients.map((ing) => ({
    entryId: `${recipe.id}__${ing.name.trim()}__${ing.unit.trim()}`,
    recipeId: recipe.id,
    recipeTitle: recipe.title,
    servings: targetServings,
    name: ing.name.trim(),
    amount:
      ing.amount !== null && recipe.baseServings > 0
        ? Math.round(((ing.amount * targetServings) / recipe.baseServings) * 100) / 100
        : null,
    unit: ing.unit.trim(),
    note: ing.note,
    addedAt: now,
  }));

  const next = [...filtered, ...additions];
  saveCartEntries(next);
  return next;
}

export function removeRecipeEntriesFromCart(entryIds: string[]): CartRawEntry[] {
  const current = loadCartEntries();
  const next = current.filter((e) => !entryIds.includes(e.entryId));
  saveCartEntries(next);
  return next;
}

export function clearCart(): void {
  saveCartEntries([]);
  savePurchasedMap({});
}

/**
 * 동일 재료 + 단위 합산 엔진
 * - 큰술과 작은술은 동일 재료일 때 자동 호환 합산 (1큰술 = 3작은술)
 */
export function aggregateCartEntries(
  entries: CartRawEntry[],
  purchasedMap: Record<string, boolean>
): AggregatedCartItem[] {
  const groups = new Map<string, CartRawEntry[]>();

  for (const entry of entries) {
    const normUnit =
      entry.unit === '큰술' || entry.unit === '작은술' ? 'SPOON_GROUP' : entry.unit;
    const key = `${entry.name.trim()}__${normUnit}`;
    const list = groups.get(key) ?? [];
    list.push(entry);
    groups.set(key, list);
  }

  const result: AggregatedCartItem[] = [];

  for (const [key, list] of groups.entries()) {
    const name = list[0].name;
    const isSpoonGroup = key.endsWith('__SPOON_GROUP');

    let totalAmount: number | null = null;
    let unit = list[0].unit;

    if (isSpoonGroup) {
      // 모든 항목을 작은술 기준으로 합산 후 3작은술 이상이면 큰술로 표현
      const numericList = list.filter((x) => x.amount !== null);
      if (numericList.length > 0) {
        let totalTsp = 0;
        for (const item of numericList) {
          const val = item.amount ?? 0;
          totalTsp += item.unit === '큰술' ? val * 3 : val;
        }
        if (totalTsp >= 3) {
          totalAmount = Math.round((totalTsp / 3) * 100) / 100;
          unit = '큰술';
        } else {
          totalAmount = Math.round(totalTsp * 100) / 100;
          unit = '작은술';
        }
      } else {
        totalAmount = null;
        unit = list[0].unit;
      }
    } else {
      const numericList = list.filter((x) => x.amount !== null);
      if (numericList.length > 0) {
        const sum = numericList.reduce((acc, x) => acc + (x.amount ?? 0), 0);
        totalAmount = Math.round(sum * 100) / 100;
      } else {
        totalAmount = null;
      }
    }

    result.push({
      key,
      name,
      unit,
      totalAmount,
      purchased: Boolean(purchasedMap[key]),
      sources: list.map((x) => ({
        entryId: x.entryId,
        recipeId: x.recipeId,
        recipeTitle: x.recipeTitle,
        servings: x.servings,
        amount: x.amount,
        unit: x.unit,
        note: x.note,
      })),
    });
  }

  // 미구매 항목 먼저, 가나다순 정렬
  return result.sort((a, b) => {
    if (a.purchased !== b.purchased) return a.purchased ? 1 : -1;
    return a.name.localeCompare(b.name, 'ko');
  });
}
