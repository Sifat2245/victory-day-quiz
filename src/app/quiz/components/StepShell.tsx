import type { ReactNode } from "react";
import { Brand } from "@/components/shared/Brand";

/** Frame for every step except the exam itself. */
export function StepShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="bg-flag text-white">
        <div className="mx-auto max-w-[640px] px-5 py-4">
          <Brand />
        </div>
      </header>
      <main className="mx-auto w-full max-w-[640px] flex-1 px-5 py-10 sm:py-14">{children}</main>
    </div>
  );
}
