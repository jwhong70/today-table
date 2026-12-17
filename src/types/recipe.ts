export type RecipeCategory = 'meal' | 'soup' | 'main' | 'side';

export interface IngredientItem {
  name: string;
  amount: number | null;
  unit: string;
  note?: string;
}

export interface RecipeItem {
  id: string;
  index: number;
  category: RecipeCategory;
  categoryName: string;
  title: string;
  youtubeUrl: string;
  videoId: string;
  channel: string;
  isShort: boolean;
  baseServings: number;
  ingredients: IngredientItem[];
  steps: string[];
}

export interface CartRawEntry {
  entryId: string;
  recipeId: string;
  recipeTitle: string;
  servings: number;
  name: string;
  amount: number | null;
  unit: string;
  note?: string;
  addedAt: string;
}

export interface AggregatedCartSource {
  entryId: string;
  recipeId: string;
  recipeTitle: string;
  servings: number;
  amount: number | null;
  unit: string;
  note?: string;
}

export interface AggregatedCartItem {
  key: string;
  name: string;
  unit: string;
  totalAmount: number | null;
  sources: AggregatedCartSource[];
  purchased: boolean;
}

/** 향후 주간 식단표 기능 확장용 슬롯 타입 */
export interface MealPlanSlot {
  date: string; // YYYY-MM-DD
  mealType: 'breakfast' | 'lunch' | 'dinner';
  recipeId: string;
  servings: number;
}
