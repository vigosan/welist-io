import { readFileSync } from "node:fs";
import path from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

const html = readFileSync(path.resolve(__dirname, "../index.html"), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? "";

function browser(stored: string | null, systemDark: boolean) {
  const listeners: (() => void)[] = [];
  const media = {
    matches: systemDark,
    addEventListener: (_: string, fn: () => void) => listeners.push(fn),
  };
  const storage = new Map(stored ? [["theme", stored]] : []);
  const classes = new Set<string>();
  const root = {
    dataset: {} as Record<string, string>,
    classList: {
      toggle: (name: string, on: boolean) =>
        on ? classes.add(name) : classes.delete(name),
    },
  };
  const window: Record<string, unknown> = {
    localStorage: { getItem: (k: string) => storage.get(k) ?? null },
    matchMedia: () => media,
    document: { documentElement: root },
  };
  window.window = window;
  runInNewContext(script, window);
  return {
    theme: () => root.dataset.theme,
    choice: () => root.dataset.choice,
    darkClass: () => classes.has("dark"),
    choose: (choice: string) => {
      storage.set("theme", choice);
      (window.applyTheme as () => void)();
    },
    systemChangesTo: (dark: boolean) => {
      media.matches = dark;
      for (const fn of listeners) fn();
    },
  };
}

describe("theme script in index.html", () => {
  it("follows the system when the visitor never chose, so a dark Mac gets the dark page on the first visit", () => {
    expect(browser(null, true).theme()).toBe("dark");
    expect(browser(null, false).theme()).toBe("light");
    expect(browser(null, true).choice()).toBe("system");
  });

  it("keeps the visitor's choice over the system, so a light page stays light on a dark Mac", () => {
    expect(browser("light", true).theme()).toBe("light");
    expect(browser("dark", false).theme()).toBe("dark");
  });

  it("keeps the dark class in step with data-theme, because the app screens style dark mode from that class", () => {
    expect(browser("dark", false).darkClass()).toBe(true);
    expect(browser("light", true).darkClass()).toBe(false);
    expect(browser(null, true).darkClass()).toBe(true);
  });

  it("switches live when the system changes, but only while following the system", () => {
    const following = browser("system", false);
    following.systemChangesTo(true);
    expect(following.theme()).toBe("dark");
    expect(following.darkClass()).toBe(true);
    const chosen = browser("light", false);
    chosen.systemChangesTo(true);
    expect(chosen.theme()).toBe("light");
  });

  it("applies a new choice at once when the toggle calls applyTheme", () => {
    const page = browser(null, false);
    page.choose("dark");
    expect(page.theme()).toBe("dark");
    expect(page.choice()).toBe("dark");
    expect(page.darkClass()).toBe(true);
  });

  it("still renders when storage is blocked, as in some private windows", () => {
    const root = {
      dataset: {} as Record<string, string>,
      classList: { toggle: () => {} },
    };
    const window: Record<string, unknown> = {
      localStorage: {
        getItem: () => {
          throw new Error("blocked");
        },
      },
      matchMedia: () => ({ matches: true, addEventListener: () => {} }),
      document: { documentElement: root },
    };
    window.window = window;
    expect(() => runInNewContext(script, window)).not.toThrow();
    expect(root.dataset.theme).toBe("dark");
  });
});
