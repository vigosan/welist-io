import { Link } from "@tanstack/react-router";
import { useTranslation } from "@/i18n/service";
import { quiet } from "./styles";

export function LandingFooter() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  const links = [
    { to: "/lists", label: t("nav.myLists") },
    { to: "/explore", label: t("nav.explore") },
    { to: "/users", label: t("directory.nav") },
    { to: "/help", label: t("help.nav") },
    { to: "/privacy", label: t("home.footLinkPrivacy") },
    { to: "/terms", label: t("home.footLinkTerms") },
    { to: "/stats", label: t("siteStats.nav") },
  ];
  return (
    <footer
      data-testid="landing-footer"
      className="flex flex-col gap-4 text-sm"
    >
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {links.map((link) => (
          <Link key={link.to} to={link.to} className={quiet}>
            {link.label}
          </Link>
        ))}
        <a href="https://github.com/vigosan/welist-io" className={quiet}>
          GitHub
        </a>
        <span className="sm:ml-auto">
          {t("home.footBy")}{" "}
          <a href="https://vicent.io" className={quiet}>
            Vicent Gozalbes
          </a>
        </span>
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-dim">
        <p>{t("home.footBrandTagline")}</p>
        <p className="flex gap-x-4 font-mono">
          <span>{t("home.footMadeIn", { year })}</span>
          <span>{t("home.footVersion")}</span>
        </p>
      </div>
    </footer>
  );
}
