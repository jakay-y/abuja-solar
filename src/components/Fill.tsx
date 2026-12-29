/** Words turn from grey to ink one after another as the sentence crosses the screen */
export function Fill({ text }: { text: string }) {
  const w = text.split(" ");
  return <span data-fill>{w.map((x, i) => <span key={i} style={{ opacity: `clamp(0.16, calc(var(--t, 1) * ${w.length + 3} - ${i}), 1)` }}>{x}{i < w.length - 1 ? " " : ""}</span>)}</span>;
}
