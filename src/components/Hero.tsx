import { asset } from "@/lib/asset";
import { Photo } from "./Photo";
import { Quote } from "./Quote";
/** The photograph (Pexels 106399, free licence, not a company project) is cut in two, so the word stands in the sky behind the roof and each layer moves at its own speed. */
function Layer({ name, w, h, alt = "" }: { name: string; w: number; h: number; alt?: string }) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={asset(`/photos/${name}-tall.webp`)} />
      <img src={asset(`/photos/${name}.webp`)} alt={alt} width={w} height={h} fetchPriority="high" className="absolute inset-0 size-full object-cover object-top" />
    </picture>
  );
}
export function Hero() {
  return (
    <section id="top" data-hero className="relative mo:h-[230svh]">
      <div className="relative h-svh min-h-[460px] overflow-clip mo:sticky mo:top-0">
        <div data-hero-frame className="hero-frame absolute inset-0 overflow-clip bg-night text-white">
          <div data-hero-sky className="absolute inset-0"><Layer name="sky" w={1400} h={933} /></div>
          <p data-hero-word aria-hidden className="hero-word">Lights on</p>
          <div data-hero-house className="hero-house absolute inset-0"><Layer name="front" w={2000} h={1083} alt="A two-storey house at dusk with warm light in every window" /></div>
          <div aria-hidden data-hero-shade className="hero-shade absolute inset-0" />
          <div data-hero-text className="hero-text absolute lg:flex lg:items-end lg:justify-between lg:gap-10">
            <div className="lg:max-w-[720px]">
              <h1 className="text-[clamp(35px,min(10.4vw,6.8svh),58px)] font-medium leading-none tracking-[-0.045em] md:text-[clamp(38px,min(4.6vw,9.4svh),76px)]"><span className="rise"><span>When the grid fails,</span></span> <br /><span className="rise"><span>your lights stay on.</span></span></h1>
              <p className="mt-3 max-w-[50ch] text-[15.5px] leading-snug text-white/90 md:text-[17.5px]">We install solar panels, inverters and lithium batteries for homes and businesses in Abuja, so your lights, fans and fridge keep running in an outage.</p>
              <Quote className="mt-5" />
            </div>
            <a href="#how-it-works" data-hero-card className="glass hidden w-[340px] shrink-0 items-center gap-4 rounded-[24px] p-2.5 lg:flex">
              <Photo name="home" w={1280} h={1113} alt="" sizes="150px" className="aspect-square w-[118px] rounded-[16px] object-cover" />
              <span className="pr-3 text-[17px] font-medium leading-snug">See how the sun keeps your house lit<span className="mt-1.5 block text-[14.5px] font-normal text-white/85">Follow the power, step by step</span></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
