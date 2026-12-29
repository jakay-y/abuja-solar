import { Photo } from "./Photo";
/** Three promises as very large numbers. Each card travels at its own speed. */
export function Warranties() {
  const big = "block text-[clamp(150px,44vw,210px)] font-medium leading-[0.78] tracking-[-0.075em] tabular-nums md:text-[clamp(150px,21vw,370px)]", card = "relative flex min-h-[430px] flex-col justify-between overflow-clip rounded-[24px] p-6 md:min-h-[clamp(480px,50vw,820px)] md:rounded-[32px] md:p-8", said = "text-[22px] font-medium leading-[1.15] tracking-[-0.03em] md:text-[clamp(21px,2.1vw,36px)]";
  return (
    <section id="warranties" aria-labelledby="warranties-title" className="wrap overflow-x-clip py-28 md:py-44">
      <div className="grid gap-5 md:grid-cols-2 md:items-end"><h2 id="warranties-title" className="max-w-[12ch] text-[clamp(40px,6vw,100px)] font-medium leading-[1.02] tracking-[-0.05em]">Promises you can count.</h2><p className="max-w-[40ch] text-[17px] leading-snug text-mute md:justify-self-end md:text-[19px]">Over a decade of experience stands behind them. Annual health checks are available for every system.</p></div>
      <ul className="mt-12 grid gap-3 md:mt-20 md:grid-cols-3 md:gap-5">
        <li data-speed="20" className={`${card} bg-panel`}><p className={said}>Up to 25 years of performance warranty on your solar panels.</p><span aria-hidden className={big} data-count="25">25</span></li>
        <li data-speed="90" className={`${card} text-white`}><div data-par="11" className="absolute inset-x-0 -inset-y-[15%]"><Photo name="villa" w={2000} h={1500} alt="" sizes="(max-width: 767px) 180vw, 80vw" className="size-full object-cover object-[70%_50%]" /></div><div aria-hidden className="absolute inset-0 bg-night/62" /><p className={`relative ${said}`}>Up to 10 years of warranty on batteries and inverters.</p><span aria-hidden className={`relative ${big}`} data-count="10">10</span></li>
        <li data-speed="160" className={`${card} bg-sun`}><p className={said}>2 years of guarantee on our own workmanship.</p><span aria-hidden className={big} data-count="2">2</span></li>
      </ul>
    </section>
  );
}
