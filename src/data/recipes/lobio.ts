import type { Recipe } from '@/types';
import { bi, group, ing, stepList } from '../helpers';

const beans = group('ლობიო', 'Beans');
const aromatics = group('არომატები', 'Aromatics');
const finish = group('დასრულება', 'To finish');

export const lobio: Recipe = {
  id: 'recipe-lobio',
  slug: 'lobio',
  status: 'published',
  isSample: true,
  regionSlug: 'imereti',
  categorySlug: 'mains',
  difficulty: 'easy',
  prepMinutes: 15,
  cookMinutes: 80,
  baseServings: 4,
  dietary: ['vegetarian', 'vegan', 'gluten_free'],
  seasonal: ['autumn', 'winter'],
  title: bi('ლობიო', 'Lobio'),
  summary: bi(
    'წითელი ლობიოს მდიდარი, სანელებლებიანი ჩაშუშული თიხის ქოთანში — ნიგოზით, ქინძითა და ძმრის მჟავედით.',
    'A rich, spiced red bean stew in a clay pot with walnuts, cilantro and a bright vinegar finish.',
  ),
  intro: bi(
    'ლობიო ქართული სუფრის ერთ-ერთი მთავარი კერძია. აქ მოცემულია იმერული ვარიანტი: მოხარშული ლობიო ხახვთან, ნიგოზსა და სანელებლებთან ერთად ითქვიფება და თიხის ქოთანში მიირთმევა. ეს სასწავლო რეცეპტია და არა ისტორიული წყარო.',
    'Lobio is a cornerstone of the Georgian table. This Imeretian-style version simmers cooked beans with onion, walnuts and warm spices, then serves them in a clay pot. It is a development recipe, not a historical source.',
  ),
  tips: [
    bi(
      'ლობიო მთელი ღამე დაალბეთ — ასე უფრო თანაბრად იხარშება და უფრო ადვილად მონელდება. გამოყენებული წყალი არ ითვლება მომზადების დროში.',
      'Soak the beans overnight; they cook more evenly and are easier to digest. Soaking time is not included in the timings.',
    ),
    bi(
      'ძმარი ბოლოს დაამატეთ, რომ სიმჟავე და არომატი არ გაქრეს.',
      'Add the vinegar at the very end so its brightness survives the simmer.',
    ),
    bi(
      'მიირთვით მჭადთან ან მწნილთან ერთად — ეს კლასიკური ქართული შეთავაზებაა.',
      'Serve with mchadi cornbread or pickles for a classic Georgian pairing.',
    ),
  ],
  images: { main: '/images/recipes/lobio.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=F9JGc0zo-iE',
    title: bi('ლობიოს მომზადება — ვიდეორეცეპტი', 'Lobio Recipe: Georgian Bean Stew'),
    credit: 'No Frills Kitchen',
  },
  ingredients: [
    ing('red_beans', 400, 'g', { group: beans, key: true, note: bi('მშრალი წონა, დალბობილი', 'dry weight, soaked') }),
    ing('water', 1500, 'ml', { group: beans, note: bi('ხარშვისთვის', 'for simmering') }),
    ing('bay_leaf', 2, 'piece', { group: beans }),
    ing('salt', 8, 'g', { group: beans }),
    ing('vegetable_oil', 30, 'ml', { group: aromatics }),
    ing('onion', 200, 'g', { group: aromatics, key: true, note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('garlic', 20, 'g', { group: aromatics, key: true, note: bi('დაჭყლეტილი', 'crushed') }),
    ing('walnuts', 80, 'g', { group: aromatics, key: true, note: bi('დაფხვნილი', 'finely ground') }),
    ing('cilantro', 30, 'g', { group: aromatics, key: true, note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('coriander_seed', 4, 'g', { group: aromatics, note: bi('დაფხვნილი', 'ground') }),
    ing('fenugreek', 3, 'g', { group: aromatics, note: bi('დაფხვნილი უცხო სუნელი', 'ground blue fenugreek') }),
    ing('black_pepper', 2, 'g', { group: aromatics }),
    ing('vinegar', 15, 'ml', { group: finish, note: bi('ღვინის ან ვაშლის ძმარი', 'wine or apple cider vinegar') }),
  ],
  steps: stepList([
    [
      'ლობიო ცივ წყალში 8–12 საათით, საუკეთესოდ ღამით, დაალბეთ. დილით ჩამოწურეთ და კარგად ჩამოიბანეთ.',
      'Soak the beans in plenty of cold water for 8–12 hours, preferably overnight. Drain and rinse them well.',
    ],
    [
      'ლობიო ქვაბში მოათავსეთ, დაამატეთ 1,5 ლიტრი წყალი და დაფნის ფოთლები. აადუღეთ, აქაფებული წყალი მოხადეთ და დაბალ ცეცხლზე 60–75 წუთი ხარშეთ, სანამ ლობიო რბილი გახდება. მარილი ბოლო 10 წუთზე დაამატეთ.',
      'Put the beans in a pot with the water and bay leaves. Bring to a boil, skim the foam and simmer gently for 60–75 minutes until tender, adding the salt in the last 10 minutes.',
      { timerSeconds: 3600 },
    ],
    [
      'ხახვი მცენარეულ ზეთში საშუალო ცეცხლზე 5–6 წუთი შეწვით, სანამ ოქროსფერი და რბილი გახდება.',
      'Sauté the onion in the vegetable oil over medium heat for 5–6 minutes until golden and soft.',
      { timerSeconds: 360 },
    ],
    [
      'ნიგოზი, ნიორი, ქინძი, ქინძის თესლი, უცხო სუნელი და შავი პილპილი ნაღმებში ან ბლენდერში უხეშ პასტამდე დაფქვით. საჭიროებისას ცოტა ლობიოს ბულიონი დაუმატეთ.',
      'Pound or blend the walnuts, garlic, cilantro, coriander seeds, blue fenugreek and black pepper into a coarse paste, loosening with a splash of bean broth if needed.',
    ],
    [
      'ლობიოს წყლის ნაწილი მოხადეთ და დაახლოებით ერთი ჭიქა დატოვეთ. ლობიოს ნაწილი დაჭყლიტეთ, დანარჩენი მთლიანად დატოვეთ. დაუმატეთ შემწვარი ხახვი და არომატული პასტა და დაბალ ცეცხლზე 10 წუთი ჩაშუშეთ.',
      'Drain most of the bean liquid, keeping about a cup. Mash part of the beans and leave the rest whole. Stir in the onion and walnut paste and simmer gently for 10 minutes.',
      { timerSeconds: 600 },
    ],
    [
      'ძმარი და ნახევარი ქინძი დაუმატეთ, გემო შეამოწმეთ და საჭიროებისამებრ მოაყარეთ მარილი. ცხლად, დარჩენილი ქინძით მორთული მიიტანეთ.',
      'Stir in the vinegar and half of the cilantro, taste and adjust the salt. Serve hot, scattered with the remaining cilantro.',
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 88,
  createdAt: '2026-10-24T09:00:00.000Z',
  updatedAt: '2026-11-10T09:00:00.000Z',
  publishedAt: '2026-11-10T09:00:00.000Z',
};
