import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, AlertTriangle, Clock3, Coins, Info, Sparkles, TrendingUp } from 'lucide-react';
import type { AdminAiUsageRow } from '@/types';
import { getAdminUsage, type AdminUsageData } from '@/lib/api/admin';
import { describeError } from '@/lib/errors';
import { useLocale } from '@/hooks/useLocale';
import { useSeo } from '@/hooks/useSeo';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ErrorState, Skeleton } from '@/components/ui/Feedback';

const COLORS = {
  match: '#803D35',
  suggest: '#78815B',
  recognize: '#C8963E',
  errors: '#B4534B',
  line: '#E5DFD2',
  ink: '#29251F',
  muted: '#7A7368',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFDF9',
  border: '1px solid #E5DFD2',
  borderRadius: 2,
  fontSize: 13,
  color: COLORS.ink,
  boxShadow: '0 10px 30px -12px rgba(41,37,31,0.25)',
};

const STATUS_TONE: Record<AdminAiUsageRow['status'], BadgeTone> = {
  success: 'olive',
  error: 'burgundy',
  rate_limited: 'gold',
};

export default function AdminUsagePage() {
  const { t, number, date } = useLocale();
  const [data, setData] = useState<AdminUsageData | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useSeo({ title: t('admin.usageTitle'), noindex: true });

  useEffect(() => {
    let active = true;
    setError(null);
    getAdminUsage(14)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err: unknown) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const summary = useMemo(() => {
    if (!data) return null;
    const daily = data.daily;
    const totalRequests = daily.reduce((sum, point) => sum + point.match + point.suggest + point.recognize, 0);
    const totalErrors = daily.reduce((sum, point) => sum + point.errors, 0);
    const successRate = totalRequests > 0 ? Math.max(0, Math.round((1 - totalErrors / totalRequests) * 1000) / 10) : 100;
    const totalTokens = daily.reduce((sum, point) => sum + point.tokens, 0);
    const modeTotals = {
      match: daily.reduce((sum, point) => sum + point.match, 0),
      suggest: daily.reduce((sum, point) => sum + point.suggest, 0),
      recognize: daily.reduce((sum, point) => sum + point.recognize, 0),
    };
    const latencies = data.recent
      .map((row) => row.latencyMs)
      .filter((value): value is number => value !== null && Number.isFinite(value));
    const avgLatency = latencies.length > 0 ? Math.round(latencies.reduce((sum, value) => sum + value, 0) / latencies.length) : null;
    return { totalRequests, totalErrors, successRate, totalTokens, modeTotals, avgLatency };
  }, [data]);

  if (error) return <ErrorState message={describeError(t, error)} onRetry={() => setReloadKey((key) => key + 1)} />;

  const modeLabel = (mode: AdminAiUsageRow['mode']) =>
    mode === 'match' ? t('admin.modeMatch') : mode === 'suggest' ? t('admin.modeSuggest') : t('admin.modeRecognize');
  const statusLabel = (status: AdminAiUsageRow['status']) =>
    status === 'success' ? t('admin.statusSuccess') : status === 'rate_limited' ? t('admin.statusRateLimited') : t('admin.statusError');

  const pieData = summary
    ? [
        { key: 'match', name: t('admin.modeMatch'), value: summary.modeTotals.match, color: COLORS.match },
        { key: 'suggest', name: t('admin.modeSuggest'), value: summary.modeTotals.suggest, color: COLORS.suggest },
        { key: 'recognize', name: t('admin.modeRecognize'), value: summary.modeTotals.recognize, color: COLORS.recognize },
      ]
    : [];

  const kpis = summary
    ? [
        { label: t('admin.usageTotalRequests'), value: number(summary.totalRequests), icon: Activity },
        { label: t('admin.usageSuccessRate'), value: `${number(summary.successRate, { maximumFractionDigits: 1 })}%`, icon: TrendingUp },
        { label: t('admin.usageTotalTokens'), value: number(summary.totalTokens), icon: Coins },
        { label: t('admin.usageAvgLatency'), value: summary.avgLatency !== null ? `${number(summary.avgLatency)} ms` : '—', icon: Clock3 },
      ]
    : [];

  const errorRows = data ? (data.errors.length > 0 ? data.errors : []) : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[28px] leading-tight">{t('admin.usageTitle')}</h2>
        <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-ink-muted">{t('admin.usageSubtitle')}</p>
      </div>

      {data?.illustrative ? (
        <div className="flex items-start gap-3 rounded-sm border border-[#C8963E]/40 bg-[#FBF3E2] px-4 py-3.5 text-[13.5px] leading-relaxed text-[#6B4E1E]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{t('admin.usageDemoNote')}</p>
        </div>
      ) : null}

      {!data || !summary ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-full" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="h-80 w-full lg:col-span-8" />
            <Skeleton className="h-80 w-full lg:col-span-4" />
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          {/* KPI cards */}
          <section aria-label={t('admin.usageTitle')} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div key={kpi.label} className="rounded-sm border border-line bg-paper p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">{kpi.label}</p>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-ivory-50 text-burgundy">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-[34px] font-semibold leading-none text-ink tabular-nums">{kpi.value}</p>
                </div>
              );
            })}
          </section>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-sm border border-line bg-paper lg:col-span-8" aria-labelledby="usage-by-day-title">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                <h3 id="usage-by-day-title" className="font-display text-[22px] font-semibold leading-tight">
                  {t('admin.usageByDay')}
                </h3>
                <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-muted">{t('admin.usageLast14')}</span>
              </div>
              <div className="px-3 py-5 sm:px-5">
                <div className="h-[290px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="28%">
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.line} />
                      <XAxis
                        dataKey="day"
                        tickFormatter={(value: string) => String(value).slice(5)}
                        tick={{ fill: COLORS.muted, fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: COLORS.line }}
                        minTickGap={16}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: COLORS.muted, fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={44}
                      />
                      <Tooltip
                        contentStyle={TOOLTIP_STYLE}
                        cursor={{ fill: 'rgba(128,61,53,0.06)' }}
                        labelFormatter={(label) => String(label)}
                        formatter={(value, name) => [number(Number(value) || 0), String(name)]}
                      />
                      <Bar dataKey="match" name={t('admin.modeMatch')} stackId="requests" fill={COLORS.match} radius={[0, 0, 0, 0]} />
                      <Bar dataKey="suggest" name={t('admin.modeSuggest')} stackId="requests" fill={COLORS.suggest} />
                      <Bar dataKey="recognize" name={t('admin.modeRecognize')} stackId="requests" fill={COLORS.recognize} radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[12px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS.match }} aria-hidden="true" />
                    {t('admin.modeMatch')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS.suggest }} aria-hidden="true" />
                    {t('admin.modeSuggest')}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS.recognize }} aria-hidden="true" />
                    {t('admin.modeRecognize')}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-sm border border-line bg-paper lg:col-span-4" aria-labelledby="usage-by-mode-title">
              <div className="border-b border-line px-5 py-4">
                <h3 id="usage-by-mode-title" className="font-display text-[22px] font-semibold leading-tight">
                  {t('admin.usageByMode')}
                </h3>
              </div>
              <div className="px-4 py-5 sm:px-5">
                {summary.totalRequests === 0 ? (
                  <p className="py-10 text-center text-sm text-ink-muted">{t('admin.usageNoErrors')}</p>
                ) : (
                  <>
                    <div className="h-[200px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={52}
                            outerRadius={82}
                            paddingAngle={2}
                            stroke="#FFFDF9"
                            strokeWidth={2}
                          >
                            {pieData.map((entry) => (
                              <Cell key={entry.key} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value, name) => [number(Number(value) || 0), String(name)]} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className="mt-3 space-y-2 border-t border-line pt-3">
                      {pieData.map((entry) => (
                        <li key={entry.key} className="flex items-center justify-between gap-3 text-[13px]">
                          <span className="inline-flex items-center gap-2 text-ink-soft">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden="true" />
                            {entry.name}
                          </span>
                          <span className="font-medium tabular-nums text-ink">
                            {number(entry.value)}
                            <span className="ml-1.5 text-[12px] font-normal text-ink-muted">
                              ({summary.totalRequests > 0 ? Math.round((entry.value / summary.totalRequests) * 100) : 0}%)
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* Errors */}
          <section className="rounded-sm border border-line bg-paper" aria-labelledby="usage-errors-title">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <h3 id="usage-errors-title" className="font-display text-[22px] font-semibold leading-tight">
                {t('admin.usageErrors')}
              </h3>
              <Badge tone={errorRows.length > 0 ? 'burgundy' : 'olive'} icon={<AlertTriangle className="h-3 w-3" aria-hidden="true" />}>
                {number(errorRows.length)}
              </Badge>
            </div>
            {errorRows.length === 0 ? (
              <p className="px-5 py-8 text-sm text-ink-muted">{t('admin.usageNoErrors')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-line bg-ivory-100 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableUser')}</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableMode')}</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableStatus')}</th>
                      <th scope="col" className="px-4 py-2.5">Code</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableLatency')}</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableWhen')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {errorRows.map((row) => (
                      <tr key={row.id}>
                        <td className="px-4 py-3 text-ink-soft">{row.userEmail ?? '—'}</td>
                        <td className="px-4 py-3 text-ink-soft">{modeLabel(row.mode)}</td>
                        <td className="px-4 py-3">
                          <Badge tone={STATUS_TONE[row.status]}>{statusLabel(row.status)}</Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-ink-muted">{row.errorCode ?? '—'}</td>
                        <td className="px-4 py-3 tabular-nums text-ink-soft">{row.latencyMs !== null ? `${number(row.latencyMs)} ms` : '—'}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-[12.5px] text-ink-muted">{date(row.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Recent requests */}
          <section className="rounded-sm border border-line bg-paper" aria-labelledby="usage-recent-title">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <h3 id="usage-recent-title" className="inline-flex items-center gap-2 font-display text-[22px] font-semibold leading-tight">
                <Sparkles className="h-4 w-4 text-burgundy" aria-hidden="true" />
                {t('admin.usageRecent')}
              </h3>
              <span className="text-[12px] text-ink-muted">{number(data.recent.length)}</span>
            </div>
            {data.recent.length === 0 ? (
              <p className="px-5 py-8 text-sm text-ink-muted">{t('admin.recentCommentsEmpty')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left text-[13.5px]">
                  <thead>
                    <tr className="border-b border-line bg-ivory-100 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableUser')}</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableMode')}</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableStatus')}</th>
                      <th scope="col" className="px-4 py-2.5">Model</th>
                      <th scope="col" className="px-4 py-2.5 text-right">{t('admin.usageTableTokens')}</th>
                      <th scope="col" className="px-4 py-2.5 text-right">{t('admin.usageTableLatency')}</th>
                      <th scope="col" className="px-4 py-2.5">{t('admin.usageTableWhen')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {data.recent.map((row) => (
                      <tr key={row.id} className="hover:bg-ivory-50/70">
                        <td className="max-w-[220px] truncate px-4 py-3 text-ink-soft">{row.userEmail ?? '—'}</td>
                        <td className="px-4 py-3 text-ink-soft">
                          {modeLabel(row.mode)}
                          {row.locale ? <span className="ml-2 text-[11px] uppercase tracking-[0.08em] text-ink-faint">{row.locale}</span> : null}
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={STATUS_TONE[row.status]}>{statusLabel(row.status)}</Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-ink-muted">{row.model ?? '—'}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{row.totalTokens !== null ? number(row.totalTokens) : '—'}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{row.latencyMs !== null ? `${number(row.latencyMs)} ms` : '—'}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-[12.5px] text-ink-muted">{date(row.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
