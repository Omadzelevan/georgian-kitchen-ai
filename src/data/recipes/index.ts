import type { Recipe } from '@/types';
import { adjarianKhachapuri } from './adjarianKhachapuri';
import { chakapuli } from './chakapuli';
import { chikhirtma } from './chikhirtma';
import { churchkhela } from './churchkhela';
import { elarji } from './elarji';
import { gebzhalia } from './gebzhalia';
import { imeretianKhachapuri } from './imeretianKhachapuri';
import { khinkali } from './khinkali';
import { kubdari } from './kubdari';
import { lobio } from './lobio';

/**
 * Development seed catalog. Every record is clearly marked `isSample: true`
 * and shown in the UI with a "sample recipe — not verified" notice.
 */
export const seedRecipes: Recipe[] = [
  khinkali,
  imeretianKhachapuri,
  adjarianKhachapuri,
  lobio,
  chakapuli,
  elarji,
  gebzhalia,
  kubdari,
  chikhirtma,
  churchkhela,
];

export function getSeedRecipeBySlug(slug: string): Recipe | undefined {
  return seedRecipes.find((recipe) => recipe.slug === slug);
}
