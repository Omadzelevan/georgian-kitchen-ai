import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout, ScrollToTop } from '@/components/layout/Layout';
import { AdminRoute, RequireAuth } from '@/components/routing/Guards';
import { PageLoader } from '@/components/ui/Feedback';
import { useLocale } from '@/hooks/useLocale';

const HomePage = lazy(() => import('@/pages/Home'));
const RecipesPage = lazy(() => import('@/pages/Recipes'));
const RecipeDetailPage = lazy(() => import('@/pages/RecipeDetail'));
const AiChefPage = lazy(() => import('@/pages/AiChef'));
const RegionsPage = lazy(() => import('@/pages/Regions'));
const RegionDetailPage = lazy(() => import('@/pages/RegionDetail'));
const VideosPage = lazy(() => import('@/pages/Videos'));
const MyKitchenPage = lazy(() => import('@/pages/MyKitchen'));
const FavoritesPage = lazy(() => import('@/pages/Favorites'));
const ShoppingListPage = lazy(() => import('@/pages/ShoppingList'));
const LoginPage = lazy(() => import('@/pages/Login'));
const RegisterPage = lazy(() => import('@/pages/Register'));
const ProfilePage = lazy(() => import('@/pages/Profile'));
const PremiumPage = lazy(() => import('@/pages/Premium'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverview'));
const AdminRecipesPage = lazy(() => import('@/pages/admin/AdminRecipes'));
const AdminRecipeEditorPage = lazy(() => import('@/pages/admin/AdminRecipeEditor'));
const AdminCommentsPage = lazy(() => import('@/pages/admin/AdminComments'));
const AdminUsagePage = lazy(() => import('@/pages/admin/AdminUsage'));

export default function App() {
  const { t } = useLocale();

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader label={t('common.loading')} />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="recipes" element={<RecipesPage />} />
            <Route path="recipes/:slug" element={<RecipeDetailPage />} />
            <Route path="ai-chef" element={<AiChefPage />} />
            <Route path="regions" element={<RegionsPage />} />
            <Route path="regions/:slug" element={<RegionDetailPage />} />
            <Route path="videos" element={<VideosPage />} />
            <Route path="my-kitchen" element={<MyKitchenPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="premium" element={<PremiumPage />} />

            {/* Signed-in only */}
            <Route element={<RequireAuth />}>
              <Route path="favorites" element={<FavoritesPage />} />
              <Route path="shopping-list" element={<ShoppingListPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Admin only (role + premium accounts) */}
            <Route path="admin" element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="recipes" element={<AdminRecipesPage />} />
                <Route path="recipes/new" element={<AdminRecipeEditorPage />} />
                <Route path="recipes/:id/edit" element={<AdminRecipeEditorPage />} />
                <Route path="comments" element={<AdminCommentsPage />} />
                <Route path="usage" element={<AdminUsagePage />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
