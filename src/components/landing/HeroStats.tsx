import { Link } from "@tanstack/react-router";
import { useStats } from "@/hooks/useList";
import { useLanguage, useTranslation } from "@/i18n/service";
import { formatter } from "./format";
import { link } from "./styles";

export function HeroStats() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { data: stats } = useStats();
  if (!stats) return null;

  const format = formatter(language);

  return (
    <p
      data-testid="hero-stats"
      className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 rounded-full border border-line px-3.5 py-1.5 text-[0.8125rem] text-dim"
    >
      <span>
        <b
          data-testid="hero-stats-total"
          className="font-semibold tabular-nums text-fg"
        >
          {format.number(stats.lists)}
        </b>{" "}
        {t("siteStats.pillLists", { count: stats.lists })}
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
