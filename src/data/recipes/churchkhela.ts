import type { Recipe } from '@/types';
import { bi, ing, stepList } from '../helpers';

export const churchkhela: Recipe = {
  id: 'recipe-churchkhela',
  slug: 'churchkhela',
  status: 'published',
  isSample: true,
  regionSlug: 'kakheti',
  categorySlug: 'desserts',
  difficulty: 'medium',
  prepMinutes: 40,
  cookMinutes: 20,
  baseServings: 8,
  dietary: ['vegan', 'dairy_free'],
  seasonal: ['autumn', 'winter'],
  title: bi('ჩურჩხელა', 'Churchkhela'),
  summary: bi(
    'ნიგოზის მძივები ყურძნის ბადაგის სქელ საფარში — ტკბილი, ნოყიერი და ხანგრძლივი შენახვის უნარის მქონე.',
    'Walnut strands dipped in a thick grape-must coating — sweet, nourishing and made to keep.',
  ),
  intro: bi(
    'ჩურჩხელა ყურძნის ბადაგსა და ნიგოზს აერთიანებს. ნიგვზის მძივები რამდენჯერმე ამოავლება ბადაგის სქელ ნაზავში, შემდეგ კი ჩრდილში რამდენიმე დღე შრება. ეს არის სახლის პირობებში მომზადების გამარტივებული, სასწავლო ვერსია.',
    'Churchkhela pairs walnuts with grape must. The walnut strands are dipped several times in a thick must-and-flour coating, then dried in the shade for several days. This is a simplified home version created for development.',
  ),
  tips: [
    bi(
      'თითო ძაფზე 8–10 ნიგოზის ნახევარი მოაცვით — მეტისას ბადაგი თანაბრად ვერ დაფარავს.',
      'Thread 8–10 walnut halves per string; with more, the coating will not cover them evenly.',
    ),
    bi(
      'საფარი კოვზიდან ნელა უნდა ჩამოიღვაროს: ძალიან თხელი ბადაგი არ ჩამოყალიბდება, ძალიან სქელი კი ვერ გაშრება.',
      'The coating should drip slowly from the spoon: too thin and it will not set, too thick and it will not dry.',
    ),
    bi(
      'გაშრობისას ჩრდილოვან, კარგად ვენტილირებად ადგილას ჩამოკიდეთ — მზეზე ქერქი ზედაპირულად გაშრება, შიგნიდან კი ნოტიო დარჩება. გაშრობის დრო (4–5 დღე) არ შედის მომზადების დროში.',
      'Dry them in a shaded, well-ventilated place — direct sun hardens the crust while leaving the inside soft. The 4–5 day drying time is not included in the timings.',
    ),
  ],
  images: { main: '/images/recipes/churchkhela.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=nOAKU0KPBhI',
    title: bi('ჩურჩხელა — ვიდეორეცეპტი', 'Churchkhela Recipe: Grape & Walnut Georgian Candy'),
    credit: 'No Frills Kitchen',
  },
  ingredients: [
    ing('walnuts', 400, 'g', { key: true, note: bi('ნახევრები', 'halves') }),
    ing('grape_juice', 1000, 'ml', { key: true, note: bi('ბადაგი ან უშაქრო ყურძნის წვენი', 'badagi or unsweetened grape juice') }),
    ing('flour', 120, 'g', { key: true, note: bi('გაცრილი', 'sifted') }),
    ing('sugar', 30, 'g', { optional: true, note: bi('მხოლოდ თუ წვენი ტკბილი არ არის', 'only if the juice is not sweet enough') }),
  ],
  steps: stepList([
    [
      'თხელი, მაგარი ბამბის ძაფები მოამზადეთ (თითო დაახლოებით 30 სმ). ნიგოზის ნახევრები ძაფზე მჭიდროდ, ერთმანეთთან ახლოს მოაცვით, ერთ ბოლოზე მარყუჟი დატოვეთ.',
      'Prepare thin, strong cotton thread (about 30 cm each). Thread the walnut halves tightly together, leaving a loop at one end.',
    ],
    [
      'ნიგოზიანი ძაფები მშრალ ტაფაზე, საშუალო ცეცხლზე 2–3 წუთი გააცხელეთ, რომ ოდნავ არომატული გახდეს, შემდეგ გააგრილეთ.',
      'Toast the walnut strands in a dry pan over medium heat for 2–3 minutes, then set aside to cool.',
      { timerSeconds: 180 },
    ],
    [
      'ბადაგი ქვაბში ჩაასხით და ნელა აადუღეთ. თუ ბადაგი ძალიან თხელია, 10–15 წუთი შეახარშეთ, რომ ოდნავ შესქელდეს; გემოვნებისამებრ დაუმატეთ შაქარი.',
      'Pour the grape must into a saucepan and bring it to a gentle simmer. If it is thin, reduce for 10–15 minutes until slightly syrupy; add sugar to taste if needed.',
      { timerSeconds: 900 },
    ],
    [
      'ცეცხლს დაუწიეთ. ფქვილი ნელ-ნელა ჩაყარეთ და გამუდმებით მოურიეთ, რომ გუნდები არ დარჩეს. 5–7 წუთი ნაზად ადუღეთ, სანამ ნაზავი ბლინის ცომივით შესქელდება.',
      'Lower the heat. Whisk in the flour gradually until smooth and simmer gently for 5–7 minutes until the mixture coats the back of a spoon like thick batter.',
      { timerSeconds: 420 },
    ],
    [
      'ქვაბი ცეცხლიდან გადმოდგით და ოდნავ გააგრილეთ. თითოეული ნიგოზის ძაფი ნაზავში ჩაუშვით, რომ კარგად დაიფაროს, ამოიღეთ და ზედმეტი 2–3 წამი ჩამოიწუროს.',
      'Take the pan off the heat and let it cool slightly. Dip each walnut strand until fully coated, lift and let the excess drip back for 2–3 seconds.',
    ],
    [
      'ძაფები ჩამოსაკიდებელ ძელზე ჩამოკიდეთ. ქერქის გაშრომის შემდეგ (დაახლოებით 30–40 წუთი) ამოვლება კიდევ ორჯერ გაიმეორეთ, ყოველ ჯერზე ნაზავი ოდნავ გაათბეთ.',
      'Hang the strands on a rail. Once the coating has set (about 30–40 minutes), repeat the dipping twice more, gently rewarming the must each time.',
      { timerSeconds: 2400 },
    ],
    [
      'ჩურჩხელა ჩრდილოვან, მშრალ და გამავალჰაერიან ადგილას 4–5 დღე გააშრეთ, სანამ ქერქი მკვრივი გახდება. ჰაერგაუმტარ ჭურჭელში შეინახეთ.',
      'Dry the churchkhela in a shaded, dry, airy place for 4–5 days until the coating is firm. Store in an airtight container.',
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 90,
  createdAt: '2026-12-02T09:00:00.000Z',
  updatedAt: '2026-12-21T09:00:00.000Z',
  publishedAt: '2026-12-21T09:00:00.000Z',
};
