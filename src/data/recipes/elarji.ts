import type { Recipe } from '@/types';
import { bi, ing, stepList } from '../helpers';

export const elarji: Recipe = {
  id: 'recipe-elarji',
  slug: 'elarji',
  status: 'published',
  isSample: true,
  regionSlug: 'samegrelo',
  categorySlug: 'mains',
  difficulty: 'medium',
  prepMinutes: 10,
  cookMinutes: 30,
  baseServings: 4,
  dietary: ['vegetarian', 'gluten_free'],
  seasonal: ['autumn', 'winter'],
  title: bi('ელარჯი', 'Elarji'),
  summary: bi(
    'სამეგრელოს ნაზი სიმინდის ფაფა, რომელიც სულგუნთან ერთად გრეხვისას ელასტიურ და ბზინვარე მასად იქცევა.',
    "Samegrelo's silky cornmeal porridge that turns glossy and stretchy as sulguni melts through it.",
  ),
  intro: bi(
    'ელარჯი სამეგრელოს სამზარეულოს ერთ-ერთი ვიზიტური ბარათია. სიმინდის ფქვილი წყალში იხარშება, შემდეგ კი დიდი რაოდენობით სულგუნი ემატება — შედეგი ნაზი, ელასტიური და დამაკმაყოფილებელია. ეს სასწავლო რეცეპტია.',
    'Elarji is a calling card of Samegrelo cooking. Cornmeal is cooked in water, then a generous amount of sulguni is worked in until the mixture becomes soft, elastic and deeply savoury. This is a development recipe.',
  ),
  tips: [
    bi(
      'სიმინდის ფქვილი წვიმასავით, ნელა ჩაყარეთ და გამუდმებით მოურიეთ, რომ გუნდები არ დარჩეს.',
      'Rain the cornmeal in slowly while stirring constantly so no lumps form.',
    ),
    bi(
      'სულგუნი ბოლოს დაამატეთ და დიდხანს ნუ ადუღებთ — საკმარისია, რომ უბრალოდ გადნეს.',
      'Add the sulguni at the end and avoid boiling it for long; it only needs to melt.',
    ),
    bi(
      'ელარჯი ცხლად ჯობია: რაც უფრო დიდხანს ცივდება, მით უფრო მკვრივდება.',
      'Elarji is best hot off the stove: it firms up noticeably as it cools.',
    ),
  ],
  images: { main: '/images/recipes/elarji.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=GjSD-3OjlFM',
    title: bi('ელარჯი — ვიდეორეცეპტი', 'Georgian Elarji — Cornmeal and Cheese Dish'),
    credit: 'Shaksen',
  },
  ingredients: [
    ing('cornmeal', 300, 'g', { key: true, note: bi('საშუალო ან წვრილი დაფქვის', 'medium or fine grind') }),
    ing('water', 900, 'ml', { key: true }),
    ing('salt', 6, 'g'),
    ing('sulguni', 400, 'g', { key: true, note: bi('გახეხილი ან უხეშად დაჭყლეტილი', 'grated or coarsely crumbled') }),
    ing('butter', 30, 'g', { optional: true, note: bi('მირთმევისას', 'for serving') }),
  ],
  steps: stepList([
    [
      'წყალს მარილი დაუმატეთ და მძიმე ქვაბში აადუღეთ.',
      'Add the salt to the water and bring it to a boil in a heavy saucepan.',
    ],
    [
      'ცეცხლს დაუწიეთ. სიმინდის ფქვილი ნელ-ნელა, წვიმასავით ჩაყარეთ და გამუდმებით მოურიეთ, რომ გუნდები არ წარმოიქმნას.',
      'Lower the heat. Rain the cornmeal in gradually, stirring constantly to prevent lumps.',
    ],
    [
      '10–12 წუთი დაბალ ცეცხლზე ადუღეთ, ხშირად მოურიეთ და სანამ ფაფა შესქელდება და ქვაბის კედლებს დაშორდება.',
      'Simmer gently for 10–12 minutes, stirring often, until the porridge thickens and pulls away from the sides of the pan.',
      { timerSeconds: 720 },
    ],
    [
      'სულგუნი დაუმატეთ და 5–8 წუთი განუწყვეტლივ მოურიეთ, სანამ ყველი მთლიანად გადნება და მასა ელასტიური, გლუვი გახდება.',
      'Add the sulguni and stir continuously for 5–8 minutes until it has fully melted and the mixture is smooth and elastic.',
      { timerSeconds: 420 },
    ],
    [
      'ცეცხლიდან გადმოდგით, 2 წუთით დაისვენებინეთ და სურვილისამებრ კარაქით მორთული ცხლად მიიტანეთ.',
      'Remove from the heat, let it rest for 2 minutes and serve hot, with a little butter on top if you like.',
      { timerSeconds: 120 },
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 80,
  createdAt: '2026-11-08T09:00:00.000Z',
  updatedAt: '2026-11-24T09:00:00.000Z',
  publishedAt: '2026-11-24T09:00:00.000Z',
};
