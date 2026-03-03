"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { apiFetch } from "@/lib/api";
import { setTokens, type TokenPair } from "@/lib/auth";

type RegisterResponse = {
  user: {
    id: number;
    email: string;
    full_name: string;
  };
  tokens: TokenPair;
};

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="max-w-md mx-auto rounded-xl bg-surface shadow-card p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Create account</h1>
        <p className="text-xs text-text-muted mt-1">
          Save your details for faster checkout and better recommendations.
        </p>
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          startTransition(async () => {
            try {
              const res = await apiFetch<RegisterResponse>("/api/v1/auth/register", {
                method: "POST",
                body: { email, password, full_name: fullName }
              });
              setTokens(res.tokens);
              router.push("/products");
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Registration failed");
            }
          });
        }}
      >
        <div className="space-y-1 text-sm">
          <label htmlFor="name" className="block text-text-muted">
            Full name
          </label>
          <input
            id="name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
          />
        </div>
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
          {isPending ? "Creating..." : "Create account"}
        </button>
      </form>
      <div className="text-xs text-text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium">
          Sign in
        </Link>
        .
      </div>
    </div>
  );
}

