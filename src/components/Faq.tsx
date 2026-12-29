import { FAQ } from "@/lib/site";
export function Faq() {
  return (
    <section id="faq" className="wrap grid gap-10 py-28 md:grid-cols-[1fr_1.7fr] md:gap-12 md:py-44">
      <h2 className="h-fit max-w-[9ch] text-[clamp(40px,5vw,84px)] font-medium leading-[1.02] tracking-[-0.05em] md:sticky md:top-32">Questions people ask us</h2>
      <div className="grid gap-2">{FAQ.map((f) => (
        <details key={f.q} name="faq" className="faq group rounded-[16px] bg-panel transition-colors duration-300 open:bg-white md:rounded-[20px]">
          <summary className="flex min-h-[68px] cursor-pointer list-none items-center gap-4 px-5 py-4 md:px-7 [&::-webkit-details-marker]:hidden"><h3 className="flex-1 text-[18px] font-medium leading-snug tracking-[-0.02em] md:text-[21px]">{f.q}</h3><svg viewBox="0 0 20 20" aria-hidden className="size-6 shrink-0 transition-transform duration-300 group-open:rotate-45" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><circle cx="10" cy="10" r="8.8" /><path d="M10 6.300v7.400M6.300 10h7.400" /></svg></summary>
          <p className="max-w-[58ch] px-5 pb-6 text-[16.5px] leading-normal text-mute md:px-7 md:pb-7 md:text-[17.5px]">{f.a}</p>
        </details>))}</div>
    </section>
  );
}
