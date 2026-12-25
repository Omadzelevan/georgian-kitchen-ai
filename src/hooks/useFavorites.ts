import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useLocale } from '@/hooks/useLocale';
import { listFavoriteRecipeIds, setFavorite } from '@/lib/api/community';
import { describeError } from '@/lib/errors';

/**
 * Favorites for the signed-in user: loads the id set once per component and
 * exposes an optimistic `toggle(recipeId)` that handles auth prompts + toasts.
 */
export function useFavorites() {
  const { user } = useAuth();
  const toast = useToast();
  const { t } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (!user) {
      setFavoriteIds(new Set());
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const ids = await listFavoriteRecipeIds(user.id);
      setFavoriteIds(new Set(ids));
    } catch (error) {
      toast.error(describeError(t, error));
    } finally {
      setLoading(false);
    }
  }, [user, toast, t]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const toggle = useCallback(
    async (recipeId: string) => {
      if (!user) {
        toast.info(t('recipe.favoriteSignIn'));
        navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
        return;
      }
      const next = !favoriteIds.has(recipeId);
      setFavoriteIds((previous) => {
        const copy = new Set(previous);
        if (next) copy.add(recipeId);
        else copy.delete(recipeId);
        return copy;
      });
      try {
        await setFavorite(user.id, recipeId, next);
        toast.success(t(next ? 'recipe.favoriteAdded' : 'recipe.favoriteRemoved'));
      } catch (error) {
        setFavoriteIds((previous) => {
          const copy = new Set(previous);
          if (next) copy.delete(recipeId);
          else copy.add(recipeId);
          return copy;
        });
        toast.error(describeError(t, error));
      }
    },
    [user, favoriteIds, toast, t, navigate, location.pathname, location.search],
  );

  return { favoriteIds, loading, toggle, reload };
}
