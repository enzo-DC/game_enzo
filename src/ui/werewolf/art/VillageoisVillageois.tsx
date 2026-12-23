import { cloth, ember, ink, Scene } from "./Scene";

/** Rien dans les mains, rien dans les poches. */
export function VillageoisVillageois() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M100 110q6-6 13 0M127 110q6-6 13 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 114v13h6" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M110 138q10 7 20 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M36 92q40-14 48-16 2-38 36-40 34 2 36 40 8 2 48 16-84 20-168 0Z" fill={ink} />
      <path d="M84 78q36 9 72 0l-2-11q-34 8-68 0Z" fill={cloth} />
      <path d="M94 170l26 16 26-16 10 70H84Z" fill={cloth} />
      <circle cx="120" cy="208" r="25" fill={ink} />
      <circle cx="120" cy="208" r="20" fill={ember} />
      <path d="M110 208l8 8 14-16" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}
