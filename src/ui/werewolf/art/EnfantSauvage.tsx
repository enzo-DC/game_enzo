import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Des feuilles dans les cheveux, une patte autour du cou. */
export function EnfantSauvage() {
  return (
    <Scene>
      <path d="M44 240q6-52 56-62h40q50 10 56 62Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M70 128q-22 2-32-12 14-4 18-14-18-10-14-30 14 8 22 2-4-24 14-34 4 12 12 12 8-20 30-22 0 10 8 14 16-10 32 2-6 8-2 14 22 4 24 26-10 0-10 8 18 8 14 28-12-6-18 0 4 18-14 26l-14-46H84Z" fill={ink} />
      <path d="M88 98q32-18 64 0v20q0 30-32 46-32-16-32-46Z" fill={cloth} />
      <path d="M100 116h11M129 116h11" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M92 128l14 4M92 136l12 4M148 128l-14 4M148 136l-12 4" fill="none" stroke={moon} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M112 148q9 4 16-3" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 62q-22-8-24-26 24 2 28 22ZM150 48q4-22 26-24-2 22-22 28Z" fill={cloth} />
      <path d="M88 178q32 24 64 0" fill="none" stroke={cloth} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 204q14 2 16 16-2 12-16 9-14 3-16-9 2-14 16-16Z" fill={ember} />
      <circle cx="103" cy="204" r="6" fill={ember} />
      <circle cx="114" cy="196" r="6" fill={ember} />
      <circle cx="126" cy="196" r="6" fill={ember} />
      <circle cx="137" cy="204" r="6" fill={ember} />
    </Scene>
  );
}
