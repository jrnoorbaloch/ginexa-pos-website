// Line icons, 24 x 24, drawn for this website.
const P = {
  cart: '<path d="M3 4h2.4l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.7a1.6 1.6 0 0 0 1.6-1.2L20 7.5H6.2"/><circle cx="9.6" cy="19.4" r="1.4"/><circle cx="16.8" cy="19.4" r="1.4"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M3 10h18M6.5 14.8h4"/>',
  back: '<path d="M8.5 5 4 9.3l4.5 4.3"/><path d="M4.4 9.3h9.2a5.4 5.4 0 0 1 0 10.7H9"/>',
  people: '<circle cx="9" cy="8.2" r="3.4"/><path d="M2.8 19.5c.6-3.6 3-5.4 6.2-5.4s5.6 1.8 6.2 5.4M15.8 5.2a3.2 3.2 0 0 1 0 6M17.8 14.6c1.9.7 3 2.4 3.4 4.9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  table: '<path d="M3 9h18M5 9l-1.3 10M19 9l1.3 10M8 9V5.5h8V9"/>',
  screen: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M12 16.5v3.5M8 20h8M7 8.5h4M7 12h7"/>',
  barcode: '<path d="M4 5v14M7.5 5v14M10 5v14M14 5v14M16.5 5v14M20 5v14"/>',
  ticket: '<path d="M4 6.5h16v3.2a2.3 2.3 0 0 0 0 4.6v3.2H4v-3.2a2.3 2.3 0 0 0 0-4.6z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  box: '<path d="m12 3.5 8 4.2v8.6l-8 4.2-8-4.2V7.7z"/><path d="m4 7.7 8 4.3 8-4.3M12 12v8.5"/>',
  shelf: '<path d="M4 3.5v17M20 3.5v17M4 9.5h16M4 17h16M7 9.5V6h4v3.5M13 17v-4.5h4V17"/>',
  truck: '<path d="M3 6h11v10.5H3zM14 10h3.8l3.2 3.2v3.3h-7"/><circle cx="7.3" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  wallet: '<path d="M4 7.5A2 2 0 0 1 6 5.5h11v3"/><rect x="4" y="8.5" width="16.5" height="11" rx="2"/><path d="M16.5 14h.1"/>',
  tag: '<path d="M4 4h7.5L20.3 12.8l-7.5 7.5L4 11.5z"/><circle cx="8.2" cy="8.2" r="1.3"/>',
  star: '<path d="m12 3.8 2.5 5.3 5.8.7-4.3 4 1.1 5.7L12 16.7l-5.1 2.8L8 13.8l-4.3-4 5.8-.7z"/>',
  chart: '<path d="M4 4v16h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
  key: '<circle cx="8.3" cy="15.2" r="4"/><path d="M11.3 12.3 19.5 4M16 7.5l2.8 2.8M13.8 9.8l1.8 1.8"/>',
  printer: '<path d="M7 9V4h10v5M7 17H4V9h16v8h-3"/><path d="M7 14h10v6H7z"/>',
  pen: '<path d="M4 20l1-4.3L16.3 4.4a1.8 1.8 0 0 1 2.6 0l.7.7a1.8 1.8 0 0 1 0 2.6L8.3 19z"/><path d="m14.5 6.2 3.3 3.3"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="1.8"/><rect x="4" y="13" width="16" height="7" rx="1.8"/><path d="M7.5 7.5h.1M7.5 16.5h.1M12 7.5h5M12 16.5h5"/>',
  shield: '<path d="M12 3.5 19.5 6v5.5c0 4.5-3 7.6-7.5 9-4.5-1.4-7.5-4.5-7.5-9V6z"/><path d="m8.7 11.9 2.4 2.4 4.3-4.5"/>',
  cloud: '<path d="M7 18.5a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.8-.7 4.4 4.4 0 0 1-.4 8.7z"/>',
  rocket: '<path d="M9.5 14.5c0-5 3-9.5 9.8-10.3C18.6 11 14.5 14.2 9.5 14.5zM10 10H6.5L4 12.8l4 .7M14 14v3.5L11.2 20l-.7-4M5.5 16.5 4 20l3.5-1.5"/><circle cx="14.8" cy="8.9" r="1.2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.7M12 17.8v2.7M3.5 12h2.7M17.8 12h2.7M6 6l1.9 1.9M16.1 16.1 18 18M6 18l1.9-1.9M16.1 7.9 18 6"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.7 9.5a2.4 2.4 0 1 1 3.4 2.2c-.8.4-1.1.9-1.1 1.8M12 16.5h.1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>', go: '<path d="M7 17 17 7M8.5 7H17v8.5"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.1"/>',
  sheet: '<path d="M6 3.5h8l4 4v13H6z"/><path d="M9 11h6M9 14h6M9 17h6M12 11v6"/>', scale: '<path d="M5 20h14l-1.5-9h-11zM8 11V8h8v3M6 5h12v3H6z"/><path d="M12 14v2.5"/>',
  flame: '<path d="M12 3.5c.5 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.3 1.2-3.7 2.4-5 .4 1.5 1 2.2 1.8 2.5C10.3 8.5 10.7 6 12 3.5z"/>', download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M4.5 19.5h15"/>',
};
export const icon = n => { if (!P[n]) throw new Error('No icon ' + n); return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`; };
export const icons = Object.keys(P);
/** The sign of Ginexa POS: a G in a rounded square. */
export const sign = '<svg viewBox="0 0 34 34" aria-hidden="true"><defs><linearGradient id="gs" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8b7bff"/><stop offset="1" stop-color="#4b2fd6"/></linearGradient></defs><rect width="34" height="34" rx="10" fill="url(#gs)"/><path d="M23.5 12.3a8 8 0 1 0 1.5 5.2h-6.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
