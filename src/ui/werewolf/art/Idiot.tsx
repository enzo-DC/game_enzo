import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Trois grelots, aucun souci. */
export function Idiot() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M100 108q6-6 12 0M128 108q6-6 12 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M104 130h32q-3 18-16 18t-16-18Z" fill={ink} />
      <path d="M108 130h24v5h-24Z" fill={moon} />
      <path d="M88 96Q84 60 56 62 36 66 34 92 22 52 58 40q30-6 46 14 0-24 16-34 16 10 16 34 16-20 46-14 36 12 24 52-2-26-22-30-28-2-32 34Z" fill={ink} />
      <path d="M92 88q28-10 56 0-2-22-12-30-16 6-32 0-10 8-12 30Z" fill={cloth} />
      <circle cx="34" cy="98" r="10" fill={ember} />
      <circle cx="206" cy="98" r="10" fill={ember} />
      <circle cx="120" cy="20" r="10" fill={ember} />
      <path d="M64 178l28-10 28 18 28-18 28 10-20 28-18-14-18 18-18-18-18 14Z" fill={cloth} />
      <circle cx="120" cy="212" r="7" fill={ember} />
    </Scene>
  );
}
