// Hand-drawn SVG art: the Warden, twelve haunts of the stacks, and the
// small icon set used for intents, statuses, rooms, relics and card art.
// Everything is layered silhouettes with glowing eyes — no emoji, no
// external assets. Gradient ids are suffixed per instance.

const ICONS = {
  swords: '<path d="M4 20 L16 8 M14 4 l6 6 M20 4 l-6 6 M8 12 L20 20 M4 4 l6 6 M16 8 l4-4 M8 12 l-4 4" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  skull: '<path d="M12 3 a8 8 0 0 1 8 8 c0 3-2 4.5-2 7 H6 c0-2.5-2-4-2-7 a8 8 0 0 1 8-8Z"/><circle cx="8.6" cy="11" r="1.9" fill="#0b0f24"/><circle cx="15.4" cy="11" r="1.9" fill="#0b0f24"/><path d="M10 21 v-3 M14 21 v-3" stroke="#0b0f24" stroke-width="1.8"/>',
  flame: '<path d="M12 2 c1 4-4 6-4 11 a4.5 4.5 0 0 0 9 0 c0-2-1-3.5-2-5 2 1 3.5 3 3.5 6 A6.5 6.5 0 0 1 5.5 20 a6.5 6.5 0 0 1-1-13 C6 10 8 8 8 5 c1.5 1.5 2.5 3 2.5 5C12 7 12 4 12 2Z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#0b0f24" stroke-width="1.7"/><path d="M12 8.6 v6.8 M10 10.2 h3.2 M10 13.8 h3.2" stroke="#0b0f24" stroke-width="1.7" fill="none"/>',
  question: '<path d="M9.5 9 a2.8 2.8 0 1 1 4.4 2.2 c-1 .6-1.9 1.2-1.9 2.8" fill="none" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18.6" r="1.7"/>',
  chest: '<path d="M3 10 a9 6 0 0 1 18 0 Z M3 10 h18 v9 a2 2 0 0 1-2 2 H5 a2 2 0 0 1-2-2Z"/><rect x="10" y="11" width="4" height="5" rx="1" fill="#0b0f24"/>',
  crown: '<path d="M3 18 L4.5 7 L9 12 L12 4 L15 12 L19.5 7 L21 18 Z"/><rect x="3" y="18.6" width="18" height="2.4" rx="1"/><circle cx="12" cy="14.6" r="1.5" fill="#0b0f24"/>',
  shield: '<path d="M12 2.6 L20 5.6 V12 c0 5-3.4 8.2-8 9.8 C7.4 20.2 4 17 4 12 V5.6Z"/>',
  shieldcrack: '<path d="M12 2.6 L20 5.6 V12 c0 5-3.4 8.2-8 9.8 C7.4 20.2 4 17 4 12 V5.6Z"/><path d="M12 4 L10 10 L14 12 L11 19" stroke="#0b0f24" stroke-width="1.8" fill="none"/>',
  drop: '<path d="M12 2.8 C12 2.8 5.6 10.4 5.6 15 a6.4 6.4 0 0 0 12.8 0 C18.4 10.4 12 2.8 12 2.8Z"/>',
  snow: '<path d="M12 2 v20 M4 6 l16 12 M20 6 L4 18 M12 2 l-3 3 M12 2 l3 3 M12 22 l-3-3 M12 22 l3-3" stroke-width="2" fill="none" stroke-linecap="round"/>',
  crack: '<path d="M13 2 L8 10 L13 12 L9 22 L17 11 L12 9 Z"/>',
  eye: '<path d="M2 12 C5.5 5.5 18.5 5.5 22 12 C18.5 18.5 5.5 18.5 2 12Z"/><circle cx="12" cy="12" r="3.6" fill="#0b0f24"/>',
  fist: '<path d="M7 11 V6.5 a1.8 1.8 0 0 1 3.6 0 V5 a1.8 1.8 0 0 1 3.6 0 v1.5 a1.8 1.8 0 0 1 3.6 1 V14 a7 7 0 0 1-7 7 h-.8 a7 7 0 0 1-5.6-3.4 L3 14.4 a2 2 0 0 1 3.2-2.2 L7 13Z"/>',
  thorn: '<path d="M12 22 C12 14 12 8 14 2 M12 15 C9 14 7 11 6.5 8 M12.4 10 C15 9.4 16.8 7 17.4 4.4" fill="none" stroke-width="2.2" stroke-linecap="round"/><path d="M6.5 8 l3 .4 L7.6 11 Z M17.4 4.4 l-3 .2 1.6 2.8 Z"/>',
  leaf: '<path d="M20 4 C11 4 4.5 8 4.2 17 c0 1.4.3 2.8.8 3.8 C6 14 10 9.5 16 7 c-5.4 3.4-9 8-10.2 13.6.9.3 2 .4 3 .4 C17 21 20 13 20 4Z"/>',
  anchor: '<circle cx="12" cy="5" r="2.6" fill="none" stroke-width="2.2"/><path d="M12 8 v12 M5 14 c0 4 3 6.5 7 6.5 S19 18 19 14 M5 14 l-1.8 3.4 M5 14 l3.6.6 M19 14 l1.8 3.4 M19 14 l-3.6.6 M8.5 11 h7" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  moon: '<path d="M20 15.5 A9 9 0 1 1 8.5 4 a7.2 7.2 0 0 0 11.5 11.5Z"/>',
  ghost: '<path d="M6 21 V11 a6 6 0 0 1 12 0 v10 l-3-2.6 L12 21 l-3-2.6Z"/><circle cx="9.4" cy="10.6" r="1.4" fill="#0b0f24"/><circle cx="14.6" cy="10.6" r="1.4" fill="#0b0f24"/>',
  key: '<circle cx="8" cy="14" r="5.4" fill="none" stroke-width="2.4"/><path d="M12 10.6 L20.4 2.2 M16.6 6 l3.4 3.4 M13.8 8.8 l2.6 2.6" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  gem: '<path d="M7 3 h10 l4 6 -9 12 L3 9Z"/><path d="M3 9 h18 M12 21 L8.6 9 L12 3 L15.4 9Z" fill="none" stroke="#0b0f24" stroke-width="1.4"/>',
  pearl: '<circle cx="12" cy="12" r="8.4"/><ellipse cx="8.8" cy="8.4" rx="3" ry="2" fill="rgba(255,255,255,0.75)"/>',
  feather: '<path d="M20 3 C12 4 5.5 9 4.4 17.6 L3 21 l3.4-1.4 C15 18.5 20 11 20 3Z"/><path d="M4.6 19.4 C8 13.6 12.6 8.6 18 5" stroke="#0b0f24" stroke-width="1.6" fill="none"/>',
  amulet: '<path d="M6 3 c0 5 2.4 7.4 6 7.4 S18 8 18 3" fill="none" stroke-width="2.2"/><circle cx="12" cy="16.4" r="5"/><circle cx="12" cy="16.4" r="2" fill="#0b0f24"/>',
  bell: '<path d="M12 3 a6.4 6.4 0 0 1 6.4 6.4 c0 4.4 1.6 5.8 2.6 6.6 H3 c1-.8 2.6-2.2 2.6-6.6 A6.4 6.4 0 0 1 12 3Z"/><circle cx="12" cy="19.6" r="2.2"/>',
  lens: '<circle cx="10.4" cy="10.4" r="6.8" fill="none" stroke-width="2.6"/><path d="M15.4 15.4 L21.4 21.4" stroke-width="3" stroke-linecap="round"/>',
  seal: '<circle cx="12" cy="12" r="9"/><path d="M12 6 l1.8 3.8 4.2.6 -3 3 0.7 4.1 L12 15.5 8.3 17.5 9 13.4 6 10.4 10.2 9.8Z" fill="#0b0f24"/>',
  ash: '<path d="M5 20 c2-6 5-9 7-9 s5 3 7 9Z"/><path d="M12 3 c.8 2.6-2 3.6-2 6 a2.4 2.4 0 0 0 4.8 0 c0-1.2-.6-2-1.2-3 1.4.8 2.4 2.2 2.4 4" fill="none" stroke-width="1.9" stroke-linecap="round"/>',
  vial: '<path d="M10 2.6 h4 M11 2.6 v5 L6.4 18 a2.6 2.6 0 0 0 2.3 3.8 h6.6 a2.6 2.6 0 0 0 2.3-3.8 L13 7.6 v-5" fill="none" stroke-width="2.1"/><path d="M8.4 15.4 h7.2 l1.6 3 a1.6 1.6 0 0 1-1.4 2.4 H8.2 a1.6 1.6 0 0 1-1.4-2.4Z"/>',
  bolt: '<path d="M13 2 L4.4 13.6 H11 L9.6 22 L19.4 10 H13Z"/>',
  heart: '<path d="M12 21 C6 16.4 3 12.8 3 9.2 A4.9 4.9 0 0 1 12 6 a4.9 4.9 0 0 1 9 3.2 c0 3.6-3 7.2-9 11.8Z"/>',
  star: '<path d="M12 2.4 l2.9 6.2 6.7.8 -4.9 4.6 1.3 6.6 -6-3.3 -6 3.3 1.3-6.6 L2.4 9.4 9.1 8.6Z"/>',
  quill: '<path d="M20.6 3.4 C13 4 6.6 9.4 5.2 17 L3.6 21 l4-1.6 C15.2 18 20 10.8 20.6 3.4Z"/><path d="M5.4 18.6 C8.8 12.8 13.2 8.2 18.4 5" stroke="#0b0f24" stroke-width="1.6" fill="none"/>',
  chain: '<path d="M10 14 a4.6 4.6 0 0 0 6.5 0 l3-3 a4.6 4.6 0 1 0-6.5-6.5 l-1.5 1.5 M14 10 a4.6 4.6 0 0 0-6.5 0 l-3 3 a4.6 4.6 0 1 0 6.5 6.5 l1.5-1.5" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  lantern: '<path d="M9 2.6 h6 M12 2.6 v2.4 M7 8.6 h10 l-1.2 10 H8.2Z"/><circle cx="12" cy="13.4" r="2.8" fill="#0b0f24"/><path d="M7 8.6 C7 5.8 17 5.8 17 8.6" fill="none" stroke-width="1.9"/>',
  feathers: '<path d="M6 21 C6 13 8.6 6.4 15 2.6 C15.4 9.4 12.6 15.6 7.6 19.4Z"/><path d="M18 21 C18 14.6 19.6 9.4 22 6.6 c-.4 5.4-2 9.6-4.6 12.4Z" opacity="0.65"/>',
  book: '<path d="M5 3.4 h13 a2 2 0 0 1 2 2 v15.2 H7 a2 2 0 0 1-2-2Z"/><path d="M5 18.6 a2 2 0 0 1 2-2 h13" fill="none" stroke="#0b0f24" stroke-width="1.7"/><path d="M9 7.4 h7 M9 10.8 h5" stroke="#0b0f24" stroke-width="1.7"/>',
  wave: '<path d="M2 15 c3-5.4 6.4-5.4 9 0 s6 5.4 9 0 M2 20 c3-5.4 6.4-5.4 9 0 s6 5.4 9 0 M14 9 a5.4 5.4 0 1 1 6.4-6.8" fill="none" stroke-width="2.3" stroke-linecap="round"/>',
  scales: '<path d="M12 3 v15 M6 21 h12 M12 6 L5.4 6 M12 6 l6.6 0 M5.4 6 L2.8 12 a3.4 3.4 0 0 0 5.2 0Z M18.6 6 L16 12 a3.4 3.4 0 0 0 5.2 0Z" fill="none" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="3.4" r="1.7"/>',
  wall: '<path d="M3 5 h18 v14 H3Z M3 9.7 h18 M3 14.4 h18 M9 5 v4.7 M15 5 v4.7 M6 9.7 v4.7 M12 9.7 v4.7 M18 9.7 v4.7 M9 14.4 V19 M15 14.4 V19" fill="none" stroke-width="1.9"/>',
  wind: '<path d="M3 9 h10.4 a3 3 0 1 0-3-3 M2.6 14.4 h14.8 a3 3 0 1 1-3 3 M3 19.4 h7" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  index: '<path d="M5 3 h14 v18 H5Z M8.4 7.4 h7.2 M8.4 11 h7.2 M8.4 14.6 h4.4" fill="none" stroke-width="2"/>',
  circle: '<circle cx="12" cy="12" r="8.6" fill="none" stroke-width="2.2"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3.4 v3 M12 17.6 v3 M3.4 12 h3 M17.6 12 h3" stroke-width="2.2"/>',
  thread: '<path d="M4 20 C9 12 6 8 11 5.4 C15.4 3 19 6 18.4 9.6 C17.9 12.8 13.6 13 12.4 10.4" fill="none" stroke-width="2.2" stroke-linecap="round"/><circle cx="19.6" cy="17.6" r="2.4"/><circle cx="19.6" cy="17.6" r="0.9" fill="#0b0f24"/>',
  hourglass: '<path d="M6.4 2.6 h11.2 M6.4 21.4 h11.2 M7.4 2.6 c0 6 9.2 6 9.2 9.4 s-9.2 3.4-9.2 9.4 M16.6 2.6 c0 6-9.2 6-9.2 9.4 s9.2 3.4 9.2 9.4" fill="none" stroke-width="2"/>',
  hammer: '<path d="M14.6 3.4 a5 5 0 0 0-4.4 7.4 L3 18 a2.1 2.1 0 1 0 3 3 l7.2-7.2 a5 5 0 0 0 7.4-4.4 l-3.8 3.8 -2.8-1 -1-2.8Z"/>',
  pyre: '<path d="M4 20.6 h16 M6.4 20.6 L17.6 14 M17.6 20.6 L6.4 14" stroke-width="2.4" stroke-linecap="round"/><path d="M12 3 c.9 3.4-3.2 4.8-3.2 8.4 a3.4 3.4 0 0 0 6.8 0 c0-1.6-.8-2.8-1.6-4 1.6.9 2.8 2.6 2.8 4.8" fill="none" stroke-width="2"/>',
  glacier: '<path d="M4 20 L9 6 l3.4 7 L16 4 l4.4 16Z"/><path d="M9 6 l1 5 M16 4 l-.8 6" stroke="#0b0f24" stroke-width="1.6" fill="none"/>',
  needle: '<path d="M19.6 4.4 C14 10 9 15.6 4.4 19.6 l-.8-2.8 C8.4 12 13.4 7.4 17.2 4Z"/><circle cx="17.6" cy="6.4" r="1.3" fill="#0b0f24"/>',
  spiral: '<path d="M12 12 a2 2 0 0 1 2 2 a4 4 0 0 1-4 4 a6.4 6.4 0 0 1-6.4-6.4 A8.6 8.6 0 0 1 12.2 3 a10 10 0 0 1 9.8 10" fill="none" stroke-width="2.3" stroke-linecap="round"/>',
  inkwell: '<path d="M7 10.6 h10 l1.4 9 a2 2 0 0 1-2 2.4 H7.6 a2 2 0 0 1-2-2.4Z"/><ellipse cx="12" cy="10.6" rx="5" ry="1.7"/><path d="M15.6 9.4 L20 2.6 l1.6 1 -3.4 6.4" />',
  fortress: '<path d="M4 21 V8 h3.4 V5 h3.2 v3 h2.8 V5 h3.2 v3 H20 v13Z"/><path d="M10 21 v-5 a2 2 0 0 1 4 0 v5" fill="#0b0f24"/>',
  crystal: '<circle cx="12" cy="10.6" r="7.4"/><path d="M6.4 16.4 C8 19.4 16 19.4 17.6 16.4 M8.6 21 h6.8" fill="none" stroke-width="2"/><ellipse cx="9" cy="7.6" rx="2.4" ry="1.5" fill="rgba(255,255,255,0.7)"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8 V5 a2 2 0 0 0-2-2 H6 a2 2 0 0 0-2 2 v11 a2 2 0 0 0 2 2 h2" fill="none" stroke-width="2.1"/>',
  aura: '<circle cx="12" cy="12" r="3.6"/><path d="M12 2.6 v3.4 M12 18 v3.4 M2.6 12 H6 M18 12 h3.4 M5.4 5.4 l2.4 2.4 M16.2 16.2 l2.4 2.4 M18.6 5.4 l-2.4 2.4 M7.8 16.2 l-2.4 2.4" stroke-width="2.2" stroke-linecap="round"/>',
  sigil: '<path d="M12 2.6 L20 7 v10 l-8 4.4 L4 17 V7Z" fill="none" stroke-width="2.1"/><path d="M12 7.4 L16 14.6 H8Z"/>',
  deluge: '<path d="M3 8 c3-4.6 6-4.6 9 0 s6 4.6 9 0 M3 14 c3-4.6 6-4.6 9 0 s6 4.6 9 0 M3 20 c3-4.6 6-4.6 9 0 s6 4.6 9 0" fill="none" stroke-width="2.3" stroke-linecap="round"/>',
  phoenix: '<path d="M12 21 c-4.6-1.6-7-5.4-6.6-10.4 C7.6 12.4 9 13 10 13.2 C9.4 9.6 10.6 5.4 14 2.6 c-.4 3.4.6 5.4 2.4 7.2 1.4 1.4 2.2 3 2.2 5 0 3.4-2.8 5.8-6.6 6.2Z"/><circle cx="13.6" cy="8" r="1.2" fill="#0b0f24"/>',
  blank: '<rect x="5.4" y="3" width="13.2" height="18" rx="1.6" fill="none" stroke-width="2.1"/><path d="M15 3 l3.6 3.6 H15Z"/>',
  tome: '<path d="M6 3 h12.6 a1.4 1.4 0 0 1 1.4 1.4 V21 H7.4 A1.4 1.4 0 0 1 6 19.6Z"/><path d="M6 18.4 h14 M12 6.4 l1.2 2.6 2.8.4 -2 2 .5 2.8 -2.5-1.4 -2.5 1.4 .5-2.8 -2-2 2.8-.4Z" fill="#0b0f24"/>',
  circlet: '<path d="M3.6 16.4 a9.4 9.4 0 0 1 16.8 0" fill="none" stroke-width="2.6"/><path d="M12 4.4 l2 3.4 -2 3.4 -2-3.4Z"/>',
  attack: '<path d="M4 20 L15.6 8.4 M13.4 4.6 l6 6 M19.4 4.6 l-4.6 4.6 M9.4 14.6 L4 20" fill="none" stroke-width="2.4" stroke-linecap="round"/><path d="M15.8 3.2 l4.8 4.8 -2.6 1 -2.2-3.2Z"/>',
  defend: '<path d="M12 2.6 L20 5.6 V12 c0 5-3.4 8.2-8 9.8 C7.4 20.2 4 17 4 12 V5.6Z"/><path d="M12 6 v11" stroke="#0b0f24" stroke-width="1.8"/>',
  buff: '<path d="M12 3 l6 7 h-3.8 v8 a2 2 0 0 1-2 2 h-.4 a2 2 0 0 1-2-2 v-8 H6Z"/>',
  debuff: '<path d="M12 21 L6 14 h3.8 V6 a2 2 0 0 1 2-2 h.4 a2 2 0 0 1 2 2 v8 H18Z"/>',
  summon: '<circle cx="9" cy="8" r="3.6"/><path d="M2.6 20 a6.4 6.4 0 0 1 12.8 0 M17.6 5.4 v6 M14.6 8.4 h6" fill="none" stroke-width="2.2" stroke-linecap="round"/>',
  heal: '<path d="M9.4 3.4 h5.2 v6 h6 v5.2 h-6 v6 H9.4 v-6 h-6 V9.4 h6Z"/>',
  charge: '<path d="M12 2.4 L21 20.4 H3Z"/><path d="M12 9.4 v5.4" stroke="#0b0f24" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="17.8" r="1.5" fill="#0b0f24"/>',
  deck: '<rect x="6" y="4" width="13" height="17" rx="2" transform="rotate(6 12 12)"/><rect x="4" y="3" width="13" height="17" rx="2" fill="none" stroke-width="2"/>',
  discard: '<path d="M4 5.4 h16 M9.4 5.4 V3.6 h5.2 v1.8 M6.4 5.4 l1 14.6 a2 2 0 0 0 2 1.8 h5.2 a2 2 0 0 0 2-1.8 l1-14.6" fill="none" stroke-width="2.1"/>',
  exhaust: '<path d="M5 19.6 C7 12 10 7.4 14.6 4.4 c-.4 4.4.8 7 3 9.4" fill="none" stroke-width="2.2" stroke-linecap="round"/><circle cx="6.4" cy="18.6" r="2.2"/>',
  map: '<path d="M8.6 4 L3 6 v14 l5.6-2 6.8 2 5.6-2 V4 l-5.6 2Z M8.6 4 v14 M15.4 6 v14" fill="none" stroke-width="2"/>',
  gold: '<circle cx="9" cy="15" r="5.6"/><circle cx="15.6" cy="9.4" r="5.6" opacity="0.75"/>',
  hp: '<path d="M12 21 C6 16.4 3 12.8 3 9.2 A4.9 4.9 0 0 1 12 6 a4.9 4.9 0 0 1 9 3.2 c0 3.6-3 7.2-9 11.8Z"/>',
  ink: '<path d="M12 2.8 C12 2.8 5.6 10.4 5.6 15 a6.4 6.4 0 0 0 12.8 0 C18.4 10.4 12 2.8 12 2.8Z"/><ellipse cx="9.4" cy="14.6" rx="1.8" ry="2.6" fill="rgba(255,255,255,0.55)"/>',
};

export function iconSvg(name, size = 20, color = 'currentColor') {
  const body = ICONS[name] || ICONS.question;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" stroke="${color}" aria-hidden="true">${body}</svg>`;
}

// Card art window: a little painted scene — gradient dusk, halo rings,
// the motif huge in the middle, sparkles. Hue varies per card.
export function cardArtSvg(def, uid) {
  const hue = def.hue;
  const gid = `art${uid}`;
  const motif = ICONS[def.art] || ICONS.star;
  return `<svg class="card-art" viewBox="0 0 200 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 62% 30%)"/>
        <stop offset="0.62" stop-color="hsl(${hue} 58% 17%)"/>
        <stop offset="1" stop-color="hsl(${hue} 66% 9%)"/>
      </linearGradient>
      <radialGradient id="${gid}g" cx="0.5" cy="0.46" r="0.55">
        <stop offset="0" stop-color="hsla(${hue} 95% 72% / 0.85)"/>
        <stop offset="1" stop-color="hsla(${hue} 95% 72% / 0)"/>
      </radialGradient>
    </defs>
    <rect width="200" height="128" fill="url(#${gid})"/>
    <circle cx="100" cy="60" r="58" fill="url(#${gid}g)"/>
    <circle cx="100" cy="60" r="44" fill="none" stroke="hsla(${hue} 90% 78% / 0.5)" stroke-width="1.6" stroke-dasharray="4 5"/>
    <circle cx="100" cy="60" r="34" fill="none" stroke="hsla(${hue} 90% 82% / 0.35)" stroke-width="1.2"/>
    <path d="M0 108 Q50 92 100 104 T200 100 V128 H0Z" fill="hsla(${hue} 70% 8% / 0.55)"/>
    <g transform="translate(64 24) scale(3)" fill="hsl(${hue} 92% 80%)" stroke="hsl(${hue} 92% 80%)" style="filter:drop-shadow(0 3px 6px rgba(0,0,0,0.55))">${motif}</g>
    <g fill="hsla(${hue} 95% 86% / 0.9)">
      <circle cx="30" cy="26" r="1.8"/><circle cx="168" cy="20" r="2.2"/><circle cx="182" cy="52" r="1.5"/>
      <circle cx="20" cy="66" r="1.5"/><circle cx="146" cy="96" r="1.7"/><circle cx="52" cy="98" r="1.4"/>
    </g>
  </svg>`;
}

function eyes(p, x1, x2, y, r = 5) {
  return `<g fill="${p.eye}" style="filter:drop-shadow(0 0 7px ${p.eye})">
    <ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r * 1.35}"/>
    <ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r * 1.35}"/></g>`;
}

function shadow() {
  return '<ellipse cx="150" cy="318" rx="88" ry="15" fill="rgba(0,0,0,0.5)"/>';
}

const CREATURES = {
  acolyte: (p, g) => `
    ${shadow()}
    <path d="M150 46 C104 60 88 118 92 176 C94 232 78 282 62 318 L238 318 C222 282 206 232 208 176 C212 118 196 60 150 46Z" fill="url(#${g})"/>
    <path d="M96 210 C64 226 44 258 40 300 C58 288 84 282 98 288 C92 262 92 234 96 210Z" fill="${p.robe}"/>
    <path d="M204 210 C236 226 256 258 260 300 C242 288 216 282 202 288 C208 262 208 234 204 210Z" fill="${p.robe}"/>
    <path d="M150 34 C116 44 104 82 110 118 C114 146 130 162 150 162 C170 162 186 146 190 118 C196 82 184 44 150 34Z" fill="${p.robe}"/>
    <ellipse cx="150" cy="106" rx="34" ry="40" fill="#08131f"/>
    ${eyes(p, 136, 164, 102, 5.5)}
    <path d="M132 132 q18 12 36 0" stroke="${p.accent}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g stroke="${p.accent}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85">
      <path d="M112 196 q-16 34 -6 62"/><path d="M150 204 q0 36 4 64"/><path d="M188 196 q16 34 6 62"/>
    </g>
    <g fill="${p.accent}"><circle cx="106" cy="266" r="6"/><circle cx="154" cy="276" r="6"/><circle cx="194" cy="266" r="6"/></g>
    <circle cx="150" cy="182" r="11" fill="none" stroke="${p.accent}" stroke-width="4"/>
    <circle cx="150" cy="182" r="4.5" fill="${p.eye}"/>`,
  wraith: (p, g) => `
    ${shadow()}
    <path d="M150 30 C104 44 86 104 92 168 L74 306 L104 272 L122 316 L146 276 L168 318 L188 274 L216 308 L206 166 C212 102 196 44 150 30Z" fill="url(#${g})"/>
    <path d="M98 150 C58 160 34 196 28 244 C52 226 76 220 96 226 C90 200 92 174 98 150Z" fill="${p.robe}"/>
    <path d="M202 150 C242 160 266 196 272 244 C248 226 224 220 204 226 C210 200 208 174 202 150Z" fill="${p.robe}"/>
    <g stroke="${p.accent}" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M40 238 l-12 30 M58 230 l-6 32 M260 238 l12 30 M242 230 l6 32"/>
    </g>
    <ellipse cx="150" cy="98" rx="38" ry="46" fill="#0a0618"/>
    ${eyes(p, 134, 166, 94, 6)}
    <ellipse cx="150" cy="128" rx="10" ry="16" fill="#000" opacity="0.85"/>
    <g fill="${p.accent}" opacity="0.75">
      <circle cx="104" cy="196" r="4"/><circle cx="196" cy="186" r="5"/><circle cx="150" cy="228" r="3.4"/>
      <circle cx="122" cy="252" r="3"/><circle cx="182" cy="248" r="3.6"/>
    </g>
    <path d="M118 52 q32 -20 64 0" stroke="${p.accent}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>`,
  moth: (p, g) => `
    ${shadow()}
    <path d="M138 130 C74 66 26 62 14 104 C4 140 48 190 128 198Z" fill="${p.robe}" opacity="0.92"/>
    <path d="M162 130 C226 66 274 62 286 104 C296 140 252 190 172 198Z" fill="${p.robe}" opacity="0.92"/>
    <path d="M134 196 C88 206 56 240 62 276 C96 272 126 248 140 222Z" fill="${p.body}" opacity="0.9"/>
    <path d="M166 196 C212 206 244 240 238 276 C204 272 174 248 160 222Z" fill="${p.body}" opacity="0.9"/>
    <g fill="${p.accent}" opacity="0.85">
      <circle cx="72" cy="118" r="15"/><circle cx="228" cy="118" r="15"/>
      <circle cx="98" cy="156" r="8"/><circle cx="202" cy="156" r="8"/>
    </g>
    <g fill="#1c1006"><circle cx="72" cy="118" r="6.4"/><circle cx="228" cy="118" r="6.4"/></g>
    <ellipse cx="150" cy="196" rx="34" ry="76" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="6" opacity="0.8"><path d="M122 176 h56 M120 206 h60 M124 236 h52"/></g>
    <circle cx="150" cy="112" r="30" fill="${p.body}"/>
    ${eyes(p, 138, 162, 110, 6)}
    <g stroke="${p.accent}" stroke-width="5" fill="none" stroke-linecap="round">
      <path d="M134 88 C116 58 96 44 76 40"/><path d="M166 88 C184 58 204 44 224 40"/>
    </g>
    <g fill="${p.eye}"><circle cx="74" cy="40" r="6"/><circle cx="226" cy="40" r="6"/></g>
    <circle cx="150" cy="252" r="15" fill="${p.accent}" style="filter:drop-shadow(0 0 16px ${p.accent})"/>`,
  revenant: (p, g) => `
    ${shadow()}
    <path d="M128 120 L34 74 L52 196 L118 214Z" fill="${p.robe}" opacity="0.95"/>
    <path d="M172 120 L266 74 L248 196 L182 214Z" fill="${p.robe}" opacity="0.95"/>
    <g stroke="${p.accent}" stroke-width="3" opacity="0.55"><path d="M52 108 L112 140 M56 140 L114 168 M248 108 L188 140 M244 140 L186 168"/></g>
    <path d="M150 84 C112 96 100 150 106 210 L92 318 L208 318 L194 210 C200 150 188 96 150 84Z" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="5" opacity="0.75"><path d="M112 170 h76 M110 208 h80 M108 246 h84 M106 284 h88"/></g>
    <path d="M150 30 L196 76 L150 122 L104 76Z" fill="${p.accent}"/>
    <path d="M150 30 L196 76 L150 90Z" fill="#fff7dd" opacity="0.75"/>
    ${eyes(p, 136, 164, 78, 5)}
    <path d="M128 100 q22 10 44 0" stroke="#3a3222" stroke-width="4.4" fill="none" stroke-linecap="round"/>
    <g fill="${p.accent}"><path d="M84 252 l26 -8 -4 30Z"/><path d="M216 252 l-26 -8 4 30Z"/></g>`,
  leech: (p, g) => `
    ${shadow()}
    <path d="M104 318 C92 250 96 176 118 118 C132 80 168 80 182 118 C204 176 208 250 196 318Z" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="7" opacity="0.8" fill="none">
      <path d="M102 262 q48 20 96 0"/><path d="M100 222 q50 20 100 0"/><path d="M104 182 q46 18 92 0"/><path d="M114 144 q36 14 72 0"/>
    </g>
    <path d="M150 84 C150 52 176 40 198 46" stroke="${p.body}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="206" cy="52" r="21" fill="${p.accent}" style="filter:drop-shadow(0 0 20px ${p.accent})"/>
    <circle cx="206" cy="52" r="9" fill="#fff0f2"/>
    <ellipse cx="150" cy="116" rx="30" ry="24" fill="#20060e"/>
    <g fill="#ffd6dd"><path d="M128 104 l7 12 7-12Z"/><path d="M146 102 l7 12 7-12Z"/><path d="M162 104 l6 10 6-10Z"/></g>
    ${eyes(p, 124, 176, 88, 4.6)}
    <g fill="${p.accent}" opacity="0.8"><circle cx="116" cy="206" r="5"/><circle cx="184" cy="196" r="5"/><circle cx="150" cy="246" r="4"/></g>`,
  gargoyle: (p, g) => `
    ${shadow()}
    <path d="M118 128 C62 84 26 88 16 128 C34 138 40 158 30 182 C56 178 72 192 76 216 C96 196 112 168 118 140Z" fill="${p.robe}"/>
    <path d="M182 128 C238 84 274 88 284 128 C266 138 260 158 270 182 C244 178 228 192 224 216 C204 196 188 168 182 140Z" fill="${p.robe}"/>
    <path d="M150 96 C108 108 94 160 100 224 L88 318 L212 318 L200 224 C206 160 192 108 150 96Z" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="5" opacity="0.8"><path d="M110 190 h80 M106 236 h88 M102 282 h96"/></g>
    <path d="M104 74 C92 44 74 30 52 28 C70 48 78 68 80 90Z" fill="${p.body}"/>
    <path d="M196 74 C208 44 226 30 248 28 C230 48 222 68 220 90Z" fill="${p.body}"/>
    <ellipse cx="150" cy="92" rx="42" ry="40" fill="${p.body}"/>
    <path d="M112 84 q38 -22 76 0 l-6 14 q-32 -16 -64 0Z" fill="${p.robe}"/>
    ${eyes(p, 134, 166, 96, 5.6)}
    <path d="M128 122 q22 12 44 0 M134 124 l4 12 M166 124 l-4 12" stroke="#dfe9ff" stroke-width="4.4" fill="none" stroke-linecap="round"/>
    <path d="M150 158 a26 26 0 0 1 26 26 c0 16 6 22 10 26 h-72 c4-4 10-10 10-26 a26 26 0 0 1 26-26Z" fill="${p.accent}" opacity="0.92"/>
    <circle cx="150" cy="222" r="8" fill="#10182b"/>
    <g fill="${p.body}"><path d="M88 318 l14-34 14 34Z"/><path d="M184 318 l14-34 14 34Z"/></g>`,
  knight: (p, g) => `
    ${shadow()}
    <path d="M196 120 L262 40 l12 8 -52 92Z" fill="${p.accent}"/>
    <path d="M262 40 l22 -22 -4 30Z" fill="#ffffff"/>
    <path d="M150 92 C110 102 98 152 104 214 L94 318 L206 318 L196 214 C202 152 190 102 150 92Z" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="5" opacity="0.85"><path d="M112 168 h76 M108 216 h84 M104 266 h92"/></g>
    <path d="M150 26 C122 26 108 50 110 84 L126 118 h48 L190 84 C192 50 178 26 150 26Z" fill="${p.body}"/>
    <path d="M150 26 C150 6 172 -2 196 4 C180 12 170 24 168 38Z" fill="#c63a4e"/>
    <rect x="124" y="72" width="52" height="9" rx="4.5" fill="#0a0f1e"/>
    ${eyes(p, 138, 162, 76.5, 3.6)}
    <g stroke="${p.robe}" stroke-width="4"><path d="M138 92 v18 M150 94 v20 M162 92 v18"/></g>
    <path d="M52 138 h66 v64 c0 34-14 56-33 68 c-19-12-33-34-33-68Z" fill="${p.accent}"/>
    <path d="M60 146 h50 v54 c0 28-11 46-25 56 c-14-10-25-28-25-56Z" fill="#aebfd9"/>
    <ellipse cx="85" cy="188" rx="15" ry="26" fill="#e8f1ff" opacity="0.85"/>
    <circle cx="85" cy="176" r="5" fill="#31405e"/><path d="M76 208 q9 8 18 0" stroke="#31405e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="150" cy="150" r="13" fill="${p.accent}"/><path d="M150 140 l4 8 8 1 -6 6 2 9 -8-5 -8 5 2-9 -6-6 8-1Z" fill="#31405e"/>`,
  husk: (p, g) => `
    ${shadow()}
    <circle cx="150" cy="66" r="52" fill="none" stroke="${p.accent}" stroke-width="5" stroke-dasharray="26 14" opacity="0.8"/>
    <path d="M150 78 C106 92 90 152 96 218 L80 318 L220 318 L204 218 C210 152 194 92 150 78Z" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="6" opacity="0.8"><path d="M112 190 q38 18 76 0 M106 240 q44 20 88 0 M100 288 q50 20 100 0"/></g>
    <ellipse cx="150" cy="112" rx="36" ry="42" fill="#120a20"/>
    ${eyes(p, 136, 164, 98, 4.6)}
    <ellipse cx="150" cy="132" rx="13" ry="20" fill="#000"/>
    <g fill="none" stroke="${p.accent}" stroke-width="4" opacity="0.75">
      <circle cx="150" cy="132" r="30"/><circle cx="150" cy="132" r="44" opacity="0.5"/>
    </g>
    <path d="M98 196 C62 206 42 238 40 282 C66 264 88 258 102 262 C96 240 96 216 98 196Z" fill="${p.robe}"/>
    <path d="M202 196 C238 206 258 238 260 282 C234 264 212 258 198 262 C204 240 204 216 202 196Z" fill="${p.robe}"/>
    <g fill="${p.eye}"><circle cx="48" cy="284" r="6"/><circle cx="252" cy="284" r="6"/></g>`,
  serpent: (p, g) => `
    ${shadow()}
    <path d="M52 318 C40 276 92 258 150 262 C208 258 260 276 248 318Z" fill="${p.robe}"/>
    <path d="M76 282 C86 246 214 246 224 282 C196 266 104 266 76 282Z" fill="${p.body}"/>
    <path d="M150 262 C126 210 128 160 150 116 C172 160 174 210 150 262Z" fill="url(#${g})"/>
    <path d="M150 96 C104 104 82 140 90 182 C112 164 130 160 150 160 C170 160 188 164 210 182 C218 140 196 104 150 96Z" fill="${p.robe}"/>
    <ellipse cx="150" cy="116" rx="34" ry="30" fill="${p.body}"/>
    ${eyes(p, 136, 164, 110, 5.4)}
    <path d="M150 132 v18 M150 150 l-12 14 M150 150 l12 14" stroke="#ff5d73" stroke-width="4.6" fill="none" stroke-linecap="round"/>
    <g fill="${p.accent}"><path d="M126 128 l6 14 6-14Z"/><path d="M162 128 l6 14 6-14Z"/></g>
    <g stroke="${p.accent}" stroke-width="4.4" fill="none" opacity="0.8">
      <path d="M126 206 q24 14 48 0"/><path d="M122 234 q28 14 56 0"/><path d="M92 292 q58 18 116 0"/>
    </g>
    <circle cx="150" cy="176" r="9" fill="${p.accent}" style="filter:drop-shadow(0 0 10px ${p.accent})"/>`,
  indexer: (p, g) => `
    ${shadow()}
    <g stroke="${p.robe}" stroke-width="17" fill="none" stroke-linecap="round">
      <path d="M104 160 C64 150 40 122 34 86"/><path d="M100 216 C58 216 34 240 28 278"/>
      <path d="M196 160 C236 150 260 122 266 86"/><path d="M200 216 C242 216 266 240 272 278"/>
    </g>
    <g fill="${p.accent}"><circle cx="34" cy="80" r="11"/><circle cx="28" cy="284" r="11"/><circle cx="266" cy="80" r="11"/><circle cx="272" cy="284" r="11"/></g>
    <path d="M150 66 C106 80 94 140 100 208 L88 318 L212 318 L200 208 C206 140 194 80 150 66Z" fill="url(#${g})"/>
    <rect x="112" y="150" width="76" height="104" rx="8" fill="#f2e3c2"/>
    <g stroke="#8a7a55" stroke-width="4"><path d="M124 172 h52 M124 192 h52 M124 212 h36 M124 232 h46"/></g>
    <rect x="126" y="196" width="48" height="30" rx="4" fill="none" stroke="#c63a4e" stroke-width="4" transform="rotate(-8 150 211)"/>
    <ellipse cx="150" cy="96" rx="40" ry="44" fill="${p.body}"/>
    ${eyes(p, 132, 168, 88, 6)}
    ${eyes(p, 138, 162, 114, 4.2)}
    <g fill="none" stroke="${p.accent}" stroke-width="4"><circle cx="132" cy="88" r="14"/><circle cx="168" cy="88" r="14"/><path d="M146 88 h8"/></g>
    <path d="M118 46 q32 -24 64 0 l-6 16 q-26 -14 -52 0Z" fill="${p.robe}"/>
    <rect x="238" y="40" width="34" height="26" rx="5" fill="${p.accent}" transform="rotate(14 255 53)"/>
    <rect x="250" y="62" width="10" height="20" fill="${p.robe}" transform="rotate(14 255 72)"/>`,
  abbess: (p, g) => `
    ${shadow()}
    <path d="M150 92 C104 106 88 168 94 232 L78 318 L222 318 L206 232 C212 168 196 106 150 92Z" fill="url(#${g})"/>
    <g stroke="${p.robe}" stroke-width="6" opacity="0.85"><path d="M112 206 q38 18 76 0 M104 258 q46 20 92 0"/></g>
    <path d="M150 8 L188 96 L112 96Z" fill="${p.accent}"/>
    <path d="M150 8 L188 96 L150 96Z" fill="#fff3c4" opacity="0.8"/>
    <circle cx="150" cy="44" r="9" fill="#7a4a1e"/>
    <ellipse cx="150" cy="112" rx="34" ry="38" fill="#241708"/>
    ${eyes(p, 137, 163, 108, 5)}
    <path d="M136 134 q14 8 28 0" stroke="${p.accent}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g fill="#ffffff" opacity="0.92">
      <path d="M84 318 l12-52 12 52Z"/><path d="M192 318 l12-64 12 64Z"/><path d="M118 318 l9-36 9 36Z"/><path d="M164 318 l9-42 9 42Z"/>
    </g>
    <g fill="${p.accent}">
      <circle cx="118" cy="176" r="6"/><circle cx="132" cy="196" r="6"/><circle cx="150" cy="204" r="7"/>
      <circle cx="168" cy="196" r="6"/><circle cx="182" cy="176" r="6"/>
    </g>
    <path d="M150 211 v26 M140 224 h20" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
    <path d="M96 190 C62 202 44 234 42 276 C66 258 86 252 100 256 C94 234 94 210 96 190Z" fill="${p.robe}"/>
    <path d="M204 190 C238 202 256 234 258 276 C234 258 214 252 200 256 C206 234 206 210 204 190Z" fill="${p.robe}"/>`,
  crown: (p, g) => `
    ${shadow()}
    <path d="M150 128 C92 146 66 216 74 318 L226 318 C234 216 208 146 150 128Z" fill="url(#${g})"/>
    <path d="M92 318 C96 240 116 186 150 160 C184 186 204 240 208 318Z" fill="${p.robe}" opacity="0.85"/>
    <g stroke="${p.accent}" stroke-width="4" opacity="0.55" fill="none">
      <path d="M104 240 q46 24 92 0"/><path d="M98 282 q52 24 104 0"/>
    </g>
    <path d="M84 196 C44 210 24 250 22 302 C50 280 74 272 90 278 C82 250 82 222 84 196Z" fill="${p.robe}"/>
    <path d="M216 196 C256 210 276 250 278 302 C250 280 226 272 210 278 C218 250 218 222 216 196Z" fill="${p.robe}"/>
    <g fill="#e9e2d0"><circle cx="30" cy="304" r="9"/><circle cx="270" cy="304" r="9"/></g>
    <ellipse cx="150" cy="150" rx="40" ry="46" fill="#05030f"/>
    ${eyes(p, 134, 166, 146, 6.4)}
    <path d="M132 178 q18 10 36 0" stroke="${p.accent}" stroke-width="4.4" fill="none" stroke-linecap="round" opacity="0.85"/>
    <g style="filter:drop-shadow(0 6px 18px rgba(232,182,76,0.55))">
      <path d="M74 108 L84 34 L118 74 L150 16 L182 74 L216 34 L226 108Z" fill="${p.accent}"/>
      <path d="M74 108 L84 34 L118 74 L150 16 L150 108Z" fill="#ffd97a"/>
      <rect x="70" y="104" width="160" height="17" rx="7" fill="#c98f2e"/>
      <g fill="#7a1f2e"><circle cx="104" cy="88" r="8"/><circle cx="150" cy="78" r="10"/><circle cx="196" cy="88" r="8"/></g>
      <g fill="#fff3c4"><circle cx="84" cy="30" r="7"/><circle cx="150" cy="12" r="8"/><circle cx="216" cy="30" r="7"/></g>
    </g>
    <g stroke="#8fa3bf" stroke-width="4" fill="none" opacity="0.7">
      <path d="M70 130 q-26 60 -8 128"/><path d="M230 130 q26 60 8 128"/>
    </g>`,
};

export function creatureSvg(species, palette, uid) {
  const g = `cg${uid}`;
  const body = (CREATURES[species] || CREATURES.wraith)(palette, g);
  return `<svg class="creature-art" viewBox="0 0 300 340" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${palette.body}"/><stop offset="1" stop-color="${palette.robe}"/>
    </linearGradient></defs>${body}</svg>`;
}

export function wardenSvg(uid) {
  const g = `wg${uid}`;
  return `<svg class="creature-art" viewBox="0 0 300 340" aria-hidden="true">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b3a6e"/><stop offset="1" stop-color="#131c3d"/>
    </linearGradient></defs>
    ${shadow()}
    <path d="M150 70 C104 84 88 148 94 216 L76 318 L224 318 L206 216 C212 148 196 84 150 70Z" fill="url(#${g})"/>
    <path d="M150 84 C122 92 110 128 114 168 C118 196 132 212 150 212 C168 212 182 196 186 168 C190 128 178 92 150 84Z" fill="#0d1430"/>
    <ellipse cx="150" cy="140" rx="30" ry="36" fill="#f0d7b8"/>
    <path d="M120 132 C122 106 138 94 150 94 C162 94 178 106 180 132 C168 118 132 118 120 132Z" fill="#2b3a6e"/>
    <g fill="#1b2450"><ellipse cx="138" cy="140" rx="4" ry="5.4"/><ellipse cx="162" cy="140" rx="4" ry="5.4"/></g>
    <path d="M140 160 q10 7 20 0" stroke="#a97c50" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <path d="M112 216 q38 20 76 0 l-6 30 q-32 14 -64 0Z" fill="#e8b64c"/>
    <path d="M96 196 C62 210 44 244 42 290 C66 270 86 264 100 268 C94 244 94 218 96 196Z" fill="#1b2450"/>
    <g>
      <path d="M52 252 h34 l-4 44 H56Z" fill="#3a2a12"/>
      <circle cx="69" cy="274" r="13" fill="#ffd97a" style="filter:drop-shadow(0 0 18px #ffb64c)"/>
      <path d="M52 252 C52 236 86 236 86 252" fill="none" stroke="#e8b64c" stroke-width="5"/>
      <rect x="58" y="244" width="22" height="7" rx="3" fill="#e8b64c"/>
    </g>
    <path d="M204 196 C236 206 254 234 258 272 C236 258 218 252 204 256 C208 236 207 214 204 196Z" fill="#1b2450"/>
    <g transform="rotate(14 238 268)">
      <rect x="216" y="238" width="46" height="58" rx="5" fill="#7a2e3a"/>
      <rect x="222" y="244" width="34" height="46" rx="3" fill="#f2e3c2"/>
      <path d="M239 252 l3.4 7 7.6 1 -5.5 5.2 1.4 7.6 -6.9-3.7 -6.9 3.7 1.4-7.6 -5.5-5.2 7.6-1Z" fill="#e8b64c"/>
    </g>
    <path d="M118 318 l10-40 12 40Z M160 318 l12-40 10 40Z" fill="#0d1430"/>
    <circle cx="150" cy="228" r="8" fill="#3fd8c8" style="filter:drop-shadow(0 0 9px #3fd8c8)"/>
  </svg>`;
}
