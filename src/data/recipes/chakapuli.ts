import type { Recipe } from '@/types';
import { bi, group, ing, stepList } from '../helpers';

const pot = group('ქვაბში', 'In the pot');
const herbs = group('ბალახები', 'Fresh herbs');

export const chakapuli: Recipe = {
  id: 'recipe-chakapuli',
  slug: 'chakapuli',
  status: 'published',
  isSample: true,
  regionSlug: 'kakheti',
  categorySlug: 'mains',
  difficulty: 'medium',
  prepMinutes: 25,
  cookMinutes: 90,
  baseServings: 4,
  dietary: ['gluten_free'],
  seasonal: ['spring', 'summer'],
  title: bi('ჩაქაფული', 'Chakapuli'),
  summary: bi(
    'ბალახებში, მწვანე ტყემალსა და თეთრ ღვინოში ნელა ჩაშუშული ცხვრის ხორცი.',
    'Lamb slow-simmered with a generous handful of fresh herbs, green sour plums and dry white wine.',
  ),
  intro: bi(
    'ჩაქაფული კახური სამზარეულოს გამორჩეული კერძია. მისი გული სუფთა არომატებია: ტარხუნა, პიტნა, კამა და ოხრახუში, რომლებსაც მწვანე ტყემლის მჟავედი და ღვინო აბალანსებს. რეცეპტი სასწავლო მასალაა და არ არის ვერიფიცირებული.',
    'Chakapuli is a signature dish of Kakhetian cooking. Its soul is the herb bundle — tarragon, mint, dill and parsley — balanced by tart green plums and white wine. This is a development recipe and has not been verified.',
  ),
  tips: [
    bi(
      'ბალახების ნაწილი ბოლოს დაამატეთ, რომ ფერი და სუნი შეინარჩუნოს.',
      'Add part of the herbs at the end to keep their colour and fragrance.',
    ),
    bi(
      'მწვანე ტყემალი ვერ იშოვეთ? სცადეთ მკვრივი, მკვეთრი ქლიავი ან ალუბალი და გემოვნებით დაამატეთ ლიმონის წვენი.',
      'No green sour plums? Try firm, tart plums or sour cherries and brighten with lemon juice to taste.',
    ),
    bi(
      'ცხვრის ნაცვლად საქონლის ხორციც გამოდგება — ჩაშუშვის დრო ოდნავ გაიზრდება.',
      'Beef can stand in for lamb; give it a little extra simmering time.',
    ),
  ],
  images: { main: '/images/recipes/chakapuli.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=tfLL4kC0SjE',
    title: bi('ჩაქაფული — ვიდეორეცეპტი', 'Chakapuli Recipe: Georgian Lamb & Tarragon Stew with White Wine'),
    credit: 'No Frills Kitchen',
  },
  ingredients: [
    ing('lamb', 800, 'g', { group: pot, key: true, note: bi('მხარის ან კისრის ნაჭრები', 'shoulder or neck, in large chunks') }),
    ing('onion', 250, 'g', { group: pot, note: bi('ნახევარ რგოლებად', 'cut into half-rings') }),
    ing('butter', 30, 'g', { group: pot }),
    ing('vegetable_oil', 20, 'ml', { group: pot }),
    ing('sour_plum', 250, 'g', { group: pot, key: true, note: bi('გულგაცლილი', 'pitted') }),
    ing('white_wine', 200, 'ml', { group: pot, key: true, note: bi('მშრალი', 'dry') }),
    ing('garlic', 15, 'g', { group: pot, note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('tarragon', 60, 'g', { group: herbs, key: true, note: bi('უხეშად დაჭრილი', 'roughly chopped') }),
    ing('parsley', 30, 'g', { group: herbs, note: bi('უხეშად დაჭრილი', 'roughly chopped') }),
    ing('mint', 20, 'g', { group: herbs, note: bi('უხეშად დაჭრილი', 'roughly chopped') }),
    ing('dill', 20, 'g', { group: herbs, note: bi('უხეშად დაჭრილი', 'roughly chopped') }),
    ing('salt', 8, 'g', { group: pot }),
    ing('black_pepper', 2, 'g', { group: pot }),
  ],
  steps: stepList([
    [
      'ხორცი გარეცხეთ, ქაღალდით გაამშრალეთ და 4–5 სმ ზომის ნაჭრებად დაჭერით. ხახვი ნახევარ რგოლებად დაჭერით. ბალახები უხეშად დაჭერით და გვერდზე გადადეთ.',
      'Rinse and pat the lamb dry, then cut it into 4–5 cm chunks. Slice the onion into half-rings. Roughly chop all the herbs and set them aside.',
    ],
    [
      'მძიმე ქვაბში კარაქი და ზეთი გააცხელეთ. ხორცი მაღალ ცეცხლზე 5–7 წუთი შეწვით, დროდადრო მოურიეთ, სანამ ზედაპირი ოდნავ შეყავისფურდება. ცეცხლი დაუწიეთ.',
      'Heat the butter and oil in a heavy pot. Brown the lamb over high heat for 5–7 minutes, stirring occasionally, then reduce the heat.',
      { timerSeconds: 420 },
    ],
    [
      'დაუმატეთ ხახვი და 5 წუთი შეწვით, სანამ დარბილდება. ჩაასხით ღვინო და ერთი-ორი წუთი აადუღეთ, რომ ალკოჰოლი ორთქლად გავიდეს.',
      'Add the onion and cook for 5 minutes until softened. Pour in the wine and let it bubble for a minute or two to cook off the alcohol.',
      { timerSeconds: 300 },
    ],
    [
      'დაამატეთ ტყემალი, ნიორი, მარილი, პილპილი და ბალახების ნახევარი. დაახურეთ და დაბალ ცეცხლზე 60–75 წუთი ჩაშუშეთ, სანამ ხორცი ძალიან რბილი გახდება. თუ ქვაბი შრება, ცოტა წყალი დაუმატეთ.',
      'Add the plums, garlic, salt, pepper and half of the herbs. Cover and simmer gently for 60–75 minutes until the lamb is very tender, adding a splash of water if the pot dries out.',
      { timerSeconds: 3600 },
    ],
    [
      'დარჩენილი ბალახები დაუმატეთ, სახურავი ოდნავ მოხადეთ და კიდევ 5 წუთი გააჩერეთ. გემო შეამოწმეთ და საჭიროებისამებრ შეასწორეთ.',
      'Stir in the remaining herbs, leave the lid slightly ajar and cook for 5 more minutes. Taste and adjust the seasoning.',
      { timerSeconds: 300 },
    ],
    [
      'ცხლად მიიტანეთ. კარგად მიდის მჭადთან ან ცხელ შოთთან ერთად.',
      'Serve hot, with mchadi cornbread or fresh shoti bread alongside.',
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 85,
  createdAt: '2026-11-01T09:00:00.000Z',
  updatedAt: '2026-11-18T09:00:00.000Z',
  publishedAt: '2026-11-18T09:00:00.000Z',
};
