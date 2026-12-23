import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Sa flèche a un cœur pour pointe. */
export function Cupidon() {
  return (
    <Scene>
      <path d="M94 176Q30 178 16 92q26 8 38 22-6-20-4-34 34 28 50 78ZM146 176q64 2 78-84-26 8-38 22 6-20 4-34-34 28-50 78Z" fill={ink} />
      <path d="M90 166Q46 164 32 116q30 14 58 50ZM150 166q44-2 58-50-30 14-58 50Z" fill={cloth} />
      <path d="M52 240q2-56 54-70v-24h28v24q52 14 54 70Z" fill={ink} />
      <path d="M92 90h56v22q0 34-28 44-28-10-28-44Z" fill={cloth} />
      <path d="M88 116a15 15 0 0 1-8-28 17 17 0 0 1 14-28 19 19 0 0 1 32-8 18 18 0 0 1 26 14 16 16 0 0 1 9 26 14 14 0 0 1-9 24q0-16-10-24-20 6-44 0-10 8-10 24Z" fill={ink} />
      <path d="M101 112q6-6 12 0M127 112q6-6 12 0M112 134q8 8 17-1" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M54 216q66-66 132 0" fill="none" stroke={cloth} strokeWidth="8" strokeLinecap="round" />
      <path d="M54 216h132" stroke={moon} strokeWidth="2.5" />
      <path d="M120 236v-44" stroke={moon} strokeWidth="5" />
      <path d="M120 206q-28-18-18-32 10-10 18 4 8-14 18-4 10 14-18 32Z" fill={ember} />
    </Scene>
  );
}
