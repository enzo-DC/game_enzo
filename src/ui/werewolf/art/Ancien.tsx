import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Une barbe de cent ans et un sablier qui coule encore. */
export function Ancien() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M86 96q0-50 34-50t34 50v30H86Z" fill={cloth} />
      <path d="M80 100q-6-20 8-34 2 20 0 44ZM160 100q6-20-8-34-2 20 0 44Z" fill={ink} />
      <path d="M101 110h11M128 110h11" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M98 100q8-6 16 0M126 100q8-6 16 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 114v13h6" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M86 112q10 20 34 18 24 2 34-18 10 62-34 104-44-42-34-104Z" fill={ink} />
      <path d="M92 126q10 12 28 11 18 1 28-11 4 46-28 78-32-32-28-78Z" fill={moon} />
      <path d="M111 144q9 5 18 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M160 164h46v9h-46ZM160 227h46v9h-46Z" fill={cloth} />
      <path d="M165 173h36q0 18-13 27 13 9 13 27h-36q0-18 13-27-13-9-13-27Z" fill={ember} />
      <path d="M172 178h22q-2 10-11 16-9-6-11-16Z" fill={ink} />
    </Scene>
  );
}
