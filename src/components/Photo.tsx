import { asset } from "@/lib/asset";
/** A photograph in two widths, so phones take the small one */
export function Photo({ name, w, h, alt, sizes, className = "" }: { name: string; w: number; h: number; alt: string; sizes: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={asset(`/photos/${name}-s.webp`)} srcSet={`${asset(`/photos/${name}-s.webp`)} ${Math.floor(w * 5 / 9)}w, ${asset(`/photos/${name}.webp`)} ${w}w`} sizes={sizes} width={w} height={h} alt={alt} loading="lazy" decoding="async" className={className} />;
}
