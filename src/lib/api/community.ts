import type { AppUser, CommentStatus, RatingSummary, RecipeComment } from '@/types';
import { AppError, toAppError } from '@/lib/errors';
import { supabase } from '@/lib/supabase';
import * as demo from '@/lib/demoStore';

/** Community + personal data: comments, ratings and favorites. */

/* --------------------------------- comments ------------------------------- */

interface CommentRow {
  id: string;
  recipe_id: string;
  user_id: string;
  author_name: string;
  body: string;
  status: CommentStatus;
  created_at: string;
  recipes?: { slug: string } | Array<{ slug: string }> | null;
}

function mapCommentRow(row: CommentRow, recipeSlug?: string): RecipeComment {
  const related = Array.isArray(row.recipes) ? row.recipes[0] : row.recipes;
  return {
    id: row.id,
    recipeSlug: recipeSlug ?? related?.slug ?? '',
    userId: row.user_id,
    authorName: row.author_name,
    body: row.body,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listComments(recipeSlug: string): Promise<RecipeComment[]> {
  if (!supabase) {
    return demo
      .ensureDemoComments()
      .filter((comment) => comment.recipeSlug === recipeSlug && comment.status === 'published')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  const { data, error } = await supabase
    .from('comments')
    .select('*, recipes!inner(slug)')
    .eq('recipes.slug', recipeSlug)
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  if (error) throw toAppError(error.message);
  return ((data ?? []) as CommentRow[]).map((row) => mapCommentRow(row, recipeSlug));
}

export async function addComment(input: { recipeId: string; recipeSlug: string; user: AppUser; body: string }): Promise<RecipeComment> {
  const body = input.body.trim();
  if (body.length < 2) throw new AppError('validation');
  if (!supabase) {
    const comments = demo.ensureDemoComments();
    const created: RecipeComment = {
      id: demo.newId('comment'),
      recipeSlug: input.recipeSlug,
      userId: input.user.id,
      authorName: input.user.displayName,
      body,
      status: 'published',
      createdAt: new Date().toISOString(),
    };
    comments.push(created);
    demo.saveDemoComments(comments);
    return created;
  }
  const { data, error } = await supabase
    .from('comments')
    .insert({ recipe_id: input.recipeId, user_id: input.user.id, author_name: input.user.displayName, body, status: 'published' })
    .select('*')
    .single();
  if (error) throw toAppError(error.message);
  return mapCommentRow(data as CommentRow, input.recipeSlug);
}

export async function deleteOwnComment(commentId: string): Promise<void> {
  if (!supabase) {
    const comments = demo.ensureDemoComments();
    const actor = await demo.getDemoActor();
    if (!actor) throw new AppError('unauthorized');
    const target = comments.find((comment) => comment.id === commentId);
    if (!target) throw new AppError('notFound');
    if (target.userId !== actor.id && actor.role !== 'admin') throw new AppError('forbidden');
    demo.saveDemoComments(comments.filter((comment) => comment.id !== commentId));
    return;
  }
  // RLS: comments_delete_own_or_admin restricts deletion to the author or an admin.
  const { error } = await supabase.from('comments').delete().eq('id', commentId);
  if (error) throw toAppError(error.message);
}

export async function adminListComments(): Promise<RecipeComment[]> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    return demo.ensureDemoComments().slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  const { data, error } = await supabase
    .from('comments')
    .select('*, recipes(slug)')
    .order('created_at', { ascending: false })
    .limit(300);
  if (error) throw toAppError(error.message);
  return ((data ?? []) as CommentRow[]).map((row) => mapCommentRow(row));
}

export async function adminUpdateCommentStatus(commentId: string, status: CommentStatus): Promise<void> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    const comments = demo.ensureDemoComments();
    const target = comments.find((comment) => comment.id === commentId);
    if (!target) throw new AppError('notFound');
    target.status = status;
    demo.saveDemoComments(comments);
    return;
  }
  const { error } = await supabase.from('comments').update({ status }).eq('id', commentId);
  if (error) throw toAppError(error.message);
}

export async function adminDeleteComment(commentId: string): Promise<void> {
  if (!supabase) {
    await demo.ensureDemoAdmin();
    const comments = demo.ensureDemoComments();
    demo.saveDemoComments(comments.filter((comment) => comment.id !== commentId));
    return;
  }
  const { error } = await supabase.from('comments').delete().eq('id', commentId);
  if (error) throw toAppError(error.message);
}

/* --------------------------------- ratings -------------------------------- */

export async function getRatingSummary(recipeId: string, userId?: string | null): Promise<RatingSummary> {
  if (!supabase) {
    const recipe = demo.getDemoCatalog().find((item) => item.id === recipeId);
    const mine = userId ? demo.getDemoRatings().find((record) => record.recipeId === recipeId && record.userId === userId) : undefined;
    return { average: recipe?.ratingAvg ?? 0, count: recipe?.ratingCount ?? 0, myRating: mine?.score ?? null };
  }
  const recipeRequest = supabase.from('recipes').select('rating_avg, rating_count').eq('id', recipeId).maybeSingle();
  const mineRequest = userId
    ? supabase.from('ratings').select('score').eq('recipe_id', recipeId).eq('user_id', userId).maybeSingle()
    : Promise.resolve({ data: null, error: null });
  const [recipeResult, mineResult] = await Promise.all([recipeRequest, mineRequest]);
  if (recipeResult.error) throw toAppError(recipeResult.error.message);
  if (mineResult.error) throw toAppError(mineResult.error.message);
  const recipeRow = recipeResult.data as { rating_avg: number | string; rating_count: number } | null;
  const mineRow = mineResult.data as { score: number } | null;
  return {
    average: Number(recipeRow?.rating_avg ?? 0) || 0,
    count: recipeRow?.rating_count ?? 0,
    myRating: mineRow?.score ?? null,
  };
}

export interface RateResult {
  average: number;
  count: number;
  myRating: number | null;
}

/** Create, update or remove (score = null) the current user's rating. */
export async function rateRecipe(recipeId: string, userId: string, score: number | null): Promise<RateResult> {
  if (score !== null && (!Number.isInteger(score) || score < 1 || score > 5)) throw new AppError('validation');

  if (!supabase) {
    const recipe = demo.getDemoCatalog().find((item) => item.id === recipeId);
    if (!recipe) throw new AppError('recipeNotFound');
    const result = demo.applyDemoRating(recipe, userId, score);
    return { average: result.average, count: result.count, myRating: score };
  }

  if (score === null) {
    const { error } = await supabase.from('ratings').delete().eq('recipe_id', recipeId).eq('user_id', userId);
    if (error) throw toAppError(error.message);
  } else {
    const { error } = await supabase
      .from('ratings')
      .upsert({ recipe_id: recipeId, user_id: userId, score }, { onConflict: 'recipe_id,user_id' });
    if (error) throw toAppError(error.message);
  }
  const summary = await getRatingSummary(recipeId, null);
  return { average: summary.average, count: summary.count, myRating: score };
}

/* -------------------------------- favorites ------------------------------- */

export async function listFavoriteRecipeIds(userId: string): Promise<string[]> {
  if (!supabase) {
    return demo.getDemoFavoritesMap()[userId] ?? [];
  }
  const { data, error } = await supabase
    .from('favorites')
    .select('recipe_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw toAppError(error.message);
  return ((data ?? []) as Array<{ recipe_id: string }>).map((row) => row.recipe_id);
}

export async function setFavorite(userId: string, recipeId: string, favorite: boolean): Promise<void> {
  if (!supabase) {
    const map = demo.getDemoFavoritesMap();
    const current = new Set(map[userId] ?? []);
    if (favorite) current.add(recipeId);
    else current.delete(recipeId);
    map[userId] = Array.from(current);
    demo.setDemoFavoritesMap(map);
    return;
  }
  if (favorite) {
    const { error } = await supabase.from('favorites').upsert({ user_id: userId, recipe_id: recipeId }, { onConflict: 'user_id,recipe_id' });
    if (error) throw toAppError(error.message);
  } else {
    const { error } = await supabase.from('favorites').delete().eq('user_id', userId).eq('recipe_id', recipeId);
    if (error) throw toAppError(error.message);
  }
}
