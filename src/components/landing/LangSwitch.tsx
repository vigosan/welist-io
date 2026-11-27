import { setLanguage, useLanguage, useTranslation } from "@/i18n/service";
import { quiet } from "./styles";

export function LangSwitch() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const other = language === "es" ? "en" : "es";
  return (
    <button
      type="button"
      lang={other}
      onClick={() => setLanguage(other)}
      data-testid="lang-switcher"
      className={`${quiet} cursor-pointer`}
    >
      {t("nav.otherLanguage")}
    </button>
  );
}
