export function tokenize(text: string): string[] {
  return text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
}

/** Optimal Recognition Point: the letter your eye should fixate on. */
export function orpIndex(word: string): number {
  const clean = word.replace(/[^A-Za-z0-9]/g, "");
  const len = Math.max(clean.length, 1);
  if (len <= 1) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  if (len <= 13) return 3;
  return 4;
}

export function splitOrp(word: string): { before: string; focus: string; after: string } {
  const i = Math.min(orpIndex(word), Math.max(word.length - 1, 0));
  return { before: word.slice(0, i), focus: word.slice(i, i + 1), after: word.slice(i + 1) };
}

/** Pause multiplier so punctuation feels natural instead of rushed. */
export function pauseFactor(chunk: string): number {
  if (/[.!?]["')\]]?$/.test(chunk)) return 2.2;
  if (/[,;:]["')\]]?$/.test(chunk)) return 1.6;
  if (chunk.length > 12) return 1.35;
  return 1;
}

export function chunkDelayMs(chunk: string, wpm: number, wordsInChunk: number): number {
  return (60000 / Math.max(wpm, 1)) * Math.max(wordsInChunk, 1) * pauseFactor(chunk);
}

export function formatDuration(totalSeconds: number): string {
  if (!isFinite(totalSeconds) || totalSeconds < 0) return "0s";
  const s = Math.round(totalSeconds);
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m < 60) return r ? `${m}m ${r}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function readingStats(wordCount: number, wpm: number) {
  const minutesAtWpm = wordCount / Math.max(wpm, 1);
  const minutesAtAverage = wordCount / 200; // average adult silent reading
  const savedMinutes = Math.max(minutesAtAverage - minutesAtWpm, 0);
  return {
    secondsAtWpm: minutesAtWpm * 60,
    secondsAtAverage: minutesAtAverage * 60,
    savedSeconds: savedMinutes * 60,
    speedMultiplier: wpm / 200,
  };
}

export const SAMPLES: { title: string; text: string }[] = [
  {
    title: "Why speed reading works",
    text: "Most people read far slower than they think. Your eyes do not glide smoothly across a page. They jump, stop, jump again, and often go backwards to re-read words you already understood. Every jump costs time, and every backwards glance breaks your flow. Speed reading removes the jumps. Instead of moving your eyes across the line, the words come to you, one after another, in exactly the same spot. Your eyes stay still, your brain stays focused, and the inner voice that slowly pronounces every word finally goes quiet. With a little practice, two hundred words per minute becomes four hundred, then six hundred. The surprising part is not the speed. It is how much better you concentrate when the text refuses to wait for you.",
  },
  {
    title: "A short story opening",
    text: "The lighthouse keeper found the letter on the coldest morning of the year. It had no stamp, no address, and no name, only a single line written in green ink: the sea remembers everything. He read it three times while the kettle boiled, then folded it into his pocket and climbed the one hundred and twelve steps to the lamp room. Below him, the harbour was waking up. Fishing boats knocked gently against the pier. Gulls argued over breakfast. Somewhere in the fog, a horn sounded twice. He switched off the great lamp, watched its light fade, and decided that today, after thirty years of watching the water, he would finally ask it a question back.",
  },
  {
    title: "How the internet moves data",
    text: "When you open a website, your browser does not download one big file. It sends a small request across the world, and the answer arrives in thousands of tiny packets. Each packet carries a piece of the page, a return address, and a number that says where it belongs in the sequence. Packets may travel different routes, arrive out of order, or get lost and be sent again. Your device quietly sorts them, checks them, and stitches them back into text, images, and video. All of this happens in less time than a blink. The internet feels instant, but underneath it is a constant, careful conversation between machines that never sleep.",
  },
];
