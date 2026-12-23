import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Il hésite sur les mots, jamais sur la sentence. */
export function JugeBegue() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M74 78q6-40 46-42 40 2 46 42 14 14 6 30 12 14 2 30 6 18-12 28-14 6-22-6V96H96v64q-8 12-22 6-18-10-12-28-10-16 2-30-8-16 10-30Z" fill={ink} />
      <path d="M82 80q6-34 38-36 32 2 38 36-38-14-76 0Z" fill={moon} />
      <circle cx="79" cy="104" r="11" fill={moon} />
      <circle cx="161" cy="104" r="11" fill={moon} />
      <circle cx="76" cy="130" r="11" fill={moon} />
      <circle cx="164" cy="130" r="11" fill={moon} />
      <circle cx="80" cy="154" r="10" fill={moon} />
      <circle cx="160" cy="154" r="10" fill={moon} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M101 110h11M128 110h11" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 114v13h6" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M110 140q5-5 10 0t10 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M106 168h28l8 34-22-8-22 8Z" fill={moon} />
      <g transform="rotate(-32 168 206)">
        <path d="M163 190h10v56h-10Z" fill={cloth} />
        <path d="M138 166h60v28h-60Z" fill={ember} />
        <path d="M148 166v28M188 166v28" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Scene>
  );
}
