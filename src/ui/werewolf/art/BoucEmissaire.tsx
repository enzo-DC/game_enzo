import { cloth, ember, ink, moon, Scene } from "./Scene";

/** La cloche sonne pour lui. */
export function BoucEmissaire() {
  return (
    <Scene>
      <path d="M40 240q8-50 56-66h48q48 16 56 66Z" fill={ink} />
      <path d="M96 84Q60 84 46 44q-8 60 44 72ZM144 84q36 0 50-40 8 60-44 72Z" fill={ink} />
      <path d="M92 92Q66 88 56 66q2 32 36 40ZM148 92q26-4 36-26-2 32-36 40Z" fill={cloth} />
      <path d="M88 84q32-24 64 0l22 6q6 14-22 24l-8 44-24 26-24-26-8-44q-28-10-22-24Z" fill={ink} />
      <path d="M106 100h28l-4 48-10 10-10-10Z" fill={cloth} />
      <path d="M92 104l14 4-10 7ZM148 104l-14 4 10 7Z" fill={moon} />
      <path d="M110 146h20l-10 11Z" fill={ink} />
      <path d="M112 180h16l-8 18Z" fill={cloth} />
      <path d="M88 186q32 26 64 0" fill="none" stroke={cloth} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M104 226q-2-26 16-28 18 2 16 28Z" fill={ember} />
      <path d="M100 224h40v7h-40Z" fill={ember} />
      <circle cx="120" cy="233" r="5" fill={ink} />
    </Scene>
  );
}
