import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "@/i18n/service";

type ThemeChoice = "system" | "light" | "dark";

const ORDER: ThemeChoice[] = ["system", "light", "dark"];

const LABELS: Record<ThemeChoice, string> = {
  system: "nav.themeSystem",
  light: "nav.themeLight",
  dark: "nav.themeDark",
};

const icons: Record<ThemeChoice, ReactNode> = {
  system: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />,
};

function applyTheme() {
  (window as unknown as { applyTheme?: () => void }).applyTheme?.();
}

export function ThemeToggle() {
  const { t } = useTranslation();
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    applyTheme();
    setChoice(
      (document.documentElement.dataset.choice as ThemeChoice) ?? "system"
    );
  }, []);

  function toggle() {
    const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
    try {
      localStorage.setItem("theme", next);
    } catch {}
    applyTheme();
    setChoice(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-testid="theme-toggle"
      aria-label={t(LABELS[choice])}
      title={t(LABELS[choice])}
      className="grid size-8 cursor-pointer place-items-center rounded-md text-dim transition-[background-color,color,scale] duration-150 ease-out hover:bg-bar hover:text-fg active:scale-[0.97]"
    >
      <svg
        key={choice}
        viewBox="0 0 24 24"
        width={18}
        height={18}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="transition-[opacity,scale,filter] duration-200 ease-out starting:scale-25 starting:opacity-0 starting:blur-xs motion-reduce:starting:scale-100 motion-reduce:starting:blur-none"
      >
        {icons[choice]}
      </svg>
    </button>
  );
}
