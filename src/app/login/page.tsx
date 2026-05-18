"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    setLoading(false);
    if (result?.error) {
      setError("帳號或密碼錯誤");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="text-xs text-ink-400 hover:text-ink-600 mb-8 inline-block tracking-widest uppercase"
        >
          ← Corpus
        </Link>

        <h1 className="font-serif-display text-4xl text-ink-900 mb-2">登入</h1>
        <p className="text-sm text-ink-600 mb-8">
          紀錄你的身體，思索它的目的。
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs tracking-widest uppercase text-ink-600 mb-2">
              帳號
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              placeholder="userA"
              className="w-full px-4 py-3 border border-ink-200 bg-paper rounded-none focus:border-accent transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs tracking-widest uppercase text-ink-600 mb-2">
              密碼
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full px-4 py-3 border border-ink-200 bg-paper rounded-none focus:border-accent transition-colors"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 italic font-serif-display">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-ink-900 text-paper text-sm tracking-widest uppercase hover:bg-accent transition-colors disabled:opacity-50"
          >
            {loading ? "驗證中…" : "進入"}
          </button>
        </form>

        <div className="mt-10 pt-6 border-t border-ink-100 text-xs text-ink-400 space-y-1">
          <p className="tracking-widest uppercase mb-2">帳號</p>
          <p>chen / cheng / pan / wu / lin / shih</p>
          <p>通用密碼：fitness2026</p>
        </div>
      </div>
    </main>
  );
}
