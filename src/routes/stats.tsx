import { createFileRoute } from "@tanstack/react-router";
import { type Format, formatter } from "@/components/landing/format";
import { LandingPage } from "@/components/landing/LandingPage";
import { heading } from "@/components/landing/styles";
import { useStats, useStatsHistory } from "@/hooks/useList";
import { useLanguage, useTranslation } from "@/i18n/service";
import {
  createdInLast,
  type StatsDay,
  type StatsWeek,
  today,
  weekly,
} from "@/lib/site-stats";
import type { AppStats } from "@/services/lists.service";

export const Route = createFileRoute("/stats")({
  component: StatsPage,
});

const axis = "fill-dim font-mono text-[22px] sm:text-[11px]";

const W = 720;
const H = 180;
const LEFT = 52;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 36;

function niceMax(value: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  const nice =
    [1, 2, 2.5, 5, 10].map((m) => m * step).find((n) => n * 4 >= value) ??
    step * 10;
  return nice * 4;
}

const ticks = (max: number) => [0, 1, 2, 3, 4].map((i) => (max / 4) * i);

function WeeklyBars({
  weeks,
  label,
  format,
}: {
  weeks: StatsWeek[];
  label: string;
  format: Format;
}) {
  const max = niceMax(Math.max(...weeks.map((w) => w.lists)));
  const band = (W - LEFT - RIGHT) / weeks.length;
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full overflow-visible"
      role="img"
      aria-label={label}
    >
      {ticks(max).map((v) => (
        <g key={v}>
          <line
            x1={LEFT}
            x2={W - RIGHT}
            y1={y(v)}
            y2={y(v)}
            className="stroke-line"
          />
          <text x={LEFT - 8} y={y(v) + 4} textAnchor="end" className={axis}>
            {format.number(v)}
          </text>
        </g>
      ))}
      {weeks.map((w, i) => (
        <g key={w.week}>
          <rect
            x={LEFT + i * band + band * 0.15}
            y={y(w.lists)}
            width={band * 0.7}
            height={y(0) - y(w.lists)}
            className="fill-fg"
          >
            <title>{`${format.day(w.week)}: ${format.number(w.lists)}`}</title>
          </rect>
          {(i === 0 ||
            w.week.slice(0, 7) !== weeks[i - 1].week.slice(0, 7)) && (
            <text
              x={LEFT + i * band + band / 2}
              y={H - 6}
              textAnchor="middle"
              className={axis}
            >
              {format.month(w.week)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function Figure({
  value,
  label,
  testid,
}: {
  value: string;
  label: string;
  testid: string;
}) {
  return (
    <div className="flex flex-col gap-0.5 border-t border-line pt-3">
      <span
        data-testid={testid}
        className="text-2xl font-semibold tabular-nums text-fg"
      >
        {value}
      </span>
      <span className="text-sm">{label}</span>
    </div>
  );
}

function Delta({
  value,
  label,
  testid,
  format,
}: {
  value: number;
  label: string;
  testid: string;
  format: Format;
}) {
  return (
    <span data-testid={testid}>
      <b className="font-mono text-xl font-semibold tabular-nums text-fg">
        +{format.number(value)}
      </b>{" "}
      {label}
    </span>
  );
}

function StatsView({
  stats,
  days,
}: {
  stats: AppStats;
  days: StatsDay[] | undefined;
}) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const format = formatter(language);
  const now = today();
  const weeks = days ? weekly(days, now) : [];
  return (
    <>
      <section className="flex flex-col gap-3">
        <p
          data-testid="stats-total"
          className="text-6xl font-semibold tracking-tight tabular-nums text-fg sm:text-7xl"
        >
          {format.number(stats.lists)}
        </p>
        <p>
          {days?.[0]
            ? t("siteStats.total", { date: format.day(days[0].date) })
            : t("siteStats.totalNoDate")}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Figure
            value={format.number(stats.lists)}
            label={t("siteStats.lists")}
            testid="stats-lists"
          />
          <Figure
            value={format.number(stats.users)}
            label={t("siteStats.people")}
            testid="stats-people"
          />
        </div>
        {days && (
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <Delta
              value={createdInLast(days, 7, now)}
              label={t("siteStats.lastWeek")}
              testid="stats-week"
              format={format}
            />
            <Delta
              value={createdInLast(days, 30, now)}
              label={t("siteStats.lastMonth")}
              testid="stats-month"
              format={format}
            />
          </div>
        )}
      </section>

      {weeks.length > 0 && (
        <article data-testid="stats-weekly" className="flex flex-col gap-6">
          <h2 className={heading}>{t("siteStats.weeklyTitle")}</h2>
          <WeeklyBars
            weeks={weeks}
            label={t("siteStats.weeklyTitle")}
            format={format}
          />
        </article>
      )}

      <article className="flex flex-col gap-6">
        <h2 className={heading}>{t("siteStats.howTitle")}</h2>
        <ul className="flex flex-col gap-3 leading-relaxed">
          {[t("siteStats.how1"), t("siteStats.how2"), t("siteStats.how3")].map(
            (item, index) => (
              <li key={item} className="sm:grid sm:grid-cols-[2.5rem_1fr]">
                <span className="hidden font-mono text-xs leading-7 tabular-nums text-dim sm:inline">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            )
          )}
        </ul>
      </article>
    </>
  );
}

function StatsPage() {
  const { t } = useTranslation();
  const stats = useStats();
  const history = useStatsHistory();
  return (
    <LandingPage>
      <section className="flex flex-col gap-5">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance text-fg sm:text-5xl">
          {t("siteStats.title")}
        </h1>
        <p className="max-w-xl text-lg text-pretty">{t("siteStats.lede")}</p>
      </section>
      {stats.data ? (
        <StatsView stats={stats.data} days={history.data?.days} />
      ) : (
        stats.isError && <p data-testid="stats-error">{t("siteStats.error")}</p>
      )}
    </LandingPage>
  );
}
