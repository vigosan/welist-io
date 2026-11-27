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
        <span className="sm:ml-auto">
          {t("home.footBy")}{" "}
          <a href="https://vicent.io" className={quiet}>
            Vicent Gozalbes
          </a>
        </span>
      </div>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs text-dim">
        <span>{t("home.footBrandTagline")}</span>
        <span className="font-mono">{t("home.footMadeIn", { year })}</span>
        <span className="font-mono">{t("home.footVersion")}</span>
      </p>
    </footer>
  );
}
