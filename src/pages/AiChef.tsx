import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Camera,
  ImagePlus,
  Plus,
  RefreshCw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type {
  AiGeneratedSuggestion,
  AiUsageSummary,
  DietaryTag,
  Ingredient,
  IngredientMatch,
  Locale,
  RecognizedIngredient,
  Recipe,
} from '@/types';
import {
  generateSuggestion,
  getAiUsage,
  isAiGenerationConfigured,
  probeAiService,
  quotaLimitForPlan,
  recognizeIngredients,
  saveSuggestion,
} from '@/lib/api/ai';
import { listIngredients, queryRecipes } from '@/lib/api/catalog';
import { addShoppingItems, ensureDefaultList } from '@/lib/api/shopping';
import { MATCH_THRESHOLD, getIngredientName, rankRecipesByIngredients, resolveUserIngredients } from '@/lib/ingredientMatch';
import { scaledQuantity } from '@/lib/scaling';
import { AI_IMAGE_MAX_BYTES, AI_IMAGE_TYPES } from '@/lib/schemas';
import { describeError, toAppError } from '@/lib/errors';
import { fileToDataUrl, splitDataUrl, cn } from '@/lib/utils';
import { getCategoryBySlug } from '@/data/categories';
import { getRegionBySlug } from '@/data/regions';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Container } from '@/components/ui/Section';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';
import { EmptyState, Spinner } from '@/components/ui/Feedback';

type TabKey = 'match' | 'suggest' | 'recognize';

const TABS: Array<{ key: TabKey; labelKey: string; descKey: string; icon: typeof Search }> = [
  { key: 'match', labelKey: 'ai.tabMatch', descKey: 'ai.tabMatchDesc', icon: UtensilsCrossed },
  { key: 'suggest', labelKey: 'ai.tabSuggest', descKey: 'ai.tabSuggestDesc', icon: Sparkles },
  { key: 'recognize', labelKey: 'ai.tabRecognize', descKey: 'ai.tabRecognizeDesc', icon: Camera },
];

const QUICK_INGREDIENT_SLUGS = ['flour', 'egg', 'sulguni', 'butter', 'milk', 'walnuts', 'onion', 'garlic'];
const LOCALIZED_DIETS: DietaryTag[] = ['vegetarian', 'vegan', 'gluten_free', 'dairy_free'];

function mergeUnique(base: string[], additions: string[]): string[] {
  const seen = new Set(base.map((item) => item.trim().toLowerCase()).filter(Boolean));
  const next = [...base];
  for (const raw of additions) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(clean);
  }
  return next;
}

/* ------------------------------------------------------------------------- */
/*  Ingredient chips editor                                                   */
/* ------------------------------------------------------------------------- */

interface ChipEditorProps {
  chips: string[];
  onChange: (next: string[]) => void;
  ingredients: Ingredient[];
  idPrefix: string;
  placeholder: string;
}

function ChipEditor({ chips, onChange, ingredients, idPrefix, placeholder }: ChipEditorProps) {
  const { t, L } = useLocale();
  const [text, setText] = useState('');
  const quick = useMemo(
    () =>
      QUICK_INGREDIENT_SLUGS.map((slug) => ingredients.find((item) => item.slug === slug)).filter(
        (item): item is Ingredient => Boolean(item),
      ),
    [ingredients],
  );

  const addRaw = (raw: string) => {
    const parts = raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    onChange(mergeUnique(chips, parts));
  };

  const commit = () => {
    if (!text.trim()) return;
    addRaw(text);
    setText('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Backspace' && text === '' && chips.length > 0) {
      onChange(chips.slice(0, -1));
    }
  };

  const hasChip = (raw: string) => chips.some((chip) => chip.toLowerCase() === raw.toLowerCase());

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-sm border border-line-strong bg-paper p-2 focus-within:border-burgundy focus-within:ring-2 focus-within:ring-burgundy/15">
        {chips.map((chip) => (
          <span
            key={chip}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory-200 py-1 pl-3 pr-1.5 text-[13.5px] font-medium text-ink"
          >
            {chip}
            <button
              type="button"
              onClick={() => onChange(chips.filter((item) => item !== chip))}
              aria-label={t('ai.removeIngredient', { name: chip })}
              className="flex h-5 w-5 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-burgundy hover:text-ivory-50"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        ))}
        <div className="flex min-w-[160px] flex-1 items-center gap-2">
          <input
            id={`${idPrefix}-input`}
            type="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder={chips.length === 0 ? placeholder : t('ai.addIngredient')}
            className="h-8 min-w-0 flex-1 border-0 bg-transparent px-2 text-[15px] text-ink placeholder:text-ink-faint focus:outline-none"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={commit}
            disabled={!text.trim()}
            aria-label={t('ai.addIngredient')}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-line-strong text-ink transition-colors hover:border-ink hover:bg-ink hover:text-ivory-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">{t('ai.ingredientsHint')}</p>

      {quick.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[12.5px] text-ink-muted">{t('ai.quickAdd')}</span>
          {quick.map((item) => {
            const label = L(item.name);
            const used = hasChip(label);
            return (
              <button
                key={item.slug}
                type="button"
                disabled={used}
                onClick={() => onChange(mergeUnique(chips, [label]))}
                className={cn(
                  'rounded-full border px-3 py-1 text-[12.5px] font-medium transition-colors',
                  used
                    ? 'cursor-default border-olive/30 bg-olive-tint text-olive-dark'
                    : 'border-line-strong bg-paper text-ink-soft hover:border-burgundy hover:text-burgundy',
                )}
              >
                {used ? '✓ ' : '+ '}
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/*  Match result row                                                          */
/* ------------------------------------------------------------------------- */

function MatchCard({
  match,
  onAddMissing,
  addingMissing,
}: {
  match: IngredientMatch;
  onAddMissing: (match: IngredientMatch) => void;
  addingMissing: boolean;
}) {
  const { t, L, duration, locale } = useLocale();
  const { recipe } = match;
  const category = getCategoryBySlug(recipe.categorySlug);
  const region = getRegionBySlug(recipe.regionSlug);

  return (
    <article className="overflow-hidden rounded-sm border border-line bg-paper">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:gap-6 sm:p-6">
        <div className="flex shrink-0 flex-row items-center gap-4 sm:w-[110px] sm:flex-col sm:gap-2 sm:border-r sm:border-line sm:pr-6">
          <div className="flex flex-col items-center justify-center rounded-sm bg-burgundy-tint px-3 py-2.5">
            <span className="font-display text-[36px] font-semibold leading-none text-burgundy">{match.score}%</span>
            <span className="mt-1 hidden max-w-[72px] text-center text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] text-burgundy-dark sm:block">
              {t('ai.matchPercent', { score: '' }).replace('{{score}}', '').replace('%', '').replace(/[{}]/g, '').trim()}
            </span>
          </div>
          <span className="text-[12px] text-ink-muted sm:text-center">
            <span className="sm:hidden">{t('ai.matchPercent', { score: match.score })} · </span>
            {duration(recipe.prepMinutes + recipe.cookMinutes)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-burgundy">
            {category ? <span>{L(category.name)}</span> : null}
            {category && region ? <span className="text-ink-faint" aria-hidden="true">·</span> : null}
            {region ? <span className="text-ink-muted">{L(region.name)}</span> : null}
          </p>
          <h3 className="mt-1.5 font-display text-[26px] leading-tight">
            <ButtonLink
              to={`/recipes/${recipe.slug}`}
              variant="link"
              className="h-auto whitespace-normal p-0 text-left font-display text-[26px] font-semibold leading-tight text-ink hover:text-burgundy"
            >
              {L(recipe.title)}
            </ButtonLink>
          </h3>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{L(recipe.summary)}</p>

          <div className="mt-4 space-y-2 text-[13.5px]">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-olive-dark">
                <span className="h-1.5 w-1.5 rounded-full bg-olive" aria-hidden="true" />
                {t('ai.youHave')}:
              </span>
              <span className="text-ink-soft">
                {match.matched.map((slug) => L(getIngredientName(slug))).join(', ')}
              </span>
            </p>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-burgundy">
                <span className="h-1.5 w-1.5 rounded-full bg-burgundy" aria-hidden="true" />
                {t('ai.missing')}:
              </span>
              {match.missing.length === 0 ? (
                <span className="font-medium text-olive-dark">{t('ai.missingNone')}</span>
              ) : (
                <span className="text-ink-soft">
                  {match.missing
                    .map((item) => {
                      const qty =
                        item.unit === 'to_taste'
                          ? t('units.to_taste')
                          : `${scaledQuantity(item.quantity, recipe.baseServings, recipe.baseServings).toLocaleString(locale === 'ka' ? 'ka-GE' : 'en-US')} ${t(`units.${item.unit}`)}`;
                      return `${L(getIngredientName(item.ingredientSlug))} (${qty})`;
                    })
                    .join(', ')}
                </span>
              )}
            </p>
            {match.optionalMissing.length > 0 ? (
              <p className="flex flex-wrap items-baseline gap-x-2 text-ink-muted">
                <span className="font-medium">{t('ai.missingOptional')}:</span>
                <span>{match.optionalMissing.map((item) => L(getIngredientName(item.ingredientSlug))).join(', ')}</span>
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ButtonLink to={`/recipes/${recipe.slug}`} size="sm">
              {t('ai.openRecipe')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </ButtonLink>
            {match.missing.length > 0 ? (
              <Button variant="outline" size="sm" onClick={() => onAddMissing(match)} loading={addingMissing}>
                {t('recipe.addMissingToShopping')}
              </Button>
            ) : null}
            {recipe.isSample ? <span className="text-[11.5px] uppercase tracking-[0.08em] text-ink-faint">{t('recipe.sampleBadge')}</span> : null}
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------------- */
/*  Page                                                                      */
/* ------------------------------------------------------------------------- */

export default function AiChefPage() {
  const { t, locale } = useLocale();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const supabaseAiConfigured = isAiGenerationConfigured();
  const [proxyReady, setProxyReady] = useState(false);
  const [proxyChecked, setProxyChecked] = useState(supabaseAiConfigured);
  const generationConfigured = supabaseAiConfigured || proxyReady;

  const [tab, setTab] = useState<TabKey>('match');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [chips, setChips] = useState<string[]>([]);
  const [catalog, setCatalog] = useState<Recipe[] | null>(null);

  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<{ matches: IngredientMatch[]; unresolved: string[] } | null>(null);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [addingMissingKey, setAddingMissingKey] = useState<string | null>(null);

  const [usage, setUsage] = useState<AiUsageSummary | null>(null);

  // Suggest state
  const [suggestText, setSuggestText] = useState('');
  const [suggestDiet, setSuggestDiet] = useState<'any' | DietaryTag>('any');
  const [suggestServings, setSuggestServings] = useState('2');
  const [suggestTime, setSuggestTime] = useState<'any' | '30' | '60' | '120'>('any');
  const [generating, setGenerating] = useState(false);
  const [suggestion, setSuggestion] = useState<AiGeneratedSuggestion | null>(null);
  const [suggestionError, setSuggestionError] = useState<unknown>(null);
  const [savingSuggestion, setSavingSuggestion] = useState(false);
  const [savedSuggestionId, setSavedSuggestionId] = useState<string | null>(null);

  // Recognize state
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [recognized, setRecognized] = useState<RecognizedIngredient[] | null>(null);
  const [selectedRecognized, setSelectedRecognized] = useState<string[]>([]);
  const [recognizeError, setRecognizeError] = useState<unknown>(null);
  const [manualRecognized, setManualRecognized] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useSeo({ title: t('ai.title'), description: t('ai.subtitle') });

  // In Demo Mode, ask the local Vite bridge whether server-side AI is available.
  useEffect(() => {
    if (supabaseAiConfigured) return;
    let active = true;
    probeAiService()
      .then((status) => {
        if (active) {
          setProxyReady(status.configured);
          setProxyChecked(true);
        }
      })
      .catch(() => {
        if (active) setProxyChecked(true);
      });
    return () => {
      active = false;
    };
  }, [supabaseAiConfigured]);

  useEffect(() => {
    let active = true;
    listIngredients()
      .then((list) => {
        if (active) setIngredients(list);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const refreshUsage = useCallback(() => {
    let active = true;
    getAiUsage(user)
      .then((summary) => {
        if (active) setUsage(summary);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => refreshUsage(), [refreshUsage, user?.id, user?.plan]);

  const runMatch = useCallback(
    async (list: string[]) => {
      const clean = mergeUnique([], list);
      if (clean.length === 0) {
        setMatchError(t('ai.needMoreIngredients'));
        setMatchResult(null);
        return;
      }
      setMatchError(null);
      setMatching(true);
      try {
        let recipes = catalog;
        if (!recipes) {
          const result = await queryRecipes({}, { pageSize: 60 });
          recipes = result.items;
          setCatalog(recipes);
        }
        const resolved = resolveUserIngredients(clean, ingredients);
        const matches = rankRecipesByIngredients(recipes, resolved.slugs, { threshold: MATCH_THRESHOLD, publishedOnly: true });
        setMatchResult({ matches, unresolved: Array.from(new Set(resolved.unresolved)) });
      } catch (err) {
        setMatchError(describeError(t, err));
      } finally {
        setMatching(false);
      }
    },
    [catalog, ingredients, t],
  );

  const submitMatch = (event: FormEvent) => {
    event.preventDefault();
    void runMatch(chips);
  };

  const handleAddMissing = async (match: IngredientMatch) => {
    const { recipe } = match;
    if (!user) {
      toast.info(t('auth.loginRequired'));
      navigate('/login', { state: { from: '/ai-chef' } });
      return;
    }
    setAddingMissingKey(recipe.id);
    try {
      const list = await ensureDefaultList(user.id, locale);
      const items = match.missing.map((item) => ({
        name: getIngredientName(item.ingredientSlug),
        quantity: item.unit === 'to_taste' ? null : scaledQuantity(item.quantity, recipe.baseServings, recipe.baseServings),
        unit: item.unit,
        recipeSlug: recipe.slug,
      }));
      const updated = await addShoppingItems(user.id, list.id, items);
      toast.success(t('recipe.addedToShoppingList', { name: updated.title }));
    } catch (err) {
      toast.error(describeError(t, err));
    } finally {
      setAddingMissingKey(null);
    }
  };

  /* ----------------------------- Suggest tab ----------------------------- */

  const requestSuggestion = async () => {
    if (!user) return;
    setGenerating(true);
    setSuggestionError(null);
    setSavedSuggestionId(null);
    try {
      const result = await generateSuggestion(user, {
        ingredients: chips,
        preferences: suggestText.trim(),
        diet: suggestDiet,
        servings: Number(suggestServings) || 2,
        maxTime: suggestTime === 'any' ? undefined : Number(suggestTime),
        locale: locale as Locale,
      });
      setSuggestion(result.suggestion);
      setUsage(result.usage);
    } catch (err) {
      setSuggestionError(err);
      if (toAppError(err).code === 'quotaExceeded') refreshUsage();
    } finally {
      setGenerating(false);
    }
  };

  const submitSuggest = (event: FormEvent) => {
    event.preventDefault();
    void requestSuggestion();
  };

  const handleSaveSuggestion = async () => {
    if (!user || !suggestion) return;
    setSavingSuggestion(true);
    try {
      const saved = await saveSuggestion(user.id, suggestion);
      setSavedSuggestionId(saved.id);
      toast.success(t('ai.suggestionSaved'));
    } catch (err) {
      toast.error(t('ai.suggestionSaveError'));
      void err;
    } finally {
      setSavingSuggestion(false);
    }
  };

  /* ---------------------------- Recognize tab ---------------------------- */

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setImageError(null);
    setRecognizeError(null);
    setRecognized(null);
    setSelectedRecognized([]);
    if (!(AI_IMAGE_TYPES as readonly string[]).includes(file.type)) {
      setImageError(t('ai.imageBadType'));
      return;
    }
    if (file.size > AI_IMAGE_MAX_BYTES) {
      setImageError(t('ai.imageTooLarge'));
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setImageDataUrl(dataUrl);
    } catch {
      setImageError(t('ai.imageReadError'));
    }
  };

  const requestRecognition = async () => {
    if (!user || !imageDataUrl) return;
    const split = splitDataUrl(imageDataUrl);
    if (!split) {
      setRecognizeError(new Error('invalid image'));
      return;
    }
    setDetecting(true);
    setRecognizeError(null);
    try {
      const result = await recognizeIngredients(user, { imageBase64: split.base64, mimeType: split.mimeType, locale });
      setRecognized(result.ingredients);
      setSelectedRecognized(result.ingredients.map((item) => item.name));
      setUsage(result.usage);
    } catch (err) {
      setRecognizeError(err);
      if (toAppError(err).code === 'quotaExceeded') refreshUsage();
    } finally {
      setDetecting(false);
    }
  };

  const addManualRecognized = () => {
    const clean = manualRecognized.trim();
    if (!clean) return;
    setRecognized((current) => mergeRecognized(current ?? [], [{ name: clean, confidence: 1 }]));
    setSelectedRecognized((current) => mergeUnique(current, [clean]));
    setManualRecognized('');
  };

  const confirmRecognized = (mode: 'match' | 'suggest') => {
    const chosen = selectedRecognized.map((name) => name.trim()).filter(Boolean);
    if (chosen.length === 0) return;
    const merged = mergeUnique(chips, chosen);
    setChips(merged);
    if (mode === 'match') {
      setTab('match');
      void runMatch(merged);
    } else {
      setSuggestText((current) => [current.trim(), chosen.join(', ')].filter(Boolean).join('. '));
      setTab('suggest');
    }
  };

  /* -------------------------------- Render ------------------------------- */

  const quotaErrorPanel = (limit: number) => (
    <div className="rounded-sm border border-burgundy/30 bg-burgundy-tint px-6 py-7 text-center">
      <ShieldAlert className="mx-auto h-7 w-7 text-burgundy" aria-hidden="true" />
      <h3 className="mt-3 text-[26px] leading-tight">{t('ai.quotaExceededTitle')}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{t('ai.quotaExceededBody', { limit })}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setTab('match')}>
          {t('ai.notConfiguredStillMatch')}
        </Button>
        {user?.plan !== 'premium' ? (
          <ButtonLink to="/premium" size="sm">
            {t('nav.premium')}
          </ButtonLink>
        ) : null}
      </div>
    </div>
  );

  const gatePanel = () => {
    if (!generationConfigured) {
      if (!proxyChecked) {
        return (
          <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-line bg-ivory-200/70 px-6 py-10 text-center" role="status">
            <Spinner className="h-6 w-6 text-burgundy" />
            <p className="text-sm text-ink-muted">{t('common.loading')}</p>
          </div>
        );
      }
      return (
        <div className="rounded-sm border border-line bg-ivory-200/70 px-6 py-8 text-center sm:px-10">
          <Sparkles className="mx-auto h-7 w-7 text-burgundy" aria-hidden="true" />
          <h3 className="mt-3 text-[28px] leading-tight">{t('ai.notConfiguredTitle')}</h3>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">{t('ai.notConfiguredBody')}</p>
          <p className="mx-auto mt-4 max-w-xl rounded-sm border border-line bg-paper px-4 py-3 text-left font-mono text-[12px] leading-relaxed text-ink-muted">
            {t('ai.notConfiguredSteps')}
          </p>
          <Button className="mt-6" onClick={() => setTab('match')}>
            <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
            {t('ai.notConfiguredStillMatch')}
          </Button>
        </div>
      );
    }
    if (!user) {
      return (
        <div className="rounded-sm border border-line bg-ivory-200/70 px-6 py-8 text-center sm:px-10">
          <ShieldAlert className="mx-auto h-7 w-7 text-burgundy" aria-hidden="true" />
          <h3 className="mt-3 text-[28px] leading-tight">{t('ai.loginRequiredTitle')}</h3>
          <p className="mx-auto mt-3 max-w-xl text-[14.5px] leading-relaxed text-ink-soft">{t('ai.loginRequiredBody')}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/login" state={{ from: '/ai-chef' }}>
              {t('ai.loginCta')}
            </ButtonLink>
            <Button variant="outline" onClick={() => setTab('match')}>
              {t('ai.tabMatch')}
            </Button>
          </div>
        </div>
      );
    }
    return null;
  };

  const limitForQuota = usage?.limit ?? quotaLimitForPlan(user?.plan);
  const suggestErr = suggestionError ? toAppError(suggestionError) : null;
  const recognizeErr = recognizeError ? toAppError(recognizeError) : null;

  return (
    <div className="bg-ivory">
      {/* Header */}
      <section className="border-b border-line bg-ivory-200/50">
        <Container className="py-10 sm:py-14">
          <p className="kicker">{t('ai.kicker')}</p>
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-[40px] leading-[1.04] sm:text-[54px]">{t('ai.title')}</h1>
              <p className="mt-4 text-[15.5px] leading-relaxed text-ink-muted">{t('ai.subtitle')}</p>
            </div>
            <p className="max-w-xs text-[12.5px] leading-relaxed text-ink-muted">{t('ai.poweredBy')}</p>
          </div>
        </Container>
      </section>

      <Container className="py-10 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8 xl:col-span-9">
            {/* Tabs */}
            <div role="tablist" aria-label={t('ai.title')} className="grid gap-2 rounded-sm border border-line bg-paper p-2 sm:grid-cols-3">
              {TABS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    id={`ai-tab-${item.key}`}
                    aria-selected={active}
                    aria-controls={`ai-panel-${item.key}`}
                    onClick={() => setTab(item.key)}
                    className={cn(
                      'flex items-center justify-center gap-2.5 rounded-sm px-4 py-3 text-left text-[14px] font-medium transition-colors',
                      active ? 'bg-ink text-ivory-50' : 'text-ink-soft hover:bg-ivory-200/70 hover:text-ink',
                    )}
                  >
                    <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-[#E3B98F]' : 'text-burgundy')} aria-hidden="true" />
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 rounded-sm border border-line bg-paper p-5 sm:p-7">
              <p className="mb-6 max-w-2xl text-[14.5px] leading-relaxed text-ink-muted">{t(TABS.find((item) => item.key === tab)?.descKey ?? 'ai.tabMatchDesc')}</p>

              {/* ------------------------------ MATCH ------------------------------ */}
              {tab === 'match' ? (
                <div role="tabpanel" id="ai-panel-match" aria-labelledby="ai-tab-match">
                  <form onSubmit={submitMatch}>
                    <label htmlFor="match-ingredients" className="field-label">
                      {t('ai.ingredientsLabel')}
                    </label>
                    <ChipEditor
                      chips={chips}
                      onChange={setChips}
                      ingredients={ingredients}
                      idPrefix="match-ingredients"
                      placeholder={t('ai.ingredientsPlaceholder')}
                    />
                    {matchError ? (
                      <p role="alert" className="mt-3 text-[13.5px] font-medium text-burgundy">
                        {matchError}
                      </p>
                    ) : null}
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <Button type="submit" size="lg" loading={matching}>
                        {!matching ? <Search className="h-4 w-4" aria-hidden="true" /> : null}
                        {matching ? t('ai.matching') : t('ai.findRecipes')}
                      </Button>
                      <p className="max-w-xs text-[12.5px] leading-relaxed text-ink-muted">{t('ai.matchIntro')}</p>
                    </div>
                  </form>

                  {matchResult && !matching ? (
                    <div className="mt-8 border-t border-line pt-7" aria-live="polite">
                      {matchResult.unresolved.length > 0 ? (
                        <p className="mb-4 rounded-sm border border-line bg-ivory-100 px-4 py-2.5 text-[13px] text-ink-muted">
                          {t('ai.unrecognized', { list: matchResult.unresolved.join(', ') })}
                        </p>
                      ) : null}

                      {matchResult.matches.length > 0 ? (
                        <>
                          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                            <h2 className="text-[26px] leading-tight">
                              {matchResult.matches.length === 1
                                ? t('ai.matchSummaryOne')
                                : t('ai.matchSummary', { count: matchResult.matches.length })}
                            </h2>
                          </div>
                          <div className="space-y-4">
                            {matchResult.matches.map((match) => (
                              <MatchCard
                                key={match.recipe.id}
                                match={match}
                                onAddMissing={(item) => void handleAddMissing(item)}
                                addingMissing={addingMissingKey === match.recipe.id}
                              />
                            ))}
                          </div>
                          <p className="mt-5 text-[12.5px] leading-relaxed text-ink-muted">{t('ai.matchMinNote', { threshold: MATCH_THRESHOLD })}</p>
                        </>
                      ) : (
                        <EmptyState
                          className="border-0 bg-transparent px-0 py-4"
                          artwork="generic"
                          title={t('ai.matchEmptyTitle')}
                          body={t('ai.matchEmptyBody')}
                          action={
                            <Button onClick={() => setTab('suggest')}>
                              <Sparkles className="h-4 w-4" aria-hidden="true" />
                              {t('ai.matchTrySuggest')}
                            </Button>
                          }
                          secondaryAction={
                            <Button variant="outline" onClick={() => { setChips([]); setMatchResult(null); }}>
                              {t('common.clearAll')}
                            </Button>
                          }
                        />
                      )}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* ------------------------------ SUGGEST ------------------------------ */}
              {tab === 'suggest' ? (
                <div role="tabpanel" id="ai-panel-suggest" aria-labelledby="ai-tab-suggest">
                  {!generationConfigured || !user ? (
                    gatePanel()
                  ) : (
                    <>
                      <form onSubmit={submitSuggest} className="space-y-5">
                        <div>
                          <label htmlFor="suggest-ingredients" className="field-label">
                            {t('ai.ingredientsLabel')}
                          </label>
                          <ChipEditor
                            chips={chips}
                            onChange={setChips}
                            ingredients={ingredients}
                            idPrefix="suggest-ingredients"
                            placeholder={t('ai.ingredientsPlaceholder')}
                          />
                        </div>

                        <Field label={t('ai.suggestIngredientsLabel')} htmlFor="suggest-text">
                          <Textarea
                            id="suggest-text"
                            value={suggestText}
                            onChange={(event) => setSuggestText(event.target.value)}
                            placeholder={t('ai.suggestIngredientsPlaceholder')}
                            maxLength={400}
                            rows={2}
                          />
                        </Field>

                        <div className="grid gap-4 sm:grid-cols-3">
                          <Field label={t('ai.suggestDietLabel')} htmlFor="suggest-diet">
                            <Select id="suggest-diet" value={suggestDiet} onChange={(event) => setSuggestDiet(event.target.value as 'any' | DietaryTag)}>
                              <option value="any">{t('ai.suggestDietAny')}</option>
                              {LOCALIZED_DIETS.map((diet) => (
                                <option key={diet} value={diet}>
                                  {t(`dietary.${diet}`)}
                                </option>
                              ))}
                            </Select>
                          </Field>
                          <Field label={t('ai.suggestServingsLabel')} htmlFor="suggest-servings">
                            <Select id="suggest-servings" value={suggestServings} onChange={(event) => setSuggestServings(event.target.value)}>
                              {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                                <option key={count} value={String(count)}>
                                  {count}
                                </option>
                              ))}
                            </Select>
                          </Field>
                          <Field label={t('ai.suggestTimeLabel')} htmlFor="suggest-time">
                            <Select id="suggest-time" value={suggestTime} onChange={(event) => setSuggestTime(event.target.value as 'any' | '30' | '60' | '120')}>
                              <option value="any">{t('ai.suggestTimeAny')}</option>
                              <option value="30">{t('ai.suggestTime30')}</option>
                              <option value="60">{t('ai.suggestTime60')}</option>
                              <option value="120">{t('ai.suggestTime120')}</option>
                            </Select>
                          </Field>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <Button type="submit" size="lg" loading={generating}>
                            {!generating ? <Sparkles className="h-4 w-4" aria-hidden="true" /> : null}
                            {generating ? t('ai.suggestGenerating') : t('ai.suggestSubmit')}
                          </Button>
                          <p className="max-w-xs text-[12.5px] leading-relaxed text-ink-muted">{t('home.aiNote')}</p>
                        </div>
                      </form>

                      {suggestErr ? (
                        <div className="mt-7" role="alert">
                          {suggestErr.code === 'quotaExceeded' ? (
                            quotaErrorPanel(limitForQuota)
                          ) : (
                            <div className="flex items-start gap-3 rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3.5 text-[14px] text-burgundy-deep">
                              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                              <div>
                                <p className="font-semibold">{t('ai.suggestErrorTitle')}</p>
                                <p className="mt-0.5 text-ink-soft">{describeError(t, suggestionError)}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : null}

                      {suggestion ? (
                        <article className="mt-8 border-t border-line pt-7" aria-live="polite">
                          <Badge tone="gold" icon={<Sparkles className="h-3 w-3" aria-hidden="true" />}>
                            {t('ai.suggestResultBadge')}
                          </Badge>
                          <h2 className="mt-4 text-[32px] leading-[1.1] sm:text-[36px]">{suggestion.dishName}</h2>
                          <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-ink-soft">{suggestion.description}</p>
                          <p className="mt-3 max-w-2xl text-[13px] leading-relaxed text-ink-muted">{t('ai.suggestResultDesc')}</p>

                          <dl className="mt-5 grid grid-cols-2 gap-4 rounded-sm border border-line bg-ivory-50 px-4 py-4 sm:grid-cols-4">
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('ai.prepTime')}</dt>
                              <dd className="mt-1 font-display text-[22px] font-semibold leading-none">{suggestion.prepMinutes} {t('common.minutes')}</dd>
                            </div>
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('ai.cookTime')}</dt>
                              <dd className="mt-1 font-display text-[22px] font-semibold leading-none">{suggestion.cookMinutes} {t('common.minutes')}</dd>
                            </div>
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('ai.totalTime')}</dt>
                              <dd className="mt-1 font-display text-[22px] font-semibold leading-none">{suggestion.prepMinutes + suggestion.cookMinutes} {t('common.minutes')}</dd>
                            </div>
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('recipe.servings')}</dt>
                              <dd className="mt-1 font-display text-[22px] font-semibold leading-none">
                                {suggestion.servings} · {t(`difficulty.${suggestion.difficulty}`)}
                              </dd>
                            </div>
                          </dl>

                          {suggestion.missingIngredients.length > 0 ? (
                            <div className="mt-6 rounded-sm border border-burgundy/25 bg-burgundy-tint px-4 py-3.5">
                              <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-burgundy">{t('ai.missingIngredients')}</p>
                              <ul className="mt-2 flex flex-wrap gap-2">
                                {suggestion.missingIngredients.map((item) => (
                                  <li key={item} className="rounded-full border border-burgundy/25 bg-paper px-3 py-1 text-[13px] text-ink-soft">
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          <div className="mt-7 grid gap-8 lg:grid-cols-12">
                            <div className="lg:col-span-5">
                              <h3 className="text-[24px] leading-none">{t('ai.ingredients')}</h3>
                              <ul className="mt-4 divide-y divide-line/70 border-y border-line">
                                {suggestion.ingredients.map((item, index) => (
                                  <li key={`${item.name}-${index}`} className="flex items-baseline justify-between gap-4 py-2.5 text-[14.5px]">
                                    <span className={cn('text-ink-soft', item.missing && 'text-burgundy')}>
                                      {item.name}
                                      {item.missing ? (
                                        <span className="ml-2 rounded-xs bg-burgundy-tint px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-burgundy">
                                          {t('ai.notInYourList')}
                                        </span>
                                      ) : null}
                                    </span>
                                    <span className="shrink-0 text-right font-medium tabular-nums text-ink">{item.quantity}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="lg:col-span-7">
                              <h3 className="text-[24px] leading-none">{t('ai.method')}</h3>
                              <ol className="mt-4 space-y-4">
                                {suggestion.steps.map((step, index) => (
                                  <li key={index} className="flex gap-3.5">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-burgundy/30 bg-burgundy-tint font-display text-[15px] font-semibold text-burgundy">
                                      {index + 1}
                                    </span>
                                    <p className="pt-0.5 text-[15px] leading-[1.75] text-ink-soft">{step}</p>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>

                          {suggestion.tips && suggestion.tips.length > 0 ? (
                            <div className="mt-7 rounded-sm border border-line bg-ivory-50 px-4 py-4">
                              <h3 className="font-display text-[20px] font-semibold">{t('recipe.tips')}</h3>
                              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-soft">
                                {suggestion.tips.map((tip, index) => (
                                  <li key={index}>{tip}</li>
                                ))}
                              </ul>
                            </div>
                          ) : null}

                          <div className="mt-6 rounded-sm border border-[#C8963E]/40 bg-[#FBF3E2] px-4 py-4">
                            <h3 className="flex items-center gap-2 font-display text-[20px] font-semibold text-[#6B4E1E]">
                              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                              {t('ai.safety')}
                            </h3>
                            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#6B4E1E]">
                              {(suggestion.safetyWarnings.length > 0 ? suggestion.safetyWarnings : [t('ai.safetyDefault')]).map((warning, index) => (
                                <li key={index}>{warning}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="mt-7 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center">
                            <Button onClick={() => void handleSaveSuggestion()} loading={savingSuggestion} disabled={Boolean(savedSuggestionId)}>
                              {savedSuggestionId ? <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                              {savedSuggestionId ? t('ai.savedBadge') : t('ai.saveSuggestion')}
                            </Button>
                            <Button variant="outline" onClick={() => void requestSuggestion()} loading={generating}>
                              {!generating ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : null}
                              {t('ai.tryAgain')}
                            </Button>
                            {savedSuggestionId ? <p className="text-[13px] text-ink-muted">{t('ai.savedForLater')}</p> : null}
                          </div>
                        </article>
                      ) : !generating && !suggestErr ? (
                        <div className="mt-7 flex items-center gap-4 rounded-sm border border-dashed border-line-strong bg-ivory-50 px-5 py-5">
                          <Sparkles className="h-5 w-5 shrink-0 text-burgundy" aria-hidden="true" />
                          <div>
                            <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-burgundy">{t('ai.previewMode')}</p>
                            <p className="mt-1 max-w-xl text-[13.5px] leading-relaxed text-ink-muted">{t('ai.suggestResultDesc')}</p>
                          </div>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}

              {/* ------------------------------ RECOGNIZE ------------------------------ */}
              {tab === 'recognize' ? (
                <div role="tabpanel" id="ai-panel-recognize" aria-labelledby="ai-tab-recognize">
                  {!generationConfigured || !user ? (
                    gatePanel()
                  ) : (
                    <>
                      <input
                        ref={fileInputRef}
                        id="recognize-file"
                        type="file"
                        accept={AI_IMAGE_TYPES.join(',')}
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          void handleFile(file);
                          event.target.value = '';
                        }}
                      />

                      {!imageDataUrl ? (
                        <label
                          htmlFor="recognize-file"
                          className="flex cursor-pointer flex-col items-center justify-center rounded-sm border border-dashed border-line-strong bg-ivory-50 px-6 py-12 text-center transition-colors hover:border-burgundy/50 hover:bg-ivory-100"
                        >
                          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-paper text-burgundy">
                            <ImagePlus className="h-6 w-6" aria-hidden="true" />
                          </span>
                          <span className="mt-4 font-display text-[24px] font-semibold leading-tight text-ink">{t('ai.recognizeUpload')}</span>
                          <span className="mt-1.5 text-[13px] text-ink-muted">{t('ai.recognizeUploadHint')}</span>
                          <span className="mt-4 inline-flex h-9 items-center rounded-sm border border-line-strong bg-paper px-4 text-[13.5px] font-medium text-ink">
                            {t('ai.recognizeChoose')}
                          </span>
                        </label>
                      ) : (
                        <div className="grid gap-6 sm:grid-cols-2">
                          <div className="overflow-hidden rounded-sm border border-line bg-ivory-200">
                            <img src={imageDataUrl} alt={t('ai.recognizePreviewAlt')} className="aspect-[4/3] w-full object-cover" />
                          </div>
                          <div className="flex flex-col justify-center">
                            <p className="font-display text-[24px] font-semibold leading-tight text-ink">{t('ai.recognizeUpload')}</p>
                            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-muted">{t('ai.recognizeUploadHint')}</p>
                            <div className="mt-5 flex flex-wrap gap-3">
                              <Button onClick={() => void requestRecognition()} loading={detecting} disabled={detecting}>
                                {!detecting ? <Camera className="h-4 w-4" aria-hidden="true" /> : null}
                                {detecting ? t('ai.recognizeDetecting') : t('ai.recognizeDetect')}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setImageDataUrl(null);
                                  setRecognized(null);
                                  setSelectedRecognized([]);
                                  setRecognizeError(null);
                                  setImageError(null);
                                }}
                              >
                                {t('ai.recognizeRemove')}
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {imageError ? (
                        <p role="alert" className="mt-4 rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3 text-[13.5px] font-medium text-burgundy">
                          {imageError}
                        </p>
                      ) : null}

                      {recognizeErr ? (
                        <div className="mt-6" role="alert">
                          {recognizeErr.code === 'quotaExceeded' ? (
                            quotaErrorPanel(limitForQuota)
                          ) : recognizeErr.code === 'aiNotConfigured' ? (
                            <p className="rounded-sm border border-line bg-ivory-100 px-4 py-3.5 text-[14px] text-ink-soft">{t('ai.recognizeNotConfigured')}</p>
                          ) : (
                            <div className="flex items-start gap-3 rounded-sm border border-burgundy/30 bg-burgundy-tint px-4 py-3.5 text-[14px] text-burgundy-deep">
                              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                              <div>
                                <p className="font-semibold">{t('ai.recognizeErrorTitle')}</p>
                                <p className="mt-0.5 text-ink-soft">{describeError(t, recognizeError)}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : null}

                      {recognized ? (
                        <div className="mt-8 border-t border-line pt-7" aria-live="polite">
                          {recognized.length === 0 ? (
                            <p className="rounded-sm border border-line bg-ivory-100 px-4 py-4 text-[14px] leading-relaxed text-ink-muted">{t('ai.recognizeNone')}</p>
                          ) : (
                            <>
                              <h3 className="text-[26px] leading-tight">{t('ai.recognizeConfirmTitle')}</h3>
                              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ink-muted">{t('ai.recognizeConfirmBody')}</p>

                              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                                {recognized.map((item) => {
                                  const checked = selectedRecognized.includes(item.name);
                                  const inputId = `rec-${item.name}`;
                                  return (
                                    <li key={item.name}>
                                      <label
                                        htmlFor={inputId}
                                        className={cn(
                                          'flex cursor-pointer items-center justify-between gap-3 rounded-sm border px-3.5 py-3 transition-colors',
                                          checked ? 'border-olive/50 bg-olive-tint' : 'border-line bg-ivory-50 hover:border-line-strong',
                                        )}
                                      >
                                        <span className="flex items-center gap-3">
                                          <input
                                            id={inputId}
                                            type="checkbox"
                                            className="checkbox-ink"
                                            checked={checked}
                                            onChange={() =>
                                              setSelectedRecognized((current) =>
                                                checked ? current.filter((name) => name !== item.name) : mergeUnique(current, [item.name]),
                                              )
                                            }
                                          />
                                          <span className="text-[15px] font-medium text-ink">{item.name}</span>
                                        </span>
                                        {item.confidence < 1 ? (
                                          <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-[11.5px] font-medium text-ink-muted">
                                            {t('ai.recognizeConfident', { percent: Math.round(item.confidence * 100) })}
                                          </span>
                                        ) : null}
                                      </label>
                                    </li>
                                  );
                                })}
                              </ul>

                              <div className="mt-5 flex max-w-md items-end gap-2">
                                <div className="flex-1">
                                  <label htmlFor="rec-manual" className="field-label">
                                    {t('ai.recognizeAddManual')}
                                  </label>
                                  <Input
                                    id="rec-manual"
                                    value={manualRecognized}
                                    onChange={(event) => setManualRecognized(event.target.value)}
                                    onKeyDown={(event) => {
                                      if (event.key === 'Enter') {
                                        event.preventDefault();
                                        addManualRecognized();
                                      }
                                    }}
                                    placeholder={t('ai.addIngredient')}
                                    className="h-10 py-2"
                                  />
                                </div>
                                <Button variant="outline" onClick={addManualRecognized} disabled={!manualRecognized.trim()}>
                                  <Plus className="h-4 w-4" aria-hidden="true" />
                                  {t('common.add')}
                                </Button>
                              </div>

                              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                                <Button size="lg" disabled={selectedRecognized.length === 0} onClick={() => confirmRecognized('match')}>
                                  <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                                  {t('ai.recognizeConfirm')}
                                </Button>
                                <Button variant="outline" size="lg" disabled={selectedRecognized.length === 0} onClick={() => confirmRecognized('suggest')}>
                                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                                  {t('ai.recognizeUseForSuggest')}
                                </Button>
                              </div>
                            </>
                          )}
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          {/* ------------------------------ Sidebar ------------------------------ */}
          <aside className="space-y-6 lg:col-span-4 xl:col-span-3">
            <div className="rounded-sm border border-line bg-paper p-6">
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-editorial text-ink-muted">{t('ai.usageTitle')}</h2>
              {usage ? (
                <>
                  <p className="mt-3 font-display text-[30px] font-semibold leading-none text-ink">
                    {usage.used}
                    <span className="text-[20px] font-normal text-ink-muted"> / {usage.limit}</span>
                  </p>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ivory-300" aria-hidden="true">
                    <div
                      className={cn('h-full rounded-full transition-[width]', usage.used >= usage.limit ? 'bg-burgundy' : 'bg-olive')}
                      style={{ width: `${Math.min(100, Math.round((usage.used / Math.max(1, usage.limit)) * 100))}%` }}
                    />
                  </div>
                  <p className="mt-3 text-[13px] leading-relaxed text-ink-muted">{t('ai.usageUsed', { used: usage.used, limit: usage.limit })}</p>
                  <p className="mt-2 flex items-center gap-2">
                    <Badge tone={usage.plan === 'premium' ? 'burgundy' : 'neutral'}>
                      {usage.plan === 'premium' ? t('ai.usagePlanPremium') : t('ai.usagePlanFree')}
                    </Badge>
                  </p>
                  <p className="mt-3 text-[12.5px] leading-relaxed text-ink-muted">{t('ai.usageReset')}</p>
                  {usage.plan !== 'premium' ? (
                    <ButtonLink to="/premium" variant="outline" size="sm" className="mt-4" fullWidth>
                      {t('nav.premium')}
                    </ButtonLink>
                  ) : null}
                </>
              ) : (
                <div className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
                  <Spinner className="h-4 w-4" /> {t('common.loading')}
                </div>
              )}
            </div>

            <div className="rounded-sm border border-line bg-ivory-200/70 p-6">
              <p className="kicker">{t('ai.kicker')}</p>
              <ul className="mt-4 space-y-3.5 text-[13.5px] leading-relaxed text-ink-soft">
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-olive" aria-hidden="true" />
                  <span>{t('ai.matchIntro')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burgundy" aria-hidden="true" />
                  <span>{t('ai.suggestResultDesc')}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-faint" aria-hidden="true" />
                  <span>{t('home.aiNote')}</span>
                </li>
              </ul>
            </div>

            {user ? (
              <ButtonLink to="/my-kitchen" variant="ghost" size="sm" fullWidth>
                {t('kitchen.savedTitle')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </ButtonLink>
            ) : null}
          </aside>
        </div>
      </Container>
    </div>
  );
}

function mergeRecognized(current: RecognizedIngredient[], additions: RecognizedIngredient[]): RecognizedIngredient[] {
  const seen = new Set(current.map((item) => item.name.trim().toLowerCase()));
  const next = [...current];
  for (const item of additions) {
    const key = item.name.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    next.push(item);
  }
  return next;
}
