import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Masque, capuche, et une carte qui n'est pas la sienne. */
export function Voleur() {
  return (
    <Scene>
      <path d="M120 24q-58 26-60 104-2 26-16 42-24 24-26 70h204q-2-46-26-70-14-16-16-42-2-78-60-104Z" fill={ink} />
      <path d="M120 62q-34 14-34 54 0 34 34 48 34-14 34-48 0-40-34-54Z" fill={cloth} />
      <path d="M82 100q38 10 76 0v22q-20 10-38-4-18 14-38 4Z" fill={ink} />
      <path d="M94 111q9-8 18 2-10 6-18-2ZM146 111q-9-8-18 2 10 6 18-2Z" fill={moon} />
      <path d="M108 142q14 6 25-5" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <g transform="rotate(-14 98 204)">
        <rect x="74" y="166" width="46" height="66" rx="6" fill={cloth} stroke={ink} strokeWidth="4" />
      </g>
      <g transform="rotate(10 136 202)">
        <rect x="112" y="162" width="50" height="72" rx="6" fill={ember} stroke={ink} strokeWidth="4" />
        <path d="M137 180a9 9 0 0 1 5 16l3 18h-16l3-18a9 9 0 0 1 5-16Z" fill={ink} />
      </g>
      <path d="M150 240q-2-24 14-30 14-2 20 8l10 22Z" fill={cloth} />
    </Scene>
  );
}
