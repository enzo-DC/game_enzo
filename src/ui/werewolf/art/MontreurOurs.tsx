import { cloth, ember, ink, moon, Scene } from "./Scene";

/** L’ours au collier : lui ne se trompe jamais. */
export function MontreurOurs() {
  return (
    <Scene>
      <path d="M20 240q4-66 60-80h80q56 14 60 80Z" fill={ink} />
      <circle cx="66" cy="66" r="24" fill={ink} />
      <circle cx="174" cy="66" r="24" fill={ink} />
      <circle cx="66" cy="66" r="12" fill={cloth} />
      <circle cx="174" cy="66" r="12" fill={cloth} />
      <path d="M120 48q-66 2-66 66 2 58 66 62 64-4 66-62 0-64-66-66Z" fill={ink} />
      <path d="M120 112q-32 2-32 28 4 26 32 28 28-2 32-28 0-26-32-28Z" fill={cloth} />
      <path d="M106 122h28l-8 13h-12Z" fill={ink} />
      <path d="M120 134v12M106 150q7 6 14-4 7 10 14 4" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="92" cy="98" r="6" fill={moon} />
      <circle cx="148" cy="98" r="6" fill={moon} />
      <path d="M66 184q54 32 108 0" fill="none" stroke={ember} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="120" cy="214" r="14" fill={ember} />
      <path d="M120 206v14" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}
