import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Il dépose sa lettre chez le coupable. */
export function Corbeau() {
  return (
    <Scene>
      <path d="M60 240q-14-70 18-116 4-60 54-64 36 2 42 34l42 16-44 10q2 28 18 50 16 30 10 70Z" fill={ink} />
      <path d="M84 240q-14-54 10-94 32 26 40 94Z" fill={cloth} />
      <path d="M96 176q14 8 22 24M92 200q14 8 24 24" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="142" cy="88" r="10" fill={moon} />
      <circle cx="143" cy="88" r="4.5" fill={ink} />
      <path d="M168 104l42 6" fill="none" stroke={cloth} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="rotate(12 188 146)">
        <path d="M156 122h64v46h-64Z" fill={ember} />
        <path d="M156 122l32 26 32-26" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Scene>
  );
}
