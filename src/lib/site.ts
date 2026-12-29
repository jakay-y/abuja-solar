export const site = {
  name: "Abuja Solar & Energy Company",
  phone: "0706 727 6002",
  tel: "tel:+2347067276002",
  wa: "https://wa.me/2347067276002",
  street: "1 Zambezi Crescent, off Aguiyi Ironsi Street, Maitama, Abuja",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://abujasolarenergy.com.ng",
};
export const AREAS = ["Maitama", "Asokoro", "Wuse", "Guzape", "Katampe", "Garki", "Jabi", "Jahi", "Kado", "Lifecamp", "Gwarinpa", "Apo", "Lokogoma", "Dawaki", "Kubwa", "Lugbe", "Airport Road"];
export const waLink = (text: string) => `${site.wa}?text=${encodeURIComponent(text)}`;
export const quoteLink = waLink("Hello Abuja Solar, I would like a free quote for a solar system.");

export const SERVICES = [
  { id: "home", title: "Home solar", line: "Panels, inverter and battery, planned around your house.", offers: ["Home solar installation"], more: "We visit, learn what you want to keep running, design the system, then install it. Workmanship is guaranteed for 2 years.", alt: "An installer in a high-visibility vest wiring a solar panel on a green metal roof" },
  { id: "backup", title: "Inverter and battery", line: "Light that carries on when the grid stops.", offers: ["Hybrid inverter and battery systems", "Lithium battery backup"], more: "The inverter runs your home and the lithium battery keeps power for the night. You can begin with backup and ask us about adding panels.", alt: "A white wall-mounted inverter above a lithium battery" },
  { id: "rooftop", title: "Off-grid and grid-tied", line: "Live without the grid, or work alongside it.", offers: ["Off-grid solar systems", "Grid-tied solar systems"], more: "Off-grid runs on sun and battery alone. Grid-tied keeps your connection and uses the sun beside it. We help you choose.", alt: "A row of solar panels standing on a flat concrete roof" },
  { id: "commercial", title: "Commercial solar", line: "Larger systems for places that cannot stop.", offers: ["Commercial solar systems"], more: "Offices, shops and shared buildings need several inverters and batteries working together. We design for the load you run through the day.", alt: "A row of green inverters on a wall above a line of white battery cabinets" },
  { id: "ev", title: "EV charging", line: "Charge at home, from the grid or the sun.", offers: ["EV charging installation", "Solar EV charging"], more: "We install the charger, and can connect it to your solar system so daylight goes into the car as well.", alt: "An electric car plugged into a charger beside a house with a solar roof" },
  { id: "care", title: "Care, repair and upgrades", line: "Keep the system you already have working well.", offers: ["Solar maintenance and repair", "Solar panel cleaning", "Inverter diagnostics", "Solar system upgrades"], more: "Dust, faults and growing needs all pull a system down. Annual health checks are available too.", alt: "A worker on a rooftop washing solar panels with a long brush" },
];

export const FAQ = [
  { q: "What happens when the grid goes off?", a: "The hybrid inverter notices and runs your house from the lithium battery instead. Your lights stay on." },
  { q: "Will I have power at night?", a: "Yes. Energy you do not use during the day is stored in the battery, and the house draws on it after dark. How long it lasts depends on the battery size and what you run, so we plan that with you." },
  { q: "Can I stay connected to the grid?", a: "Yes. A grid-tied system works beside your connection. If you would rather not depend on the grid at all, we also install off-grid systems." },
  { q: "How much does a system cost?", a: "It depends on what you want to keep running, so we do not quote blind. Send us your list on WhatsApp and we will give you a free quote for your own house." },
  { q: "What happens after I send a message?", a: "First a consultation, to learn what you run and see the building. Then we design the system. Then we install it." },
  { q: "What warranties do I get?", a: "Up to 25 years of performance warranty on panels, up to 10 years on batteries and inverters, and a 2-year guarantee on our workmanship." },
  { q: "Can you help with a system I already have?", a: "Yes. We do maintenance, repairs, panel cleaning, inverter diagnostics and upgrades. Annual health checks are available." },
];
