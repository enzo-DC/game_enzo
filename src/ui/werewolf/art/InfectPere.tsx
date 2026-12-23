import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Une goutte suffit. */
export function InfectPere() {
  return (
    <Scene>
      <path d="M18 240q4-56 62-74l40 26 40-26q58 18 62 74Z" fill={ink} />
      <path d="M120 74 104 68 78 28 72 90 52 118l19 3-11 21 24 3 14 28 22 15 22-15 14-28 24-3-11-21 19-3-20-28-6-62-26 40Z" fill={ink} />
      <path d="M83 50l-2 34 17-10ZM157 50l2 34-17-10Z" fill={cloth} />
      <path d="M120 96l-20 40 6 26 14 8 14-8 6-26Z" fill={cloth} />
      <path d="M106 136h28l-8 12h-12Z" fill={ink} />
      <path d="M80 108l24 10M160 108l-24 10" fill="none" stroke={moon} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M146 92l12 42M142 106l12-4M146 120l12-4" fill="none" stroke={cloth} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M106 160l8-2-3 20ZM134 160l-8-2 3 20Z" fill={moon} />
      <path d="M80 172l-22 14 34 40 16-26ZM160 172l22 14-34 40-16-26Z" fill={cloth} />
      <path d="M129 184q-14 22-14 32a14 14 0 0 0 28 0q0-10-14-32Z" fill={ember} />
      <path d="M122 217q1 6 6 7" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}
