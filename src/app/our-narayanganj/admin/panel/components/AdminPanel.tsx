"use client";

import Image from "next/image";
import { useState } from "react";
import { useAdminOverview, useAdminSession, useLogout } from "@/hooks/api/useAdmin";
import { errorStatus } from "@/services/http";
import { cn } from "@/utils/cn";
import { LoginForm } from "./LoginForm";
import { Participants } from "./Participants";
import { Settings } from "./Settings";
import { Submissions } from "./Submissions";

const TABS = ["Submissions", "Participants", "Settings"] as const;

export function AdminPanel() {
  const session = useAdminSession();
  if (session.isPending) return <p className="p-8 text-ink-2">Loading…</p>;
  return session.data ? <Dashboard /> : <LoginForm />;
}

function Dashboard() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Submissions");
  const { data, error, isError } = useAdminOverview();
  const logout = useLogout();

  if (errorStatus(error) === 401) return <LoginForm />;

  return (
    <div lang="en" className="min-h-svh bg-[#f6f7f6] text-[15px] leading-normal">
      <header className="border-b border-line bg-sheet">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-8 px-4 sm:px-8">
          <div className="flex items-center gap-2.5 py-3">
            <Image src="/brand/logo.png" alt="" width={32} height={32} className="size-8" />
            <span className="font-semibold">Victory Day quiz</span>
          </div>
          <nav className="order-last -mx-1 flex w-full gap-1 sm:order-none sm:w-auto">
            {TABS.map((name) => (
              <button
                key={name} type="button" onClick={() => setTab(name)} aria-current={tab === name ? "page" : undefined}
                className={cn(
                  "border-b-2 px-3 py-4 transition-colors duration-150",
                  tab === name ? "border-flag font-semibold" : "border-transparent text-ink-2 hover:text-ink",
                )}
              >
                {name}
              </button>
            ))}
          </nav>
          <button
            type="button" onClick={() => logout.mutate()}
            className="ml-auto rounded-lg px-3 py-2 text-ink-2 hover:bg-ink/5 hover:text-ink"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] px-4 py-8 sm:px-8">
        {isError && (
          <p role="alert" className="mb-6 rounded-lg bg-sun-deep/10 px-4 py-3 text-sun-deep">
            Can’t reach the server. Showing the last known data and trying again.
          </p>
        )}
        {!data ? (
          <p className="text-ink-2">Loading…</p>
        ) : tab === "Submissions" ? (
          <Submissions data={data} />
        ) : tab === "Participants" ? (
          <Participants data={data} />
        ) : (
          <Settings data={data} />
        )}
      </main>
    </div>
  );
}
