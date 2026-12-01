import { createFileRoute } from "@tanstack/react-router";
import { type Format, formatter } from "@/components/landing/format";
import { LandingPage } from "@/components/landing/LandingPage";
import { heading } from "@/components/landing/styles";
import { useStats, useStatsHistory } from "@/hooks/useList";
import { useLanguage, useTranslation } from "@/i18n/service";
import {
  createdInLast,
  partialWeek,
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
  partial,
  partialLabel,
}: {
  weeks: StatsWeek[];
  label: string;
  format: Format;
  partial: (week: string) => boolean;
  partialLabel: string;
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
          <g
            data-partial={partial(w.week) || undefined}
            className={partial(w.week) ? "opacity-40" : undefined}
          >
            <rect
              x={LEFT + i * band + band * 0.15}
              y={y(w.lists)}
              width={band * 0.7}
              height={y(0) - y(w.lists)}
              className="fill-fg"
            >
              <title>
                {`${format.day(w.week)}: ${format.number(w.lists)}${partial(w.week) ? ` · ${partialLabel}` : ""}`}
              </title>
            </rect>
          </g>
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
  const partial = (week: string) =>
    days?.[0] ? partialWeek(week, days[0].date, now) : false;
  return (
    <>
      <section className="flex flex-col gap-3">
        <p data-testid="stats-total-label" className="text-pretty">
          {days?.[0]
            ? t("siteStats.total", { date: format.day(days[0].date) })
            : t("siteStats.totalNoDate")}
        </p>
        <p
          data-testid="stats-total"
          className="text-6xl font-semibold tracking-tight tabular-nums text-fg sm:text-7xl"
        >
          {format.number(stats.lists)}
        </p>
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
            partial={partial}
            partialLabel={t("siteStats.partialWeekTitle")}
          />
          {weeks.some((w) => partial(w.week)) && (
            <p
              data-testid="stats-weekly-partial"
              className="flex items-center gap-2 text-sm"
            >
              <span
                aria-hidden="true"
                className="size-2.5 rounded-sm bg-fg opacity-40"
              />
              {t("siteStats.partialWeek")}
            </p>
          )}
        </article>
      )}

      {stats.users > 0 && (
        <p
          data-testid="stats-people-figure"
          className="flex flex-wrap items-baseline gap-x-2"
        >
          <span
            data-testid="stats-people"
            className="text-3xl font-semibold tracking-tight tabular-nums text-fg"
          >
            {format.number(stats.users)}
          </span>{" "}
          <span className="text-sm">
            {t("siteStats.people", { count: stats.users })}
          </span>
        </p>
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
