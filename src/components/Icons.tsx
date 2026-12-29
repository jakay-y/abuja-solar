const P: Record<string, React.ReactNode> = {
  panels: <><path d="M6.2 5h11.6l2.7 10H3.5z" /><path d="M12 5v10M4.9 10h14.2M12 15v4M8.5 19h7" /></>,
  grid: <><path d="M9 21 11 3h2l2 18M7.5 7.5h9M6 11.5h12M10 14.5l4.4 4M14 14.5l-4.4 4" /></>,
  inverter: <><rect x="5" y="3.5" width="14" height="17" rx="2.5" /><path d="M8.5 9.5c1.2-2.4 2.4-2.4 3.5 0s2.3 2.4 3.5 0M9 16.5h6" /></>,
  battery: <><rect x="5" y="4.5" width="14" height="16" rx="2.5" /><path d="M9.5 4.5v-1.500h5v1.500M8.5 9h7M8.5 12.500h7M8.5 16h7" /></>,
  home: <><path d="M4 11.2 12 4.500l8 6.700M6 9.700V19.500h12V9.7" /><path d="M10 19.500v-5h4v5" /></>,
  light: <><path d="M9 17h6M10 20h4M8.6 14.300a5.500 5.500 0 1 1 6.800 0c-.5.5-.4 1.200-.4 2.700H9c0-1.500.1-2.200-.4-2.700z" /></>,
  fan: <><circle cx="12" cy="13" r="1.600" /><path d="M12 3v8.400M10.500 13.500 4 16.200c-1.500-1.500-.6-3.300 1.200-3.300l5.200-.3M13.500 13.500l6.500 2.700c1.500-1.500.6-3.300-1.200-3.300l-5.200-.3M11.200 14.400l-1 4.900c1.200 1.100 2.500 1 3.600 0l-1-4.900" /></>,
  tv: <><rect x="3" y="5" width="18" height="12" rx="1.800" /><path d="M8.500 20h7" /></>,
  wifi: <><rect x="3.500" y="14" width="17" height="6" rx="1.800" /><path d="M7 17h.01M10 17h4M8.500 10.500a5 5 0 0 1 7 0M6 7.500a8.700 8.700 0 0 1 12 0" /></>,
  laptop: <><rect x="5" y="5.500" width="14" height="10" rx="1.500" /><path d="M3 18.500h18" /></>,
  fridge: <><rect x="6" y="3" width="12" height="18" rx="2" /><path d="M6 9.500h12M9 6v1.500M9 12.500v3" /></>,
  freezer: <><rect x="3" y="7" width="18" height="12.500" rx="2" /><path d="M3 11h18M10.500 9h3M6 19.500V21M18 19.500V21" /></>,
  ac: <><rect x="3" y="5" width="18" height="7.500" rx="1.800" /><path d="M6.500 9.800h11M8 16c0 1.500-1 1.500-1 3M12 16v3M16 16c0 1.500 1 1.500 1 3" /></>,
  pump: <><path d="M12 3.500c3.200 3.800 5 6.300 5 8.900a5 5 0 0 1-10 0c0-2.600 1.800-5.100 5-8.900z" /><path d="M5 20.500h14" /></>,
  washer: <><rect x="5" y="3" width="14" height="18" rx="2" /><circle cx="12" cy="13.500" r="4" /><path d="M8 6.200h2M15.500 6.200h.01" /></>,
  microwave: <><rect x="3" y="6" width="18" height="12" rx="1.800" /><rect x="5.800" y="8.800" width="8.700" height="6.400" rx="1" /><path d="M17.700 9.500h.01M17.700 12h.01M17.700 14.500h.01" /></>,
  iron: <><path d="M3.500 17.500c.3-4.300 3-7 7.500-7h7l2.500 7z" /><path d="M9 7h6.500c1.500 0 2 1 2.300 3.500" /></>,
};
export const Icon = ({ name, className = "size-5" }: { name: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>{P[name]}</svg>
);
