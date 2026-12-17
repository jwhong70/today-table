import seedData from '@/data/cook_seed.json';
import { RecipeItem } from '@/types/recipe';

export const ALL_RECIPES: RecipeItem[] = seedData as RecipeItem[];

export function getRecipeById(id: string): RecipeItem | undefined {
  return ALL_RECIPES.find((r) => r.id === id);
}
