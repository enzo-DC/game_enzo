import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Elle a la clé de toutes les portes. */
export function Servante() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M82 90q-4 34 10 62h56q14-28 10-62Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M100 110q6 6 13 0M127 110q6 6 13 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M110 138q10 7 20 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M72 94q-10-22 8-34 2-24 24-24 16-12 32 0 22 0 24 24 18 12 8 34-48-20-96 0Z" fill={ink} />
      <path d="M80 84q-4-12 9-20 2-18 20-18 11-8 22 0 18 0 20 18 13 8 9 20-40-14-80 0Z" fill={moon} />
      <path d="M88 168l32 18 32-18 14 72H74Z" fill={moon} />
      <path d="M84 172l36 20 36-20-6-8-30 14-30-14Z" fill={ink} />
      <circle cx="120" cy="204" r="16" fill={ember} />
      <circle cx="120" cy="204" r="7" fill={ink} />
      <path d="M115 218h10v22h-10ZM124 226h12v6h-12Z" fill={ember} />
    </Scene>
  );
}
