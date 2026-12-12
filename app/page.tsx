"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SAMPLES, chunkDelayMs, formatDuration, readingStats, splitOrp, tokenize } from "../lib/read";

type Session = { date: string; words: number; wpm: number; seconds: number };

export default function Home() {
  const [text, setText] = useState(SAMPLES[0].text);
  const [wpm, setWpm] = useState(350);
  const [chunkSize, setChunkSize] = useState(1);
  const [fontSize, setFontSize] = useState(56);
  const [index, setIndex] = useState(0); // word index of current chunk start
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [copied, setCopied] = useState("");
  const startedAt = useRef<number | null>(null);

  const words = useMemo(() => tokenize(text), [text]);
  const chunkWords = words.slice(index, index + chunkSize);
  const chunk = chunkWords.join(" ");
  const progress = words.length ? Math.min(100, Math.round(((index + chunkWords.length) / words.length) * 100)) : 0;
  const stats = readingStats(words.length, wpm);
  const remaining = readingStats(Math.max(words.length - index, 0), wpm);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("readforge-sessions");
      if (raw) setSessions(JSON.parse(raw));
      const saved = localStorage.getItem("readforge-settings");
      if (saved) { const s = JSON.parse(saved); if (s.wpm) setWpm(s.wpm); if (s.chunkSize) setChunkSize(s.chunkSize); }
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem("readforge-settings", JSON.stringify({ wpm, chunkSize })); } catch {}
  }, [wpm, chunkSize]);

  const reset = useCallback(() => { setPlaying(false); setIndex(0); setFinished(false); startedAt.current = null; }, []);

  useEffect(() => { reset(); }, [text, chunkSize, reset]);

  useEffect(() => {
    if (!playing || !chunk) return;
    const delay = chunkDelayMs(chunk, wpm, chunkWords.length);
    const t = setTimeout(() => {
      if (index + chunkSize >= words.length) {
        setPlaying(false); setFinished(true);
        const seconds = startedAt.current ? (Date.now() - startedAt.current) / 1000 : stats.secondsAtWpm;
        const entry: Session = { date: new Date().toISOString(), words: words.length, wpm, seconds: Math.round(seconds) };
        setSessions((prev) => {
          const next = [entry, ...prev].slice(0, 10);
          try { localStorage.setItem("readforge-sessions", JSON.stringify(next)); } catch {}
          return next;
        });
      } else setIndex(index + chunkSize);
    }, delay);
    return () => clearTimeout(t);
  }, [playing, index, chunk, wpm, chunkSize, words.length, chunkWords.length, stats.secondsAtWpm]);

  const toggle = () => {
    if (finished) { reset(); return; }
    if (!playing && index === 0) startedAt.current = Date.now();
    setPlaying(!playing);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA" || (e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + chunkSize * 5, Math.max(words.length - chunkSize, 0)));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - chunkSize * 5, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const copyStats = async () => {
    const msg = `I read ${words.length} words at ${wpm} WPM with ReadForge — ${stats.speedMultiplier.toFixed(1)}x faster than average reading, saving ${formatDuration(stats.savedSeconds)}.`;
    try { await navigator.clipboard.writeText(msg); setCopied("Copied!"); } catch { setCopied("Copy failed"); }
    setTimeout(() => setCopied(""), 2000);
  };

  const orp = chunkWords.length === 1 ? splitOrp(chunkWords[0]) : null;
  const context = words.slice(Math.max(index - 6, 0), index + chunkSize + 6);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <header className="text-center">
        <div className="text-5xl">⚡📖</div>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight">ReadForge</h1>
        <p className="mt-2 text-lg text-slate-600">Speed Reading Trainer — paste any text, words flash one by one, you read 2–4× faster.</p>
        <p className="mt-1 text-sm text-slate-500">Free · No sign-up · Your text never leaves your browser</p>
      </header>

      <section className="mt-8 rounded-3xl bg-slate-900 p-6 text-white shadow-xl sm:p-10">
        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-slate-950">
          <div className="absolute left-1/2 top-3 h-5 w-0.5 -translate-x-1/2 bg-orange-500/70" />
          <div className="absolute bottom-3 left-1/2 h-5 w-0.5 -translate-x-1/2 bg-orange-500/70" />
          {finished ? (
            <div className="text-center">
              <div className="text-4xl">🎉</div>
              <p className="mt-2 text-2xl font-bold">Finished! {words.length} words at {wpm} WPM</p>
              <p className="text-slate-400">That is {stats.speedMultiplier.toFixed(1)}× average speed — you saved {formatDuration(stats.savedSeconds)}.</p>
            </div>
          ) : orp ? (
            <div className="font-mono font-bold" style={{ fontSize }}>
              <span className="text-slate-200">{orp.before}</span>
              <span className="text-orange-500">{orp.focus}</span>
              <span className="text-slate-200">{orp.after}</span>
            </div>
          ) : (
            <div className="px-4 text-center font-bold" style={{ fontSize: Math.max(fontSize - 14, 24) }}>{chunk || "Paste some text below"}</div>
          )}
        </div>

        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-700">
          <div className="h-full rounded-full bg-orange-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-slate-300">
          <span>{Math.min(index + chunkWords.length, words.length)} / {words.length} words · {progress}%</span>
          <span>{formatDuration(remaining.secondsAtWpm)} left at {wpm} WPM</span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button onClick={() => setIndex(Math.max(index - chunkSize * 10, 0))} className="rounded-full bg-slate-700 px-4 py-2.5 font-semibold hover:bg-slate-600">⏪ 10</button>
          <button onClick={toggle} className="rounded-full bg-orange-600 px-8 py-3 text-lg font-bold hover:bg-orange-500">
            {finished ? "↻ Read again" : playing ? "⏸ Pause" : index > 0 ? "▶ Resume" : "▶ Start reading"}
          </button>
          <button onClick={() => setIndex(Math.min(index + chunkSize * 10, Math.max(words.length - chunkSize, 0)))} className="rounded-full bg-slate-700 px-4 py-2.5 font-semibold hover:bg-slate-600">10 ⏩</button>
          <button onClick={reset} className="rounded-full bg-slate-700 px-4 py-2.5 font-semibold hover:bg-slate-600">Reset</button>
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">Keyboard: Space = play/pause · ← → = skip 5 chunks. Keep your eyes on the orange letter.</p>
        {context.length > 0 && !finished && (
          <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-slate-400">
            {context.map((w, i) => {
              const pos = Math.max(index - 6, 0) + i;
              const active = pos >= index && pos < index + chunkSize;
              return <span key={i} className={active ? "font-bold text-orange-400" : ""}>{w} </span>;
            })}
          </p>
        )}
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow">
          <label className="font-bold">Speed: {wpm} WPM</label>
          <input type="range" min={100} max={1000} step={25} value={wpm} onChange={(e) => setWpm(+e.target.value)} className="mt-3 w-full" />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[200, 300, 450, 600, 800].map((v) => (
              <button key={v} onClick={() => setWpm(v)} className={`rounded-full px-3 py-1 text-sm font-semibold ${wpm === v ? "bg-orange-600 text-white" : "bg-orange-50 text-orange-700"}`}>{v}</button>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-500">{wpm <= 225 ? "Average adult speed" : wpm <= 400 ? "Comfortable training zone" : wpm <= 650 ? "Fast — great focus needed" : "Elite speed. Blink and you miss it!"}</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow">
          <label className="font-bold">Words per flash</label>
          <div className="mt-3 flex gap-2">
            {[1, 2, 3].map((v) => (
              <button key={v} onClick={() => setChunkSize(v)} className={`flex-1 rounded-xl py-2.5 font-bold ${chunkSize === v ? "bg-orange-600 text-white" : "bg-orange-50 text-orange-700"}`}>{v}</button>
            ))}
          </div>
          <label className="mt-4 block font-bold">Text size: {fontSize}px</label>
          <input type="range" min={32} max={80} step={4} value={fontSize} onChange={(e) => setFontSize(+e.target.value)} className="mt-2 w-full" />
        </div>
        <div className="rounded-2xl bg-white p-5 shadow">
          <h2 className="font-bold">This text</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            <li>📝 {words.length} words</li>
            <li>🐢 At average speed: {formatDuration(stats.secondsAtAverage)}</li>
            <li>⚡ At {wpm} WPM: {formatDuration(stats.secondsAtWpm)}</li>
            <li>⏱️ You save: <b className="text-orange-700">{formatDuration(stats.savedSeconds)}</b> ({stats.speedMultiplier.toFixed(1)}× faster)</li>
          </ul>
          <button onClick={copyStats} className="mt-3 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">{copied || "Copy my result"}</button>
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-white p-5 shadow">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Your text</h2>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLES.map((s) => (
              <button key={s.title} onClick={() => setText(s.text)} className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-700 hover:bg-orange-100">{s.title}</button>
            ))}
            <button onClick={() => setText("")} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600">Clear</button>
          </div>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={7}
          placeholder="Paste an article, essay, chapter or notes here…"
          className="mt-3 w-full rounded-xl border border-slate-200 p-3 leading-relaxed outline-none focus:border-orange-400" />
        {words.length === 0 && <p className="mt-2 text-sm text-red-600">Add some text above, or pick a sample, then press Start.</p>}
      </section>

      {sessions.length > 0 && (
        <section className="mt-6 rounded-2xl bg-white p-5 shadow">
          <h2 className="text-lg font-bold">Recent sessions</h2>
          <ul className="mt-2 divide-y text-sm text-slate-600">
            {sessions.map((s, i) => (
              <li key={i} className="flex justify-between py-2">
                <span>{new Date(s.date).toLocaleString()}</span>
                <span><b>{s.words}</b> words · <b>{s.wpm}</b> WPM · {formatDuration(s.seconds)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-6 rounded-2xl bg-white p-5 leading-relaxed text-slate-600 shadow">
        <h2 className="text-lg font-bold text-slate-900">How it works</h2>
        <p className="mt-2">This technique is called <b>RSVP</b> (Rapid Serial Visual Presentation). Normal reading wastes time on eye jumps and re-reading. Here each word appears in the same spot, with its <span className="font-bold text-orange-600">optimal recognition point</span> highlighted in orange, so your eyes never move. Punctuation automatically adds a natural pause. Start at 300 WPM, raise it by 25 each day, and most people comfortably double their speed within two weeks.</p>
      </section>

      <footer className="py-8 text-center text-sm text-slate-500">Built by Dilawar Ayaz · Next.js + TypeScript + Tailwind CSS · 100% client-side</footer>
    </main>
  );
}
