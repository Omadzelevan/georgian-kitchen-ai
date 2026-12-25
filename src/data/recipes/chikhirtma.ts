import type { Recipe } from '@/types';
import { bi, ing, stepList } from '../helpers';

export const chikhirtma: Recipe = {
  id: 'recipe-chikhirtma',
  slug: 'chikhirtma',
  status: 'published',
  isSample: true,
  regionSlug: 'kakheti',
  categorySlug: 'soups',
  difficulty: 'medium',
  prepMinutes: 20,
  cookMinutes: 65,
  baseServings: 4,
  dietary: [],
  seasonal: ['autumn', 'winter'],
  title: bi('ჩიხირთმა', 'Chikhirtma'),
  summary: bi(
    'ოქროსფერი ქათმის სუპი ნახარშზე, კვერცხითა და ძმრით შესქელებული, ახალი ბალახების ნოტებით.',
    'A golden chicken soup thickened with egg and brightened with vinegar and fresh herbs.',
  ),
  intro: bi(
    'ჩიხირთმა კახური სუპია: მდიდარი ქათმის ნახარში შემწვარი ხახვით, ცოტა ფქვილითა და კვერცხ-ძმრის ნაზავით სქელდება. მთავარია, კვერცხიანი ნაზავი ნელა ჩაასხათ და სუპი არ ადუღოთ, რომ აბრეშუმივით გლუვი დარჩეს. რეცეპტი სასწავლოა და არ არის ვერიფიცირებული.',
    'Chikhirtma is a Kakhetian soup: a rich chicken broth thickened with sautéed onion, a little flour and an egg-and-vinegar liaison. The trick is to add the egg slowly and never let the soup boil, so it stays silky rather than curdled. This is a development recipe and has not been verified.',
  ),
  tips: [
    bi(
      'კვერცხიანი ნაზავი ჯერ ცოტა ცხელ ბულიონით გაათბეთ, შემდეგ კი ნელა ჩაასხით ქვაბში, ცეცხლიდან გადმოდგმულზე.',
      'Temper the egg mixture by whisking in a little hot broth first, then stir it into the pot off the heat.',
    ),
    bi(
      'ძმარი გემოვნებით დაამატეთ — მან უნდა დააბალანსოს კვერცხის სიმდიდრე, მაგრამ არ გადაფაროს ბულიონის არომატი.',
      'Add the vinegar to taste; it should lift the richness of the egg without overwhelming the broth.',
    ),
    bi(
      'თუ სუპი ოდნავ შესქელდა, ცოტა ცხელი ბულიონი ან წყალი დაუმატეთ.',
      'If the soup thickens too much on standing, loosen it with a splash of hot broth or water.',
    ),
  ],
  images: { main: '/images/recipes/chikhirtma.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=9M5D8Xs-qHU',
    title: bi('ჩიხირთმა — ვიდეორეცეპტი', 'Chikhirtma Recipe: Georgian Chicken Soup'),
    credit: 'No Frills Kitchen',
  },
  ingredients: [
    ing('chicken', 700, 'g', { key: true, note: bi('ძვლიანი ნაჭრები', 'bone-in pieces') }),
    ing('water', 2000, 'ml'),
    ing('bay_leaf', 1, 'piece'),
    ing('onion', 200, 'g', { key: true, note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('butter', 40, 'g'),
    ing('flour', 25, 'g'),
    ing('egg', 2, 'piece', { key: true, note: bi('მხოლოდ გული', 'yolks only') }),
    ing('vinegar', 15, 'ml', { note: bi('გემოვნებით', 'or to taste') }),
    ing('cilantro', 20, 'g', { note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('marigold', 2, 'g', { optional: true, note: bi('გამხმარი ყვავილის ფურცლები, ფერისთვის', 'dried petals, for colour') }),
    ing('salt', 8, 'g'),
    ing('black_pepper', 2, 'g'),
  ],
  steps: stepList([
    [
      'ქათამი გარეცხეთ და ქვაბში მოათავსეთ. დაამატეთ 2 ლიტრი ცივი წყალი და დაფნის ფოთოლი. აადუღეთ, აქაფებული წყალი მოხადეთ და დაბალ ცეცხლზე 45–60 წუთი ხარშეთ, სანამ ხორცი რბილი გახდება.',
      'Rinse the chicken and place it in a pot with the cold water and bay leaf. Bring to a boil, skim the foam and simmer gently for 45–60 minutes until the meat is tender.',
      { timerSeconds: 3000 },
    ],
    [
      'ქათამი ამოიღეთ, ოდნავ გააგრილეთ და ხორცი ძვლისგან მოშალეთ. ბულიონი საწურით გაწურეთ.',
      'Lift out the chicken, cool it slightly and remove the meat from the bones. Strain the broth through a sieve.',
    ],
    [
      'სუფთა ქვაბში კარაქი გაადნეთ და წვრილად დაჭრილი ხახვი 6–8 წუთი, სანამ რბილი და ოქროსფერი გახდება, შეწვით. ფქვილი დაუმატეთ და 1 წუთი მოურიეთ.',
      'Melt the butter in a clean pot and cook the onion for 6–8 minutes until soft and golden. Stir in the flour and cook for 1 minute.',
      { timerSeconds: 420 },
    ],
    [
      'ნაზად ჩაასხით ცხელი ბულიონი, გამუდმებით მოურიეთ და 10 წუთი დაბალ ცეცხლზე ადუღეთ.',
      'Gradually whisk in the hot broth and simmer gently for 10 minutes.',
      { timerSeconds: 600 },
    ],
    [
      'კვერცხის გულები, ძმარი და ერთი კოვზი ცხელი ბულიონი ერთად ათქვიფეთ. ქვაბი ცეცხლიდან გადმოდგით, ნაზავი ნელა ჩაასხით და გამუდმებით მოურიეთ, სანამ სუპი ოდნავ შესქელდება.',
      'Whisk the egg yolks with the vinegar and a ladle of hot broth. Take the pot off the heat, stir the mixture in slowly and keep stirring until the soup thickens slightly.',
    ],
    [
      'ქათმის ხორცი, ქინძი და ზაფრანა დაუმატეთ, მარილი და პილპილი გემოვნებით მოაყარეთ და ცხლად მიიტანეთ.',
      'Return the chicken, add the cilantro and marigold, season with salt and pepper and serve hot.',
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 78,
  createdAt: '2026-11-27T09:00:00.000Z',
  updatedAt: '2026-12-14T09:00:00.000Z',
  publishedAt: '2026-12-14T09:00:00.000Z',
};
