import { cloth, ember, ink, Scene } from "./Scene";

/** Le dernier coup part toujours. */
export function Chasseur() {
  return (
    <Scene>
      <path d="M20 240q4-56 64-72h72q60 16 64 72Z" fill={ink} />
      <path d="M90 88h60v26q0 20-8 34H98q-8-14-8-34Z" fill={cloth} />
      <path d="M86 112q12 12 34 8 22 4 34-8 6 54-34 76-40-22-34-76Z" fill={ink} />
      <path d="M99 106h13M128 106h13" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M110 138q10 5 20 0" fill="none" stroke={cloth} strokeWidth="4" strokeLinecap="round" />
      <path d="M46 92q32-4 42-12 2-38 26-42l8 8 10-8q20 6 22 42 10 8 42 12-74 20-150 0Z" fill={ink} />
      <path d="M87 82q33 9 67 0l-1-11q-32 8-65 0Z" fill={cloth} />
      <path d="M148 78q0-34 26-50-2 30-18 50Z" fill={cloth} />
      <path d="M48 240 178 128l11 12L74 240Z" fill={cloth} />
      <path d="M112 196l16-13 9 10-16 14Z" fill={ink} />
      <path d="M194 90l5 20 17-11-8 19 20 3-19 9 10 17-19-7-4 20-9-18-15 12 5-19-14-8 16-6Z" fill={ember} />
    </Scene>
  );
}
