import { cloth, ember, ink, Scene } from "./Scene";

/** Casque et bouclier, toujours devant les autres. */
export function Salvateur() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M101 110h11M128 110h11" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M84 104q-4-66 36-70 40 4 36 70l-12 26V96h-18v26h-12V96H96v34Z" fill={ink} />
      <path d="M116 34h8v62h-8Z" fill={cloth} />
      <path d="M112 142h16" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 146l50 14v24q0 38-50 54-50-16-50-54v-24Z" fill={ink} />
      <path d="M120 153l43 12v20q0 32-43 46-43-14-43-46v-20Z" fill={ember} />
      <path d="M115 166h10v17h18v10h-18v24h-10v-24H97v-10h18Z" fill={ink} />
    </Scene>
  );
}
