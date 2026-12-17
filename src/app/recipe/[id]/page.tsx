import { notFound } from 'next/navigation';
import RecipeDetailClient from '@/components/RecipeDetailClient';
import { ALL_RECIPES, getRecipeById } from '@/lib/recipes';

export async function generateStaticParams() {
  return ALL_RECIPES.map((r) => ({ id: r.id }));
}

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = getRecipeById(id);
  if (!recipe) {
    notFound();
  }
  return <RecipeDetailClient recipe={recipe} />;
}
