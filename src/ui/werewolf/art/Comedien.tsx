import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Deux masques pour sortir, trois rôles en poche. */
export function Comedien() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M80 116q-10-72 40-76 50 4 40 76l-10-22q-30-2-44-16-4 16-16 18Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M90 98q24-4 32-16 10 12 28 14V74H90Z" fill={ink} />
      <path d="M101 110h11M128 110h11" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M112 138q9 5 17-3" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M126 130q8-4 12 0M114 130q-8-4-12 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M78 176q42 22 84 0v14q-42 22-84 0Z" fill={cloth} />
      <g transform="rotate(-10 78 200)">
        <path d="M48 168q30 10 60 0 6 58-30 68-36-10-30-68Z" fill={ember} />
        <path d="M60 192q6-8 12 0M84 192q6-8 12 0M62 208q16 16 32 0" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="rotate(10 162 200)">
        <path d="M132 168q30 10 60 0 6 58-30 68-36-10-30-68Z" fill={moon} />
        <path d="M144 190q6 8 12 0M168 190q6 8 12 0M146 220q16-16 32 0" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Scene>
  );
}
