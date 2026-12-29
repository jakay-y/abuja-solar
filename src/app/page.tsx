import { Page } from "@/components/Page";
import { AREAS, FAQ, SERVICES, site } from "@/lib/site";

const data = { "@context": "https://schema.org", "@graph": [
  { "@type": "HomeAndConstructionBusiness", "@id": `${site.url}/#business`, name: site.name, url: site.url, telephone: "+2347067276002", image: `${site.url}/og.jpg`, logo: `${site.url}/logo.webp`,
    description: "Solar panels, hybrid inverters and lithium batteries, designed and installed for homes and businesses in Abuja.",
    address: { "@type": "PostalAddress", streetAddress: "1 Zambezi Crescent, off Aguiyi Ironsi Street, Maitama", addressLocality: "Abuja", addressRegion: "FCT", addressCountry: "NG" },
    areaServed: AREAS.map((name) => ({ "@type": "Place", name: `${name}, Abuja` })),
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Solar services", itemListElement: SERVICES.flatMap((s) => s.offers).map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })) } },
  { "@type": "FAQPage", "@id": `${site.url}/#faq`, mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
] };

export default function Home() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} /><Page /></>;
}
