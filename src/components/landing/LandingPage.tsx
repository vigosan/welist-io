import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import type { ReactNode } from "react";
import { AppNav } from "@/components/AppNav";
import { useCachedSession } from "@/hooks/useCachedSession";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";

export function LandingPage({ children }: { children: ReactNode }) {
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
          {children}
        </main>
        <LandingFooter />
      </div>
    </div>
  );
}
