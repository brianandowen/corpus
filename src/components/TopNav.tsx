"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

export function TopNav() {
  const { data: session } = useSession();
  const displayName = session?.user?.name ?? "?";

  return (
    <nav className="border-b border-ink-100 bg-paper/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex justify-between items-center">
        <Link href="/" className="font-serif-display text-2xl italic text-ink-900">
          Corpus
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <span className="text-ink-600">
            登入身分：<span className="font-medium text-ink-900">{displayName}</span>
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-ink-400 hover:text-accent transition-colors text-xs tracking-widest uppercase"
          >
            登出
          </button>
        </div>
      </div>
    </nav>
  );
}
