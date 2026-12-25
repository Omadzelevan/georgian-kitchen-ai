-- ============================================================================
-- Georgian Kitchen AI — seed.sql
-- GENERATED FILE — do not edit by hand. Run `npm run generate:seed` instead.
--
-- Source: src/data/* (9 regions, 6 categories, 37 ingredients, 10 sample recipes).
-- Every recipe below is sample development content (is_sample = true) and is
-- never presented as professionally tested or verified.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- Regions
-- ----------------------------------------------------------------------------
insert into public.regions (id, slug, name_ka, name_en, tagline_ka, tagline_en, description_ka, description_en, image_url, position) values
  ('7b8b66cd-18d1-9597-81d0-96dd6a87790f', 'imereti', 'იმერეთი', 'Imereti', 'ხაჭაპურისა და ლობიოს გული', 'The heart of khachapuri and lobio', 'დასავლეთ საქართველოს ცენტრალური მხარე, რომლის სამზარეულოც გამოირჩევა ყველის უხვი გამოყენებით, ლობიოს მდიდარი ვარიანტებითა და ზომიერი სანელებლებით. იმერული ხაჭაპური და ლობიო ქართული სუფრის ყველაზე ცნობადი კერძებია.', 'A central region of western Georgia whose cooking is known for generous use of cheese, richly seasoned bean dishes and measured spices. Imeretian khachapuri and lobio are among the most recognisable dishes of the Georgian table.', null, 1),
  ('2ef1f99e-537d-f1a6-ac5e-2efb274db702', 'adjara', 'აჭარა', 'Adjara', 'შავი ზღვის პურის ოსტატობა', 'Black Sea baking, shaped by the coast', 'სამხრეთ-დასავლეთ საქართველო შავი ზღვის სანაპიროზე. აჭარული სამზარეულო ცნობილია ღუმელში გამომცხვარი ცომეულით, რძის პროდუქტებითა და მთის ბალახებით; მისი ყველაზე ცნობილი წარმომადგენელი აჭარული ხაჭაპურია.', 'South-western Georgia on the Black Sea coast. Adjarian cooking is known for oven-baked breads, dairy and mountain herbs; its most famous ambassador is the boat-shaped Adjarian khachapuri.', null, 2),
  ('c8bdfbc0-3302-2805-b4ae-7f7644c354db', 'samegrelo', 'სამეგრელო', 'Samegrelo', 'სიმინდი, ბალახები და ცხარე სანელებლები', 'Cornmeal, herbs and bold spice', 'დასავლეთ საქართველოს დაბლობი მხარე, სადაც სიმინდის ფქვილი, ნიგოზი და მწვანილები სუფრის საფუძველია. სამეგრელოს სამზარეულო გამოირჩევა გამოკვეთილი არომატებითა და კერძების ნაზი ტექსტურით.', 'A lowland region of western Georgia where cornmeal, walnuts and fresh herbs anchor the table. Samegrelo cooking is known for assertive seasoning and wonderfully soft, elastic textures.', null, 3),
  ('e459b037-0d54-8759-0571-1cc1106be82a', 'svaneti', 'სვანეთი', 'Svaneti', 'მთის ღვეზელები და მკვრივი გემოები', 'Mountain pies and hearty flavours', 'კავკასიონის მაღალმთიანი რეგიონი, რომლის სამზარეულოც ხანგრძლივი ზამთრისთვისაა მორგებული. აქ განსაკუთრებით აფასებენ ხორციან ღვეზელებს, როგორიც კუბდარია, და მკვრივ, არომატულ სანელებლებს.', 'A high mountain region of the Caucasus whose cooking is built for long winters. Meat-filled pies such as kubdari and bold, warming spices are especially prized here.', null, 4),
  ('74f4b777-be9d-f08c-3d6b-76b39b322b7a', 'kakheti', 'კახეთი', 'Kakheti', 'ღვინო, ბალახები და დიდი სუფრა', 'Wine, herbs and the generous supra', 'აღმოსავლეთ საქართველოს მეღვინეობის მხარე. კახური სუფრა უხვად იყენებს ახალ ბალახებს, მწვანე ტყემალსა და ღვინოს; აქედან მოდის ჩაქაფული, ჩიხირთმა და ჩურჩხელაც.', 'The winemaking heartland of eastern Georgia. The Kakhetian table leans on fresh herbs, tart green plums and wine — home to chakapuli, chikhirtma and churchkhela.', null, 5),
  ('bd0e44d6-2d0f-0c5b-8200-46ab2b6cd315', 'mtiuleti', 'მთიულეთი', 'Mtiuleti', 'ხინკლის მთიანი სამშობლო', 'Highland home of khinkali', 'ისტორიული მხარე აღმოსავლეთ საქართველოს მთისძირში, რომელსაც ხშირად ხინკლის სამშობლოდ მოიხსენიებენ. მთის სამზარეულოსთვის დამახასიათებელია ხორციანი კერძები, ცომეული და უხვი სუფრა.', 'A historic area at the foot of the eastern Georgian mountains, often associated with the home of khinkali. Mountain cooking here means hearty meat dishes, hand-made dough and a generous table.', null, 6),
  ('6194ce71-f8ea-86c4-0b4f-adfca8e7b42a', 'kartli', 'ქართლი', 'Kartli', 'ისტორიული გული', 'The historic heartland', 'ქვეყნის ისტორიული ცენტრი მდინარე მტკვრის გასწვრივ, სადაც მრავალი კულტურის გავლენა ერთმანეთს შეერწყა. ქართლური სამზარეულო აერთიანებს მარტივ, მაგრამ არომატულ კერძებსა და მდიდარ საუფროსო ტრადიციებს.', 'The historic centre of the country along the Mtkvari river, where many cultural influences met. Kartlian cooking brings together simple, aromatic dishes and rich table traditions.', null, 7),
  ('865540c5-278e-18fe-d498-d268be8d8bbf', 'meskheti', 'მესხეთი', 'Meskheti', 'სამხრეთის მთიანი გემოები', 'Southern highland flavours', 'სამხრეთ საქართველოს მთიანი მხარე (სამცხე-ჯავახეთი), რომლის სამზარეულოშიც ხორციანი კერძები, რძის პროდუქტები და ზომიერად ცხარე სანელებლები დომინირებს. ეს კოლექცია ეტაპობრივად ივსება.', 'A mountainous region of southern Georgia (Samtskhe-Javakheti) where meat dishes, dairy and gently fiery spices dominate. This collection is being expanded gradually.', null, 8),
  ('30a94cc4-2249-f457-ab72-36049d91d8de', 'guria', 'გურია', 'Guria', 'დასავლეთის ცხარე სუფრა', 'The spirited table of the west', 'დასავლეთ საქართველოს პატარა, მდიდარი მხარე, რომელიც ცნობილია ცხარე კერძებით, ქათმის კერძებითა და გურული სუფრის თამამი არომატებით. რეცეპტები მალე დაემატება.', 'A small, vivid region of western Georgia known for spicy dishes, chicken specialities and the bold flavours of the Gurian table. Recipes are coming soon.', null, 9)
on conflict (slug) do update set
  name_ka = excluded.name_ka,
  name_en = excluded.name_en,
  tagline_ka = excluded.tagline_ka,
  tagline_en = excluded.tagline_en,
  description_ka = excluded.description_ka,
  description_en = excluded.description_en,
  image_url = coalesce(excluded.image_url, public.regions.image_url),
  position = excluded.position;

-- ----------------------------------------------------------------------------
-- Categories
-- ----------------------------------------------------------------------------
insert into public.categories (id, slug, name_ka, name_en, description_ka, description_en, position) values
  ('b39eb07c-33ea-53a3-ed2c-1341deb8ede5', 'breads', 'ცომეული', 'Breads & Pastries', 'ხაჭაპური, ღვეზელები და სხვა ცომეული ქართული სუფრიდან.', 'Khachapuri, pies and other baked staples of the Georgian table.', 1),
  ('e28a592e-c180-6ba0-a6de-d79d1e55c3b7', 'dumplings', 'ხინკალი და დუმპლინგები', 'Dumplings', 'ხელით დაკეცილი ცომის კერძები, როგორიც ხინკალია.', 'Hand-folded dough dishes such as khinkali.', 2),
  ('134ae85e-4f3b-6f19-b09d-40fa33d1be63', 'soups', 'სუპები', 'Soups', 'ნახარშებზე დაფუძნებული თბილი კერძები.', 'Warming soups built on rich broths.', 3),
  ('b75e5b84-34f8-4075-1ca0-4b4847202a3d', 'mains', 'ძირითადი კერძები', 'Mains & Stews', 'ჩაშუშულები, ფაფები და სუფრის მთავარი კერძები.', 'Stews, porridges and the centrepieces of the table.', 4),
  ('3e7fbc1f-5ae6-7a38-8330-2e81cba1a21e', 'appetizers', 'ცივი კერძები', 'Cold Appetizers', 'ყველის, ბალახებისა და მაწონის მსუბუქი კერძები.', 'Fresh starters built on cheese, herbs and matsoni.', 5),
  ('c11b4ff0-07d1-66dd-d0f9-4f7a438da3a8', 'desserts', 'დესერტები', 'Desserts', 'ტკბილობები, რომლებიც ქართულ სუფრას აგვირგვინებს.', 'Sweet treats that crown the Georgian table.', 6)
on conflict (slug) do update set
  name_ka = excluded.name_ka,
  name_en = excluded.name_en,
  description_ka = excluded.description_ka,
  description_en = excluded.description_en,
  position = excluded.position;

-- ----------------------------------------------------------------------------
-- Ingredients (canonical dictionary with bilingual aliases for AI Chef matching)
-- ----------------------------------------------------------------------------
insert into public.ingredients (id, slug, name_ka, name_en, aliases, category, image_url) values
  ('c89f5459-0d21-0a59-134a-dcc214769927', 'flour', 'ფქვილი', 'Wheat flour', array['flour', 'wheat flour', 'all purpose flour', 'all-purpose flour', 'plain flour', 'white flour', 'ფქვილი', 'ხორბლის ფქვილი']::text[], 'grain', null),
  ('41d99183-f97f-7430-ffdb-0dcfc2117350', 'water', 'წყალი', 'Water', array['water', 'warm water', 'cold water', 'წყალი']::text[], 'other', null),
  ('387e5695-e5d6-4b06-433d-449c11db7dd3', 'salt', 'მარილი', 'Salt', array['salt', 'sea salt', 'table salt', 'kosher salt', 'მარილი']::text[], 'spice', null),
  ('1b7c9fe7-f556-7f9b-59b6-b65f8f6a72c1', 'broth', 'ბულიონი', 'Broth', array['broth', 'stock', 'meat broth', 'beef broth', 'chicken broth', 'bouillon', 'ბულიონი', 'ნახარში']::text[], 'other', null),
  ('d1003d34-4fb6-4f4e-48cc-06f08cb04f48', 'beef', 'საქონლის ხორცი', 'Beef', array['beef', 'ground beef', 'minced beef', 'beef mince', 'beef meat', 'საქონლის ხორცი', 'საქონელი', 'გახეხილი ხორცი']::text[], 'meat', null),
  ('49bf86f6-fc45-413d-0213-0435c73d5913', 'pork', 'ღორის ხორცი', 'Pork', array['pork', 'ground pork', 'minced pork', 'pork mince', 'pork meat', 'ღორის ხორცი', 'ღორი']::text[], 'meat', null),
  ('b8eac437-f01c-b54d-0d1c-f28442255eaa', 'lamb', 'ცხვრის ხორცი', 'Lamb', array['lamb', 'mutton', 'lamb shoulder', 'lamb meat', 'ცხვრის ხორცი', 'ცხვარი', 'ბატკანი']::text[], 'meat', null),
  ('3d8d1773-52cd-ac39-8cbb-d731442c1c23', 'chicken', 'ქათამი', 'Chicken', array['chicken', 'whole chicken', 'chicken pieces', 'chicken thighs', 'chicken legs', 'ქათამი', 'ქათმის ხორცი']::text[], 'meat', null),
  ('52f0ae7e-53bc-dfea-7bb7-edc2486b8744', 'onion', 'ხახვი', 'Onion', array['onion', 'onions', 'yellow onion', 'red onion', 'white onion', 'ხახვი', 'ხახვები']::text[], 'produce', null),
  ('06be0367-e3e2-65d9-531e-80f8c0aa1fab', 'garlic', 'ნიორი', 'Garlic', array['garlic', 'garlic cloves', 'garlic clove', 'ნიორი', 'ნივრის კბილი']::text[], 'produce', null),
  ('62089447-c634-89c6-8ef3-299bb1531163', 'cilantro', 'ქინძი', 'Fresh cilantro', array['cilantro', 'coriander leaves', 'fresh coriander', 'coriander', 'ქინძი', 'ქინძის მწვანილი']::text[], 'produce', null),
  ('5a039152-e9a6-6f20-c9e7-bfb6dd4df258', 'fenugreek', 'უცხო სუნელი', 'Blue fenugreek', array['blue fenugreek', 'fenugreek', 'utskho suneli', 'utskho-suneli', 'utskho sunel', 'უცხო სუნელი']::text[], 'spice', null),
  ('89a7078b-349e-4068-8fa7-1252d27618ce', 'cumin', 'ძირა', 'Ground cumin', array['cumin', 'ground cumin', 'zira', 'ძირა']::text[], 'spice', null),
  ('6f2fc5e2-dc66-0eb8-80f6-4427dca4d21c', 'black_pepper', 'შავი პილპილი', 'Black pepper', array['black pepper', 'pepper', 'ground black pepper', 'peppercorns', 'შავი პილპილი', 'პილპილი']::text[], 'spice', null),
  ('fcf7459b-6407-bdb7-0819-22ad99ceac6a', 'coriander_seed', 'ქინძის თესლი', 'Ground coriander', array['coriander seeds', 'ground coriander', 'coriander seed', 'ქინძის თესლი']::text[], 'spice', null),
  ('31f9435f-ccda-77c6-f2b0-9e931c4dccb1', 'marigold', 'იმერული ზაფრანა', 'Dried marigold petals', array['marigold', 'marigold petals', 'imeretian saffron', 'saffron', 'იმერული ზაფრანა', 'ზაფრანა']::text[], 'spice', null),
  ('b92f5f55-bfd8-27b1-f9f9-7e2985631dbb', 'bay_leaf', 'დაფნის ფოთოლი', 'Bay leaf', array['bay leaf', 'bay leaves', 'laurel leaf', 'დაფნის ფოთოლი', 'დაფნა']::text[], 'spice', null),
  ('0d592c1f-c775-d7dc-c58b-f40348db522d', 'butter', 'კარაქი', 'Butter', array['butter', 'unsalted butter', 'salted butter', 'კარაქი']::text[], 'dairy', null),
  ('ba96a3bc-f0a1-071a-a72a-b327aa479e85', 'egg', 'კვერცხი', 'Egg', array['egg', 'eggs', 'chicken egg', 'egg yolk', 'egg yolks', 'კვერცხი', 'კვერცხის გული']::text[], 'other', null),
  ('cb00c64a-e37a-f9bb-c98d-599a36729adc', 'milk', 'რძე', 'Milk', array['milk', 'whole milk', 'warm milk', 'რძე']::text[], 'dairy', null),
  ('b1df3241-9969-9351-527b-dbdf7f698c6f', 'matsoni', 'მაწონი', 'Matsoni (fermented milk)', array['matsoni', 'matsouni', 'yogurt', 'yoghurt', 'plain yogurt', 'plain yoghurt', 'greek yogurt', 'მაწონი']::text[], 'dairy', null),
  ('b7e736fc-c9b1-366a-1ee4-14ff36bfae52', 'sulguni', 'სულგუნი', 'Sulguni cheese', array['sulguni', 'suluguni', 'sulguni cheese', 'mozzarella', 'სულგუნი']::text[], 'dairy', null),
  ('53390d50-6a22-7e72-8327-9467af360420', 'imeretian_cheese', 'იმერული ყველი', 'Imeretian cheese', array['imeretian cheese', 'imeruli cheese', 'imeruli', 'white brined cheese', 'white cheese', 'brine cheese', 'feta', 'იმერული ყველი', 'იმერული']::text[], 'dairy', null),
  ('df89885c-8cf9-14f0-9c3c-5d44131e1705', 'yeast', 'საფუარი', 'Dry yeast', array['yeast', 'dry yeast', 'instant yeast', 'active dry yeast', 'საფუარი']::text[], 'pantry', null),
  ('cbcd67ef-1730-2f00-c11e-843ed578a0c5', 'sugar', 'შაქარი', 'Sugar', array['sugar', 'granulated sugar', 'caster sugar', 'შაქარი']::text[], 'pantry', null),
  ('2f90db34-ab93-7568-7cac-b5b901d89c04', 'red_beans', 'წითელი ლობიო', 'Red kidney beans', array['red kidney beans', 'kidney beans', 'red beans', 'beans', 'dried red beans', 'lobio beans', 'წითელი ლობიო', 'ლობიო']::text[], 'pantry', null),
  ('af6fad92-7bae-e0df-2a28-cfb2b4c9840e', 'walnuts', 'ნიგოზი', 'Walnuts', array['walnuts', 'walnut', 'shelled walnuts', 'walnut halves', 'ნიგოზი', 'ნიგვზი']::text[], 'pantry', null),
  ('0bba91fb-2cb3-fc27-e510-f94e9e888ae6', 'vinegar', 'ძმარი', 'Vinegar', array['vinegar', 'wine vinegar', 'white vinegar', 'red wine vinegar', 'apple cider vinegar', 'ძმარი', 'ღვინის ძმარი']::text[], 'pantry', null),
  ('77638155-ae6c-c806-abde-a14b08e1b8e4', 'white_wine', 'თეთრი ღვინო', 'Dry white wine', array['white wine', 'dry white wine', 'wine', 'თეთრი ღვინო', 'ღვინო']::text[], 'pantry', null),
  ('0ef6e3c0-c9d4-fbb3-c16e-6509c7d5f505', 'vegetable_oil', 'მცენარეული ზეთი', 'Vegetable oil', array['vegetable oil', 'sunflower oil', 'cooking oil', 'oil', 'მცენარეული ზეთი', 'ზეთი', 'მზესუმზირის ზეთი']::text[], 'pantry', null),
  ('c4cc938c-7b8c-18e0-b73c-7271c254b815', 'sour_plum', 'მწვანე ტყემალი', 'Green sour plums', array['green sour plums', 'sour plums', 'green plums', 'unripe plums', 'tkemali', 'მწვანე ტყემალი', 'ტყემალი']::text[], 'produce', null),
  ('01ead9b4-4bc0-2352-eacb-af8344e0b947', 'tarragon', 'ტარხუნა', 'Fresh tarragon', array['tarragon', 'fresh tarragon', 'ტარხუნა']::text[], 'produce', null),
  ('9a79c662-6a76-0579-60f0-a5aed034f2d0', 'mint', 'პიტნა', 'Fresh mint', array['mint', 'fresh mint', 'mint leaves', 'პიტნა']::text[], 'produce', null),
  ('903b660f-900a-1d0c-2552-924dd85bd402', 'dill', 'კამა', 'Fresh dill', array['dill', 'fresh dill', 'dill weed', 'კამა']::text[], 'produce', null),
  ('3dbad642-57b5-31d8-d334-60bfb7ec009b', 'parsley', 'ოხრახუში', 'Fresh parsley', array['parsley', 'fresh parsley', 'flat leaf parsley', 'ოხრახუში']::text[], 'produce', null),
  ('41fd2dab-6a6f-4b6a-fae1-bffd1dc41fad', 'cornmeal', 'სიმინდის ფქვილი', 'Cornmeal', array['cornmeal', 'corn meal', 'corn flour', 'fine cornmeal', 'polenta', 'სიმინდის ფქვილი']::text[], 'grain', null),
  ('b8cb2c8e-06c0-4c28-12fa-2ca9240eec21', 'grape_juice', 'ყურძნის ბადაგი', 'Grape must (badagi)', array['grape must', 'badagi', 'grape juice', 'concentrated grape juice', 'ყურძნის ბადაგი', 'ბადაგი', 'ყურძნის წვენი']::text[], 'pantry', null)
on conflict (slug) do update set
  name_ka = excluded.name_ka,
  name_en = excluded.name_en,
  aliases = excluded.aliases,
  category = excluded.category,
  image_url = coalesce(excluded.image_url, public.ingredients.image_url);

-- ----------------------------------------------------------------------------
-- Sample recipes (is_sample = true — development content, not verified)
-- ----------------------------------------------------------------------------

-- Khinkali (khinkali) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('93421002-4994-6c7b-29a5-bd4bf57ecc7b', 'khinkali', 'published', true, (select id from public.regions where slug = 'mtiuleti'), (select id from public.categories where slug = 'dumplings'), 'medium', 60, 25, 4, '{}'::text[], array['autumn', 'winter']::text[], '/images/recipes/khinkali.jpg', 'https://www.youtube.com/watch?v=VEQszw4osRI', 'ხინკლის მომზადება — ნაბიჯ-ნაბიჯ', 'How to Make Dumplings | Georgian Khinkali Recipe', 'Georgian Cuisine at Tamada''s Table', 0, 0, 98, '2026-09-28T09:00:00.000Z', '2026-10-12T09:00:00.000Z', '2026-10-12T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'khinkali');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'khinkali');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'khinkali');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'khinkali'), 'ka', 'ხინკალი', 'ხელით დაკეცილი ხინკალი წვნიანი ხორცის გულსართით, უცხო სუნელისა და ქინძის არომატით.', 'ხინკალი ქართული სუფრის ერთ-ერთი ყველაზე ცნობადი კერძია. ეს სასწავლო რეცეპტი ნაბიჯ-ნაბიჯ აღწერს ცომის მოზელვას, გულსართის მომზადებასა და ხინკლის ხელით დაკეცვას ისე, რომ ჩახედვისას ბულიონი შიგნით დარჩეს.', array['ცომი უფრო მკვრივ მხარეს უნდა იყოს — ასეთი ცომი კარგად იკეცება და ხარშვისას არ იხსნება.', 'გულსართი ცივი უნდა იყოს, როცა ცომში ათავსებთ — ასე უფრო ადვილად იკეცება.', 'ზედა ცომის კვანძი სუფრაზე ტევად ტოვებენ — ის დანარჩენ ხინკალზე უფრო მკვრივია.']::text[]),
  ((select id from public.recipes where slug = 'khinkali'), 'en', 'Khinkali', 'Hand-pleated Georgian dumplings filled with juicy spiced meat, fresh cilantro and blue fenugreek.', 'Khinkali is one of the most recognisable dishes of the Georgian table. This development recipe walks through the dough, the juicy filling and the hand-pleating so that the broth stays inside when you take a bite.', array['Keep the dough on the firm side; it pleats more cleanly and holds together while boiling.', 'Chill the filling before wrapping; a cold filling is easier to pleat around.', 'The thick top knot is traditionally set aside on the plate — it is denser than the rest of the dumpling.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'flour'), 600, 'g', null, null, 'ცომი', 'Dough', false, true, 1),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'water'), 280, 'ml', 'თბილი', 'warm', 'ცომი', 'Dough', false, false, 2),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'salt'), 10, 'g', null, null, 'ცომი', 'Dough', false, false, 3),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'beef'), 300, 'g', 'დაკეპილი', 'finely minced', 'გულსართი', 'Filling', false, true, 4),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'pork'), 200, 'g', 'დაკეპილი', 'finely minced', 'გულსართი', 'Filling', false, true, 5),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'onion'), 150, 'g', 'ძალიან წვრილად დაჭრილი', 'very finely chopped', 'გულსართი', 'Filling', false, false, 6),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'broth'), 80, 'ml', 'ცივი ბულიონი ან წყალი', 'cold broth or water', 'გულსართი', 'Filling', false, false, 7),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'cilantro'), 30, 'g', 'წვრილად დაჭრილი', 'finely chopped', 'გულსართი', 'Filling', false, true, 8),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'fenugreek'), 4, 'g', 'დაფხვნილი უცხო სუნელი', 'ground blue fenugreek', 'გულსართი', 'Filling', false, true, 9),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'cumin'), 2, 'g', 'დაფხვნილი', 'ground', 'გულსართი', 'Filling', false, false, 10),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'black_pepper'), 3, 'g', 'ახლად დაფქვილი', 'freshly ground', 'გულსართი', 'Filling', false, false, 11),
  ((select id from public.recipes where slug = 'khinkali'), (select id from public.ingredients where slug = 'butter'), 30, 'g', 'მირთმევისას', 'for serving', 'მირთმევა', 'To serve', true, false, 12);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'khinkali'), 1, 'ცომისთვის ფქვილი მარილთან ერთად გაცრილ ზედაპირზე ან ფართო ჯამში მოათავსეთ. წყალი ნელ-ნელა ჩაასხით და 8–10 წუთი მოზილეთ, სანამ ცომი გლუვი და მკვრივი გახდება. დააფარეთ და 30 წუთი დაისვენოს.', 'Combine the flour and salt on a clean work surface or in a wide bowl. Add the water gradually and knead for 8–10 minutes until smooth and firm. Cover and rest for 30 minutes.', null, 1800),
  ((select id from public.recipes where slug = 'khinkali'), 2, 'გულსართისთვის ხახვი და ქინძი ძალიან წვრილად დაჭერით. საქონლისა და ღორის ხორცს დაუმატეთ უცხო სუნელი, ძირა, პილპილი და მარილი. ცივი ბულიონი ჩაასხით და ერთი მიმართულებით აურიეთ, სანამ მასა წებოვანი გახდება. გაცივებამდე მაცივარში შეინახეთ.', 'For the filling, finely chop the onion and cilantro. Add the blue fenugreek, cumin, pepper and salt to the beef and pork. Pour in the cold broth and stir in one direction until the mixture becomes sticky, then refrigerate until needed.', null, null),
  ((select id from public.recipes where slug = 'khinkali'), 3, 'ცომი 3–4 ნაწილად გაყავით. თითო ნაწილი ფქვილმოყრილ ზედაპირზე დაახლოებით 2 მმ სისქის ფირფიტად გააბრტყელეთ და ჭიქით ან ფორმით დაახლოებით 10 სმ დიამეტრის წრეები ამოჭერით. დარჩენილი ცომი დაფარეთ, რომ არ გაშრეს.', 'Divide the dough into 3–4 pieces. Roll one piece on a floured surface to about 2 mm thick and cut out rounds roughly 10 cm across. Keep the remaining dough covered so it does not dry out.', null, null),
  ((select id from public.recipes where slug = 'khinkali'), 4, 'თითოეული წრის ცენტრში დაახლოებით კოვზის გორიტანი გულსართი მოათავსეთ. კიდეები ზემოთ აუწიეთ, თანაბრად, ნაკეცებად შემოაკეცეთ და ზემოდან მჭიდროდ მოჭიმეთ. ზედმეტი ცომი კვანძად მოუყარეთ და მოტეხეთ.', 'Place a heaped tablespoon of filling in the centre of each round. Gather the edges upward, pleating evenly around the top, and pinch firmly to seal. Twist off any excess dough into a small top knot.', null, null),
  ((select id from public.recipes where slug = 'khinkali'), 5, 'დიდ ქვაბში წყალი მარილით აადუღეთ. ხინკალი ნაწილ-ნაწილ ჩაშვით, ერთხელ ფრთხილად მოურიეთ და 8–10 წუთი ადუღეთ, სანამ ზედაპირზე ამოტივტივდება და ცომი რბილი გახდება.', 'Bring a large pot of well-salted water to a rolling boil. Lower the khinkali in batches, stir once gently and cook for 8–10 minutes until they float and the dough is tender.', null, 540),
  ((select id from public.recipes where slug = 'khinkali'), 6, 'ქაფის კოვზით ამოიღეთ და ცხლად მიიტანეთ, სურვილისამებრ კარაქითა და ახლად დაფქვილი პილპილით. ხინკალს კვანძით იჭერენ, პატარა ლუკმას იღებენ, ბულიონს სვამენ და შემდეგ მთლიანად ჭამენ.', 'Lift out with a slotted spoon and serve hot, with butter and freshly ground pepper if you like. Hold each dumpling by its top knot, take a small bite to release the broth, then eat the rest.', null, null);

-- Imeretian Khachapuri (imeretian-khachapuri) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('d13ae6d3-96f6-0036-d1c6-80cdfb1a8c89', 'imeretian-khachapuri', 'published', true, (select id from public.regions where slug = 'imereti'), (select id from public.categories where slug = 'breads'), 'easy', 95, 20, 4, array['vegetarian']::text[], array['autumn', 'winter']::text[], '/images/recipes/imeretian-khachapuri.jpg', 'https://www.youtube.com/watch?v=5rgm61j6lvk', 'იმერული ხაჭაპური — ვიდეორეცეპტი', 'Imeruli Khachapuri Recipe: Georgian Cheese Bread', 'No Frills Kitchen', 0, 0, 95, '2026-10-02T09:00:00.000Z', '2026-10-20T09:00:00.000Z', '2026-10-20T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'imeretian-khachapuri');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'imeretian-khachapuri');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'imeretian-khachapuri');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 'ka', 'იმერული ხაჭაპური', 'ოქროსფერი, მრგვალი ხაჭაპური იმერული ყველისა და სულგუნის დამდნარი გულსართით.', 'იმერული ხაჭაპური ღუმელში გამომცხვარი მრგვალი ცომეულია, რომლის გულშიც ყველია. ცომი რბილი და ჰაეროვანია, ზედაპირი კი კარაქით არის გაპრიალებული. ეს არის სასწავლო, არაავტორიტეტული ვერსია.', array['გამოცხობამდე ზედაპირზე 2–3 პატარა ნახვრეტი გააკეთეთ, რომ ორთქლმა თავი გაითავისუფლოს და ყველი არ გადმოიღვაროს.', 'ხაჭაპური ცხლად ჯობია. გაცივებული ნაჭრები ღუმელში გაათბეთ, რომ ქერქი ისევ ხმაურიანი დარჩეს.', 'თუ იმერული ყველი ვერ იშოვეთ, გამოიყენეთ სულგუნი და ოდნავ მარილიანი ნახევრადმაგარი ყველი.']::text[]),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 'en', 'Imeretian Khachapuri', 'A golden round cheese bread filled with molten Imeretian cheese and sulguni.', 'Imeretian khachapuri is a round, oven-baked bread with a molten cheese centre. The dough is soft and airy, and the top is brushed with butter as it leaves the oven. This is a development version, not an authoritative family recipe.', array['Prick the top in two or three places before baking so steam can escape and the cheese does not burst through.', 'Khachapuri is best eaten hot. Reheat leftovers in the oven rather than the microwave so the crust stays crisp.', 'If Imeretian cheese is unavailable, use extra sulguni with a little mild white cheese.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'flour'), 400, 'g', null, null, 'ცომი', 'Dough', false, true, 1),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'milk'), 200, 'ml', 'თბილი', 'warm', 'ცომი', 'Dough', false, false, 2),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'yeast'), 5, 'g', 'მშრალი', 'instant dry', 'ცომი', 'Dough', false, false, 3),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'sugar'), 5, 'g', null, null, 'ცომი', 'Dough', false, false, 4),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'salt'), 6, 'g', null, null, 'ცომი', 'Dough', false, false, 5),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'butter'), 40, 'g', 'რბილი; ცომისთვის და ზედაპირისთვის', 'softened; for the dough and for brushing', 'ცომი', 'Dough', false, false, 6),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'imeretian_cheese'), 350, 'g', 'გახეხილი ან დაჭყლეტილი', 'grated or crumbled', 'გულსართი', 'Filling', false, true, 7),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'sulguni'), 200, 'g', 'გახეხილი', 'grated', 'გულსართი', 'Filling', false, true, 8),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), (select id from public.ingredients where slug = 'egg'), 1, 'piece', null, null, 'გულსართი', 'Filling', false, false, 9);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 1, 'საფუარი და შაქარი თბილ რძეში გახსენით და დაახლოებით 10 წუთი გააჩერეთ, სანამ ზედაპირზე ქაფი ამოვა.', 'Dissolve the yeast and sugar in the warm milk and leave for about 10 minutes until foamy.', null, 600),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 2, 'ფქვილი, მარილი და რბილი კარაქის ორი მესამედი დაუმატეთ და 5–7 წუთი მოზილეთ, სანამ ცომი რბილი და მოზიდული გახდება. დააფარეთ და თბილ ადგილას დაახლოებით 60 წუთი, გაორმაგებამდე ამოყვანეთ.', 'Add the flour, salt and two thirds of the soft butter and knead for 5–7 minutes until the dough is soft and elastic. Cover and leave in a warm place for about 60 minutes until doubled.', null, 3600),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 3, 'ყველები წვრილად გახეხეთ ან დაჭყლიტეთ და კვერცხთან ერთად აურიეთ, სანამ მასა ერთგვაროვანი გახდება.', 'Grate or crumble both cheeses and mix with the egg until evenly combined.', null, null),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 4, 'ცომი ოდნავ მოზილეთ, ფქვილმოყრილ ზედაპირზე დაახლოებით 1 სმ სისქის მრგვალ ფირფიტად გააბრტყელეთ. ცენტრში მოათავსეთ ყველის მასა, კიდეები შემოკეცეთ და ზემოდან დააფარეთ. ფრთხილად გააბრტყელეთ დაახლოებით 22 სმ დიამეტრის ბლინად.', 'Knock back the dough, roll it into a round about 1 cm thick, pile the cheese in the centre, gather the edges over it, then gently roll out to a round about 22 cm across.', null, null),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 5, 'ხაჭაპური გადაიტანეთ ცხობის ფირფიტაზე, ზედაპირზე 2–3 პატარა ნახვრეტი გააკეთეთ და 220°C-ზე 15–20 წუთი აცხვეთ, სანამ ზედაპირი ღრმა ოქროსფერი გახდება.', 'Transfer to a baking tray, prick the top in two or three places and bake at 220°C for 15–20 minutes until deep golden.', null, 1080),
  ((select id from public.recipes where slug = 'imeretian-khachapuri'), 6, 'ცხელ ხაჭაპურს ზემოდან დარჩენილი რბილი კარაქი წაუსვით, 5 წუთით დაისვენებინეთ და დაჭრით მიიტანეთ.', 'Brush the hot bread with the remaining soft butter, let it rest for 5 minutes, then slice and serve.', null, 300);

-- Adjarian Khachapuri (adjarian-khachapuri) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('8537b90d-77f5-a175-0319-e9c202e22c5f', 'adjarian-khachapuri', 'published', true, (select id from public.regions where slug = 'adjara'), (select id from public.categories where slug = 'breads'), 'medium', 95, 25, 2, array['vegetarian']::text[], array['autumn', 'winter']::text[], '/images/recipes/adjarian-khachapuri.jpg', 'https://www.youtube.com/watch?v=YmpZlbUT5XA', 'აჭარული ხაჭაპური — ვიდეორეცეპტი', 'Adjarian Khachapuri Recipe (Georgia''s Famous Cheese Bread)', 'The Cooking Foodie', 0, 0, 93, '2026-10-15T09:00:00.000Z', '2026-11-03T09:00:00.000Z', '2026-11-03T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'adjarian-khachapuri');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'adjarian-khachapuri');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'adjarian-khachapuri');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 'ka', 'აჭარული ხაჭაპური', 'ნავის ფორმის ხაჭაპური, რომლის ცენტრშიც ყველის ნაზავი, კვერცხის გული და კარაქის ნაჭერი დგას.', 'აჭარული ხაჭაპური შავი ზღვის სანაპიროს სამზარეულოს ერთ-ერთი ყველაზე ცნობადი კერძია. მისი ფორმა ნავს ჰგავს, ცენტრში კი ყველი, კვერცხი და კარაქი ერთად დნება. რეცეპტი სასწავლოა და არ არის პროფესიონალურად ვერიფიცირებული.', array['ნავის გვერდები და ბოლოები მჭიდროდ მოჭიმეთ, თორემ ყველი გამოცხობისას გადმოიღვარება.', 'კვერცხი და კარაქი ბოლოს ემატება: ჯერ ყველი გამოაცხვეთ, შემდეგ კი გული ჩაუშვით, რომ ნაზად მოიხარშოს.', 'მირთმევისას კიდეებს წყვეტთ და ცენტრთან ერთად ურევთ — ასე ყველი, კვერცხი და კარაქი ერთმანეთს ერწყმის.']::text[]),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 'en', 'Adjarian Khachapuri', 'Boat-shaped cheese bread with a molten cheese centre, an egg yolk and a cube of butter.', 'Adjarian khachapuri is one of the most recognisable dishes of the Black Sea coast. Shaped like a boat, it holds a molten well of cheese, egg and butter in the middle. This recipe is for development and has not been professionally tested.', array['Pinch the sides and ends of the boat firmly, otherwise the cheese will leak during baking.', 'Add the egg and butter at the end: bake the cheese first, then add the yolk for a couple of minutes so it stays soft.', 'At the table, tear off pieces of the crust and stir them into the centre so the cheese, egg and butter combine.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'flour'), 350, 'g', null, null, 'ცომი', 'Dough', false, true, 1),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'milk'), 180, 'ml', 'თბილი', 'warm', 'ცომი', 'Dough', false, false, 2),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'yeast'), 5, 'g', 'მშრალი', 'instant dry', 'ცომი', 'Dough', false, false, 3),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'sugar'), 5, 'g', null, null, 'ცომი', 'Dough', false, false, 4),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'salt'), 5, 'g', null, null, 'ცომი', 'Dough', false, false, 5),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'egg'), 3, 'piece', '1 ცომისთვის, 2 გული — ნავებისთვის', '1 for the dough, 2 yolks for the boats', 'ცომი', 'Dough', false, false, 6),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'sulguni'), 300, 'g', 'გახეხილი', 'grated', 'გულსართი და დასრულება', 'Filling & finish', false, true, 7),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'imeretian_cheese'), 150, 'g', 'გახეხილი', 'grated', 'გულსართი და დასრულება', 'Filling & finish', false, true, 8),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), (select id from public.ingredients where slug = 'butter'), 50, 'g', 'ოთახის ტემპერატურის, ნაჭრებად', 'room temperature, in pieces', 'გულსართი და დასრულება', 'Filling & finish', false, true, 9);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 1, 'საფუარი და შაქარი თბილ რძეში გახსენით. დაუმატეთ ფქვილი, მარილი და 1 კვერცხი. მოზილეთ რბილი ცომი, დააფარეთ და თბილ ადგილას დაახლოებით 60 წუთი, გაორმაგებამდე ამოყვანეთ.', 'Dissolve the yeast and sugar in the warm milk. Add the flour, salt and 1 egg. Knead into a soft dough, cover and leave in a warm place for about 60 minutes until doubled.', null, 3600),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 2, 'სულგუნი და იმერული ყველი გახეხეთ და აურიეთ. ცომი 2 ნაწილად გაყავით და თითოეული ფქვილმოყრილ ზედაპირზე დაახლოებით 25–28 სმ სიგრძის ოვალურად გააბრტყელეთ.', 'Grate and mix the sulguni and Imeretian cheese. Divide the dough in two and roll each piece into an oval about 25–28 cm long on a floured surface.', null, null),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 3, 'ორივე გრძივი მხარე შუისკენ შემოაკეცეთ და ბოლოები მჭიდროდ მოჭიმეთ, რომ ნავის ფორმა მიიღოთ. ცენტრში თანაბრად ჩაასხით ყველის ნაზავი.', 'Roll both long sides inward toward the middle and pinch the ends tightly to form a boat. Spread the cheese mixture evenly in the centre.', null, null),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 4, 'ნავები გადაიტანეთ ცხობის ფირფიტაზე და 220–230°C-ზე 12–15 წუთი აცხვეთ, სანამ ცომის კიდეები ოქროსფერი გახდება, ყველი კი მთლიანად გადნება.', 'Transfer the boats to a baking tray and bake at 220–230°C for 12–15 minutes until the crust is golden and the cheese has fully melted.', null, 780),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 5, 'თითოეული ნავის ცენტრში ერთი კვერცხის გული ჩაუშვით, ზემოდან კარაქის ნაჭერი მოათავსეთ და კიდევ 2–3 წუთი აცხვეთ, სანამ გული ოდნავ შესქელდება.', 'Crack one egg yolk into the centre of each boat, add a piece of butter and bake for a further 2–3 minutes until the yolk just begins to set.', null, 180),
  ((select id from public.recipes where slug = 'adjarian-khachapuri'), 6, 'მაშინვე მიიტანეთ. ჭამის წინ კიდეები ცენტრთან ერთად აურიეთ, რომ ყველი, კვერცხი და კარაქი ერთმანეთს შეერწყას.', 'Serve immediately. At the table, stir the crust pieces into the centre so the cheese, egg and butter come together.', null, null);

-- Lobio (lobio) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('ec6312d6-0c18-5fb7-fc18-c8017e80f546', 'lobio', 'published', true, (select id from public.regions where slug = 'imereti'), (select id from public.categories where slug = 'mains'), 'easy', 15, 80, 4, array['vegetarian', 'vegan', 'gluten_free']::text[], array['autumn', 'winter']::text[], '/images/recipes/lobio.jpg', 'https://www.youtube.com/watch?v=F9JGc0zo-iE', 'ლობიოს მომზადება — ვიდეორეცეპტი', 'Lobio Recipe: Georgian Bean Stew', 'No Frills Kitchen', 0, 0, 88, '2026-10-24T09:00:00.000Z', '2026-11-10T09:00:00.000Z', '2026-11-10T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'lobio');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'lobio');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'lobio');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'lobio'), 'ka', 'ლობიო', 'წითელი ლობიოს მდიდარი, სანელებლებიანი ჩაშუშული თიხის ქოთანში — ნიგოზით, ქინძითა და ძმრის მჟავედით.', 'ლობიო ქართული სუფრის ერთ-ერთი მთავარი კერძია. აქ მოცემულია იმერული ვარიანტი: მოხარშული ლობიო ხახვთან, ნიგოზსა და სანელებლებთან ერთად ითქვიფება და თიხის ქოთანში მიირთმევა. ეს სასწავლო რეცეპტია და არა ისტორიული წყარო.', array['ლობიო მთელი ღამე დაალბეთ — ასე უფრო თანაბრად იხარშება და უფრო ადვილად მონელდება. გამოყენებული წყალი არ ითვლება მომზადების დროში.', 'ძმარი ბოლოს დაამატეთ, რომ სიმჟავე და არომატი არ გაქრეს.', 'მიირთვით მჭადთან ან მწნილთან ერთად — ეს კლასიკური ქართული შეთავაზებაა.']::text[]),
  ((select id from public.recipes where slug = 'lobio'), 'en', 'Lobio', 'A rich, spiced red bean stew in a clay pot with walnuts, cilantro and a bright vinegar finish.', 'Lobio is a cornerstone of the Georgian table. This Imeretian-style version simmers cooked beans with onion, walnuts and warm spices, then serves them in a clay pot. It is a development recipe, not a historical source.', array['Soak the beans overnight; they cook more evenly and are easier to digest. Soaking time is not included in the timings.', 'Add the vinegar at the very end so its brightness survives the simmer.', 'Serve with mchadi cornbread or pickles for a classic Georgian pairing.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'red_beans'), 400, 'g', 'მშრალი წონა, დალბობილი', 'dry weight, soaked', 'ლობიო', 'Beans', false, true, 1),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'water'), 1500, 'ml', 'ხარშვისთვის', 'for simmering', 'ლობიო', 'Beans', false, false, 2),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'bay_leaf'), 2, 'piece', null, null, 'ლობიო', 'Beans', false, false, 3),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'salt'), 8, 'g', null, null, 'ლობიო', 'Beans', false, false, 4),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'vegetable_oil'), 30, 'ml', null, null, 'არომატები', 'Aromatics', false, false, 5),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'onion'), 200, 'g', 'წვრილად დაჭრილი', 'finely chopped', 'არომატები', 'Aromatics', false, true, 6),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'garlic'), 20, 'g', 'დაჭყლეტილი', 'crushed', 'არომატები', 'Aromatics', false, true, 7),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'walnuts'), 80, 'g', 'დაფხვნილი', 'finely ground', 'არომატები', 'Aromatics', false, true, 8),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'cilantro'), 30, 'g', 'წვრილად დაჭრილი', 'finely chopped', 'არომატები', 'Aromatics', false, true, 9),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'coriander_seed'), 4, 'g', 'დაფხვნილი', 'ground', 'არომატები', 'Aromatics', false, false, 10),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'fenugreek'), 3, 'g', 'დაფხვნილი უცხო სუნელი', 'ground blue fenugreek', 'არომატები', 'Aromatics', false, false, 11),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'black_pepper'), 2, 'g', null, null, 'არომატები', 'Aromatics', false, false, 12),
  ((select id from public.recipes where slug = 'lobio'), (select id from public.ingredients where slug = 'vinegar'), 15, 'ml', 'ღვინის ან ვაშლის ძმარი', 'wine or apple cider vinegar', 'დასრულება', 'To finish', false, false, 13);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'lobio'), 1, 'ლობიო ცივ წყალში 8–12 საათით, საუკეთესოდ ღამით, დაალბეთ. დილით ჩამოწურეთ და კარგად ჩამოიბანეთ.', 'Soak the beans in plenty of cold water for 8–12 hours, preferably overnight. Drain and rinse them well.', null, null),
  ((select id from public.recipes where slug = 'lobio'), 2, 'ლობიო ქვაბში მოათავსეთ, დაამატეთ 1,5 ლიტრი წყალი და დაფნის ფოთლები. აადუღეთ, აქაფებული წყალი მოხადეთ და დაბალ ცეცხლზე 60–75 წუთი ხარშეთ, სანამ ლობიო რბილი გახდება. მარილი ბოლო 10 წუთზე დაამატეთ.', 'Put the beans in a pot with the water and bay leaves. Bring to a boil, skim the foam and simmer gently for 60–75 minutes until tender, adding the salt in the last 10 minutes.', null, 3600),
  ((select id from public.recipes where slug = 'lobio'), 3, 'ხახვი მცენარეულ ზეთში საშუალო ცეცხლზე 5–6 წუთი შეწვით, სანამ ოქროსფერი და რბილი გახდება.', 'Sauté the onion in the vegetable oil over medium heat for 5–6 minutes until golden and soft.', null, 360),
  ((select id from public.recipes where slug = 'lobio'), 4, 'ნიგოზი, ნიორი, ქინძი, ქინძის თესლი, უცხო სუნელი და შავი პილპილი ნაღმებში ან ბლენდერში უხეშ პასტამდე დაფქვით. საჭიროებისას ცოტა ლობიოს ბულიონი დაუმატეთ.', 'Pound or blend the walnuts, garlic, cilantro, coriander seeds, blue fenugreek and black pepper into a coarse paste, loosening with a splash of bean broth if needed.', null, null),
  ((select id from public.recipes where slug = 'lobio'), 5, 'ლობიოს წყლის ნაწილი მოხადეთ და დაახლოებით ერთი ჭიქა დატოვეთ. ლობიოს ნაწილი დაჭყლიტეთ, დანარჩენი მთლიანად დატოვეთ. დაუმატეთ შემწვარი ხახვი და არომატული პასტა და დაბალ ცეცხლზე 10 წუთი ჩაშუშეთ.', 'Drain most of the bean liquid, keeping about a cup. Mash part of the beans and leave the rest whole. Stir in the onion and walnut paste and simmer gently for 10 minutes.', null, 600),
  ((select id from public.recipes where slug = 'lobio'), 6, 'ძმარი და ნახევარი ქინძი დაუმატეთ, გემო შეამოწმეთ და საჭიროებისამებრ მოაყარეთ მარილი. ცხლად, დარჩენილი ქინძით მორთული მიიტანეთ.', 'Stir in the vinegar and half of the cilantro, taste and adjust the salt. Serve hot, scattered with the remaining cilantro.', null, null);

-- Chakapuli (chakapuli) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('7d8f62e1-6cb7-3d75-2952-2deb0128a434', 'chakapuli', 'published', true, (select id from public.regions where slug = 'kakheti'), (select id from public.categories where slug = 'mains'), 'medium', 25, 90, 4, array['gluten_free']::text[], array['spring', 'summer']::text[], '/images/recipes/chakapuli.jpg', 'https://www.youtube.com/watch?v=tfLL4kC0SjE', 'ჩაქაფული — ვიდეორეცეპტი', 'Chakapuli Recipe: Georgian Lamb & Tarragon Stew with White Wine', 'No Frills Kitchen', 0, 0, 85, '2026-11-01T09:00:00.000Z', '2026-11-18T09:00:00.000Z', '2026-11-18T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'chakapuli');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'chakapuli');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'chakapuli');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'chakapuli'), 'ka', 'ჩაქაფული', 'ბალახებში, მწვანე ტყემალსა და თეთრ ღვინოში ნელა ჩაშუშული ცხვრის ხორცი.', 'ჩაქაფული კახური სამზარეულოს გამორჩეული კერძია. მისი გული სუფთა არომატებია: ტარხუნა, პიტნა, კამა და ოხრახუში, რომლებსაც მწვანე ტყემლის მჟავედი და ღვინო აბალანსებს. რეცეპტი სასწავლო მასალაა და არ არის ვერიფიცირებული.', array['ბალახების ნაწილი ბოლოს დაამატეთ, რომ ფერი და სუნი შეინარჩუნოს.', 'მწვანე ტყემალი ვერ იშოვეთ? სცადეთ მკვრივი, მკვეთრი ქლიავი ან ალუბალი და გემოვნებით დაამატეთ ლიმონის წვენი.', 'ცხვრის ნაცვლად საქონლის ხორციც გამოდგება — ჩაშუშვის დრო ოდნავ გაიზრდება.']::text[]),
  ((select id from public.recipes where slug = 'chakapuli'), 'en', 'Chakapuli', 'Lamb slow-simmered with a generous handful of fresh herbs, green sour plums and dry white wine.', 'Chakapuli is a signature dish of Kakhetian cooking. Its soul is the herb bundle — tarragon, mint, dill and parsley — balanced by tart green plums and white wine. This is a development recipe and has not been verified.', array['Add part of the herbs at the end to keep their colour and fragrance.', 'No green sour plums? Try firm, tart plums or sour cherries and brighten with lemon juice to taste.', 'Beef can stand in for lamb; give it a little extra simmering time.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'lamb'), 800, 'g', 'მხარის ან კისრის ნაჭრები', 'shoulder or neck, in large chunks', 'ქვაბში', 'In the pot', false, true, 1),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'onion'), 250, 'g', 'ნახევარ რგოლებად', 'cut into half-rings', 'ქვაბში', 'In the pot', false, false, 2),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'butter'), 30, 'g', null, null, 'ქვაბში', 'In the pot', false, false, 3),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'vegetable_oil'), 20, 'ml', null, null, 'ქვაბში', 'In the pot', false, false, 4),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'sour_plum'), 250, 'g', 'გულგაცლილი', 'pitted', 'ქვაბში', 'In the pot', false, true, 5),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'white_wine'), 200, 'ml', 'მშრალი', 'dry', 'ქვაბში', 'In the pot', false, true, 6),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'garlic'), 15, 'g', 'წვრილად დაჭრილი', 'finely chopped', 'ქვაბში', 'In the pot', false, false, 7),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'tarragon'), 60, 'g', 'უხეშად დაჭრილი', 'roughly chopped', 'ბალახები', 'Fresh herbs', false, true, 8),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'parsley'), 30, 'g', 'უხეშად დაჭრილი', 'roughly chopped', 'ბალახები', 'Fresh herbs', false, false, 9),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'mint'), 20, 'g', 'უხეშად დაჭრილი', 'roughly chopped', 'ბალახები', 'Fresh herbs', false, false, 10),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'dill'), 20, 'g', 'უხეშად დაჭრილი', 'roughly chopped', 'ბალახები', 'Fresh herbs', false, false, 11),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'salt'), 8, 'g', null, null, 'ქვაბში', 'In the pot', false, false, 12),
  ((select id from public.recipes where slug = 'chakapuli'), (select id from public.ingredients where slug = 'black_pepper'), 2, 'g', null, null, 'ქვაბში', 'In the pot', false, false, 13);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'chakapuli'), 1, 'ხორცი გარეცხეთ, ქაღალდით გაამშრალეთ და 4–5 სმ ზომის ნაჭრებად დაჭერით. ხახვი ნახევარ რგოლებად დაჭერით. ბალახები უხეშად დაჭერით და გვერდზე გადადეთ.', 'Rinse and pat the lamb dry, then cut it into 4–5 cm chunks. Slice the onion into half-rings. Roughly chop all the herbs and set them aside.', null, null),
  ((select id from public.recipes where slug = 'chakapuli'), 2, 'მძიმე ქვაბში კარაქი და ზეთი გააცხელეთ. ხორცი მაღალ ცეცხლზე 5–7 წუთი შეწვით, დროდადრო მოურიეთ, სანამ ზედაპირი ოდნავ შეყავისფურდება. ცეცხლი დაუწიეთ.', 'Heat the butter and oil in a heavy pot. Brown the lamb over high heat for 5–7 minutes, stirring occasionally, then reduce the heat.', null, 420),
  ((select id from public.recipes where slug = 'chakapuli'), 3, 'დაუმატეთ ხახვი და 5 წუთი შეწვით, სანამ დარბილდება. ჩაასხით ღვინო და ერთი-ორი წუთი აადუღეთ, რომ ალკოჰოლი ორთქლად გავიდეს.', 'Add the onion and cook for 5 minutes until softened. Pour in the wine and let it bubble for a minute or two to cook off the alcohol.', null, 300),
  ((select id from public.recipes where slug = 'chakapuli'), 4, 'დაამატეთ ტყემალი, ნიორი, მარილი, პილპილი და ბალახების ნახევარი. დაახურეთ და დაბალ ცეცხლზე 60–75 წუთი ჩაშუშეთ, სანამ ხორცი ძალიან რბილი გახდება. თუ ქვაბი შრება, ცოტა წყალი დაუმატეთ.', 'Add the plums, garlic, salt, pepper and half of the herbs. Cover and simmer gently for 60–75 minutes until the lamb is very tender, adding a splash of water if the pot dries out.', null, 3600),
  ((select id from public.recipes where slug = 'chakapuli'), 5, 'დარჩენილი ბალახები დაუმატეთ, სახურავი ოდნავ მოხადეთ და კიდევ 5 წუთი გააჩერეთ. გემო შეამოწმეთ და საჭიროებისამებრ შეასწორეთ.', 'Stir in the remaining herbs, leave the lid slightly ajar and cook for 5 more minutes. Taste and adjust the seasoning.', null, 300),
  ((select id from public.recipes where slug = 'chakapuli'), 6, 'ცხლად მიიტანეთ. კარგად მიდის მჭადთან ან ცხელ შოთთან ერთად.', 'Serve hot, with mchadi cornbread or fresh shoti bread alongside.', null, null);

-- Elarji (elarji) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('93a9fae6-98c1-db87-ca82-07f1e6fed7b6', 'elarji', 'published', true, (select id from public.regions where slug = 'samegrelo'), (select id from public.categories where slug = 'mains'), 'medium', 10, 30, 4, array['vegetarian', 'gluten_free']::text[], array['autumn', 'winter']::text[], '/images/recipes/elarji.jpg', 'https://www.youtube.com/watch?v=GjSD-3OjlFM', 'ელარჯი — ვიდეორეცეპტი', 'Georgian Elarji — Cornmeal and Cheese Dish', 'Shaksen', 0, 0, 80, '2026-11-08T09:00:00.000Z', '2026-11-24T09:00:00.000Z', '2026-11-24T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'elarji');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'elarji');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'elarji');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'elarji'), 'ka', 'ელარჯი', 'სამეგრელოს ნაზი სიმინდის ფაფა, რომელიც სულგუნთან ერთად გრეხვისას ელასტიურ და ბზინვარე მასად იქცევა.', 'ელარჯი სამეგრელოს სამზარეულოს ერთ-ერთი ვიზიტური ბარათია. სიმინდის ფქვილი წყალში იხარშება, შემდეგ კი დიდი რაოდენობით სულგუნი ემატება — შედეგი ნაზი, ელასტიური და დამაკმაყოფილებელია. ეს სასწავლო რეცეპტია.', array['სიმინდის ფქვილი წვიმასავით, ნელა ჩაყარეთ და გამუდმებით მოურიეთ, რომ გუნდები არ დარჩეს.', 'სულგუნი ბოლოს დაამატეთ და დიდხანს ნუ ადუღებთ — საკმარისია, რომ უბრალოდ გადნეს.', 'ელარჯი ცხლად ჯობია: რაც უფრო დიდხანს ცივდება, მით უფრო მკვრივდება.']::text[]),
  ((select id from public.recipes where slug = 'elarji'), 'en', 'Elarji', 'Samegrelo''s silky cornmeal porridge that turns glossy and stretchy as sulguni melts through it.', 'Elarji is a calling card of Samegrelo cooking. Cornmeal is cooked in water, then a generous amount of sulguni is worked in until the mixture becomes soft, elastic and deeply savoury. This is a development recipe.', array['Rain the cornmeal in slowly while stirring constantly so no lumps form.', 'Add the sulguni at the end and avoid boiling it for long; it only needs to melt.', 'Elarji is best hot off the stove: it firms up noticeably as it cools.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'elarji'), (select id from public.ingredients where slug = 'cornmeal'), 300, 'g', 'საშუალო ან წვრილი დაფქვის', 'medium or fine grind', null, null, false, true, 1),
  ((select id from public.recipes where slug = 'elarji'), (select id from public.ingredients where slug = 'water'), 900, 'ml', null, null, null, null, false, true, 2),
  ((select id from public.recipes where slug = 'elarji'), (select id from public.ingredients where slug = 'salt'), 6, 'g', null, null, null, null, false, false, 3),
  ((select id from public.recipes where slug = 'elarji'), (select id from public.ingredients where slug = 'sulguni'), 400, 'g', 'გახეხილი ან უხეშად დაჭყლეტილი', 'grated or coarsely crumbled', null, null, false, true, 4),
  ((select id from public.recipes where slug = 'elarji'), (select id from public.ingredients where slug = 'butter'), 30, 'g', 'მირთმევისას', 'for serving', null, null, true, false, 5);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'elarji'), 1, 'წყალს მარილი დაუმატეთ და მძიმე ქვაბში აადუღეთ.', 'Add the salt to the water and bring it to a boil in a heavy saucepan.', null, null),
  ((select id from public.recipes where slug = 'elarji'), 2, 'ცეცხლს დაუწიეთ. სიმინდის ფქვილი ნელ-ნელა, წვიმასავით ჩაყარეთ და გამუდმებით მოურიეთ, რომ გუნდები არ წარმოიქმნას.', 'Lower the heat. Rain the cornmeal in gradually, stirring constantly to prevent lumps.', null, null),
  ((select id from public.recipes where slug = 'elarji'), 3, '10–12 წუთი დაბალ ცეცხლზე ადუღეთ, ხშირად მოურიეთ და სანამ ფაფა შესქელდება და ქვაბის კედლებს დაშორდება.', 'Simmer gently for 10–12 minutes, stirring often, until the porridge thickens and pulls away from the sides of the pan.', null, 720),
  ((select id from public.recipes where slug = 'elarji'), 4, 'სულგუნი დაუმატეთ და 5–8 წუთი განუწყვეტლივ მოურიეთ, სანამ ყველი მთლიანად გადნება და მასა ელასტიური, გლუვი გახდება.', 'Add the sulguni and stir continuously for 5–8 minutes until it has fully melted and the mixture is smooth and elastic.', null, 420),
  ((select id from public.recipes where slug = 'elarji'), 5, 'ცეცხლიდან გადმოდგით, 2 წუთით დაისვენებინეთ და სურვილისამებრ კარაქით მორთული ცხლად მიიტანეთ.', 'Remove from the heat, let it rest for 2 minutes and serve hot, with a little butter on top if you like.', null, 120);

-- Gebzhalia (gebzhalia) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('e301e3d7-a159-0a56-c712-7d6ccb0b83e9', 'gebzhalia', 'published', true, (select id from public.regions where slug = 'samegrelo'), (select id from public.categories where slug = 'appetizers'), 'easy', 20, 10, 4, array['vegetarian', 'gluten_free']::text[], array['spring', 'summer']::text[], '/images/recipes/gebzhalia.jpg', null, null, null, null, 0, 0, 76, '2026-11-14T09:00:00.000Z', '2026-12-01T09:00:00.000Z', '2026-12-01T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'gebzhalia');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'gebzhalia');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'gebzhalia');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'gebzhalia'), 'ka', 'გებჟალია', 'მაწონში დამარინადებული სულგუნის რულეტები პიტნის, ნივრისა და ქინძის არომატული სოუსით.', 'გებჟალია სამეგრელოს ცივი კერძია: თხელ ნაჭრებად დაჭრილი სულგუნი მაწონის, ნივრისა და ბალახების მარინადში რბილდება, რულეტებად იკვრება და ცივად მიირთმევა. რეცეპტი სასწავლოა და არ არის პროფესიონალურად შემოწმებული.', array['სულგუნის ნაჭრები რამდენიმე წამით ცხელ, მაგრამ არაადუღებულ წყალში ჩააწესეთ, რომ მოქნილი გახდეს და ადვილად დაიხვიოთ.', 'მარინადს მინიმუმ 30 წუთი სჭირდება არომატების გასახსნელად; 2 საათი კიდევ უკეთესია.', 'მარილს ფრთხილად მოეკედლეთ — სულგუნი ხშირად უკვე მარილიანია.']::text[]),
  ((select id from public.recipes where slug = 'gebzhalia'), 'en', 'Gebzhalia', 'Sulguni rolls marinated in matsoni with mint, garlic and cilantro.', 'Gebzhalia is a cold dish from Samegrelo: thin slices of sulguni soften in a matsoni marinade with garlic and herbs, are rolled up and served chilled. This is a development recipe and has not been professionally tested.', array['Dip the sulguni slices in hot (not boiling) water for a few seconds so they become pliable and roll easily.', 'Give the marinade at least 30 minutes for the flavours to open up; 2 hours is even better.', 'Season with a light hand — sulguni is often already salty.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'gebzhalia'), (select id from public.ingredients where slug = 'sulguni'), 300, 'g', 'თხელ ნაჭრებად დაჭრილი', 'cut into thin planks', null, null, false, true, 1),
  ((select id from public.recipes where slug = 'gebzhalia'), (select id from public.ingredients where slug = 'matsoni'), 400, 'g', null, null, null, null, false, true, 2),
  ((select id from public.recipes where slug = 'gebzhalia'), (select id from public.ingredients where slug = 'garlic'), 10, 'g', 'გახეხილი', 'grated or crushed', null, null, false, false, 3),
  ((select id from public.recipes where slug = 'gebzhalia'), (select id from public.ingredients where slug = 'mint'), 20, 'g', 'ძალიან წვრილად დაჭრილი', 'very finely chopped', null, null, false, true, 4),
  ((select id from public.recipes where slug = 'gebzhalia'), (select id from public.ingredients where slug = 'cilantro'), 20, 'g', 'ძალიან წვრილად დაჭრილი', 'very finely chopped', null, null, false, false, 5),
  ((select id from public.recipes where slug = 'gebzhalia'), (select id from public.ingredients where slug = 'salt'), 4, 'g', 'გემოვნებით', 'to taste', null, null, false, false, 6);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'gebzhalia'), 1, 'სულგუნი თხელ, დაახლოებით 3–4 მმ სისქის ნაჭრებად დაჭერით.', 'Slice the sulguni into thin planks about 3–4 mm thick.', null, null),
  ((select id from public.recipes where slug = 'gebzhalia'), 2, 'ქვაბში წყალი გააცხელეთ, მაგრამ არ აადუღოთ. სულგუნის თითო ნაჭერი რამდენიმე წამით ჩააწესეთ, სანამ მოქნილი გახდება, შემდეგ ქაღალდზე გაამშრალეთ.', 'Heat water in a pan until hot but not boiling. Dip each slice for a few seconds until pliable, then drain on kitchen paper.', null, 180),
  ((select id from public.recipes where slug = 'gebzhalia'), 3, 'მაწონი, წვრილად დაჭრილი პიტნა და ქინძი, გახეხილი ნიორი და ცოტა მარილი აურიეთ.', 'Whisk the matsoni with the finely chopped mint and cilantro, grated garlic and a little salt.', null, null),
  ((select id from public.recipes where slug = 'gebzhalia'), 4, 'სულგუნის ნაჭრები რულეტებად დაახვიეთ და ღრმა ჭურჭელში ერთ რიგად მოათავსეთ.', 'Roll the cheese slices into neat rolls and arrange them in a single layer in a shallow dish.', null, null),
  ((select id from public.recipes where slug = 'gebzhalia'), 5, 'მარინადი რულეტებზე თანაბრად დაასხით, დააფარეთ და მაცივარში მინიმუმ 30 წუთი, იდეალურად 2 საათი, გააჩერეთ.', 'Pour the marinade evenly over the rolls, cover and refrigerate for at least 30 minutes, ideally 2 hours.', null, 1800),
  ((select id from public.recipes where slug = 'gebzhalia'), 6, 'მირთმევამდე ოთახის ტემპერატურაზე 10 წუთით გააჩერეთ და დარჩენილი ბალახებით მორთეთ.', 'Bring to room temperature for 10 minutes before serving and scatter with extra herbs.', null, 600);

-- Kubdari (kubdari) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('0f560c17-f0fb-7fae-73fa-ea75b5722f14', 'kubdari', 'published', true, (select id from public.regions where slug = 'svaneti'), (select id from public.categories where slug = 'breads'), 'hard', 100, 25, 4, '{}'::text[], array['autumn', 'winter']::text[], '/images/recipes/kubdari.jpg', 'https://www.youtube.com/watch?v=FDgoRu6pVjo', 'სვანური კუბდარი — ვიდეორეცეპტი', 'Svan meat pie Kubdari — video recipe (in Russian)', 'MILCAKES', 0, 0, 84, '2026-11-20T09:00:00.000Z', '2026-12-08T09:00:00.000Z', '2026-12-08T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'kubdari');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'kubdari');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'kubdari');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'kubdari'), 'ka', 'კუბდარი', 'სვანური ხორციანი ღვეზელი ცხარე სანელებლებიანი ღორისა და საქონლის გულსართით.', 'კუბდარი სვანეთის მთიანი სამზარეულოს კერძია. მკვრივი ცომის შიგნით ხორცის, ხახვისა და უცხო სუნელის არომატული გულსართი იმალება; ღვეზელს ცხლად, კარაქიანად მიირთმევენ. ეს არის სასწავლო ვერსია და არა ავტორიტეტული წყარო.', array['გულსართი ძალიან წვრილად დაჭერით — ასე ცომი თანაბრად იჭიმება და ღვეზელი ადვილად იჭრება.', 'გამოცხობამდე ზედაპირზე პატარა ნახვრეტები გააკეთეთ, რომ ორთქლმა თავი გაითავისუფლოს და ქერქი არ გასკდეს.', 'ღვეზელი ცხელი ჯობია: გაცივებისას ცომი მკვრივდება.']::text[]),
  ((select id from public.recipes where slug = 'kubdari'), 'en', 'Kubdari', 'Svaneti''s hearty meat pie, filled with boldly spiced pork and beef.', 'Kubdari belongs to the mountain kitchen of Svaneti. A firm dough encloses a well-spiced filling of pork, beef, onion and fenugreek; the pie is best eaten hot and brushed with butter. This is a development version, not an authoritative source.', array['Chop the filling very finely so the dough stretches evenly and the pie slices cleanly.', 'Prick the top before baking so steam can escape and the crust does not split.', 'The pie is at its best hot; the crust firms up considerably as it cools.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'flour'), 450, 'g', null, null, 'ცომი', 'Dough', false, true, 1),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'water'), 180, 'ml', 'თბილი', 'warm', 'ცომი', 'Dough', false, false, 2),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'milk'), 60, 'ml', 'თბილი', 'warm', 'ცომი', 'Dough', false, false, 3),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'yeast'), 5, 'g', 'მშრალი', 'instant dry', 'ცომი', 'Dough', false, false, 4),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'sugar'), 5, 'g', null, null, 'ცომი', 'Dough', false, false, 5),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'salt'), 10, 'g', '7 გრ ცომში, 3 გრ გულსართში', '7 g for the dough, 3 g for the filling', 'ცომი', 'Dough', false, false, 6),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'butter'), 50, 'g', '30 გრ ცომში, 20 გრ ზედაპირისთვის', '30 g for the dough, 20 g for brushing', 'ცომი', 'Dough', false, false, 7),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'pork'), 350, 'g', 'ძალიან წვრილად დაჭრილი', 'very finely chopped', 'გულსართი', 'Filling', false, true, 8),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'beef'), 250, 'g', 'ძალიან წვრილად დაჭრილი', 'very finely chopped', 'გულსართი', 'Filling', false, true, 9),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'onion'), 150, 'g', 'ძალიან წვრილად დაჭრილი', 'very finely chopped', 'გულსართი', 'Filling', false, true, 10),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'garlic'), 15, 'g', 'დაჭყლეტილი', 'crushed', 'გულსართი', 'Filling', false, false, 11),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'cilantro'), 20, 'g', 'წვრილად დაჭრილი', 'finely chopped', 'გულსართი', 'Filling', false, false, 12),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'fenugreek'), 5, 'g', 'დაფხვნილი უცხო სუნელი', 'ground blue fenugreek', 'გულსართი', 'Filling', false, true, 13),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'cumin'), 2, 'g', 'დაფხვნილი', 'ground', 'გულსართი', 'Filling', false, false, 14),
  ((select id from public.recipes where slug = 'kubdari'), (select id from public.ingredients where slug = 'black_pepper'), 3, 'g', 'ახლად დაფქვილი', 'freshly ground', 'გულსართი', 'Filling', false, false, 15);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'kubdari'), 1, 'საფუარი და შაქარი თბილ წყალსა და რძეში გახსენით. დაუმატეთ ფქვილი, მარილის უმეტესი ნაწილი და რბილი კარაქი. 8–10 წუთი მოზილეთ მკვრივ, მაგრამ ელასტიურ ცომამდე, დააფარეთ და 60–70 წუთი ამოყვანეთ.', 'Dissolve the yeast and sugar in the warm water and milk. Add the flour, most of the salt and the soft butter. Knead for 8–10 minutes to a firm but elastic dough, cover and prove for 60–70 minutes.', null, 3900),
  ((select id from public.recipes where slug = 'kubdari'), 2, 'გულსართისთვის ხორცი, ხახვი, ნიორი და ქინძი ძალიან წვრილად დაჭერით ან ხორცსაკეპ მანქანაში გაატარეთ. დაუმატეთ უცხო სუნელი, ძირა, პილპილი და დარჩენილი მარილი, კარგად აურიეთ.', 'For the filling, chop the meats, onion, garlic and cilantro very finely or mince them. Add the fenugreek, cumin, pepper and remaining salt and mix thoroughly.', null, null),
  ((select id from public.recipes where slug = 'kubdari'), 3, 'ცომი ოდნავ მოზილეთ და ფქვილმოყრილ ზედაპირზე დაახლოებით 32 სმ დიამეტრის მრგვლად გააბრტყელეთ.', 'Knock back the dough and roll it on a floured surface into a round about 32 cm across.', null, null),
  ((select id from public.recipes where slug = 'kubdari'), 4, 'ცენტრში მოათავსეთ გულსართი, კიდეები შემოკეცეთ და მჭიდროდ მოჭიმეთ. ფრთხილად გააბრტყელეთ 26–28 სმ დიამეტრის ღვეზელად და ზედაპირზე ჩანგლით პატარა ნახვრეტები გააკეთეთ.', 'Pile the filling in the centre, gather and pinch the edges closed, then gently flatten into a 26–28 cm pie. Prick the top with a fork.', null, null),
  ((select id from public.recipes where slug = 'kubdari'), 5, 'ღვეზელი გადაიტანეთ ცხობის ფირფიტაზე და 200°C-ზე 20–25 წუთი აცხვეთ, სანამ ქერქი ოქროსფერი და ხმაურიანი გახდება.', 'Transfer to a baking tray and bake at 200°C for 20–25 minutes until the crust is golden and crisp.', null, 1320),
  ((select id from public.recipes where slug = 'kubdari'), 6, 'ცხელ კუბდარს ზემოდან დარჩენილი კარაქი წაუსვით, 5 წუთით დაისვენებინეთ და დაჭრით მიიტანეთ.', 'Brush the hot pie with the remaining butter, let it rest for 5 minutes, then slice and serve.', null, 300);

-- Chikhirtma (chikhirtma) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('263c8085-d04b-e8c9-563a-9cf6b2fe8176', 'chikhirtma', 'published', true, (select id from public.regions where slug = 'kakheti'), (select id from public.categories where slug = 'soups'), 'medium', 20, 65, 4, '{}'::text[], array['autumn', 'winter']::text[], '/images/recipes/chikhirtma.jpg', 'https://www.youtube.com/watch?v=9M5D8Xs-qHU', 'ჩიხირთმა — ვიდეორეცეპტი', 'Chikhirtma Recipe: Georgian Chicken Soup', 'No Frills Kitchen', 0, 0, 78, '2026-11-27T09:00:00.000Z', '2026-12-14T09:00:00.000Z', '2026-12-14T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'chikhirtma');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'chikhirtma');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'chikhirtma');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'chikhirtma'), 'ka', 'ჩიხირთმა', 'ოქროსფერი ქათმის სუპი ნახარშზე, კვერცხითა და ძმრით შესქელებული, ახალი ბალახების ნოტებით.', 'ჩიხირთმა კახური სუპია: მდიდარი ქათმის ნახარში შემწვარი ხახვით, ცოტა ფქვილითა და კვერცხ-ძმრის ნაზავით სქელდება. მთავარია, კვერცხიანი ნაზავი ნელა ჩაასხათ და სუპი არ ადუღოთ, რომ აბრეშუმივით გლუვი დარჩეს. რეცეპტი სასწავლოა და არ არის ვერიფიცირებული.', array['კვერცხიანი ნაზავი ჯერ ცოტა ცხელ ბულიონით გაათბეთ, შემდეგ კი ნელა ჩაასხით ქვაბში, ცეცხლიდან გადმოდგმულზე.', 'ძმარი გემოვნებით დაამატეთ — მან უნდა დააბალანსოს კვერცხის სიმდიდრე, მაგრამ არ გადაფაროს ბულიონის არომატი.', 'თუ სუპი ოდნავ შესქელდა, ცოტა ცხელი ბულიონი ან წყალი დაუმატეთ.']::text[]),
  ((select id from public.recipes where slug = 'chikhirtma'), 'en', 'Chikhirtma', 'A golden chicken soup thickened with egg and brightened with vinegar and fresh herbs.', 'Chikhirtma is a Kakhetian soup: a rich chicken broth thickened with sautéed onion, a little flour and an egg-and-vinegar liaison. The trick is to add the egg slowly and never let the soup boil, so it stays silky rather than curdled. This is a development recipe and has not been verified.', array['Temper the egg mixture by whisking in a little hot broth first, then stir it into the pot off the heat.', 'Add the vinegar to taste; it should lift the richness of the egg without overwhelming the broth.', 'If the soup thickens too much on standing, loosen it with a splash of hot broth or water.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'chicken'), 700, 'g', 'ძვლიანი ნაჭრები', 'bone-in pieces', null, null, false, true, 1),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'water'), 2000, 'ml', null, null, null, null, false, false, 2),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'bay_leaf'), 1, 'piece', null, null, null, null, false, false, 3),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'onion'), 200, 'g', 'წვრილად დაჭრილი', 'finely chopped', null, null, false, true, 4),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'butter'), 40, 'g', null, null, null, null, false, false, 5),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'flour'), 25, 'g', null, null, null, null, false, false, 6),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'egg'), 2, 'piece', 'მხოლოდ გული', 'yolks only', null, null, false, true, 7),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'vinegar'), 15, 'ml', 'გემოვნებით', 'or to taste', null, null, false, false, 8),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'cilantro'), 20, 'g', 'წვრილად დაჭრილი', 'finely chopped', null, null, false, false, 9),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'marigold'), 2, 'g', 'გამხმარი ყვავილის ფურცლები, ფერისთვის', 'dried petals, for colour', null, null, true, false, 10),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'salt'), 8, 'g', null, null, null, null, false, false, 11),
  ((select id from public.recipes where slug = 'chikhirtma'), (select id from public.ingredients where slug = 'black_pepper'), 2, 'g', null, null, null, null, false, false, 12);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'chikhirtma'), 1, 'ქათამი გარეცხეთ და ქვაბში მოათავსეთ. დაამატეთ 2 ლიტრი ცივი წყალი და დაფნის ფოთოლი. აადუღეთ, აქაფებული წყალი მოხადეთ და დაბალ ცეცხლზე 45–60 წუთი ხარშეთ, სანამ ხორცი რბილი გახდება.', 'Rinse the chicken and place it in a pot with the cold water and bay leaf. Bring to a boil, skim the foam and simmer gently for 45–60 minutes until the meat is tender.', null, 3000),
  ((select id from public.recipes where slug = 'chikhirtma'), 2, 'ქათამი ამოიღეთ, ოდნავ გააგრილეთ და ხორცი ძვლისგან მოშალეთ. ბულიონი საწურით გაწურეთ.', 'Lift out the chicken, cool it slightly and remove the meat from the bones. Strain the broth through a sieve.', null, null),
  ((select id from public.recipes where slug = 'chikhirtma'), 3, 'სუფთა ქვაბში კარაქი გაადნეთ და წვრილად დაჭრილი ხახვი 6–8 წუთი, სანამ რბილი და ოქროსფერი გახდება, შეწვით. ფქვილი დაუმატეთ და 1 წუთი მოურიეთ.', 'Melt the butter in a clean pot and cook the onion for 6–8 minutes until soft and golden. Stir in the flour and cook for 1 minute.', null, 420),
  ((select id from public.recipes where slug = 'chikhirtma'), 4, 'ნაზად ჩაასხით ცხელი ბულიონი, გამუდმებით მოურიეთ და 10 წუთი დაბალ ცეცხლზე ადუღეთ.', 'Gradually whisk in the hot broth and simmer gently for 10 minutes.', null, 600),
  ((select id from public.recipes where slug = 'chikhirtma'), 5, 'კვერცხის გულები, ძმარი და ერთი კოვზი ცხელი ბულიონი ერთად ათქვიფეთ. ქვაბი ცეცხლიდან გადმოდგით, ნაზავი ნელა ჩაასხით და გამუდმებით მოურიეთ, სანამ სუპი ოდნავ შესქელდება.', 'Whisk the egg yolks with the vinegar and a ladle of hot broth. Take the pot off the heat, stir the mixture in slowly and keep stirring until the soup thickens slightly.', null, null),
  ((select id from public.recipes where slug = 'chikhirtma'), 6, 'ქათმის ხორცი, ქინძი და ზაფრანა დაუმატეთ, მარილი და პილპილი გემოვნებით მოაყარეთ და ცხლად მიიტანეთ.', 'Return the chicken, add the cilantro and marigold, season with salt and pepper and serve hot.', null, null);

-- Churchkhela (churchkhela) — sample recipe, not verified
insert into public.recipes (id, slug, status, is_sample, region_id, category_id, difficulty, prep_minutes, cook_minutes, base_servings, dietary, seasonal, image_url, video_url, video_title_ka, video_title_en, video_credit, rating_avg, rating_count, popularity, created_at, updated_at, published_at) values
  ('7cfef712-194d-8e94-9422-e3c3ff7422ed', 'churchkhela', 'published', true, (select id from public.regions where slug = 'kakheti'), (select id from public.categories where slug = 'desserts'), 'medium', 40, 20, 8, array['vegan', 'dairy_free']::text[], array['autumn', 'winter']::text[], '/images/recipes/churchkhela.jpg', 'https://www.youtube.com/watch?v=nOAKU0KPBhI', 'ჩურჩხელა — ვიდეორეცეპტი', 'Churchkhela Recipe: Grape & Walnut Georgian Candy', 'No Frills Kitchen', 0, 0, 90, '2026-12-02T09:00:00.000Z', '2026-12-21T09:00:00.000Z', '2026-12-21T09:00:00.000Z')
on conflict (slug) do update set
  status = excluded.status,
  is_sample = excluded.is_sample,
  region_id = excluded.region_id,
  category_id = excluded.category_id,
  difficulty = excluded.difficulty,
  prep_minutes = excluded.prep_minutes,
  cook_minutes = excluded.cook_minutes,
  base_servings = excluded.base_servings,
  dietary = excluded.dietary,
  seasonal = excluded.seasonal,
  image_url = excluded.image_url,
  video_url = excluded.video_url,
  video_title_ka = excluded.video_title_ka,
  video_title_en = excluded.video_title_en,
  video_credit = excluded.video_credit,
  popularity = excluded.popularity,
  updated_at = excluded.updated_at,
  published_at = excluded.published_at;
delete from public.recipe_translations where recipe_id = (select id from public.recipes where slug = 'churchkhela');
delete from public.recipe_ingredients where recipe_id = (select id from public.recipes where slug = 'churchkhela');
delete from public.recipe_steps where recipe_id = (select id from public.recipes where slug = 'churchkhela');
insert into public.recipe_translations (recipe_id, locale, title, summary, intro, tips) values
  ((select id from public.recipes where slug = 'churchkhela'), 'ka', 'ჩურჩხელა', 'ნიგოზის მძივები ყურძნის ბადაგის სქელ საფარში — ტკბილი, ნოყიერი და ხანგრძლივი შენახვის უნარის მქონე.', 'ჩურჩხელა ყურძნის ბადაგსა და ნიგოზს აერთიანებს. ნიგვზის მძივები რამდენჯერმე ამოავლება ბადაგის სქელ ნაზავში, შემდეგ კი ჩრდილში რამდენიმე დღე შრება. ეს არის სახლის პირობებში მომზადების გამარტივებული, სასწავლო ვერსია.', array['თითო ძაფზე 8–10 ნიგოზის ნახევარი მოაცვით — მეტისას ბადაგი თანაბრად ვერ დაფარავს.', 'საფარი კოვზიდან ნელა უნდა ჩამოიღვაროს: ძალიან თხელი ბადაგი არ ჩამოყალიბდება, ძალიან სქელი კი ვერ გაშრება.', 'გაშრობისას ჩრდილოვან, კარგად ვენტილირებად ადგილას ჩამოკიდეთ — მზეზე ქერქი ზედაპირულად გაშრება, შიგნიდან კი ნოტიო დარჩება. გაშრობის დრო (4–5 დღე) არ შედის მომზადების დროში.']::text[]),
  ((select id from public.recipes where slug = 'churchkhela'), 'en', 'Churchkhela', 'Walnut strands dipped in a thick grape-must coating — sweet, nourishing and made to keep.', 'Churchkhela pairs walnuts with grape must. The walnut strands are dipped several times in a thick must-and-flour coating, then dried in the shade for several days. This is a simplified home version created for development.', array['Thread 8–10 walnut halves per string; with more, the coating will not cover them evenly.', 'The coating should drip slowly from the spoon: too thin and it will not set, too thick and it will not dry.', 'Dry them in a shaded, well-ventilated place — direct sun hardens the crust while leaving the inside soft. The 4–5 day drying time is not included in the timings.']::text[]);
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity, unit, note_ka, note_en, group_ka, group_en, is_optional, is_key, position) values
  ((select id from public.recipes where slug = 'churchkhela'), (select id from public.ingredients where slug = 'walnuts'), 400, 'g', 'ნახევრები', 'halves', null, null, false, true, 1),
  ((select id from public.recipes where slug = 'churchkhela'), (select id from public.ingredients where slug = 'grape_juice'), 1000, 'ml', 'ბადაგი ან უშაქრო ყურძნის წვენი', 'badagi or unsweetened grape juice', null, null, false, true, 2),
  ((select id from public.recipes where slug = 'churchkhela'), (select id from public.ingredients where slug = 'flour'), 120, 'g', 'გაცრილი', 'sifted', null, null, false, true, 3),
  ((select id from public.recipes where slug = 'churchkhela'), (select id from public.ingredients where slug = 'sugar'), 30, 'g', 'მხოლოდ თუ წვენი ტკბილი არ არის', 'only if the juice is not sweet enough', null, null, true, false, 4);
insert into public.recipe_steps (recipe_id, position, text_ka, text_en, image_url, timer_seconds) values
  ((select id from public.recipes where slug = 'churchkhela'), 1, 'თხელი, მაგარი ბამბის ძაფები მოამზადეთ (თითო დაახლოებით 30 სმ). ნიგოზის ნახევრები ძაფზე მჭიდროდ, ერთმანეთთან ახლოს მოაცვით, ერთ ბოლოზე მარყუჟი დატოვეთ.', 'Prepare thin, strong cotton thread (about 30 cm each). Thread the walnut halves tightly together, leaving a loop at one end.', null, null),
  ((select id from public.recipes where slug = 'churchkhela'), 2, 'ნიგოზიანი ძაფები მშრალ ტაფაზე, საშუალო ცეცხლზე 2–3 წუთი გააცხელეთ, რომ ოდნავ არომატული გახდეს, შემდეგ გააგრილეთ.', 'Toast the walnut strands in a dry pan over medium heat for 2–3 minutes, then set aside to cool.', null, 180),
  ((select id from public.recipes where slug = 'churchkhela'), 3, 'ბადაგი ქვაბში ჩაასხით და ნელა აადუღეთ. თუ ბადაგი ძალიან თხელია, 10–15 წუთი შეახარშეთ, რომ ოდნავ შესქელდეს; გემოვნებისამებრ დაუმატეთ შაქარი.', 'Pour the grape must into a saucepan and bring it to a gentle simmer. If it is thin, reduce for 10–15 minutes until slightly syrupy; add sugar to taste if needed.', null, 900),
  ((select id from public.recipes where slug = 'churchkhela'), 4, 'ცეცხლს დაუწიეთ. ფქვილი ნელ-ნელა ჩაყარეთ და გამუდმებით მოურიეთ, რომ გუნდები არ დარჩეს. 5–7 წუთი ნაზად ადუღეთ, სანამ ნაზავი ბლინის ცომივით შესქელდება.', 'Lower the heat. Whisk in the flour gradually until smooth and simmer gently for 5–7 minutes until the mixture coats the back of a spoon like thick batter.', null, 420),
  ((select id from public.recipes where slug = 'churchkhela'), 5, 'ქვაბი ცეცხლიდან გადმოდგით და ოდნავ გააგრილეთ. თითოეული ნიგოზის ძაფი ნაზავში ჩაუშვით, რომ კარგად დაიფაროს, ამოიღეთ და ზედმეტი 2–3 წამი ჩამოიწუროს.', 'Take the pan off the heat and let it cool slightly. Dip each walnut strand until fully coated, lift and let the excess drip back for 2–3 seconds.', null, null),
  ((select id from public.recipes where slug = 'churchkhela'), 6, 'ძაფები ჩამოსაკიდებელ ძელზე ჩამოკიდეთ. ქერქის გაშრომის შემდეგ (დაახლოებით 30–40 წუთი) ამოვლება კიდევ ორჯერ გაიმეორეთ, ყოველ ჯერზე ნაზავი ოდნავ გაათბეთ.', 'Hang the strands on a rail. Once the coating has set (about 30–40 minutes), repeat the dipping twice more, gently rewarming the must each time.', null, 2400),
  ((select id from public.recipes where slug = 'churchkhela'), 7, 'ჩურჩხელა ჩრდილოვან, მშრალ და გამავალჰაერიან ადგილას 4–5 დღე გააშრეთ, სანამ ქერქი მკვრივი გახდება. ჰაერგაუმტარ ჭურჭელში შეინახეთ.', 'Dry the churchkhela in a shaded, dry, airy place for 4–5 days until the coating is firm. Store in an airtight container.', null, null);

commit;
