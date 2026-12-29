import { Fill } from "./Fill";
import { Photo } from "./Photo";
const SIDES = [
  { title: "Light goes off for hours", text: "The fan stops, the fridge warms up, and everyone waits for the street to come back.", photo: "block", w: 2200, h: 1467, alt: "Dark storm clouds over an apartment building at dusk", speed: 40 },
  { title: "The generator costs you every day", text: "Fuel to buy, noise through the night, and it stops the moment you stop feeding it.", photo: "generator", w: 1500, h: 1100, alt: "Computer picture of a diesel generator on a concrete base beside a compound wall", speed: 170 },
];
export function Problem() {
  return (
    <section aria-labelledby="problem" className="wrap relative overflow-clip py-28 md:py-44">
      <h2 id="problem" className="max-w-[17ch] text-[clamp(42px,7vw,116px)] font-medium leading-[1.02] tracking-[-0.05em]"><Fill text="In Abuja, you cannot plan your day around the grid." /></h2>
      <div className="mt-14 grid gap-12 md:mt-24 md:grid-cols-2 md:gap-6">
        {SIDES.map((s) => (
          <div key={s.photo} data-speed={s.speed}>
            <div className="relative aspect-4/3 overflow-clip rounded-[24px] bg-panel md:rounded-[32px]"><div data-par="12" className="absolute inset-x-0 -inset-y-[16%]"><Photo name={s.photo} w={s.w} h={s.h} alt={s.alt} sizes="(max-width: 767px) 130vw, 65vw" className="size-full object-cover" /></div></div>
            <h3 className="mt-5 text-[24px] font-medium leading-tight tracking-[-0.03em] md:text-[32px]">{s.title}</h3>
            <p className="mt-2 max-w-[40ch] text-[16.5px] leading-snug text-mute md:text-[18px]">{s.text}</p>
          </div>))}
      </div>
    </section>
  );
}
