import { quoteLink } from "@/lib/site";
/** The one main button: a pill with a round arrow inside */
export const Quote = ({ children = "Get a free quote", href = quoteLink, className = "", tone = "sun" }: { children?: React.ReactNode; href?: string; className?: string; tone?: "sun" | "ink" | "white" }) => (
  <a href={href} data-tone={tone} className={`go ${className}`}><span>{children}</span><svg viewBox="0 0 20 20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 14 14 6M7.500 6H14v6.500" /></svg></a>
);
