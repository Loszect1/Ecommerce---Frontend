"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { apiFetch } from "@/lib/api";
import { setTokens, type TokenPair } from "@/lib/auth";

type LoginResponse = {
  user: {
    id: number;
    email: string;
    full_name: string;
  };
  tokens: TokenPair;
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="max-w-md mx-auto rounded-xl bg-surface shadow-card p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-xs text-text-muted mt-1">
          Access your orders, saved carts, and personalized recommendations.
        </p>
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          startTransition(async () => {
            try {
              const res = await apiFetch<LoginResponse>("/api/v1/auth/login", {
                method: "POST",
                body: { email, password }
              });
              setTokens(res.tokens);
              router.push("/products");
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Login failed");
            }
          });
        }}
      >
        <div className="space-y-1 text-sm">
          <label htmlFor="email" className="block text-text-muted">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
        </div>
        <div className="space-y-1 text-sm">
          <label htmlFor="password" className="block text-text-muted">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
        </div>
        {error ? <div className="text-xs text-semantic-danger">{error}</div> : null}
        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center rounded-full bg-brand px-4 py-2 text-sm font-medium text-white shadow-card hover:bg-brand-dark transition"
        >
          {isPending ? "Signing in..." : "Continue"}
        </button>
      </form>
      <div className="text-xs text-text-muted">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-medium">
          Create one
        </Link>
        .
      </div>
      <div className="space-y-3 text-xs">
        <div className="flex items-center gap-2">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-text-muted">Or continue with</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            disabled
            className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium hover:border-brand hover:text-brand-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Google
          </button>
          <button
            type="button"
            disabled
            className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium hover:border-brand hover:text-brand-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Facebook
          </button>
        </div>
      </div>
    </div>
  );
}

