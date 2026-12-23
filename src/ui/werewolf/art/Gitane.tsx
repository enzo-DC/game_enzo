import { cloth, ember, ink, moon, Scene } from "./Scene";

/** La flamme penche : les esprits répondent. */
export function Gitane() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M80 84q-16 50-8 92h96q8-42-8-92Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M100 110q6 6 13 0M127 110q6 6 13 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M112 138h16" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 98q-2-54 40-58 42 4 40 58-40-24-80 0Z" fill={cloth} />
      <path d="M84 86q36-20 72 0" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M158 84q20 6 20 34-14-4-22-20Z" fill={cloth} />
      <path d="M80 120a8 8 0 1 0 1 0M160 120a8 8 0 1 0 1 0" fill="none" stroke={ember} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108 196h24v44h-24Z" fill={moon} />
      <path d="M120 150q-16 22-14 32 4 12 14 12t14-12q2-10-14-32Z" fill={ember} />
      <path d="M120 170q-7 10-5 15 5 6 10 0 2-5-5-15Z" fill={ink} />
      <path d="M66 240q-2-34 24-46 10-2 10 8-6 16-2 38ZM174 240q2-34-24-46-10-2-10 8 6 16 2 38Z" fill={cloth} />
    </Scene>
  );
}
