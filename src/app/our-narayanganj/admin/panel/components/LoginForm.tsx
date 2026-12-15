"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/common/Button";
import { useLogin } from "@/hooks/api/useAdmin";
import { errorMessage } from "@/services/http";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const login = useLogin();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate(password);
  };

  return (
    <main lang="en" className="flex min-h-svh items-center justify-center bg-[#f6f7f6] px-5">
      <form onSubmit={submit} className="w-full max-w-[360px]">
        <Image src="/brand/logo.png" alt="" width={56} height={56} className="size-14" />
        <h1 className="mt-5 text-2xl font-semibold">Quiz admin</h1>
        <label className="mt-5 block">
          <span className="font-semibold">Password</span>
          <input
            className="field mt-1.5" type="password" autoComplete="current-password" autoFocus required
            value={password} onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {login.isError && (
          <p role="alert" className="mt-3 text-sun-deep">
            {errorMessage(login.error, "Can’t reach the server. Try again.")}
          </p>
        )}
        <Button type="submit" className="mt-5 w-full" disabled={!password || login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </main>
  );
}
