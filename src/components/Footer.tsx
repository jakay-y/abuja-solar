import { asset } from "@/lib/asset";
import { quoteLink, site } from "@/lib/site";
import { MotionSwitch } from "./MotionSwitch";
export const NAV = [["Services", "#services"], ["How it works", "#how-it-works"], ["FAQ", "#faq"]];
export function Footer() {
  const links = [...NAV, ["Plan my system", "#plan"], ["Warranties", "#warranties"]];
  return (
    <footer className="relative overflow-clip pt-20 md:pt-28">
      <div className="wrap grid gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/logo.webp")} alt={site.name} width={175} height={40} loading="lazy" className="h-12 w-auto" />
        <nav aria-label="Footer"><ul className="text-[16.5px] font-medium">{links.map(([n, h]) => <li key={n}><a href={h} className="inline-flex min-h-10 items-center hover:underline hover:underline-offset-4">{n}</a></li>)}</ul></nav>
        <address className="text-[16.5px] leading-snug not-italic"><p className="max-w-[24ch] text-mute">{site.street}</p><a href={site.tel} className="mt-3 flex min-h-10 w-fit items-center font-medium underline underline-offset-4">Call {site.phone}</a><a href={quoteLink} className="flex min-h-10 w-fit items-center font-medium underline underline-offset-4">WhatsApp</a><MotionSwitch /></address>
      </div>
      <p aria-hidden data-foot className="foot-word">Lights on</p>
    </footer>
  );
}
