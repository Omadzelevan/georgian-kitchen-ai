import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { Controller, useFieldArray, useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Plus,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  Category,
  DietaryTag,
  Difficulty,
  Ingredient,
  IngredientCategory,
  Recipe as RecipeType,
  RecipeIngredient,
  RecipeStep,
  RecipeVideo,
  Region,
  Season,
  Unit,
} from '@/types';
import {
  addIngredient,
  getRecipeById,
  isSlugTaken,
  listCategories,
  listIngredients,
  listRegions,
  saveRecipe,
} from '@/lib/api/catalog';
import { uploadRecipeImage } from '@/lib/api/media';
import { isEmbeddableVideoUrl, parseVideoUrl } from '@/lib/video';
import { describeError } from '@/lib/errors';
import {
  ingredientCategories,
  MEDIA_IMAGE_MAX_BYTES,
  MEDIA_IMAGE_TYPES,
  newIngredientSchema,
  publishProblems,
  recipeFormSchema,
  type NewIngredientValues,
  type RecipeFormValues,
} from '@/lib/schemas';
import { slugify } from '@/lib/utils';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useToast } from '@/context/ToastContext';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Form';
import { ErrorState, PageLoader, SmartImage } from '@/components/ui/Feedback';
import { Modal } from '@/components/ui/Modal';

type SubmitIntent = 'draft' | 'publish';

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];
const DIETARY: DietaryTag[] = ['vegetarian', 'vegan', 'gluten_free', 'dairy_free'];
const SEASONS: Season[] = ['winter', 'spring', 'summer', 'autumn'];
const UNITS: Unit[] = ['g', 'kg', 'ml', 'l', 'piece', 'clove', 'tbsp', 'tsp', 'pinch', 'bunch', 'sprig', 'cup', 'to_taste'];

function blankIngredient() {
  return { ingredientSlug: '', quantity: 1, unit: 'g' as Unit, groupKa: '', groupEn: '', noteKa: '', noteEn: '', optional: false, key: false };
}

function blankStep() {
  return { textKa: '', textEn: '', imageUrl: '', timerMinutes: '' };
}

const EMPTY_VALUES: RecipeFormValues = {
  slug: '',
  regionSlug: '',
  categorySlug: '',
  difficulty: 'easy',
  prepMinutes: 15,
  cookMinutes: 30,
  baseServings: 4,
  dietary: [],
  seasonal: [],
  isSample: true,
  imageUrl: '',
  videoUrl: '',
  videoTitleKa: '',
  videoTitleEn: '',
  videoCredit: '',
  titleKa: '',
  titleEn: '',
  summaryKa: '',
  summaryEn: '',
  introKa: '',
  introEn: '',
  tipsKa: '',
  tipsEn: '',
  ingredients: [blankIngredient()],
  steps: [blankStep()],
};

function recipeToFormValues(recipe: RecipeType): RecipeFormValues {
  return {
    slug: recipe.slug,
    regionSlug: recipe.regionSlug,
    categorySlug: recipe.categorySlug,
    difficulty: recipe.difficulty,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    baseServings: recipe.baseServings,
    dietary: [...recipe.dietary],
    seasonal: [...recipe.seasonal],
    isSample: recipe.isSample,
    imageUrl: recipe.images.main ?? '',
    videoUrl: recipe.video?.url ?? '',
    videoTitleKa: recipe.video?.title.ka ?? '',
    videoTitleEn: recipe.video?.title.en ?? '',
    videoCredit: recipe.video?.credit ?? '',
    titleKa: recipe.title.ka,
    titleEn: recipe.title.en,
    summaryKa: recipe.summary.ka,
    summaryEn: recipe.summary.en,
    introKa: recipe.intro.ka,
    introEn: recipe.intro.en,
    tipsKa: recipe.tips.map((tip) => tip.ka).join('\n'),
    tipsEn: recipe.tips.map((tip) => tip.en).join('\n'),
    ingredients: recipe.ingredients.map((item) => ({
      ingredientSlug: item.ingredientSlug,
      quantity: item.quantity,
      unit: item.unit,
      groupKa: item.group?.ka ?? '',
      groupEn: item.group?.en ?? '',
      noteKa: item.note?.ka ?? '',
      noteEn: item.note?.en ?? '',
      optional: Boolean(item.optional),
      key: Boolean(item.key),
    })),
    steps: recipe.steps.map((step) => ({
      textKa: step.text.ka,
      textEn: step.text.en,
      imageUrl: step.imageUrl ?? '',
      timerMinutes: step.timerSeconds ? String(Math.round(step.timerSeconds / 60)) : '',
    })),
  };
}

function newUuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === 'x' ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
}

/* -------------------------------------------------------------------------- */
/*  New ingredient dialog                                                     */
/* -------------------------------------------------------------------------- */

interface NewIngredientModalProps {
  open: boolean;
  onClose: () => void;
  existingSlugs: string[];
  onCreated: (ingredient: Ingredient) => void;
}

function NewIngredientModal({ open, onClose, existingSlugs, onCreated }: NewIngredientModalProps) {
  const { t } = useLocale();
  const toast = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<NewIngredientValues>({
    resolver: zodResolver(newIngredientSchema),
    defaultValues: { nameKa: '', nameEn: '', category: 'other', aliases: '' },
  });

  useEffect(() => {
    if (open) {
      reset({ nameKa: '', nameEn: '', category: 'other', aliases: '' });
      setFormError(null);
    }
  }, [open, reset]);

  const errorText = (message?: string) => (message ? (message.includes('.') ? t(message) : t(`validation.${message}`)) : undefined);

  const onSubmit = async (values: NewIngredientValues) => {
    setFormError(null);
    const base = slugify(values.nameEn) || slugify(values.nameKa) || `ingredient-${Date.now().toString(36)}`;
    let slug = base;
    let suffix = 2;
    while (existingSlugs.includes(slug)) {
      slug = `${base}-${suffix}`;
      suffix += 1;
    }
    try {
      const created = await addIngredient({
        slug,
        nameKa: values.nameKa.trim(),
        nameEn: values.nameEn.trim(),
        category: values.category as IngredientCategory,
        aliases: (values.aliases ?? '')
          .split(',')
          .map((alias) => alias.trim())
          .filter(Boolean),
      });
      onCreated(created);
      toast.success(t('admin.newIngredientCreated'));
      onClose();
    } catch (err) {
      setFormError(describeError(t, err));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('admin.newIngredientTitle')} size="md">
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="space-y-4" noValidate>
        {formError ? (
          <p role="alert" className="rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3 text-[13.5px] font-medium text-burgundy-deep">
            {formError}
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('admin.newIngredientKa')} htmlFor="new-ing-ka" error={errorText(errors.nameKa?.message)} required>
            <Input id="new-ing-ka" invalid={Boolean(errors.nameKa)} {...register('nameKa')} />
          </Field>
          <Field label={t('admin.newIngredientEn')} htmlFor="new-ing-en" error={errorText(errors.nameEn?.message)} required>
            <Input id="new-ing-en" invalid={Boolean(errors.nameEn)} {...register('nameEn')} />
          </Field>
        </div>
        <Field label={t('admin.newIngredientCategory')} htmlFor="new-ing-category" error={errorText(errors.category?.message)}>
          <Controller
            control={control}
            name="category"
            render={({ field }) => (
              <Select id="new-ing-category" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.category)}>
                {ingredientCategories.map((category) => (
                  <option key={category} value={category}>
                    {t(`admin.ingredientCategories.${category}`)}
                  </option>
                ))}
              </Select>
            )}
          />
        </Field>
        <Field label={t('admin.newIngredientAliases')} htmlFor="new-ing-aliases" error={errorText(errors.aliases?.message)}>
          <Input id="new-ing-aliases" invalid={Boolean(errors.aliases)} {...register('aliases')} />
        </Field>
        <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
          <Button variant="ghost" onClick={onClose} type="button">
            {t('common.cancel')}
          </Button>
          <Button type="submit" loading={isSubmitting}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('admin.newIngredientCreate')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */
/*  Editor page                                                               */
/* -------------------------------------------------------------------------- */

export default function AdminRecipeEditorPage() {
  const { t, L } = useLocale();
  const toast = useToast();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [regions, setRegions] = useState<Region[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [existing, setExisting] = useState<RecipeType | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [loadError, setLoadError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [savingIntent, setSavingIntent] = useState<SubmitIntent | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [newIngredientIndex, setNewIngredientIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useSeo({ title: isEdit ? t('admin.editRecipeTitle') : t('admin.newRecipeTitle'), noindex: true });

  const resolver = useMemo(() => zodResolver(recipeFormSchema) as unknown as Resolver<RecipeFormValues>, []);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<RecipeFormValues>({
    resolver,
    defaultValues: EMPTY_VALUES,
  });

  const ingredientArray = useFieldArray({ control, name: 'ingredients' });
  const stepArray = useFieldArray({ control, name: 'steps' });

  useEffect(() => {
    let active = true;
    setLoadState('loading');
    setLoadError(null);
    (async () => {
      const [regionList, categoryList, ingredientList] = await Promise.all([listRegions(), listCategories(), listIngredients()]);
      let recipe: RecipeType | null = null;
      if (id) {
        recipe = await getRecipeById(id);
        if (!recipe) {
          if (active) setLoadState('missing');
          return;
        }
      }
      if (!active) return;
      setRegions(regionList);
      setCategories(categoryList);
      setIngredients(ingredientList);
      setExisting(recipe);
      reset(recipe ? recipeToFormValues(recipe) : EMPTY_VALUES);
      setProblems([]);
      setFormError(null);
      setLoadState('ready');
    })().catch((err: unknown) => {
      if (!active) return;
      setLoadError(err);
      setLoadState('error');
    });
    return () => {
      active = false;
    };
  }, [id, reset, reloadKey]);

  const imageUrlValue = watch('imageUrl');
  const videoUrlValue = watch('videoUrl');
  const videoParsed = videoUrlValue && videoUrlValue.trim() ? parseVideoUrl(videoUrlValue) : null;

  const errorText = (message?: string) => (message ? (message.includes('.') ? t(message) : t(`validation.${message}`)) : undefined);
  const slugifyFromTitle = (source: 'titleKa' | 'titleEn') => {
    const sourceValue = watch(source);
    if (!watch('slug').trim()) {
      const generated = slugify(sourceValue ?? '');
      if (generated) setValue('slug', generated, { shouldValidate: true, shouldDirty: true });
    }
  };

  const handleImageFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!MEDIA_IMAGE_TYPES.includes(file.type as (typeof MEDIA_IMAGE_TYPES)[number])) {
      setMediaError(t('errors.imageInvalid'));
      return;
    }
    if (file.size > MEDIA_IMAGE_MAX_BYTES) {
      setMediaError(t('admin.uploadTooLarge'));
      return;
    }
    setMediaError(null);
    setUploading(true);
    try {
      const url = await uploadRecipeImage(file);
      setValue('imageUrl', url, { shouldDirty: true, shouldValidate: true });
      toast.success(t('admin.uploadSuccess'));
    } catch (err) {
      setMediaError(describeError(t, err));
    } finally {
      setUploading(false);
    }
  };

  const addIngredientRow = () => ingredientArray.append(blankIngredient());
  const addStepRow = () => stepArray.append(blankStep());

  const moveIngredient = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= ingredientArray.fields.length) return;
    ingredientArray.move(index, target);
  };

  const moveStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= stepArray.fields.length) return;
    stepArray.move(index, target);
  };

  const handleIngredientCreated = (created: Ingredient) => {
    setIngredients((current) => (current.some((item) => item.slug === created.slug) ? current : [...current, created]));
    if (newIngredientIndex !== null && newIngredientIndex < ingredientArray.fields.length) {
      setValue(`ingredients.${newIngredientIndex}.ingredientSlug`, created.slug, { shouldValidate: true, shouldDirty: true });
    }
  };

  const submitForm = (intent: SubmitIntent) => {
    setSavingIntent(intent);
    void handleSubmit(
      async (values) => {
        setFormError(null);
        setProblems([]);
        const parsed = recipeFormSchema.safeParse(values);
        if (!parsed.success) {
          setFormError(t('errors.validation'));
          setSavingIntent(null);
          return;
        }
        const data = parsed.data;

        if (intent === 'publish') {
          const found = publishProblems(data, t);
          if (found.length > 0) {
            setProblems(found);
            setFormError(t('errors.publishInvalid'));
            setSavingIntent(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
          }
        }

        const videoInput = data.videoUrl.trim();
        if (videoInput && !isEmbeddableVideoUrl(videoInput)) {
          setError('videoUrl', { type: 'manual', message: 'admin.validate.videoUrl' });
          setFormError(t('admin.validate.videoUrl'));
          setSavingIntent(null);
          return;
        }

        try {
          const taken = await isSlugTaken(data.slug, existing?.id);
          if (taken) {
            setError('slug', { type: 'manual', message: 'admin.validate.slugTaken' });
            setFormError(t('admin.validate.slugTaken'));
            setSavingIntent(null);
            return;
          }
        } catch (err) {
          setFormError(describeError(t, err));
          setSavingIntent(null);
          return;
        }

        const status = intent === 'publish' ? 'published' : existing?.status === 'published' ? 'published' : 'draft';
        const parsedVideo = videoInput ? parseVideoUrl(videoInput) : null;
        const titleKa = data.titleKa.trim();
        const titleEn = data.titleEn.trim();

        const kaLines = data.tipsKa.split(/\r?\n/).map((line) => line.trim());
        const enLines = data.tipsEn.split(/\r?\n/).map((line) => line.trim());
        const tipsLength = Math.max(kaLines.length, enLines.length);
        const tips = Array.from({ length: tipsLength }, (_, index) => ({
          ka: kaLines[index] ?? '',
          en: enLines[index] ?? '',
        })).filter((tip) => tip.ka || tip.en);

        const mappedIngredients: RecipeIngredient[] = data.ingredients.map((item) => {
          const entry: RecipeIngredient = {
            ingredientSlug: item.ingredientSlug,
            quantity: Number(item.quantity) || 0,
            unit: item.unit,
          };
          if (item.groupKa.trim() || item.groupEn.trim()) {
            entry.group = { ka: item.groupKa.trim(), en: item.groupEn.trim() };
          }
          if (item.noteKa.trim() || item.noteEn.trim()) {
            entry.note = { ka: item.noteKa.trim(), en: item.noteEn.trim() };
          }
          if (item.optional) entry.optional = true;
          if (item.key) entry.key = true;
          return entry;
        });

        const mappedSteps: RecipeStep[] = data.steps.map((step, index) => {
          const entry: RecipeStep = {
            order: index + 1,
            text: { ka: step.textKa.trim(), en: step.textEn.trim() },
          };
          if (step.imageUrl.trim()) entry.imageUrl = step.imageUrl.trim();
          const timer = Number(step.timerMinutes);
          if (step.timerMinutes && !Number.isNaN(timer) && timer > 0) entry.timerSeconds = Math.round(timer * 60);
          return entry;
        });

        const video: RecipeVideo | null = parsedVideo
          ? {
              url: parsedVideo.url,
              title: {
                ka: data.videoTitleKa.trim() || titleKa,
                en: data.videoTitleEn.trim() || titleEn,
              },
              credit: data.videoCredit.trim() || undefined,
            }
          : null;

        const now = new Date().toISOString();
        const input: RecipeType = {
          id: existing?.id ?? newUuid(),
          slug: data.slug,
          status,
          isSample: data.isSample,
          regionSlug: data.regionSlug,
          categorySlug: data.categorySlug,
          difficulty: data.difficulty,
          prepMinutes: Number(data.prepMinutes),
          cookMinutes: Number(data.cookMinutes),
          baseServings: Number(data.baseServings),
          dietary: data.dietary,
          seasonal: data.seasonal,
          title: { ka: titleKa, en: titleEn },
          summary: { ka: data.summaryKa.trim(), en: data.summaryEn.trim() },
          intro: { ka: data.introKa.trim(), en: data.introEn.trim() },
          tips,
          images: { main: data.imageUrl.trim() || undefined },
          video,
          ingredients: mappedIngredients,
          steps: mappedSteps,
          ratingAvg: existing?.ratingAvg ?? 0,
          ratingCount: existing?.ratingCount ?? 0,
          popularity: existing?.popularity ?? 0,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
          publishedAt: status === 'published' ? existing?.publishedAt ?? null : existing?.publishedAt ?? null,
        };

        try {
          await saveRecipe(input, { isNew: !existing });
          toast.success(status === 'published' ? t('admin.savedPublished') : t('admin.savedDraft'));
          navigate('/admin/recipes');
        } catch (err) {
          setFormError(describeError(t, err));
        } finally {
          setSavingIntent(null);
        }
      },
      () => {
        setFormError(t('errors.validation'));
        setSavingIntent(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    )();
  };

  /* ------------------------------- render gates ------------------------------ */

  if (loadState === 'loading') return <PageLoader label={t('common.loading')} />;

  if (loadState === 'error') {
    return <ErrorState message={describeError(t, loadError)} onRetry={() => setReloadKey((key) => key + 1)} />;
  }

  if (loadState === 'missing') {
    return (
      <div className="rounded-sm border border-line bg-paper px-6 py-12 text-center">
        <h2 className="text-[28px] leading-tight">{t('errors.recipeNotFound')}</h2>
        <ButtonLink to="/admin/recipes" variant="outline" size="sm" className="mt-6">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('admin.backToRecipes')}
        </ButtonLink>
      </div>
    );
  }

  const existingSlugs = ingredients.map((item) => item.slug);
  const isPublished = existing?.status === 'published';
  const busy = savingIntent !== null;
  const ingredientsError = errorText(errors.ingredients?.message ?? errors.ingredients?.root?.message);
  const stepsError = errorText(errors.steps?.message ?? errors.steps?.root?.message);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/admin/recipes"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-muted transition-colors hover:text-burgundy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {t('admin.backToRecipes')}
          </Link>
          <h2 className="mt-2.5 text-[30px] leading-tight sm:text-[34px]">
            {isEdit ? t('admin.editRecipeTitle') : t('admin.newRecipeTitle')}
          </h2>
          <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-muted">{t('admin.editorSubtitle')}</p>
        </div>
        {existing ? (
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={isPublished ? 'olive' : existing.status === 'archived' ? 'neutral' : 'gold'}>
              {isPublished ? t('admin.statusPublished') : existing.status === 'archived' ? t('admin.statusArchived') : t('admin.statusDraft')}
            </Badge>
            <span className="font-mono text-[12px] text-ink-muted">/{existing.slug}</span>
          </div>
        ) : null}
      </div>

      {/* Top-level errors */}
      <div className="mt-6 space-y-3" aria-live="polite">
        {formError ? (
          <p role="alert" className="rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3 text-[13.5px] font-medium text-burgundy-deep">
            {formError}
          </p>
        ) : null}
        {problems.length > 0 ? (
          <div className="rounded-sm border border-burgundy/30 bg-burgundy-tint/70 px-4 py-4 sm:px-5">
            <p className="text-[13.5px] font-semibold text-burgundy-deep">{t('admin.publishValidationTitle')}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] leading-relaxed text-burgundy-deep">
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy) submitForm('publish');
        }}
        noValidate
        className="mt-6 space-y-6"
      >
        {/* ------------------------------- Basics ------------------------------- */}
        <section className="rounded-sm border border-line bg-paper" aria-labelledby="editor-basics">
          <div className="border-b border-line px-5 py-4 sm:px-7">
            <h3 id="editor-basics" className="font-display text-[24px] font-semibold leading-none">
              {t('admin.sectionBasics')}
            </h3>
          </div>
          <div className="grid gap-5 px-5 py-6 sm:grid-cols-2 sm:px-7 lg:grid-cols-3">
            <Field
              label={t('admin.fieldSlug')}
              htmlFor="recipe-slug"
              error={errorText(errors.slug?.message)}
              hint={t('admin.fieldSlugHint')}
              required
              className="sm:col-span-2 lg:col-span-1"
            >
              <Input
                id="recipe-slug"
                invalid={Boolean(errors.slug)}
                placeholder="megrelian-satsivi"
                autoComplete="off"
                spellCheck={false}
                {...register('slug')}
              />
            </Field>
            <Field label={t('admin.fieldRegion')} htmlFor="recipe-region" error={errorText(errors.regionSlug?.message)} required>
              <Controller
                control={control}
                name="regionSlug"
                render={({ field }) => (
                  <Select id="recipe-region" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.regionSlug)}>
                    <option value="">{t('validation.select')}</option>
                    {regions.map((region) => (
                      <option key={region.slug} value={region.slug}>
                        {L(region.name)}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
            <Field label={t('admin.fieldCategory')} htmlFor="recipe-category" error={errorText(errors.categorySlug?.message)} required>
              <Controller
                control={control}
                name="categorySlug"
                render={({ field }) => (
                  <Select id="recipe-category" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={Boolean(errors.categorySlug)}>
                    <option value="">{t('validation.select')}</option>
                    {categories.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {L(category.name)}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
            <Field label={t('admin.fieldDifficulty')} htmlFor="recipe-difficulty" error={errorText(errors.difficulty?.message)}>
              <Controller
                control={control}
                name="difficulty"
                render={({ field }) => (
                  <Select id="recipe-difficulty" value={field.value} onChange={field.onChange} onBlur={field.onBlur}>
                    {DIFFICULTIES.map((level) => (
                      <option key={level} value={level}>
                        {t(`difficulty.${level}`)}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
            <Field label={t('admin.fieldPrep')} htmlFor="recipe-prep" error={errorText(errors.prepMinutes?.message)}>
              <Input id="recipe-prep" type="number" min={0} max={2000} inputMode="numeric" invalid={Boolean(errors.prepMinutes)} {...register('prepMinutes')} />
            </Field>
            <Field label={t('admin.fieldCook')} htmlFor="recipe-cook" error={errorText(errors.cookMinutes?.message)}>
              <Input id="recipe-cook" type="number" min={0} max={4000} inputMode="numeric" invalid={Boolean(errors.cookMinutes)} {...register('cookMinutes')} />
            </Field>
            <Field label={t('admin.fieldBaseServings')} htmlFor="recipe-servings" error={errorText(errors.baseServings?.message)}>
              <Input
                id="recipe-servings"
                type="number"
                min={1}
                max={50}
                inputMode="numeric"
                invalid={Boolean(errors.baseServings)}
                {...register('baseServings')}
              />
            </Field>
          </div>
        </section>

        {/* ---------------------------- Translations ---------------------------- */}
        <section className="rounded-sm border border-line bg-paper" aria-labelledby="editor-translations">
          <div className="border-b border-line px-5 py-4 sm:px-7">
            <h3 id="editor-translations" className="font-display text-[24px] font-semibold leading-none">
              {t('admin.sectionTranslations')}
            </h3>
          </div>
          <div className="space-y-5 px-5 py-6 sm:px-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('admin.fieldTitleKa')} htmlFor="recipe-title-ka" error={errorText(errors.titleKa?.message)} required>
                <Input
                  id="recipe-title-ka"
                  lang="ka"
                  invalid={Boolean(errors.titleKa)}
                  {...register('titleKa', { onBlur: () => slugifyFromTitle('titleKa') })}
                />
              </Field>
              <Field label={t('admin.fieldTitleEn')} htmlFor="recipe-title-en" error={errorText(errors.titleEn?.message)} required>
                <Input
                  id="recipe-title-en"
                  lang="en"
                  invalid={Boolean(errors.titleEn)}
                  {...register('titleEn', { onBlur: () => slugifyFromTitle('titleEn') })}
                />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('admin.fieldSummaryKa')} htmlFor="recipe-summary-ka" error={errorText(errors.summaryKa?.message)} required>
                <Textarea id="recipe-summary-ka" lang="ka" rows={3} invalid={Boolean(errors.summaryKa)} {...register('summaryKa')} />
              </Field>
              <Field label={t('admin.fieldSummaryEn')} htmlFor="recipe-summary-en" error={errorText(errors.summaryEn?.message)} required>
                <Textarea id="recipe-summary-en" lang="en" rows={3} invalid={Boolean(errors.summaryEn)} {...register('summaryEn')} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('admin.fieldIntroKa')} htmlFor="recipe-intro-ka" error={errorText(errors.introKa?.message)} required>
                <Textarea id="recipe-intro-ka" lang="ka" rows={6} invalid={Boolean(errors.introKa)} {...register('introKa')} />
              </Field>
              <Field label={t('admin.fieldIntroEn')} htmlFor="recipe-intro-en" error={errorText(errors.introEn?.message)} required>
                <Textarea id="recipe-intro-en" lang="en" rows={6} invalid={Boolean(errors.introEn)} {...register('introEn')} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t('admin.fieldTipsKa')} htmlFor="recipe-tips-ka" error={errorText(errors.tipsKa?.message)}>
                <Textarea id="recipe-tips-ka" lang="ka" rows={4} invalid={Boolean(errors.tipsKa)} {...register('tipsKa')} />
              </Field>
              <Field label={t('admin.fieldTipsEn')} htmlFor="recipe-tips-en" error={errorText(errors.tipsEn?.message)}>
                <Textarea id="recipe-tips-en" lang="en" rows={4} invalid={Boolean(errors.tipsEn)} {...register('tipsEn')} />
              </Field>
            </div>
          </div>
        </section>

        {/* ------------------------------- Media -------------------------------- */}
        <section className="rounded-sm border border-line bg-paper" aria-labelledby="editor-media">
          <div className="border-b border-line px-5 py-4 sm:px-7">
            <h3 id="editor-media" className="font-display text-[24px] font-semibold leading-none">
              {t('admin.sectionMedia')}
            </h3>
          </div>
          <div className="grid gap-6 px-5 py-6 sm:px-7 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <Field label={t('admin.fieldImageUrl')} htmlFor="recipe-image" hint={t('admin.fieldImageUrlHint')} error={errorText(errors.imageUrl?.message) ?? mediaError ?? undefined}>
                <Input id="recipe-image" invalid={Boolean(errors.imageUrl) || Boolean(mediaError)} placeholder="https://…" {...register('imageUrl')} />
              </Field>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={MEDIA_IMAGE_TYPES.join(',')}
                  className="sr-only"
                  onChange={(event) => void handleImageFile(event)}
                  aria-label={t('admin.uploadImage')}
                />
                <Button type="button" variant="outline" size="sm" loading={uploading} onClick={() => fileInputRef.current?.click()}>
                  {!uploading ? <Upload className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  {uploading ? t('admin.uploading') : t('admin.uploadImage')}
                </Button>
                {imageUrlValue ? (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setValue('imageUrl', '', { shouldDirty: true, shouldValidate: true })}>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    {t('common.remove')}
                  </Button>
                ) : null}
              </div>
              <p className="text-[12.5px] leading-relaxed text-ink-muted">{t('admin.uploadDemoNote')}</p>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-sm border border-line bg-ivory-100">
                <SmartImage src={imageUrlValue || undefined} alt={t('admin.fieldImageUrl')} variant="generic" className="h-full w-full" />
              </div>
            </div>
          </div>
          <div className="grid gap-5 border-t border-line px-5 py-6 sm:grid-cols-2 sm:px-7 lg:grid-cols-4">
            <Field
              label={t('admin.fieldVideoUrl')}
              htmlFor="recipe-video"
              hint={t('admin.fieldVideoUrlHint')}
              error={errorText(errors.videoUrl?.message)}
              className="sm:col-span-2"
            >
              <Input id="recipe-video" invalid={Boolean(errors.videoUrl)} placeholder="https://www.youtube.com/watch?v=…" {...register('videoUrl')} />
            </Field>
            <Field label={t('admin.fieldVideoTitleKa')} htmlFor="recipe-video-title-ka" error={errorText(errors.videoTitleKa?.message)}>
              <Input id="recipe-video-title-ka" lang="ka" invalid={Boolean(errors.videoTitleKa)} {...register('videoTitleKa')} />
            </Field>
            <Field label={t('admin.fieldVideoTitleEn')} htmlFor="recipe-video-title-en" error={errorText(errors.videoTitleEn?.message)}>
              <Input id="recipe-video-title-en" lang="en" invalid={Boolean(errors.videoTitleEn)} {...register('videoTitleEn')} />
            </Field>
            <Field label={t('admin.fieldVideoCredit')} htmlFor="recipe-video-credit" error={errorText(errors.videoCredit?.message)} className="sm:col-span-2">
              <Input id="recipe-video-credit" invalid={Boolean(errors.videoCredit)} {...register('videoCredit')} />
            </Field>
            {videoUrlValue && videoUrlValue.trim() ? (
              <div className="flex items-end sm:col-span-2">
                {videoParsed?.embedUrl ? (
                  <Badge tone="olive">
                    {videoParsed.provider === 'youtube' ? 'YouTube' : 'Vimeo'} · {videoParsed.id}
                  </Badge>
                ) : (
                  <p className="text-[13px] font-medium text-burgundy">{t('admin.validate.videoUrl')}</p>
                )}
              </div>
            ) : null}
          </div>
        </section>

        {/* ----------------------------- Ingredients ---------------------------- */}
        <section className="rounded-sm border border-line bg-paper" aria-labelledby="editor-ingredients">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
            <h3 id="editor-ingredients" className="font-display text-[24px] font-semibold leading-none">
              {t('admin.sectionIngredients')}
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={addIngredientRow}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t('admin.addIngredient')}
            </Button>
          </div>

          {ingredientsError ? (
            <p role="alert" className="px-5 pt-5 text-[13px] font-medium text-burgundy sm:px-7">
              {ingredientsError}
            </p>
          ) : null}

          {ingredientArray.fields.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-ink-muted sm:px-7">{t('admin.noIngredients')}</p>
          ) : (
            <ul className="divide-y divide-line/70">
              {ingredientArray.fields.map((fieldItem, index) => {
                const rowErrors = errors.ingredients?.[index];
                return (
                  <li key={fieldItem.id} className="px-5 py-5 sm:px-7">
                    <div className="grid gap-3 lg:grid-cols-12 lg:items-start">
                      <div className="lg:col-span-4">
                        <label htmlFor={`ing-slug-${fieldItem.id}`} className="field-label">
                          {t('admin.ingredient')}
                        </label>
                        <Controller
                          control={control}
                          name={`ingredients.${index}.ingredientSlug`}
                          render={({ field }) => (
                            <Select
                              id={`ing-slug-${fieldItem.id}`}
                              value={field.value}
                              onBlur={field.onBlur}
                              invalid={Boolean(rowErrors?.ingredientSlug)}
                              onChange={(event) => {
                                if (event.target.value === '__new__') {
                                  setNewIngredientIndex(index);
                                  return;
                                }
                                field.onChange(event.target.value);
                              }}
                            >
                              <option value="">{t('admin.ingredientChoose')}</option>
                              {ingredients.map((ingredient) => (
                                <option key={ingredient.slug} value={ingredient.slug}>
                                  {L(ingredient.name)}
                                </option>
                              ))}
                              <option value="__new__">{t('admin.ingredientNew')}</option>
                            </Select>
                          )}
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label htmlFor={`ing-qty-${fieldItem.id}`} className="field-label">
                          {t('admin.quantity')}
                        </label>
                        <Input
                          id={`ing-qty-${fieldItem.id}`}
                          type="number"
                          min={0}
                          step="any"
                          inputMode="decimal"
                          invalid={Boolean(rowErrors?.quantity)}
                          {...register(`ingredients.${index}.quantity`)}
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label htmlFor={`ing-unit-${fieldItem.id}`} className="field-label">
                          {t('admin.unit')}
                        </label>
                        <Controller
                          control={control}
                          name={`ingredients.${index}.unit`}
                          render={({ field }) => (
                            <Select id={`ing-unit-${fieldItem.id}`} value={field.value} onChange={field.onChange} onBlur={field.onBlur}>
                              {UNITS.map((unit) => (
                                <option key={unit} value={unit}>
                                  {t(`units.${unit}`)}
                                </option>
                              ))}
                            </Select>
                          )}
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:col-span-2 lg:pt-7">
                        <Checkbox label={t('admin.optional')} {...register(`ingredients.${index}.optional`)} />
                        <Checkbox label={t('admin.keyIngredient')} {...register(`ingredients.${index}.key`)} />
                      </div>
                      <div className="flex items-center gap-0.5 lg:col-span-2 lg:justify-end lg:pt-6">
                        <button
                          type="button"
                          onClick={() => moveIngredient(index, -1)}
                          disabled={index === 0}
                          aria-label={t('admin.moveUp')}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-ivory-200 hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveIngredient(index, 1)}
                          disabled={index === ingredientArray.fields.length - 1}
                          aria-label={t('admin.moveDown')}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-ivory-200 hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => ingredientArray.remove(index)}
                          aria-label={t('admin.removeIngredient')}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-burgundy-tint hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {rowErrors?.ingredientSlug?.message || rowErrors?.quantity?.message ? (
                      <p role="alert" className="mt-2 text-[13px] font-medium text-burgundy">
                        {errorText(rowErrors?.ingredientSlug?.message ?? rowErrors?.quantity?.message)}
                      </p>
                    ) : null}

                    <details className="group mt-3">
                      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[12.5px] font-medium text-ink-muted transition-colors hover:text-burgundy [&::-webkit-details-marker]:hidden">
                        <span className="group-open:hidden">+</span>
                        <span className="hidden group-open:inline">−</span>
                        {t('admin.groupKa')} / {t('admin.noteEn')}
                      </summary>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label htmlFor={`ing-gka-${fieldItem.id}`} className="field-label">
                            {t('admin.groupKa')}
                          </label>
                          <Input id={`ing-gka-${fieldItem.id}`} lang="ka" {...register(`ingredients.${index}.groupKa`)} />
                        </div>
                        <div>
                          <label htmlFor={`ing-gen-${fieldItem.id}`} className="field-label">
                            {t('admin.groupEn')}
                          </label>
                          <Input id={`ing-gen-${fieldItem.id}`} lang="en" {...register(`ingredients.${index}.groupEn`)} />
                        </div>
                        <div>
                          <label htmlFor={`ing-nka-${fieldItem.id}`} className="field-label">
                            {t('admin.noteKa')}
                          </label>
                          <Input id={`ing-nka-${fieldItem.id}`} lang="ka" {...register(`ingredients.${index}.noteKa`)} />
                        </div>
                        <div>
                          <label htmlFor={`ing-nen-${fieldItem.id}`} className="field-label">
                            {t('admin.noteEn')}
                          </label>
                          <Input id={`ing-nen-${fieldItem.id}`} lang="en" {...register(`ingredients.${index}.noteEn`)} />
                        </div>
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="border-t border-line px-5 py-3.5 text-[12.5px] leading-relaxed text-ink-muted sm:px-7">{t('admin.keyIngredientHint')}</p>
        </section>

        {/* -------------------------------- Steps ------------------------------- */}
        <section className="rounded-sm border border-line bg-paper" aria-labelledby="editor-steps">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
            <h3 id="editor-steps" className="font-display text-[24px] font-semibold leading-none">
              {t('admin.sectionSteps')}
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={addStepRow}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t('admin.addStep')}
            </Button>
          </div>

          {stepsError ? (
            <p role="alert" className="px-5 pt-5 text-[13px] font-medium text-burgundy sm:px-7">
              {stepsError}
            </p>
          ) : null}

          {stepArray.fields.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-ink-muted sm:px-7">{t('admin.noSteps')}</p>
          ) : (
            <ol className="divide-y divide-line/70">
              {stepArray.fields.map((fieldItem, index) => {
                const rowErrors = errors.steps?.[index];
                return (
                  <li key={fieldItem.id} className="px-5 py-5 sm:px-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 font-display text-[20px] font-semibold leading-none text-ink">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-burgundy-tint font-display text-[14px] text-burgundy">
                          {index + 1}
                        </span>
                        {t('admin.stepLabel', { number: index + 1 })}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveStep(index, -1)}
                          disabled={index === 0}
                          aria-label={t('admin.moveUp')}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-ivory-200 hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveStep(index, 1)}
                          disabled={index === stepArray.fields.length - 1}
                          aria-label={t('admin.moveDown')}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-ivory-200 hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => stepArray.remove(index)}
                          aria-label={t('admin.removeStep')}
                          className="flex h-8 w-8 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-burgundy-tint hover:text-burgundy"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <Field label={t('admin.stepKa')} htmlFor={`step-ka-${fieldItem.id}`} error={errorText(rowErrors?.textKa?.message)}>
                        <Textarea id={`step-ka-${fieldItem.id}`} lang="ka" rows={4} invalid={Boolean(rowErrors?.textKa)} {...register(`steps.${index}.textKa`)} />
                      </Field>
                      <Field label={t('admin.stepEn')} htmlFor={`step-en-${fieldItem.id}`} error={errorText(rowErrors?.textEn?.message)}>
                        <Textarea id={`step-en-${fieldItem.id}`} lang="en" rows={4} invalid={Boolean(rowErrors?.textEn)} {...register(`steps.${index}.textEn`)} />
                      </Field>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
                      <div>
                        <label htmlFor={`step-image-${fieldItem.id}`} className="field-label">
                          {t('admin.stepImage')}
                        </label>
                        <Input id={`step-image-${fieldItem.id}`} invalid={Boolean(rowErrors?.imageUrl)} placeholder="https://…" {...register(`steps.${index}.imageUrl`)} />
                        {rowErrors?.imageUrl?.message ? (
                          <p role="alert" className="mt-1.5 text-[13px] font-medium text-burgundy">
                            {errorText(rowErrors.imageUrl.message)}
                          </p>
                        ) : null}
                      </div>
                      <div>
                        <label htmlFor={`step-timer-${fieldItem.id}`} className="field-label">
                          {t('admin.stepTimer')}
                        </label>
                        <Input
                          id={`step-timer-${fieldItem.id}`}
                          type="number"
                          min={0}
                          max={1440}
                          step={1}
                          inputMode="numeric"
                          invalid={Boolean(rowErrors?.timerMinutes)}
                          {...register(`steps.${index}.timerMinutes`)}
                        />
                        {rowErrors?.timerMinutes?.message ? (
                          <p role="alert" className="mt-1.5 text-[13px] font-medium text-burgundy">
                            {errorText(rowErrors.timerMinutes.message)}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* ------------------------------ Settings ------------------------------ */}
        <section className="rounded-sm border border-line bg-paper" aria-labelledby="editor-settings">
          <div className="border-b border-line px-5 py-4 sm:px-7">
            <h3 id="editor-settings" className="font-display text-[24px] font-semibold leading-none">
              {t('admin.sectionSettings')}
            </h3>
          </div>
          <div className="grid gap-6 px-5 py-6 sm:grid-cols-2 sm:px-7">
            <fieldset>
              <legend className="field-label">{t('admin.fieldDietary')}</legend>
              <div className="mt-1 grid gap-2.5">
                {DIETARY.map((tag) => (
                  <Checkbox key={tag} label={t(`dietary.${tag}`)} value={tag} {...register('dietary')} />
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="field-label">{t('admin.fieldSeasonal')}</legend>
              <div className="mt-1 grid gap-2.5">
                {SEASONS.map((season) => (
                  <Checkbox key={season} label={t(`seasons.${season}`)} value={season} {...register('seasonal')} />
                ))}
              </div>
            </fieldset>
            <div className="sm:col-span-2 rounded-sm border border-line bg-ivory-100 px-4 py-4">
              <Checkbox label={t('admin.fieldSample')} {...register('isSample')} />
              <p className="mt-1.5 pl-7 text-[12.5px] leading-relaxed text-ink-muted">{t('admin.fieldSampleHint')}</p>
            </div>
          </div>
        </section>

        {/* ------------------------------ Actions ------------------------------- */}
        <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-ivory-50/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-sm sm:border sm:px-6">
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-[12.5px] leading-relaxed text-ink-muted">{t('admin.editorSubtitle')}</p>
            <div className="flex flex-wrap items-center gap-2.5">
              <ButtonLink to="/admin/recipes" variant="ghost" size="md">
                {t('common.cancel')}
              </ButtonLink>
              {!isPublished ? (
                <Button type="button" variant="outline" loading={savingIntent === 'draft'} disabled={busy} onClick={() => submitForm('draft')}>
                  {savingIntent !== 'draft' ? <Save className="h-4 w-4" aria-hidden="true" /> : null}
                  {savingIntent === 'draft' ? t('admin.saving') : t('admin.saveDraft')}
                </Button>
              ) : null}
              <Button type="button" loading={savingIntent === 'publish'} disabled={busy} onClick={() => submitForm('publish')}>
                {savingIntent !== 'publish' ? (isPublished ? <Save className="h-4 w-4" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />) : null}
                {savingIntent === 'publish'
                  ? t('admin.saving')
                  : isPublished
                    ? t('admin.saveChanges')
                    : t('admin.savePublish')}
              </Button>
            </div>
          </div>
        </div>
      </form>

      <NewIngredientModal
        open={newIngredientIndex !== null}
        onClose={() => setNewIngredientIndex(null)}
        existingSlugs={existingSlugs}
        onCreated={handleIngredientCreated}
      />
    </div>
  );
}
