import type { Recipe } from '@/types';
import { bi, group, ing, stepList } from '../helpers';

const dough = group('ცომი', 'Dough');
const filling = group('გულსართი და დასრულება', 'Filling & finish');

export const adjarianKhachapuri: Recipe = {
  id: 'recipe-adjarian-khachapuri',
  slug: 'adjarian-khachapuri',
  status: 'published',
  isSample: true,
  regionSlug: 'adjara',
  categorySlug: 'breads',
  difficulty: 'medium',
  prepMinutes: 95,
  cookMinutes: 25,
  baseServings: 2,
  dietary: ['vegetarian'],
  seasonal: ['autumn', 'winter'],
  title: bi('აჭარული ხაჭაპური', 'Adjarian Khachapuri'),
  summary: bi(
    'ნავის ფორმის ხაჭაპური, რომლის ცენტრშიც ყველის ნაზავი, კვერცხის გული და კარაქის ნაჭერი დგას.',
    'Boat-shaped cheese bread with a molten cheese centre, an egg yolk and a cube of butter.',
  ),
  intro: bi(
    'აჭარული ხაჭაპური შავი ზღვის სანაპიროს სამზარეულოს ერთ-ერთი ყველაზე ცნობადი კერძია. მისი ფორმა ნავს ჰგავს, ცენტრში კი ყველი, კვერცხი და კარაქი ერთად დნება. რეცეპტი სასწავლოა და არ არის პროფესიონალურად ვერიფიცირებული.',
    'Adjarian khachapuri is one of the most recognisable dishes of the Black Sea coast. Shaped like a boat, it holds a molten well of cheese, egg and butter in the middle. This recipe is for development and has not been professionally tested.',
  ),
  tips: [
    bi(
      'ნავის გვერდები და ბოლოები მჭიდროდ მოჭიმეთ, თორემ ყველი გამოცხობისას გადმოიღვარება.',
      'Pinch the sides and ends of the boat firmly, otherwise the cheese will leak during baking.',
    ),
    bi(
      'კვერცხი და კარაქი ბოლოს ემატება: ჯერ ყველი გამოაცხვეთ, შემდეგ კი გული ჩაუშვით, რომ ნაზად მოიხარშოს.',
      'Add the egg and butter at the end: bake the cheese first, then add the yolk for a couple of minutes so it stays soft.',
    ),
    bi(
      'მირთმევისას კიდეებს წყვეტთ და ცენტრთან ერთად ურევთ — ასე ყველი, კვერცხი და კარაქი ერთმანეთს ერწყმის.',
      'At the table, tear off pieces of the crust and stir them into the centre so the cheese, egg and butter combine.',
    ),
  ],
  images: { main: '/images/recipes/adjarian-khachapuri.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=YmpZlbUT5XA',
    title: bi('აჭარული ხაჭაპური — ვიდეორეცეპტი', "Adjarian Khachapuri Recipe (Georgia's Famous Cheese Bread)"),
    credit: 'The Cooking Foodie',
  },
  ingredients: [
    ing('flour', 350, 'g', { group: dough, key: true }),
    ing('milk', 180, 'ml', { group: dough, note: bi('თბილი', 'warm') }),
    ing('yeast', 5, 'g', { group: dough, note: bi('მშრალი', 'instant dry') }),
    ing('sugar', 5, 'g', { group: dough }),
    ing('salt', 5, 'g', { group: dough }),
    ing('egg', 3, 'piece', { group: dough, note: bi('1 ცომისთვის, 2 გული — ნავებისთვის', '1 for the dough, 2 yolks for the boats') }),
    ing('sulguni', 300, 'g', { group: filling, key: true, note: bi('გახეხილი', 'grated') }),
    ing('imeretian_cheese', 150, 'g', { group: filling, key: true, note: bi('გახეხილი', 'grated') }),
    ing('butter', 50, 'g', { group: filling, key: true, note: bi('ოთახის ტემპერატურის, ნაჭრებად', 'room temperature, in pieces') }),
  ],
  steps: stepList([
    [
      'საფუარი და შაქარი თბილ რძეში გახსენით. დაუმატეთ ფქვილი, მარილი და 1 კვერცხი. მოზილეთ რბილი ცომი, დააფარეთ და თბილ ადგილას დაახლოებით 60 წუთი, გაორმაგებამდე ამოყვანეთ.',
      'Dissolve the yeast and sugar in the warm milk. Add the flour, salt and 1 egg. Knead into a soft dough, cover and leave in a warm place for about 60 minutes until doubled.',
      { timerSeconds: 3600 },
    ],
    [
      'სულგუნი და იმერული ყველი გახეხეთ და აურიეთ. ცომი 2 ნაწილად გაყავით და თითოეული ფქვილმოყრილ ზედაპირზე დაახლოებით 25–28 სმ სიგრძის ოვალურად გააბრტყელეთ.',
      'Grate and mix the sulguni and Imeretian cheese. Divide the dough in two and roll each piece into an oval about 25–28 cm long on a floured surface.',
    ],
    [
      'ორივე გრძივი მხარე შუისკენ შემოაკეცეთ და ბოლოები მჭიდროდ მოჭიმეთ, რომ ნავის ფორმა მიიღოთ. ცენტრში თანაბრად ჩაასხით ყველის ნაზავი.',
      'Roll both long sides inward toward the middle and pinch the ends tightly to form a boat. Spread the cheese mixture evenly in the centre.',
    ],
    [
      'ნავები გადაიტანეთ ცხობის ფირფიტაზე და 220–230°C-ზე 12–15 წუთი აცხვეთ, სანამ ცომის კიდეები ოქროსფერი გახდება, ყველი კი მთლიანად გადნება.',
      'Transfer the boats to a baking tray and bake at 220–230°C for 12–15 minutes until the crust is golden and the cheese has fully melted.',
      { timerSeconds: 780 },
    ],
    [
      'თითოეული ნავის ცენტრში ერთი კვერცხის გული ჩაუშვით, ზემოდან კარაქის ნაჭერი მოათავსეთ და კიდევ 2–3 წუთი აცხვეთ, სანამ გული ოდნავ შესქელდება.',
      'Crack one egg yolk into the centre of each boat, add a piece of butter and bake for a further 2–3 minutes until the yolk just begins to set.',
      { timerSeconds: 180 },
    ],
    [
      'მაშინვე მიიტანეთ. ჭამის წინ კიდეები ცენტრთან ერთად აურიეთ, რომ ყველი, კვერცხი და კარაქი ერთმანეთს შეერწყას.',
      'Serve immediately. At the table, stir the crust pieces into the centre so the cheese, egg and butter come together.',
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 93,
  createdAt: '2026-10-15T09:00:00.000Z',
  updatedAt: '2026-11-03T09:00:00.000Z',
  publishedAt: '2026-11-03T09:00:00.000Z',
};
