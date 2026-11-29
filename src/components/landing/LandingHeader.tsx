import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useTranslation } from "@/i18n/service";
import { LangSwitch } from "./LangSwitch";
import { outline, quiet } from "./styles";
import { ThemeToggle } from "./ThemeToggle";

function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="inline-grid size-9 place-items-center rounded-[9px] bg-fg"
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-desk"
      >
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}

const menuLink =
  "block px-4 py-3 text-sm font-medium text-fg no-underline transition-colors duration-150 hover:bg-bar";

export function LandingHeader() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    setVisible(false);
    const id = setTimeout(() => setMounted(false), 100);
    return () => clearTimeout(id);
  }, [open]);

  const close = () => setOpen(false);

  const links = [
    { to: "/explore", label: t("nav.explore"), id: "explore" },
    { to: "/users", label: t("directory.nav"), id: "users" },
    { to: "/help", label: t("help.nav"), id: "help" },
  ];

  return (
    <header
      data-testid="landing-header"
      className="relative flex items-center justify-between"
    >
      <Link
        to="/"
        data-testid="nav-logo"
        className="flex items-center gap-3 rounded no-underline"
      >
        <LogoMark />
        <span className="font-semibold text-fg">welist</span>
      </Link>
      <div className="flex items-center gap-3 text-sm sm:gap-5">
        <nav className="hidden items-center gap-5 sm:flex">
          {links.map((link) => (
            <Link
              key={link.id}
              to={link.to}
              data-testid={`landing-nav-${link.id}`}
              className={quiet}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <span aria-hidden="true" className="hidden h-4 w-px bg-line sm:block" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <LangSwitch />
        </div>
        <span className="hidden sm:contents">
          <Link
            to="/login"
            data-testid="sign-in-btn"
            className={`${outline} px-3.5 py-1.5`}
          >
            {t("user.signIn")}
          </Link>
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          data-testid="landing-burger"
          aria-label={t("nav.toggleMenu")}
          aria-expanded={open}
          className="grid size-8 cursor-pointer place-items-center rounded-md text-dim transition-[background-color,color,scale] duration-150 ease-out hover:bg-bar hover:text-fg active:scale-[0.97] sm:hidden"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <>
                <line x1="2" y1="2" x2="14" y2="14" />
                <line x1="14" y1="2" x2="2" y2="14" />
              </>
            ) : (
              <>
                <line x1="2" y1="4" x2="14" y2="4" />
                <line x1="2" y1="8" x2="14" y2="8" />
                <line x1="2" y1="12" x2="14" y2="12" />
              </>
            )}
          </svg>
        </button>
      </div>
      {mounted && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={close}
            className={`fixed inset-0 z-40 cursor-default bg-desk/40 backdrop-blur-sm transition-opacity sm:hidden reduced-transparency:bg-desk/85 reduced-transparency:backdrop-blur-none ${visible ? "opacity-100 duration-150" : "opacity-0 duration-100"}`}
          />
          <div
            data-testid="landing-mobile-menu"
            className={`absolute inset-x-0 top-full z-50 mt-3 origin-top-right overflow-hidden rounded-xl border border-line bg-desk py-1 shadow-xl shadow-black/10 transition-[opacity,translate,scale] ease-[cubic-bezier(0.23,1,0.32,1)] sm:hidden motion-reduce:translate-y-0 motion-reduce:scale-100 ${visible ? "translate-y-0 scale-100 opacity-100 duration-150" : "-translate-y-2 scale-[0.98] opacity-0 duration-100"}`}
          >
            {links.map((link) => (
              <Link
                key={link.id}
                to={link.to}
                onClick={close}
                className={menuLink}
              >
                {link.label}
              </Link>
            ))}
            <div className="my-1 border-t border-line" />
            <Link to="/login" onClick={close} className={menuLink}>
              {t("user.signIn")}
            </Link>
          </div>
        </>
      )}
    </header>
  );
}
