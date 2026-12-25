import type { Recipe } from '@/types';
import { bi, group, ing, stepList } from '../helpers';

const dough = group('ცომი', 'Dough');
const filling = group('გულსართი', 'Filling');
const toServe = group('მირთმევა', 'To serve');

export const khinkali: Recipe = {
  id: 'recipe-khinkali',
  slug: 'khinkali',
  status: 'published',
  isSample: true,
  regionSlug: 'mtiuleti',
  categorySlug: 'dumplings',
  difficulty: 'medium',
  prepMinutes: 60,
  cookMinutes: 25,
  baseServings: 4,
  dietary: [],
  seasonal: ['autumn', 'winter'],
  title: bi('ხინკალი', 'Khinkali'),
  summary: bi(
    'ხელით დაკეცილი ხინკალი წვნიანი ხორცის გულსართით, უცხო სუნელისა და ქინძის არომატით.',
    'Hand-pleated Georgian dumplings filled with juicy spiced meat, fresh cilantro and blue fenugreek.',
  ),
  intro: bi(
    'ხინკალი ქართული სუფრის ერთ-ერთი ყველაზე ცნობადი კერძია. ეს სასწავლო რეცეპტი ნაბიჯ-ნაბიჯ აღწერს ცომის მოზელვას, გულსართის მომზადებასა და ხინკლის ხელით დაკეცვას ისე, რომ ჩახედვისას ბულიონი შიგნით დარჩეს.',
    'Khinkali is one of the most recognisable dishes of the Georgian table. This development recipe walks through the dough, the juicy filling and the hand-pleating so that the broth stays inside when you take a bite.',
  ),
  tips: [
    bi(
      'ცომი უფრო მკვრივ მხარეს უნდა იყოს — ასეთი ცომი კარგად იკეცება და ხარშვისას არ იხსნება.',
      'Keep the dough on the firm side; it pleats more cleanly and holds together while boiling.',
    ),
    bi(
      'გულსართი ცივი უნდა იყოს, როცა ცომში ათავსებთ — ასე უფრო ადვილად იკეცება.',
      'Chill the filling before wrapping; a cold filling is easier to pleat around.',
    ),
    bi(
      'ზედა ცომის კვანძი სუფრაზე ტევად ტოვებენ — ის დანარჩენ ხინკალზე უფრო მკვრივია.',
      'The thick top knot is traditionally set aside on the plate — it is denser than the rest of the dumpling.',
    ),
  ],
  images: { main: '/images/recipes/khinkali.jpg' },
  video: {
    url: 'https://www.youtube.com/watch?v=VEQszw4osRI',
    title: bi('ხინკლის მომზადება — ნაბიჯ-ნაბიჯ', 'How to Make Dumplings | Georgian Khinkali Recipe'),
    credit: "Georgian Cuisine at Tamada's Table",
  },
  ingredients: [
    ing('flour', 600, 'g', { group: dough, key: true }),
    ing('water', 280, 'ml', { group: dough, note: bi('თბილი', 'warm') }),
    ing('salt', 10, 'g', { group: dough }),
    ing('beef', 300, 'g', { group: filling, key: true, note: bi('დაკეპილი', 'finely minced') }),
    ing('pork', 200, 'g', { group: filling, key: true, note: bi('დაკეპილი', 'finely minced') }),
    ing('onion', 150, 'g', { group: filling, note: bi('ძალიან წვრილად დაჭრილი', 'very finely chopped') }),
    ing('broth', 80, 'ml', { group: filling, note: bi('ცივი ბულიონი ან წყალი', 'cold broth or water') }),
    ing('cilantro', 30, 'g', { group: filling, key: true, note: bi('წვრილად დაჭრილი', 'finely chopped') }),
    ing('fenugreek', 4, 'g', { group: filling, key: true, note: bi('დაფხვნილი უცხო სუნელი', 'ground blue fenugreek') }),
    ing('cumin', 2, 'g', { group: filling, note: bi('დაფხვნილი', 'ground') }),
    ing('black_pepper', 3, 'g', { group: filling, note: bi('ახლად დაფქვილი', 'freshly ground') }),
    ing('butter', 30, 'g', { group: toServe, optional: true, note: bi('მირთმევისას', 'for serving') }),
  ],
  steps: stepList([
    [
      'ცომისთვის ფქვილი მარილთან ერთად გაცრილ ზედაპირზე ან ფართო ჯამში მოათავსეთ. წყალი ნელ-ნელა ჩაასხით და 8–10 წუთი მოზილეთ, სანამ ცომი გლუვი და მკვრივი გახდება. დააფარეთ და 30 წუთი დაისვენოს.',
      'Combine the flour and salt on a clean work surface or in a wide bowl. Add the water gradually and knead for 8–10 minutes until smooth and firm. Cover and rest for 30 minutes.',
      { timerSeconds: 1800 },
    ],
    [
      'გულსართისთვის ხახვი და ქინძი ძალიან წვრილად დაჭერით. საქონლისა და ღორის ხორცს დაუმატეთ უცხო სუნელი, ძირა, პილპილი და მარილი. ცივი ბულიონი ჩაასხით და ერთი მიმართულებით აურიეთ, სანამ მასა წებოვანი გახდება. გაცივებამდე მაცივარში შეინახეთ.',
      'For the filling, finely chop the onion and cilantro. Add the blue fenugreek, cumin, pepper and salt to the beef and pork. Pour in the cold broth and stir in one direction until the mixture becomes sticky, then refrigerate until needed.',
    ],
    [
      'ცომი 3–4 ნაწილად გაყავით. თითო ნაწილი ფქვილმოყრილ ზედაპირზე დაახლოებით 2 მმ სისქის ფირფიტად გააბრტყელეთ და ჭიქით ან ფორმით დაახლოებით 10 სმ დიამეტრის წრეები ამოჭერით. დარჩენილი ცომი დაფარეთ, რომ არ გაშრეს.',
      'Divide the dough into 3–4 pieces. Roll one piece on a floured surface to about 2 mm thick and cut out rounds roughly 10 cm across. Keep the remaining dough covered so it does not dry out.',
    ],
    [
      'თითოეული წრის ცენტრში დაახლოებით კოვზის გორიტანი გულსართი მოათავსეთ. კიდეები ზემოთ აუწიეთ, თანაბრად, ნაკეცებად შემოაკეცეთ და ზემოდან მჭიდროდ მოჭიმეთ. ზედმეტი ცომი კვანძად მოუყარეთ და მოტეხეთ.',
      'Place a heaped tablespoon of filling in the centre of each round. Gather the edges upward, pleating evenly around the top, and pinch firmly to seal. Twist off any excess dough into a small top knot.',
    ],
    [
      'დიდ ქვაბში წყალი მარილით აადუღეთ. ხინკალი ნაწილ-ნაწილ ჩაშვით, ერთხელ ფრთხილად მოურიეთ და 8–10 წუთი ადუღეთ, სანამ ზედაპირზე ამოტივტივდება და ცომი რბილი გახდება.',
      'Bring a large pot of well-salted water to a rolling boil. Lower the khinkali in batches, stir once gently and cook for 8–10 minutes until they float and the dough is tender.',
      { timerSeconds: 540 },
    ],
    [
      'ქაფის კოვზით ამოიღეთ და ცხლად მიიტანეთ, სურვილისამებრ კარაქითა და ახლად დაფქვილი პილპილით. ხინკალს კვანძით იჭერენ, პატარა ლუკმას იღებენ, ბულიონს სვამენ და შემდეგ მთლიანად ჭამენ.',
      'Lift out with a slotted spoon and serve hot, with butter and freshly ground pepper if you like. Hold each dumpling by its top knot, take a small bite to release the broth, then eat the rest.',
    ],
  ]),
  ratingAvg: 0,
  ratingCount: 0,
  popularity: 98,
  createdAt: '2026-09-28T09:00:00.000Z',
  updatedAt: '2026-10-12T09:00:00.000Z',
  publishedAt: '2026-10-12T09:00:00.000Z',
};
