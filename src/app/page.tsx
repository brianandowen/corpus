import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="px-8 md:px-16 py-6 flex justify-between items-center">
        <div className="font-serif-display text-2xl italic text-ink-900">Corpus</div>
        <Link
          href="/login"
          className="text-sm text-ink-600 hover:text-accent transition-colors underline-offset-4 hover:underline"
        >
          進入紀錄系統 →
        </Link>
      </header>

      {/* Hero */}
      <section className="flex-1 px-8 md:px-16 py-12 md:py-24 flex flex-col justify-center max-w-5xl mx-auto w-full">
        <div className="mb-4 text-xs tracking-[0.3em] text-ink-600 uppercase">
          A Three-Week Inquiry · 人生哲學報告 2026
        </div>

        <h1 className="font-serif-display text-5xl md:text-7xl lg:text-8xl text-ink-900 leading-[0.95] mb-8">
          我們鍛鍊
          <br />
          <span className="italic text-accent">為己</span>
          <span className="text-ink-400">，</span>
          <br />
          抑或<span className="italic">為人</span>？
        </h1>

        <p className="font-serif-display text-xl md:text-2xl text-ink-600 italic max-w-2xl leading-relaxed mb-12">
          &ldquo;The body is the first &amp; most natural instrument of man.&rdquo;
          <span className="block not-italic text-sm mt-2 text-ink-400">
            — Marcel Mauss, <span className="italic">Techniques of the Body</span>
          </span>
        </p>

        <div className="divider-rule w-32 mb-8" />

        <div className="grid md:grid-cols-3 gap-8 text-sm text-ink-600">
          <div>
            <div className="text-xs tracking-widest uppercase text-ink-400 mb-2">紀錄項目</div>
            <p>體重、跑步、爬山機、上下肢重訓</p>
          </div>
          <div>
            <div className="text-xs tracking-widest uppercase text-ink-400 mb-2">時長</div>
            <p>21 日 · 六位參與者</p>
          </div>
          <div>
            <div className="text-xs tracking-widest uppercase text-ink-400 mb-2">命題</div>
            <p>運動的目的，究竟指向自身，還是他者？</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 md:px-16 py-6 text-xs text-ink-400 flex justify-between border-t border-ink-100">
        <span>Fu Jen Catholic University · 人生哲學報告 2026</span>
        <span className="font-mono">v1.0</span>
      </footer>
    </main>
  );
}
