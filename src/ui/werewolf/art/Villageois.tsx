import { cloth, ember, ink, Scene } from "./Scene";

/** Béret et lanterne : il n'a que ça pour passer la nuit. */
export function Villageois() {
  return (
    <Scene>
      <path d="M22 240q2-58 62-74l36 14 36-14q60 16 62 74Z" fill={ink} />
      <path d="M84 96h72v30q-4 48-36 56-32-8-36-56Z" fill={ink} />
      <path d="M92 92h56v26q-2 40-28 50-26-10-28-50Z" fill={cloth} />
      <path d="M100 109h11M129 109h11M110 145q10 6 20 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M120 112v16h7" fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M72 92q-14-44 38-54 52-8 62 28 4 18-14 26Z" fill={ink} />
      <path d="M80 90h76l1-8H78Z" fill={cloth} />
      <path d="M94 172l26 14 26-14-8 34-18-16-18 16Z" fill={cloth} />
      <path d="M150 176q18-30 36 0" fill="none" stroke={cloth} strokeWidth="6" />
      <path d="M144 176h48l5 10h-58Z" fill={cloth} />
      <path d="M144 186h48v38h-48Z" fill={ember} />
      <path d="M168 192q14 16 0 28-14-12 0-28Z" fill={ink} />
      <path d="M140 224h56v9h-56Z" fill={cloth} />
    </Scene>
  );
}
