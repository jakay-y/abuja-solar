import { Photo } from "./Photo";
import { Quote } from "./Quote";
/** The photograph opens from a small window to the whole screen */
export function Banner() {
  return (
    <section aria-label="Get a quote" data-open className="relative mo:h-[200svh]">
      <div className="h-svh min-h-[460px] overflow-clip mo:sticky mo:top-0">
        <div data-open-frame className="absolute inset-0 overflow-clip bg-night text-white max-mo:m-3 max-mo:rounded-[24px]">
          <div data-open-photo className="absolute inset-0"><Photo name="villa" w={2000} h={1500} sizes="(max-width: 767px) 200vw, 110vw" alt="A two-storey house at night with warm light in every window" className="size-full object-cover" /></div>
          <div data-open-card className="glass absolute inset-x-3 bottom-[clamp(16px,10svh,92px)] rounded-[24px] p-6 md:inset-x-auto md:left-[clamp(20px,4vw,72px)] md:w-[min(46vw,600px)] md:rounded-[32px] md:p-9"><h2 className="text-[clamp(38px,11vw,54px)] font-medium leading-none tracking-[-0.05em] md:text-[clamp(40px,min(5vw,10svh),84px)]">Be the house with light.</h2><p className="mt-4 max-w-[36ch] text-[17px] leading-snug md:text-[19px]">Tell us what you want to keep on. We visit, design the system, then install it.</p><Quote className="mt-6" /></div>
        </div>
      </div>
    </section>
  );
}
