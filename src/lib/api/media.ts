import { AppError, toAppError } from '@/lib/errors';
import { supabase, storagePublicUrl } from '@/lib/supabase';
import { compressImageToDataUrl } from '@/lib/image';
import { slugify } from '@/lib/utils';
import { MEDIA_IMAGE_MAX_BYTES, MEDIA_IMAGE_TYPES } from '@/lib/schemas';

/**
 * Upload a recipe photo.
 * - Supabase mode: uploads the original file to the public `recipe-media` bucket
 *   under `recipes/` and returns its public URL.
 * - Demo mode: stores a downscaled JPEG data URL so it fits in localStorage.
 */
export async function uploadRecipeImage(file: File): Promise<string> {
  if (!MEDIA_IMAGE_TYPES.includes(file.type as (typeof MEDIA_IMAGE_TYPES)[number])) {
    throw new AppError('imageInvalid');
  }
  if (file.size > MEDIA_IMAGE_MAX_BYTES) {
    throw new AppError('validation', 'uploadTooLarge');
  }
  if (!supabase) {
    return compressImageToDataUrl(file);
  }
  const dot = file.name.lastIndexOf('.');
  const rawExt = dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : '';
  const ext = ['jpg', 'jpeg', 'png', 'webp'].includes(rawExt) ? rawExt : file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const base = slugify(file.name.slice(0, dot >= 0 ? dot : undefined)) || 'photo';
  const path = `recipes/${Date.now()}-${base}.${ext}`;
  const { error } = await supabase.storage.from('recipe-media').upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw toAppError(error.message);
  return storagePublicUrl(path);
}
