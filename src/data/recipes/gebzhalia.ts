import type { Recipe } from '@/types';
import { bi, ing, stepList } from '../helpers';

export const gebzhalia: Recipe = {
  id: 'recipe-gebzhalia',
  slug: 'gebzhalia',
  status: 'published',
  isSample: true,
  regionSlug: 'samegrelo',
  categorySlug: 'appetizers',
  difficulty: 'easy',
  prepMinutes: 20,
  cookMinutes: 10,
  baseServings: 4,
  dietary: ['vegetarian', 'gluten_free'],
  seasonal: ['spring', 'summer'],
  title: bi('გებჟალია', 'Gebzhalia'),
  summary: bi(
    'მაწონში დამარინადებული სულგუნის რულეტები პიტნის, ნივრისა და ქინძის არომატული სოუსით.',
    'Sulguni rolls marinated in matsoni with mint, garlic and cilantro.',
  ),
  intro: bi(
    'გებჟალია სამეგრელოს ცივი კერძია: თხელ ნაჭრებად დაჭრილი სულგუნი მაწონის, ნივრისა და ბალახების მარინადში რბილდება, რულეტებად იკვრება და ცივად მიირთმევა. რეცეპტი სასწავლოა და არ არის პროფესიონალურად შემოწმებული.',
    'Gebzhalia is a cold dish from Samegrelo: thin slices of sulguni soften in a matsoni marinade with garlic and herbs, are rolled up and served chilled. This is a development recipe and has not been professionally tested.',
  ),
  tips: [
    bi(
      'სულგუნის ნაჭრები რამდენიმე წამით ცხელ, მაგრამ არაადუღებულ წყალში ჩააწესეთ, რომ მოქნილი გახდეს და ადვილად დაიხვიოთ.',
      'Dip the sulguni slices in hot (not boiling) water for a few seconds so they become pliable and roll easily.',
    ),
    bi(
      'მარინადს მინიმუმ 30 წუთი სჭირდება არომატების გასახსნელად; 2 საათი კიდევ უკეთესია.',
      'Give the marinade at least 30 minutes for the flavours to open up; 2 hours is even better.',
    ),
    bi(
      'მარილს ფრთხილად მოეკედლეთ — სულგუნი ხშირად უკვე მარილიანია.',
      'Season with a light hand — sulguni is often already salty.',
    ),
  ],
  images: { main: '/images/recipes/gebzhalia.jpg' },
  video: null,
  ingredients: [
    ing('sulguni', 300, 'g', { key: true, note: bi('თხელ ნაჭრებად დაჭრილი', 'cut into thin planks') }),
    ing('matsoni', 400, 'g', { key: true }),
    ing('garlic', 10, 'g', { note: bi('გახეხილი', 'grated or crushed') }),
    ing('mint', 20, 'g', { key: true, note: bi('ძალიან წვრილად დაჭრილი', 'very finely chopped') }),
    ing('cilantro', 20, 'g', { note: bi('ძალიან წვრილად დაჭრილი', 'very finely chopped') }),
    ing('salt', 4, 'g', { note: bi('გემოვნებით', 'to taste') }),
  ],
  steps: stepList([
    [
      'სულგუნი თხელ, დაახლოებით 3–4 მმ სისქის ნაჭრებად დაჭერით.',
      'Slice the sulguni into thin planks about 3–4 mm thick.',
    ],
    [
      'ქვაბში წყალი გააცხელეთ, მაგრამ არ აადუღოთ. სულგუნის თითო ნაჭერი რამდენიმე წამით ჩააწესეთ, სანამ მოქნილი გახდება, შემდეგ ქაღალდზე გაამშრალეთ.',
      'Heat water in a pan until hot but not boiling. Dip each slice for a few seconds until pliable, then drain on kitchen paper.',
      { timerSeconds: 180 },
    ],
    [
      'მაწონი, წვრილად დაჭრილი პიტნა და ქინძი, გახეხილი ნიორი და ცოტა მარილი აურიეთ.',
      'Whisk the matsoni with the finely chopped mint and cilantro, grated garlic and a little salt.',
    ],
    [
      'სულგუნის ნაჭრები რულეტებად დაახვიეთ და ღრმა ჭურჭელში ერთ რიგად მოათავსეთ.',
      'Roll the cheese slices into neat rolls and arrange them in a single layer in a shallow dish.',
    ],
    [
      'მარინადი რულეტებზე თანაბრად დაასხით, დააფარეთ და მაცივარში მინიმუმ 30 წუთი, იდეალურად 2 საათი, გააჩერეთ.',
      'Pour the marinade evenly over the rolls, cover and refrigerate for at least 30 minutes, ideally 2 hours.',
      { timerSeconds: 1800 },
    ],
    [
      'მირთმევამდე ოთახის ტემპერატურაზე 10 წუთით გააჩერეთ და დარჩენილი ბალახებით მორთეთ.',
      'Bring to room temperature for 10 minutes before serving and scatter with extra herbs.',
      { timerSeconds: 600 },
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 76,
  createdAt: '2026-11-14T09:00:00.000Z',
  updatedAt: '2026-12-01T09:00:00.000Z',
  publishedAt: '2026-12-01T09:00:00.000Z',
};
