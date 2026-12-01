import { readFileSync } from "node:fs";
import path from "node:path";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { routeTree } from "@/routeTree.gen";

vi.mock("@/hooks/useList");
vi.mock("@/components/NotificationBell", () => ({
  NotificationBell: () => null,
}));
vi.mock("@hono/auth-js/react", () => ({
  useSession: vi.fn(),
}));

import { useSession } from "@hono/auth-js/react";
import {
  useCreateList,
  useExplore,
  useStats,
  useStatsHistory,
  useUserDirectory,
} from "@/hooks/useList";

function renderPage() {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  const history = createMemoryHistory({
    initialEntries: ["/"],
  });
  const router = createRouter({
    routeTree,
    history,
    context: { queryClient: qc },
  });
  return render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

function setupMocks(mutateFn = vi.fn()) {
  vi.mocked(useSession).mockReturnValue({
    data: null,
    status: "unauthenticated",
    update: vi.fn(),
  } as never);
  vi.mocked(useCreateList).mockReturnValue({
    mutate: mutateFn,
    isPending: false,
  } as never);
  vi.mocked(useExplore).mockReturnValue({
    data: undefined,
    fetchNextPage: vi.fn(),
    hasNextPage: false,
    isFetchingNextPage: false,
    isLoading: false,
  } as never);
  vi.mocked(useStats).mockReturnValue({ data: undefined } as never);
  vi.mocked(useStatsHistory).mockReturnValue({ data: undefined } as never);
  vi.mocked(useUserDirectory).mockReturnValue({
    data: undefined,
    fetchNextPage: vi.fn(),
    hasNextPage: false,
    isFetchingNextPage: false,
  } as never);
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  i18n.changeLanguage("es");
});

function runThemeScript() {
  const html = readFileSync(
    path.resolve(__dirname, "../../index.html"),
    "utf8"
  );
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";
  new Function(script)();
}

describe("HomePage", () => {
  it("renders the name input and create button", async () => {
    setupMocks();
    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId("list-name-input")).toBeInTheDocument()
    );
    expect(screen.getByTestId("create-list-btn")).toBeInTheDocument();
  });

  it("create button is disabled when input is empty", async () => {
    setupMocks();
    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId("create-list-btn")).toBeInTheDocument()
    );
    expect(screen.getByTestId("create-list-btn")).toBeDisabled();
  });

  it("create button is enabled when input has text", async () => {
    setupMocks();
    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId("list-name-input")).toBeInTheDocument()
    );
    await userEvent.type(
      screen.getByTestId("list-name-input"),
      "Mi nueva lista"
    );
    expect(screen.getByTestId("create-list-btn")).not.toBeDisabled();
  });

  it("submitting the form calls createList.mutate with the name", async () => {
    const mutateFn = vi.fn();
    setupMocks(mutateFn);
    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId("list-name-input")).toBeInTheDocument()
    );
    await userEvent.type(screen.getByTestId("list-name-input"), "Test lista");
    await userEvent.click(screen.getByTestId("create-list-btn"));
    expect(mutateFn).toHaveBeenCalledWith("Test lista", expect.any(Object));
  });

  it("does not call mutate when input is only whitespace", async () => {
    const mutateFn = vi.fn();
    setupMocks(mutateFn);
    renderPage();
    await waitFor(() =>
      expect(screen.getByTestId("list-name-input")).toBeInTheDocument()
    );
    await userEvent.type(screen.getByTestId("list-name-input"), "   ");
    await userEvent.click(screen.getByTestId("create-list-btn"));
    expect(mutateFn).not.toHaveBeenCalled();
  });
});

describe("landing frame", () => {
  it("shows the family header with the public navigation and sign in, so a visitor can reach everything without an account", async () => {
    setupMocks();
    renderPage();
    const header = await screen.findByTestId("landing-header");
    expect(within(header).getByTestId("landing-nav-explore")).toHaveAttribute(
      "href",
      "/explore"
    );
    expect(within(header).getByTestId("landing-nav-users")).toHaveAttribute(
      "href",
      "/users"
    );
    expect(within(header).getByTestId("landing-nav-help")).toHaveAttribute(
      "href",
      "/help"
    );
    expect(within(header).getByTestId("sign-in-btn")).toHaveAttribute(
      "href",
      "/login"
    );
    expect(screen.queryByTestId("nav-burger")).not.toBeInTheDocument();
  });

  it("keeps the app navigation for signed-in people, so their lists, feed and account menu stay one click away", async () => {
    setupMocks();
    vi.mocked(useSession).mockReturnValue({
      data: { user: { id: "u1", name: "Ana" } },
      status: "authenticated",
      update: vi.fn(),
    } as never);
    renderPage();
    expect(await screen.findByTestId("nav-my-lists")).toBeInTheDocument();
    expect(screen.queryByTestId("landing-header")).not.toBeInTheDocument();
  });

  it("opens the public navigation from a menu button on small screens, where the links do not fit in the header", async () => {
    setupMocks();
    renderPage();
    await userEvent.click(await screen.findByTestId("landing-burger"));
    const menu = await screen.findByTestId("landing-mobile-menu");
    expect(within(menu).getByText("Explorar")).toHaveAttribute(
      "href",
      "/explore"
    );
    expect(within(menu).getByText("Iniciar sesión")).toHaveAttribute(
      "href",
      "/login"
    );
  });

  it("cycles the theme between system, light and dark and applies it at once, so the choice is visible without a reload", async () => {
    runThemeScript();
    setupMocks();
    renderPage();
    const toggle = await screen.findByTestId("theme-toggle");
    expect(toggle).toHaveAccessibleName("Tema: sistema");
    await userEvent.click(toggle);
    expect(toggle).toHaveAccessibleName("Tema: claro");
    expect(localStorage.getItem("theme")).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    await userEvent.click(toggle);
    expect(toggle).toHaveAccessibleName("Tema: oscuro");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    await userEvent.click(toggle);
    expect(toggle).toHaveAccessibleName("Tema: sistema");
    expect(localStorage.getItem("theme")).toBe("system");
  });

  it("switches the language in place and names the other language, so a visitor who reads English finds the way out", async () => {
    setupMocks();
    renderPage();
    const lang = await screen.findByTestId("lang-switcher");
    expect(lang).toHaveTextContent("English");
    await userEvent.click(lang);
    expect(localStorage.getItem("lang")).toBe("en");
    await waitFor(() =>
      expect(screen.getByTestId("lang-switcher")).toHaveTextContent("Español")
    );
    expect(screen.getByTestId("create-list-btn")).toHaveTextContent(
      "Create list"
    );
  });

  it("links the public repository from the footer after Stats, as the family footer does for open-source sites", async () => {
    setupMocks();
    renderPage();
    const footer = await screen.findByTestId("landing-footer");
    const github = within(footer).getByRole("link", { name: "GitHub" });
    expect(github).toHaveAttribute(
      "href",
      "https://github.com/vigosan/welist-io"
    );
    const stats = within(footer).getByRole("link", { name: "Estadísticas" });
    expect(
      stats.compareDocumentPosition(github) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("credits the author as 'Made by Vicent Gozalbes' in English, matching the family footer word for word", async () => {
    i18n.changeLanguage("en");
    setupMocks();
    renderPage();
    const footer = await screen.findByTestId("landing-footer");
    expect(
      within(footer).getByRole("link", { name: "Vicent Gozalbes" })
        .parentElement
    ).toHaveTextContent(/^Made by Vicent Gozalbes$/);
  });

  it("credits the author in the footer next to the legal links, as every site in the family does", async () => {
    setupMocks();
    renderPage();
    const footer = await screen.findByTestId("landing-footer");
    expect(
      within(footer).getByRole("link", { name: "Vicent Gozalbes" })
    ).toHaveAttribute("href", "https://vicent.io");
    expect(
      within(footer).getByRole("link", { name: "Vicent Gozalbes" })
        .parentElement
    ).toHaveTextContent(/^Hecho por Vicent Gozalbes$/);
    expect(within(footer).getByText("Privacidad")).toHaveAttribute(
      "href",
      "/privacy"
    );
    expect(within(footer).getByText("Términos")).toHaveAttribute(
      "href",
      "/terms"
    );
  });

  it("ends the footer with only the family row, so every product site closes exactly the same way", async () => {
    setupMocks();
    renderPage();
    const footer = await screen.findByTestId("landing-footer");
    expect(within(footer).queryByText(/Xàtiva/)).toBeNull();
    expect(within(footer).queryByText(/v2\.0/)).toBeNull();
  });

  it("sets the landing apart in its own font scope, so the app screens keep Space Grotesk", async () => {
    setupMocks();
    renderPage();
    expect(await screen.findByTestId("landing")).toHaveAttribute(
      "data-landing"
    );
    const css = readFileSync(path.resolve(__dirname, "../index.css"), "utf8");
    expect(css).toMatch(
      /\[data-landing\]\s*\{[^}]*--font-sans:\s*"Geist Variable"/
    );
    expect(css).toMatch(/--font-sans:\s*"Space Grotesk"/);
  });
});

describe("landing hero", () => {
  it("puts the list card right after the create action, so the product is seen just below the promise", async () => {
    setupMocks();
    renderPage();
    const preview = await screen.findByTestId("product-preview");
    const create = screen.getByTestId("create-list-btn");
    expect(
      create.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(within(preview).getByTestId("preview-float")).toHaveTextContent(
      "+3"
    );
  });

  it("keeps the list card inside the page column on every screen size, so phones see the product too and it lines up with the header", async () => {
    setupMocks();
    renderPage();
    let node: HTMLElement | null = await screen.findByTestId("product-preview");
    while (node && node.dataset.testid !== "landing") {
      expect(node.className).not.toMatch(/(^|\s)(hidden|-mx-\S+)(\s|$)/);
      node = node.parentElement;
    }
  });

  it("ticks the card's items as it scrolls up through the window, so the list feels alive without a tall pinned section", async () => {
    setupMocks();
    let top = window.innerHeight;
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function (this: Element) {
      if ((this as HTMLElement).dataset?.testid === "product-preview")
        return {
          top,
          bottom: top + 400,
          height: 400,
          left: 0,
          right: 0,
          width: 0,
          x: 0,
          y: top,
          toJSON: () => ({}),
        } as DOMRect;
      return original.call(this);
    };
    try {
      renderPage();
      await screen.findByTestId("product-preview");
      const done = () =>
        screen
          .getAllByTestId("preview-row")
          .filter((row) => row.dataset.done === "true").length;
      await waitFor(() => expect(done()).toBe(0));
      top = 0;
      window.dispatchEvent(new Event("scroll"));
      await waitFor(() => expect(done()).toBe(5));
    } finally {
      Element.prototype.getBoundingClientRect = original;
    }
  });
});

describe("landing stats pill", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-29T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the public lists created right under the create action, so visitors see welist is alive before they scroll", async () => {
    setupMocks();
    vi.mocked(useStats).mockReturnValue({
      data: { lists: 1207, users: 342 },
    } as never);
    vi.mocked(useStatsHistory).mockReturnValue({
      data: {
        days: [
          { date: "2026-10-05", lists: 1200 },
          { date: "2026-11-27", lists: 7 },
        ],
      },
    } as never);
    renderPage();
    const pill = await screen.findByTestId("hero-stats");
    expect(within(pill).getByTestId("hero-stats-total")).toHaveTextContent(
      "1.207"
    );
    expect(pill).toHaveTextContent("listas públicas creadas");
    expect(within(pill).queryByTestId("hero-stats-week")).toBeNull();
    expect(pill.querySelector("svg")).toBeNull();
    expect(within(pill).getByTestId("hero-stats-link")).toHaveAttribute(
      "href",
      "/stats"
    );
    const create = screen.getByTestId("create-list-btn");
    const preview = screen.getByTestId("product-preview");
    expect(
      create.compareDocumentPosition(pill) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      pill.compareDocumentPosition(preview) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("shows only the total and the stats link, without a weekly figure or sparkline, so the home stays as plain as the rest of the family and skips the history request", async () => {
    setupMocks();
    vi.mocked(useStats).mockReturnValue({
      data: { lists: 31, users: 9 },
    } as never);
    renderPage();
    const pill = await screen.findByTestId("hero-stats");
    expect(pill).toHaveTextContent("31 listas públicas creadas");
    expect(pill.querySelector("svg")).toBeNull();
    expect(useStatsHistory).not.toHaveBeenCalled();
  });

  it("uses the same words as the stats page's hero label, singular for one list, so the pill and the page count the same thing", async () => {
    setupMocks();
    vi.mocked(useStats).mockReturnValue({
      data: { lists: 1, users: 1 },
    } as never);
    renderPage();
    const pill = await screen.findByTestId("hero-stats");
    expect(pill).toHaveTextContent("1 lista pública creada");
  });

  it("hides the pill when the stats API fails, so the hero never shows invented or empty numbers", async () => {
    setupMocks();
    vi.mocked(useStats).mockReturnValue({
      data: undefined,
      isError: true,
    } as never);
    renderPage();
    await screen.findByTestId("create-list-btn");
    expect(screen.queryByTestId("hero-stats")).not.toBeInTheDocument();
  });

  it("reads in English with English number grouping, like the rest of the page", async () => {
    i18n.changeLanguage("en");
    setupMocks();
    vi.mocked(useStats).mockReturnValue({
      data: { lists: 1207, users: 342 },
    } as never);
    renderPage();
    const pill = await screen.findByTestId("hero-stats");
    expect(pill).toHaveTextContent("1,207 public lists created");
    expect(within(pill).getByTestId("hero-stats-link")).toHaveTextContent(
      "Stats"
    );
  });
});

describe("landing sections", () => {
  it("keeps all three steps and the demo link in how it works, so the restyle drops nothing", async () => {
    setupMocks();
    renderPage();
    const how = await screen.findByTestId("how-it-works");
    expect(within(how).getByRole("heading", { level: 2 })).toHaveTextContent(
      "Tres pasos. Cero fricción."
    );
    for (const n of [1, 2, 3])
      expect(within(how).getByTestId(`step-${n}`)).toBeInTheDocument();
    expect(within(how).getByRole("link", { name: /demo/i })).toHaveAttribute(
      "href",
      "/explore"
    );
  });

  it("closes the page with the final call, both actions and the counts, so the bottom still converts", async () => {
    setupMocks();
    vi.mocked(useStats).mockReturnValue({
      data: { lists: 31, users: 9 },
    } as never);
    renderPage();
    const closing = await screen.findByTestId("closing");
    expect(
      within(closing).getByRole("heading", { level: 2 })
    ).toBeInTheDocument();
    expect(within(closing).getByTestId("big-cta-primary")).toBeInTheDocument();
    expect(
      within(closing).getByRole("link", { name: /directo|live/i })
    ).toHaveAttribute("href", "/explore");
    expect(closing).toHaveTextContent("31");
    expect(closing).toHaveTextContent("9");
  });

  it("jumps back to the name field without a smooth scroll when the visitor asks for reduced motion, so the page never glides against their setting", async () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as never;
    try {
      setupMocks();
      renderPage();
      (await screen.findByTestId("big-cta-primary")).click();
      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: "auto",
      });
    } finally {
      window.matchMedia = original;
    }
  });

  it("sends the closing button back to the name field, so one click starts a list", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      setupMocks();
      renderPage();
      const cta = await screen.findByTestId("big-cta-primary");
      cta.click();
      expect(window.scrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: "smooth",
      });
      vi.advanceTimersByTime(600);
      expect(screen.getByTestId("list-name-input")).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });
});
