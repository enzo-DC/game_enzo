import { cloth, ember, ink, Scene } from "./Scene";

/** Trois notes, et tu le suis. */
export function JoueurFlute() {
  return (
    <Scene>
      <path d="M22 240q4-58 64-74h68q60 16 64 74Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M92 88h56v26q0 30-28 46-28-16-28-46Z" fill={cloth} />
      <path d="M100 110q6 6 13 0M127 110q6 6 13 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M120 114v13h6" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M78 96q-6-20 6-32 30-30 84-20l22 10q-20 12-24 22-4 12-10 20-38-10-78 0Z" fill={ink} />
      <path d="M80 90q38-10 78 0l3-11q-40-10-82 0Z" fill={cloth} />
      <path d="M92 56q-24-14-26-40 24 6 38 32Z" fill={cloth} />
      <path d="M108 146 212 196" fill="none" stroke={ink} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M108 146 212 196" fill="none" stroke={ember} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="146" cy="164" r="3" fill={ink} />
      <circle cx="162" cy="172" r="3" fill={ink} />
      <circle cx="178" cy="180" r="3" fill={ink} />
      <path d="M140 184q6-14 18-6l6 24-18 38h-22ZM176 200q8-12 18-4l2 24-12 20h-18Z" fill={cloth} />
      <path d="M44 120v-28l18-4v28" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="39" cy="121" r="6" fill={ink} />
      <circle cx="57" cy="117" r="6" fill={ink} />
    </Scene>
  );
}
