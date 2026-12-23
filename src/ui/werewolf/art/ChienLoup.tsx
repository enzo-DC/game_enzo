import { cloth, ember, ink, moon, Scene } from "./Scene";

/** D’un côté le foyer, de l’autre la forêt. */
export function ChienLoup() {
  return (
    <Scene>
      <path d="M28 240q6-54 62-70h60q56 16 62 70Z" fill={ink} />
      <path d="M120 74l16-6 26-40 6 62 20 28-19 3 11 21-24 3-14 28-22 15Z" fill={ink} />
      <path d="M157 50l2 34-17-10Z" fill={cloth} />
      <path d="M160 106l-27 13 17 5Z" fill={moon} />
      <path d="M120 70q-34-6-46 22-26 2-28 40 2 26 18 30 14-6 14-28 6 40 42 54Z" fill={ink} />
      <path d="M120 77q-30-4-38 22-4 60 38 80ZM74 98q-20 4-21 34 2 18 11 22 10-12 10-56Z" fill={cloth} />
      <circle cx="98" cy="114" r="6" fill={ink} />
      <path d="M104 138h32l-10 13h-12Z" fill={ink} />
      <path d="M120 150v10q-8 6-14 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 160q8 6 12 0" fill="none" stroke={cloth} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 188q40 26 80 0" fill="none" stroke={ember} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="120" cy="214" r="12" fill={ember} />
      <circle cx="120" cy="214" r="4" fill={ink} />
    </Scene>
  );
}
