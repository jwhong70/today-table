import CookDashboardClient from '@/components/CookDashboardClient';
import { ALL_RECIPES } from '@/lib/recipes';

export default function HomePage() {
  return <CookDashboardClient recipes={ALL_RECIPES} />;
}
