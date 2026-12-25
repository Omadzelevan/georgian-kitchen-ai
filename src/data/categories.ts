import type { Category } from '@/types';
import { bi } from './helpers';

export const categories: Category[] = [
  {
    id: 'category-breads',
    slug: 'breads',
    name: bi('ცომეული', 'Breads & Pastries'),
    description: bi(
      'ხაჭაპური, ღვეზელები და სხვა ცომეული ქართული სუფრიდან.',
      'Khachapuri, pies and other baked staples of the Georgian table.',
    ),
    position: 1,
  },
  {
    id: 'category-dumplings',
    slug: 'dumplings',
    name: bi('ხინკალი და დუმპლინგები', 'Dumplings'),
    description: bi(
      'ხელით დაკეცილი ცომის კერძები, როგორიც ხინკალია.',
      'Hand-folded dough dishes such as khinkali.',
    ),
    position: 2,
  },
  {
    id: 'category-soups',
    slug: 'soups',
    name: bi('სუპები', 'Soups'),
    description: bi(
      'ნახარშებზე დაფუძნებული თბილი კერძები.',
      'Warming soups built on rich broths.',
    ),
    position: 3,
  },
  {
    id: 'category-mains',
    slug: 'mains',
    name: bi('ძირითადი კერძები', 'Mains & Stews'),
    description: bi(
      'ჩაშუშულები, ფაფები და სუფრის მთავარი კერძები.',
      'Stews, porridges and the centrepieces of the table.',
    ),
    position: 4,
  },
  {
    id: 'category-appetizers',
    slug: 'appetizers',
    name: bi('ცივი კერძები', 'Cold Appetizers'),
    description: bi(
      'ყველის, ბალახებისა და მაწონის მსუბუქი კერძები.',
      'Fresh starters built on cheese, herbs and matsoni.',
    ),
    position: 5,
  },
  {
    id: 'category-desserts',
    slug: 'desserts',
    name: bi('დესერტები', 'Desserts'),
    description: bi(
      'ტკბილობები, რომლებიც ქართულ სუფრას აგვირგვინებს.',
      'Sweet treats that crown the Georgian table.',
    ),
    position: 6,
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((category) => category.slug === slug);
}
