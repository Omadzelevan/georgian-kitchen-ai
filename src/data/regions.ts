import type { Region } from '@/types';
import { bi } from './helpers';

/**
 * Editorial overview of Georgian regional cuisines.
 * Descriptions are general summaries written for this project — not academic sources.
 */
export const regions: Region[] = [
  {
    id: 'region-imereti',
    slug: 'imereti',
    name: bi('იმერეთი', 'Imereti'),
    tagline: bi('ხაჭაპურისა და ლობიოს გული', 'The heart of khachapuri and lobio'),
    description: bi(
      'დასავლეთ საქართველოს ცენტრალური მხარე, რომლის სამზარეულოც გამოირჩევა ყველის უხვი გამოყენებით, ლობიოს მდიდარი ვარიანტებითა და ზომიერი სანელებლებით. იმერული ხაჭაპური და ლობიო ქართული სუფრის ყველაზე ცნობადი კერძებია.',
      'A central region of western Georgia whose cooking is known for generous use of cheese, richly seasoned bean dishes and measured spices. Imeretian khachapuri and lobio are among the most recognisable dishes of the Georgian table.',
    ),
    position: 1,
  },
  {
    id: 'region-adjara',
    slug: 'adjara',
    name: bi('აჭარა', 'Adjara'),
    tagline: bi('შავი ზღვის პურის ოსტატობა', 'Black Sea baking, shaped by the coast'),
    description: bi(
      'სამხრეთ-დასავლეთ საქართველო შავი ზღვის სანაპიროზე. აჭარული სამზარეულო ცნობილია ღუმელში გამომცხვარი ცომეულით, რძის პროდუქტებითა და მთის ბალახებით; მისი ყველაზე ცნობილი წარმომადგენელი აჭარული ხაჭაპურია.',
      'South-western Georgia on the Black Sea coast. Adjarian cooking is known for oven-baked breads, dairy and mountain herbs; its most famous ambassador is the boat-shaped Adjarian khachapuri.',
    ),
    position: 2,
  },
  {
    id: 'region-samegrelo',
    slug: 'samegrelo',
    name: bi('სამეგრელო', 'Samegrelo'),
    tagline: bi('სიმინდი, ბალახები და ცხარე სანელებლები', 'Cornmeal, herbs and bold spice'),
    description: bi(
      'დასავლეთ საქართველოს დაბლობი მხარე, სადაც სიმინდის ფქვილი, ნიგოზი და მწვანილები სუფრის საფუძველია. სამეგრელოს სამზარეულო გამოირჩევა გამოკვეთილი არომატებითა და კერძების ნაზი ტექსტურით.',
      'A lowland region of western Georgia where cornmeal, walnuts and fresh herbs anchor the table. Samegrelo cooking is known for assertive seasoning and wonderfully soft, elastic textures.',
    ),
    position: 3,
  },
  {
    id: 'region-svaneti',
    slug: 'svaneti',
    name: bi('სვანეთი', 'Svaneti'),
    tagline: bi('მთის ღვეზელები და მკვრივი გემოები', 'Mountain pies and hearty flavours'),
    description: bi(
      'კავკასიონის მაღალმთიანი რეგიონი, რომლის სამზარეულოც ხანგრძლივი ზამთრისთვისაა მორგებული. აქ განსაკუთრებით აფასებენ ხორციან ღვეზელებს, როგორიც კუბდარია, და მკვრივ, არომატულ სანელებლებს.',
      'A high mountain region of the Caucasus whose cooking is built for long winters. Meat-filled pies such as kubdari and bold, warming spices are especially prized here.',
    ),
    position: 4,
  },
  {
    id: 'region-kakheti',
    slug: 'kakheti',
    name: bi('კახეთი', 'Kakheti'),
    tagline: bi('ღვინო, ბალახები და დიდი სუფრა', 'Wine, herbs and the generous supra'),
    description: bi(
      'აღმოსავლეთ საქართველოს მეღვინეობის მხარე. კახური სუფრა უხვად იყენებს ახალ ბალახებს, მწვანე ტყემალსა და ღვინოს; აქედან მოდის ჩაქაფული, ჩიხირთმა და ჩურჩხელაც.',
      'The winemaking heartland of eastern Georgia. The Kakhetian table leans on fresh herbs, tart green plums and wine — home to chakapuli, chikhirtma and churchkhela.',
    ),
    position: 5,
  },
  {
    id: 'region-mtiuleti',
    slug: 'mtiuleti',
    name: bi('მთიულეთი', 'Mtiuleti'),
    tagline: bi('ხინკლის მთიანი სამშობლო', 'Highland home of khinkali'),
    description: bi(
      'ისტორიული მხარე აღმოსავლეთ საქართველოს მთისძირში, რომელსაც ხშირად ხინკლის სამშობლოდ მოიხსენიებენ. მთის სამზარეულოსთვის დამახასიათებელია ხორციანი კერძები, ცომეული და უხვი სუფრა.',
      'A historic area at the foot of the eastern Georgian mountains, often associated with the home of khinkali. Mountain cooking here means hearty meat dishes, hand-made dough and a generous table.',
    ),
    position: 6,
  },
  {
    id: 'region-kartli',
    slug: 'kartli',
    name: bi('ქართლი', 'Kartli'),
    tagline: bi('ისტორიული გული', 'The historic heartland'),
    description: bi(
      'ქვეყნის ისტორიული ცენტრი მდინარე მტკვრის გასწვრივ, სადაც მრავალი კულტურის გავლენა ერთმანეთს შეერწყა. ქართლური სამზარეულო აერთიანებს მარტივ, მაგრამ არომატულ კერძებსა და მდიდარ საუფროსო ტრადიციებს.',
      'The historic centre of the country along the Mtkvari river, where many cultural influences met. Kartlian cooking brings together simple, aromatic dishes and rich table traditions.',
    ),
    position: 7,
  },
  {
    id: 'region-meskheti',
    slug: 'meskheti',
    name: bi('მესხეთი', 'Meskheti'),
    tagline: bi('სამხრეთის მთიანი გემოები', 'Southern highland flavours'),
    description: bi(
      'სამხრეთ საქართველოს მთიანი მხარე (სამცხე-ჯავახეთი), რომლის სამზარეულოშიც ხორციანი კერძები, რძის პროდუქტები და ზომიერად ცხარე სანელებლები დომინირებს. ეს კოლექცია ეტაპობრივად ივსება.',
      'A mountainous region of southern Georgia (Samtskhe-Javakheti) where meat dishes, dairy and gently fiery spices dominate. This collection is being expanded gradually.',
    ),
    position: 8,
  },
  {
    id: 'region-guria',
    slug: 'guria',
    name: bi('გურია', 'Guria'),
    tagline: bi('დასავლეთის ცხარე სუფრა', 'The spirited table of the west'),
    description: bi(
      'დასავლეთ საქართველოს პატარა, მდიდარი მხარე, რომელიც ცნობილია ცხარე კერძებით, ქათმის კერძებითა და გურული სუფრის თამამი არომატებით. რეცეპტები მალე დაემატება.',
      'A small, vivid region of western Georgia known for spicy dishes, chicken specialities and the bold flavours of the Gurian table. Recipes are coming soon.',
    ),
    position: 9,
  },
];

export function getRegionBySlug(slug: string): Region | undefined {
  return regions.find((region) => region.slug === slug);
}
