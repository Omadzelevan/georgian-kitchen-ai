import type { Recipe } from '@/types';
import { bi, group, ing, stepList } from '../helpers';

const dough = group('ცომი', 'Dough');
const filling = group('გულსართი', 'Filling');

export const imeretianKhachapuri: Recipe = {
  id: 'recipe-imeretian-khachapuri',
  slug: 'imeretian-khachapuri',
  status: 'published',
  isSample: true,
  regionSlug: 'imereti',
  categorySlug: 'breads',
  difficulty: 'easy',
  prepMinutes: 95,
  cookMinutes: 20,
  baseServings: 4,
  dietary: ['vegetarian'],
  seasonal: ['autumn', 'winter'],
  title: bi('იმერული ხაჭაპური', 'Imeretian Khachapuri'),
  summary: bi(
    'ოქროსფერი, მრგვალი ხაჭაპური იმერული ყველისა და სულგუნის დამდნარი გულსართით.',
    'A golden round cheese bread filled with molten Imeretian cheese and sulguni.',
  ),
  intro: bi(
    'იმერული ხაჭაპური ღუმელში გამომცხვარი მრგვალი ცომეულია, რომლის გულშიც ყველია. ცომი რბილი და ჰაეროვანია, ზედაპირი კი კარაქით არის გაპრიალებული. ეს არის სასწავლო, არაავტორიტეტული ვერსია.',
    'Imeretian khachapuri is a round, oven-baked bread with a molten cheese centre. The dough is soft and airy, and the top is brushed with butter as it leaves the oven. This is a development version, not an authoritative family recipe.',
  ),
  tips: [
    bi(
      'გამოცხობამდე ზედაპირზე 2–3 პატარა ნახვრეტი გააკეთეთ, რომ ორთქლმა თავი გაითავისუფლოს და ყველი არ გადმოიღვაროს.',
      'Prick the top in two or three places before baking so steam can escape and the cheese does not burst through.',
    ),
    bi(
      'ხაჭაპური ცხლად ჯობია. გაცივებული ნაჭრები ღუმელში გაათბეთ, რომ ქერქი ისევ ხმაურიანი დარჩეს.',
      'Khachapuri is best eaten hot. Reheat leftovers in the oven rather than the microwave so the crust stays crisp.',
    ),
    bi(
      'თუ იმერული ყველი ვერ იშოვეთ, გამოიყენეთ სულგუნი და ოდნავ მარილიანი ნახევრადმაგარი ყველი.',
      'If Imeretian cheese is unavailable, use extra sulguni with a little mild white cheese.',
    ),
  ],
  images: { main: '/images/recipes/imeretian-khachapuri.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=5rgm61j6lvk',
    title: bi('იმერული ხაჭაპური — ვიდეორეცეპტი', 'Imeruli Khachapuri Recipe: Georgian Cheese Bread'),
    credit: 'No Frills Kitchen',
  },
  ingredients: [
    ing('flour', 400, 'g', { group: dough, key: true }),
    ing('milk', 200, 'ml', { group: dough, note: bi('თბილი', 'warm') }),
    ing('yeast', 5, 'g', { group: dough, note: bi('მშრალი', 'instant dry') }),
    ing('sugar', 5, 'g', { group: dough }),
    ing('salt', 6, 'g', { group: dough }),
    ing('butter', 40, 'g', { group: dough, note: bi('რბილი; ცომისთვის და ზედაპირისთვის', 'softened; for the dough and for brushing') }),
    ing('imeretian_cheese', 350, 'g', { group: filling, key: true, note: bi('გახეხილი ან დაჭყლეტილი', 'grated or crumbled') }),
    ing('sulguni', 200, 'g', { group: filling, key: true, note: bi('გახეხილი', 'grated') }),
    ing('egg', 1, 'piece', { group: filling }),
  ],
  steps: stepList([
    [
      'საფუარი და შაქარი თბილ რძეში გახსენით და დაახლოებით 10 წუთი გააჩერეთ, სანამ ზედაპირზე ქაფი ამოვა.',
      'Dissolve the yeast and sugar in the warm milk and leave for about 10 minutes until foamy.',
      { timerSeconds: 600 },
    ],
    [
      'ფქვილი, მარილი და რბილი კარაქის ორი მესამედი დაუმატეთ და 5–7 წუთი მოზილეთ, სანამ ცომი რბილი და მოზიდული გახდება. დააფარეთ და თბილ ადგილას დაახლოებით 60 წუთი, გაორმაგებამდე ამოყვანეთ.',
      'Add the flour, salt and two thirds of the soft butter and knead for 5–7 minutes until the dough is soft and elastic. Cover and leave in a warm place for about 60 minutes until doubled.',
      { timerSeconds: 3600 },
    ],
    [
      'ყველები წვრილად გახეხეთ ან დაჭყლიტეთ და კვერცხთან ერთად აურიეთ, სანამ მასა ერთგვაროვანი გახდება.',
      'Grate or crumble both cheeses and mix with the egg until evenly combined.',
    ],
    [
      'ცომი ოდნავ მოზილეთ, ფქვილმოყრილ ზედაპირზე დაახლოებით 1 სმ სისქის მრგვალ ფირფიტად გააბრტყელეთ. ცენტრში მოათავსეთ ყველის მასა, კიდეები შემოკეცეთ და ზემოდან დააფარეთ. ფრთხილად გააბრტყელეთ დაახლოებით 22 სმ დიამეტრის ბლინად.',
      'Knock back the dough, roll it into a round about 1 cm thick, pile the cheese in the centre, gather the edges over it, then gently roll out to a round about 22 cm across.',
    ],
    [
      'ხაჭაპური გადაიტანეთ ცხობის ფირფიტაზე, ზედაპირზე 2–3 პატარა ნახვრეტი გააკეთეთ და 220°C-ზე 15–20 წუთი აცხვეთ, სანამ ზედაპირი ღრმა ოქროსფერი გახდება.',
      'Transfer to a baking tray, prick the top in two or three places and bake at 220°C for 15–20 minutes until deep golden.',
      { timerSeconds: 1080 },
    ],
    [
      'ცხელ ხაჭაპურს ზემოდან დარჩენილი რბილი კარაქი წაუსვით, 5 წუთით დაისვენებინეთ და დაჭრით მიიტანეთ.',
      'Brush the hot bread with the remaining soft butter, let it rest for 5 minutes, then slice and serve.',
      { timerSeconds: 300 },
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 95,
  createdAt: '2026-10-02T09:00:00.000Z',
  updatedAt: '2026-10-20T09:00:00.000Z',
  publishedAt: '2026-10-20T09:00:00.000Z',
};
