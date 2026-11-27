import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { button, rise } from "@/components/landing/styles";
import { Skeleton } from "@/components/Skeleton";
import { Progress, SectionHeading, SectionKicker } from "@/components/ui";
import { useCachedSession } from "@/hooks/useCachedSession";
import { useCreateList, useStats, useUserDirectory } from "@/hooks/useList";
import { useTranslation } from "@/i18n/service";
import {
  doneCountFromProgress,
  flagsFromOrder,
  shuffledOrder,
} from "@/lib/scrollMark";

export const Route = createFileRoute("/")({
  component: HomePage,
});

const PREVIEW_FEATURED = {
  name: "Pueblos más bonitos de España",
  slug: "pueblos-mas-bonitos-espana",
  items: [
    { id: "p1", text: "Osuna, Sevilla", done: true },
    { id: "p2", text: "Zafra, Badajoz", done: true },
    { id: "p3", text: "Ribadeo, Lugo", done: true },
    { id: "p4", text: "Sigüenza, Guadalajara", done: false },
    { id: "p5", text: "Cardona, Barcelona", done: false },
  ],
  participantCount: 3,
};

function useFadeIn() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = "0";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.opacity = "";
          el.style.animation = "fadeInUp 0.6s ease-out both";
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function usePreviewScroll(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const { top } = el.getBoundingClientRect();
      const travel = window.innerHeight * 0.8;
      setProgress(
        Math.min(1, Math.max(0, (window.innerHeight - top) / travel))
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
  return { progress, reduced };
}

function HeroBadge() {
  const { t } = useTranslation();
  return (
    <span
      data-testid="hero-badge"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-desk px-2.5 py-1 text-xs text-dim"
    >
      <span className="rounded-full bg-fg px-2 py-px text-[10px] font-semibold uppercase tracking-[0.04em] text-desk">
        {t("home.heroBadgeTag")}
      </span>
      <span>{t("home.heroBadgeText")}</span>
    </span>
  );
}

const wordDelays = ["delay-0", "delay-40", "delay-80"];

function Headline() {
  const { t } = useTranslation();
  const words = t("home.headline").split(".").filter(Boolean);
  return (
    <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance text-fg sm:text-5xl">
      {words.map((word, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: word order is stable
          key={i}
        >
          {i > 0 && " "}
          <span
            className={`${rise} inline-block ${wordDelays[i] ?? "delay-80"}`}
          >
            {word.trim()}.
          </span>
        </span>
      ))}
    </h1>
  );
}

function CreateForm() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [focused, setFocused] = useState(false);
  const createList = useCreateList();
  const { t } = useTranslation();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed)
      createList.mutate(trimmed, {
        onSuccess: (list) =>
          navigate({ to: "/lists/$listId", params: { listId: list.id } }),
      });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={[
        "flex w-full items-center gap-1.5 rounded-xl border bg-desk p-1.5 transition-[border-color,box-shadow] duration-200",
        focused
          ? "border-dim shadow-[0_10px_30px_-20px_rgba(0,0,0,0.25)]"
          : "border-line",
      ].join(" ")}
    >
      <span aria-hidden="true" className="ml-2 text-dim">
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={t("home.listNamePlaceholder")}
        aria-label={t("home.listNameAriaLabel")}
        data-testid="list-name-input"
        className="min-w-0 flex-1 bg-transparent px-1 py-1.5 text-[15px] text-fg placeholder-dim outline-none focus-visible:outline-none!"
      />
      <kbd className="mr-1 hidden rounded border border-line px-1 py-px font-mono text-[10px] text-dim sm:inline-block">
        ⏎
      </kbd>
      <button
        type="submit"
        disabled={!name.trim() || createList.isPending}
        data-testid="create-list-btn"
        className={`${button} shrink-0 px-4 py-2 text-sm`}
      >
        {createList.isPending ? "…" : `${t("home.createList")} →`}
      </button>
    </form>
  );
}

function MetaRow() {
  const { t } = useTranslation();
  const items = [
    t("home.metaNoSignup"),
    t("home.metaFreeStart"),
    t("home.metaSell"),
  ];
  return (
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-dim">
      {items.map((label) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-grid h-3.5 w-3.5 place-items-center rounded-full bg-fg text-desk"
          >
            <svg
              aria-hidden="true"
              width="8"
              height="8"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </span>
          {label}
        </span>
      ))}
    </div>
  );
}

type ExploreItem = {
  id: string;
  text: string;
  done: boolean;
};

function PreviewRow({ item, idx }: { item: ExploreItem; idx: number }) {
  return (
    <div
      data-testid="preview-row"
      data-done={item.done}
      className="flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-150 hover:bg-ground"
    >
      <span
        aria-hidden="true"
        className={[
          "inline-grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          item.done ? "border-fg bg-fg" : "border-line bg-desk",
        ].join(" ")}
      >
        <svg
          aria-hidden="true"
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-desk transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{
            opacity: item.done ? 1 : 0,
            transform: item.done ? "scale(1)" : "scale(0.4)",
            filter: item.done ? "blur(0px)" : "blur(2px)",
          }}
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </span>
      <span
        className={[
          "flex-1 text-left text-[15px] leading-tight transition-[color,text-decoration-color] duration-500",
          item.done
            ? "text-dim line-through decoration-dim"
            : "text-fg decoration-transparent",
        ].join(" ")}
      >
        {item.text}
      </span>
      {idx < 3 && (
        <span
          aria-hidden="true"
          className="inline-grid h-[22px] w-[22px] place-items-center rounded-full bg-fg font-mono text-[10px] font-medium text-desk"
        >
          {String.fromCharCode(67 + idx)}
        </span>
      )}
    </div>
  );
}

function ProductPreview() {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const { progress, reduced } = usePreviewScroll(ref);
  const featured = PREVIEW_FEATURED;
  const total = featured.items.length;
  const [order] = useState(() => shuffledOrder(total));

  const doneFlags = reduced
    ? featured.items.map((i) => i.done)
    : flagsFromOrder(order, doneCountFromProgress(progress, total));

  const items = featured.items.map((it, i) => ({
    ...it,
    done: doneFlags[i] ?? false,
  }));
  const done = doneFlags.filter(Boolean).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const slug = featured.slug;

  return (
    <div ref={ref} className="relative" data-testid="product-preview">
      <div className="scroll-straighten overflow-hidden rounded-xl border border-line bg-desk shadow-2xl shadow-black/15">
        <div className="flex items-center gap-2 border-b border-line bg-ground px-3.5 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="ml-2 flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-md bg-bar px-3 py-1 font-mono text-[11px] text-dim">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 shrink-0 rounded-full border border-dim"
            />
            welist.io/
            <strong className="truncate font-medium text-fg">{slug}</strong>
          </span>
        </div>

        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 text-left">
              <h3
                className="truncate text-lg font-semibold leading-tight tracking-tight text-fg"
                data-testid="preview-title"
              >
                {featured.name}
              </h3>
              <p className="mt-0.5 text-sm text-dim">
                {t("home.previewItems", { count: total })}
                {` · ${t("home.previewChallengers", { count: featured.participantCount })}`}
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                aria-label="Share"
                className="inline-grid h-7 w-7 cursor-pointer place-items-center rounded-md border border-line bg-desk text-dim transition hover:border-dim hover:text-fg"
              >
                <svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
                </svg>
              </button>
            </div>
          </div>

          <Progress value={pct} className="mt-4 h-1.5" />
          <div className="mt-2 flex justify-between font-mono text-[11px] text-dim">
            <span>{t("home.previewCompletedShort", { done, total })}</span>
            <span className="font-medium text-fg">{pct}%</span>
          </div>

          <div className="mt-5 flex flex-col gap-1">
            {items.slice(0, 5).map((item, idx) => (
              <PreviewRow key={item.id} item={item} idx={idx} />
            ))}
          </div>
        </div>
      </div>

      {featured.participantCount > 0 ? (
        <div
          data-testid="preview-float"
          className="absolute -bottom-5 right-3 flex items-center gap-3 rounded-xl bg-fg px-4 py-3 text-desk shadow-[0_18px_40px_-16px_rgba(0,0,0,0.4)] sm:right-6"
          style={{ animation: "float-y 4s ease-in-out infinite" }}
        >
          <span className="font-mono text-[20px] font-medium tracking-[-0.02em]">
            +{featured.participantCount}
          </span>
          <span className="text-xs leading-tight">
            {t("home.previewFloatTook")}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function Hero() {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col items-center gap-6 text-center lg:pt-4">
      <div className={rise}>
        <HeroBadge />
      </div>
      <Headline />
      <p className={`${rise} max-w-xl text-lg text-pretty delay-110`}>
        {t("home.tagline")}
      </p>
      <div
        className={`${rise} flex w-full max-w-lg flex-col items-center gap-4 delay-150`}
      >
        <CreateForm />
        <MetaRow />
      </div>
      <div className={`${rise} delay-180`}>
        <ProofAvatars />
      </div>
      <div className={`${rise} mt-6 self-stretch delay-210`}>
        <ProductPreview />
      </div>
    </section>
  );
}

function StepIcon({ kind }: { kind: "plus" | "share" | "bolt" }) {
  return (
    <span className="inline-grid h-9 w-9 place-items-center rounded-[10px] border border-black/[0.08] bg-canvas text-ink dark:border-white/[0.08] dark:bg-canvas-dark dark:text-paper">
      <svg
        aria-hidden="true"
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === "plus" && <path d="M12 5v14M5 12h14" />}
        {kind === "share" && (
          <>
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
          </>
        )}
        {kind === "bolt" && (
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        )}
      </svg>
    </span>
  );
}

function HowItWorks() {
  const { t } = useTranslation();
  const ref = useFadeIn();

  const steps: {
    num: string;
    title: string;
    desc: string;
    icon: "plus" | "share" | "bolt";
  }[] = [
    {
      num: "01",
      title: t("home.step1Title"),
      desc: t("home.step1Desc"),
      icon: "plus",
    },
    {
      num: "02",
      title: t("home.step2Title"),
      desc: t("home.step2Desc"),
      icon: "share",
    },
    {
      num: "03",
      title: t("home.step3Title"),
      desc: t("home.step3Desc"),
      icon: "bolt",
    },
  ];

  return (
    <section className="border-t border-black/[0.08] px-4 py-20 sm:px-12 dark:border-white/[0.08]">
      <div ref={ref} className="mx-auto max-w-[1240px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionKicker>{t("home.howKicker")}</SectionKicker>
            <div className="mt-3.5 max-w-[16ch]">
              <SectionHeading size="lg">{t("home.howHeadline")}</SectionHeading>
            </div>
          </div>
          <Link
            to="/explore"
            className="rounded-full border border-black/[0.08] px-3.5 py-2 text-[13px] text-muted no-underline hover:border-ink hover:text-ink transition-colors dark:border-white/[0.08] dark:hover:border-paper dark:hover:text-paper"
          >
            {t("home.howDemoCta")}
          </Link>
        </div>

        <div className="grid gap-px overflow-hidden rounded-3xl border border-black/[0.08] bg-black/[0.08] sm:grid-cols-3 dark:border-white/[0.08] dark:bg-white/[0.08]">
          {steps.map((s, i) => (
            <div
              key={s.num}
              className="flex flex-col gap-4 bg-canvas p-7 transition-colors duration-300 hover:bg-canvas/60 dark:bg-canvas-dark dark:hover:bg-canvas-dark/60"
              data-testid={`step-${i + 1}`}
            >
              <div className="flex items-start justify-between">
                <span className="font-mono text-[40px] font-medium leading-none tracking-[-0.04em] text-ink/15 dark:text-paper/15">
                  {s.num}
                </span>
                <StepIcon kind={s.icon} />
              </div>
              <h3 className="text-[20px] font-semibold leading-tight tracking-[-0.02em] text-ink dark:text-paper">
                {s.title}
              </h3>
              <p className="flex-1 text-[14px] leading-[1.55] text-muted">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProofAvatars() {
  const { data, isLoading } = useUserDirectory();
  const { t } = useTranslation();
  const users = (data?.pages?.[0]?.users ?? [])
    .filter((u) => u.image)
    .slice(0, 9);
  const total = data?.pages?.[0]?.users.length ?? 0;
  if (isLoading) {
    return (
      <div
        data-testid="proof-avatars-skeleton"
        className="flex items-center justify-center gap-5"
      >
        <div className="flex -space-x-2.5">
          {["a", "b", "c", "d", "e"].map((k) => (
            <Skeleton
              key={k}
              variant="circle"
              className="h-9 w-9 outline outline-2 outline-desk"
            />
          ))}
        </div>
        <Skeleton variant="text" className="h-4 w-48" />
      </div>
    );
  }
  if (users.length === 0) return null;
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <div className="flex -space-x-2.5">
        {users.map((u) => (
          <img
            key={u.id}
            src={u.image ?? ""}
            alt={u.name ?? ""}
            title={u.name ?? ""}
            className="h-9 w-9 rounded-full object-cover outline outline-2 outline-desk"
          />
        ))}
      </div>
      <p className="text-sm text-dim">
        {t("home.proofCaption", { count: total > 9 ? `${total}+` : total })}
      </p>
    </div>
  );
}

function BigCta() {
  const ref = useFadeIn();
  const { t } = useTranslation();
  const { data: stats } = useStats();

  function scrollToHero() {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    const input = document.querySelector<HTMLInputElement>(
      '[data-testid="list-name-input"]'
    );
    if (input)
      window.setTimeout(() => input.focus({ preventScroll: true }), 500);
  }

  const tiles = [
    { n: stats?.lists ?? 0, l: t("home.statsLists") },
    { n: stats?.users ?? 0, l: t("home.statsUsers") },
  ];

  return (
    <section className="px-4 pb-20 sm:px-12">
      <div ref={ref} className="mx-auto max-w-[1240px]">
        <div
          className="relative overflow-hidden rounded-3xl bg-ink px-7 py-12 text-paper sm:px-14 sm:py-16 dark:bg-paper dark:text-canvas-dark"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)",
            backgroundSize: "22px 22px",
          }}
        >
          <div className="grid items-center gap-10 sm:grid-cols-[1.4fr_1fr] sm:gap-16">
            <div>
              <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] opacity-70">
                {t("home.finalKicker")}
              </p>
              <h2
                className="font-bold"
                style={{
                  fontSize: "clamp(32px, 4.5vw, 56px)",
                  letterSpacing: "-0.04em",
                  lineHeight: 0.98,
                }}
              >
                {t("home.finalHeadline")}
              </h2>
              <p className="mt-5 max-w-[380px] text-[15px] opacity-70">
                {t("home.finalDesc")}
              </p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={scrollToHero}
                  data-testid="big-cta-primary"
                  className="inline-flex items-center gap-2 rounded-lg bg-paper px-4 py-2.5 text-[13.5px] font-semibold text-ink transition active:scale-[0.96] hover:bg-white dark:bg-canvas-dark dark:text-paper dark:hover:bg-black"
                >
                  {t("home.finalCta")} →
                </button>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-lg border border-paper/15 px-4 py-2.5 text-[13.5px] font-medium text-paper no-underline transition hover:border-paper/40 hover:bg-paper/[0.04] dark:border-canvas-dark/15 dark:text-canvas-dark dark:hover:border-canvas-dark/40 dark:hover:bg-canvas-dark/[0.04]"
                >
                  {t("home.bigCtaSecondary")}
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-7">
              {tiles.map((tile) => (
                <div key={tile.l}>
                  <div
                    className="font-mono font-medium tabular-nums"
                    style={{
                      fontSize: "clamp(30px, 3.8vw, 46px)",
                      letterSpacing: "-0.04em",
                      lineHeight: 1,
                    }}
                  >
                    {tile.n.toLocaleString("es-ES")}
                  </div>
                  <div className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.1em] opacity-60">
                    {tile.l}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-paper/10 pt-7 dark:border-canvas-dark/10">
            <ProofAvatars />
          </div>
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  const { data: session } = useCachedSession();
  return (
    <div
      data-landing
      data-testid="landing"
      className="flex min-h-dvh flex-col bg-desk text-body antialiased"
    >
      {session?.user && <AppNav />}
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12 lg:gap-16 lg:py-16">
        {!session?.user && <LandingHeader />}
        <main className="flex flex-1 flex-col gap-20 lg:gap-28">
          <Hero />
          <HowItWorks />
          <BigCta />
        </main>
        <LandingFooter />
      </div>
    </div>
  );
}
