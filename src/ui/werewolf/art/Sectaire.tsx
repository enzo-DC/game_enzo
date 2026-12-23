import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Pour lui, le village se coupe en deux. */
export function Sectaire() {
  return (
    <Scene>
      <path d="M14 240q4-62 52-80-6-116 54-124 60 8 54 124 48 18 52 80Z" fill={ink} />
      <path d="M120 62q-34 4-34 50 0 40 34 56 34-16 34-56 0-46-34-50Z" fill={cloth} />
      <path d="M120 72q26 2 27 40-2 34-27 48Z" fill={moon} />
      <path d="M120 72q-26 2-27 40 2 34 27 48Z" fill={ink} />
      <path d="M99 114h13" fill="none" stroke={moon} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128 114h13" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M112 140h8" fill="none" stroke={moon} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 140h8" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M84 172l36 22 36-22" fill="none" stroke={cloth} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="120" cy="210" r="23" fill={ink} />
      <circle cx="120" cy="210" r="18" fill={ember} />
      <path d="M120 192a18 18 0 0 1 0 36Z" fill={ink} />
      <path d="M120 188v44" fill="none" stroke={ember} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}
