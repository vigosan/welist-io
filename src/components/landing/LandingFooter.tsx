import { Link } from "@tanstack/react-router";
import { useTranslation } from "@/i18n/service";
import { quiet } from "./styles";

export function LandingFooter() {
  const { t } = useTranslation();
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
    <footer data-testid="landing-footer" className="text-sm">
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
    </footer>
  );
}
