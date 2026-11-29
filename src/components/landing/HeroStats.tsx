import { Link } from "@tanstack/react-router";
import { useStats, useStatsHistory } from "@/hooks/useList";
import { useLanguage, useTranslation } from "@/i18n/service";
import { createdInLast, growth, today } from "@/lib/site-stats";
import { formatter } from "./format";
import { link } from "./styles";

const SPARK_W = 56;
const SPARK_H = 18;
const SPARK_DAYS = 60;

function Sparkline({ series }: { series: number[] }) {
  const min = series[0];
  const span = Math.max(series[series.length - 1] - min, 1);
  const x = (i: number) =>
    (i / Math.max(series.length - 1, 1)) * (SPARK_W - 2) + 1;
  const y = (count: number) =>
    SPARK_H - 2 - ((count - min) / span) * (SPARK_H - 4);
  const last = series.length - 1;

  return (
    <svg
      viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
      width={SPARK_W}
      height={SPARK_H}
      aria-hidden="true"
      className="flex-none overflow-visible text-fg"
    >
      <polyline
        points={series.map((count, i) => `${x(i)},${y(count)}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={x(last)} cy={y(series[last])} r={2} fill="currentColor" />
    </svg>
  );
}

export function HeroStats() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { data: stats } = useStats();
  const { data: history } = useStatsHistory();
  if (!stats) return null;

  const format = formatter(language);
  const now = today();
  const days = history?.days;
  const week = days ? createdInLast(days, 7, now) : 0;

  return (
    <p
      data-testid="hero-stats"
      className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border border-line px-3.5 py-1.5 text-[0.8125rem] text-dim"
    >
      {days && days.length > 0 && (
        <Sparkline series={growth(days, stats.lists, SPARK_DAYS, now)} />
      )}
      <span>
        <b
          data-testid="hero-stats-total"
          className="font-semibold tabular-nums text-fg"
        >
          {format.number(stats.lists)}
        </b>{" "}
        {t("siteStats.pillLists", { count: stats.lists })}
        {week > 0 && (
          <>
            {" · "}
            <span
              data-testid="hero-stats-week"
              className="tabular-nums text-fg"
            >
              +{format.number(week)}
            </span>{" "}
            {t("siteStats.lastWeek")}
          </>
        )}
      </span>
      <Link
        to="/stats"
        data-testid="hero-stats-link"
        className={`${link} -my-1.5 inline-block py-1.5`}
      >
        {t("siteStats.nav")} →
      </Link>
    </p>
  );
}
