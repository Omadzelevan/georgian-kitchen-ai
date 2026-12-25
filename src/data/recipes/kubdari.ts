import type { Recipe } from '@/types';
import { bi, group, ing, stepList } from '../helpers';

const dough = group('ცომი', 'Dough');
const filling = group('გულსართი', 'Filling');

export const kubdari: Recipe = {
  id: 'recipe-kubdari',
  slug: 'kubdari',
  status: 'published',
  isSample: true,
  regionSlug: 'svaneti',
  categorySlug: 'breads',
  difficulty: 'hard',
  prepMinutes: 100,
  cookMinutes: 25,
  baseServings: 4,
  dietary: [],
  seasonal: ['autumn', 'winter'],
  title: bi('კუბდარი', 'Kubdari'),
  summary: bi(
    'სვანური ხორციანი ღვეზელი ცხარე სანელებლებიანი ღორისა და საქონლის გულსართით.',
    "Svaneti's hearty meat pie, filled with boldly spiced pork and beef.",
  ),
  intro: bi(
    'კუბდარი სვანეთის მთიანი სამზარეულოს კერძია. მკვრივი ცომის შიგნით ხორცის, ხახვისა და უცხო სუნელის არომატული გულსართი იმალება; ღვეზელს ცხლად, კარაქიანად მიირთმევენ. ეს არის სასწავლო ვერსია და არა ავტორიტეტული წყარო.',
    'Kubdari belongs to the mountain kitchen of Svaneti. A firm dough encloses a well-spiced filling of pork, beef, onion and fenugreek; the pie is best eaten hot and brushed with butter. This is a development version, not an authoritative source.',
  ),
  tips: [
    bi(
      'გულსართი ძალიან წვრილად დაჭერით — ასე ცომი თანაბრად იჭიმება და ღვეზელი ადვილად იჭრება.',
      'Chop the filling very finely so the dough stretches evenly and the pie slices cleanly.',
    ),
    bi(
      'გამოცხობამდე ზედაპირზე პატარა ნახვრეტები გააკეთეთ, რომ ორთქლმა თავი გაითავისუფლოს და ქერქი არ გასკდეს.',
      'Prick the top before baking so steam can escape and the crust does not split.',
    ),
    bi(
      'ღვეზელი ცხელი ჯობია: გაცივებისას ცომი მკვრივდება.',
      'The pie is at its best hot; the crust firms up considerably as it cools.',
    ),
  ],
  images: { main: '/images/recipes/kubdari.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=FDgoRu6pVjo',
    title: bi('სვანური კუბდარი — ვიდეორეცეპტი', 'Svan meat pie Kubdari — video recipe (in Russian)'),
    credit: 'MILCAKES',
  },
  ingredients: [
    ing('flour', 450, 'g', { group: dough, key: true }),
    ing('water', 180, 'ml', { group: dough, note: bi('თბილი', 'warm') }),
    ing('milk', 60, 'ml', { group: dough, note: bi('თბილი', 'warm') }),
    ing('yeast', 5, 'g', { group: dough, note: bi('მშრალი', 'instant dry') }),
    ing('sugar', 5, 'g', { group: dough }),
    ing('salt', 10, 'g', { group: dough, note: bi('7 გრ ცომში, 3 გრ გულსართში', '7 g for the dough, 3 g for the filling') }),
    ing('butter', 50, 'g', { group: dough, note: bi('30 გრ ცომში, 20 გრ ზედაპირისთვის', '30 g for the dough, 20 g for brushing') }),
    ing('pork', 350, 'g', { group: filling, key: true, note: bi('ძალიან წვრილად დაჭრილი', 'very finely chopped') }),
    ing('beef', 250, 'g', { group: filling, key: true, note: bi('ძალიან წვრილად დაჭრილი', 'very finely chopped') }),
    ing('onion', 150, 'g', { group: filling, key: true, note: bi('ძალიან წვრილად დაჭრილი', 'very finely chopped') }),
    ing('garlic', 15, 'g', { group: filling, note: bi('დაჭყლეტილი', 'crushed') }),
    ing('cilantro', 20, 'g', { group: filling, note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('fenugreek', 5, 'g', { group: filling, key: true, note: bi('დაფხვნილი უცხო სუნელი', 'ground blue fenugreek') }),
    ing('cumin', 2, 'g', { group: filling, note: bi('დაფხვნილი', 'ground') }),
    ing('black_pepper', 3, 'g', { group: filling, note: bi('ახლად დაფქვილი', 'freshly ground') }),
  ],
  steps: stepList([
    [
      'საფუარი და შაქარი თბილ წყალსა და რძეში გახსენით. დაუმატეთ ფქვილი, მარილის უმეტესი ნაწილი და რბილი კარაქი. 8–10 წუთი მოზილეთ მკვრივ, მაგრამ ელასტიურ ცომამდე, დააფარეთ და 60–70 წუთი ამოყვანეთ.',
      'Dissolve the yeast and sugar in the warm water and milk. Add the flour, most of the salt and the soft butter. Knead for 8–10 minutes to a firm but elastic dough, cover and prove for 60–70 minutes.',
      { timerSeconds: 3900 },
    ],
    [
      'გულსართისთვის ხორცი, ხახვი, ნიორი და ქინძი ძალიან წვრილად დაჭერით ან ხორცსაკეპ მანქანაში გაატარეთ. დაუმატეთ უცხო სუნელი, ძირა, პილპილი და დარჩენილი მარილი, კარგად აურიეთ.',
      'For the filling, chop the meats, onion, garlic and cilantro very finely or mince them. Add the fenugreek, cumin, pepper and remaining salt and mix thoroughly.',
    ],
    [
      'ცომი ოდნავ მოზილეთ და ფქვილმოყრილ ზედაპირზე დაახლოებით 32 სმ დიამეტრის მრგვლად გააბრტყელეთ.',
      'Knock back the dough and roll it on a floured surface into a round about 32 cm across.',
    ],
    [
      'ცენტრში მოათავსეთ გულსართი, კიდეები შემოკეცეთ და მჭიდროდ მოჭიმეთ. ფრთხილად გააბრტყელეთ 26–28 სმ დიამეტრის ღვეზელად და ზედაპირზე ჩანგლით პატარა ნახვრეტები გააკეთეთ.',
      'Pile the filling in the centre, gather and pinch the edges closed, then gently flatten into a 26–28 cm pie. Prick the top with a fork.',
    ],
    [
      'ღვეზელი გადაიტანეთ ცხობის ფირფიტაზე და 200°C-ზე 20–25 წუთი აცხვეთ, სანამ ქერქი ოქროსფერი და ხმაურიანი გახდება.',
      'Transfer to a baking tray and bake at 200°C for 20–25 minutes until the crust is golden and crisp.',
      { timerSeconds: 1320 },
    ],
    [
      'ცხელ კუბდარს ზემოდან დარჩენილი კარაქი წაუსვით, 5 წუთით დაისვენებინეთ და დაჭრით მიიტანეთ.',
      'Brush the hot pie with the remaining butter, let it rest for 5 minutes, then slice and serve.',
      { timerSeconds: 300 },
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 84,
  createdAt: '2026-11-20T09:00:00.000Z',
  updatedAt: '2026-12-08T09:00:00.000Z',
  publishedAt: '2026-12-08T09:00:00.000Z',
};
