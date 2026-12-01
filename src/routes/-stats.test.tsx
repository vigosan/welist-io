import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render, screen, within } from "@testing-library/react";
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
import { useStats, useStatsHistory } from "@/hooks/useList";

const history = {
  days: [
    { date: "2026-10-05", lists: 1200 },
    { date: "2026-11-20", lists: 4 },
    { date: "2026-11-27", lists: 3 },
  ],
};

function setup({
  stats = { data: { lists: 1207, users: 342 }, isError: false },
  days = { data: history, isError: false },
}: {
  stats?: { data?: unknown; isError: boolean };
  days?: { data?: unknown; isError: boolean };
} = {}) {
  vi.mocked(useSession).mockReturnValue({
    data: null,
    status: "unauthenticated",
    update: vi.fn(),
  } as never);
  vi.mocked(useStats).mockReturnValue(stats as never);
  vi.mocked(useStatsHistory).mockReturnValue(days as never);
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ["/stats"] }),
    context: { queryClient: qc },
  });
  return render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-11-29T12:00:00Z"));
  i18n.changeLanguage("es");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("stats page", () => {
  it("shows the lists and people totals with the recent growth, so anyone can check how welist is doing", async () => {
    setup();
    expect(await screen.findByTestId("stats-total")).toHaveTextContent("1.207");
    expect(screen.getByTestId("stats-people")).toHaveTextContent("342");
    expect(screen.getByTestId("stats-week")).toHaveTextContent("+3");
    expect(screen.getByTestId("stats-month")).toHaveTextContent("+7");
    expect(
      within(screen.getByTestId("stats-weekly")).getByRole("img")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Estadísticas" })
    ).toBeInTheDocument();
  });

  it("names what the big number counts right above it, so nobody reads the lists figure as people or visits", async () => {
    setup();
    const label = await screen.findByTestId("stats-total-label");
    expect(label).toHaveTextContent(
      "Listas públicas creadas desde el 5 de octubre"
    );
    expect(
      label.compareDocumentPosition(screen.getByTestId("stats-total")) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(screen.queryByTestId("stats-lists")).not.toBeInTheDocument();
  });

  it("shows the people on welist as a second figure after the lists chart, so the page leads with lists and people never read as the headline", async () => {
    setup();
    const people = await screen.findByTestId("stats-people-figure");
    expect(people).toHaveTextContent("342 personas en welist");
    expect(
      screen.getByTestId("stats-weekly").compareDocumentPosition(people) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("says person, not people, when only one account exists, so the figure reads as a sentence and not a bug", async () => {
    setup({ stats: { data: { lists: 3, users: 1 }, isError: false } });
    expect(await screen.findByTestId("stats-people-figure")).toHaveTextContent(
      "1 persona en welist"
    );
  });

  it("says person in English too when only one account exists", async () => {
    i18n.changeLanguage("en");
    setup({ stats: { data: { lists: 3, users: 1 }, isError: false } });
    expect(await screen.findByTestId("stats-people-figure")).toHaveTextContent(
      "1 person on welist"
    );
  });

  it("hides the people figure when there are no accounts, so the page never headlines an empty zero", async () => {
    setup({ stats: { data: { lists: 3, users: 0 }, isError: false } });
    expect(await screen.findByTestId("stats-total")).toBeInTheDocument();
    expect(screen.queryByTestId("stats-people-figure")).not.toBeInTheDocument();
  });

  it("still shows the people figure when the history fails, since it doesn't depend on it", async () => {
    setup({ days: { data: undefined, isError: true } });
    expect(await screen.findByTestId("stats-people")).toHaveTextContent("342");
  });

  it("dims the first week when counting started mid-week and says so, so a short first bar never reads as a drop", async () => {
    setup({
      days: {
        data: {
          days: [
            { date: "2026-10-07", lists: 2 },
            { date: "2026-11-27", lists: 3 },
          ],
        },
        isError: false,
      },
    });
    const chart = await screen.findByTestId("stats-weekly");
    const partial = chart.querySelectorAll('[data-partial="true"]');
    expect(partial).toHaveLength(1);
    expect(partial[0].querySelector("title")).toHaveTextContent(
      "semana incompleta"
    );
    expect(within(chart).getByTestId("stats-weekly-partial")).toHaveTextContent(
      "Semana incompleta"
    );
  });

  it("dims the current unfinished week, so this week's bar never reads as a drop before the week ends", async () => {
    vi.setSystemTime(new Date("2026-11-26T12:00:00Z"));
    i18n.changeLanguage("en");
    setup();
    const chart = await screen.findByTestId("stats-weekly");
    const partial = chart.querySelectorAll('[data-partial="true"]');
    expect(partial).toHaveLength(1);
    expect(partial[0].querySelector("title")).toHaveTextContent(
      "· partial week"
    );
    expect(within(chart).getByTestId("stats-weekly-partial")).toHaveTextContent(
      "Partial week"
    );
  });

  it("leaves every bar and the legend plain when all weeks are complete, so the note only appears when it explains something", async () => {
    setup();
    const chart = await screen.findByTestId("stats-weekly");
    expect(chart.querySelectorAll('[data-partial="true"]')).toHaveLength(0);
    expect(
      within(chart).queryByTestId("stats-weekly-partial")
    ).not.toBeInTheDocument();
  });

  it("keeps the totals when the history fails, so a partial outage still shows real numbers", async () => {
    setup({ days: { data: undefined, isError: true } });
    expect(await screen.findByTestId("stats-total")).toHaveTextContent("1.207");
    expect(screen.queryByTestId("stats-weekly")).not.toBeInTheDocument();
    expect(screen.queryByTestId("stats-week")).not.toBeInTheDocument();
  });

  it("says calmly that the numbers are unavailable when the API fails, instead of inventing zeros", async () => {
    setup({ stats: { data: undefined, isError: true } });
    expect(await screen.findByTestId("stats-error")).toBeInTheDocument();
    expect(screen.queryByTestId("stats-total")).not.toBeInTheDocument();
  });

  it("speaks English when the visitor reads English, like the rest of the site", async () => {
    i18n.changeLanguage("en");
    setup();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Stats" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("stats-total")).toHaveTextContent("1,207");
    expect(screen.getByTestId("stats-week")).toHaveTextContent(
      "in the last 7 days"
    );
  });

  it("sits inside the landing frame with the family header and footer, so it reads as part of the same site", async () => {
    setup();
    expect(await screen.findByTestId("landing-header")).toBeInTheDocument();
    const footer = screen.getByTestId("landing-footer");
    expect(
      within(footer).getByRole("link", { name: "Estadísticas" })
    ).toHaveAttribute("href", "/stats");
  });
});
