import { cloth, ember, ink, Scene } from "./Scene";

/** Sa lame rouillée blesse encore après lui. */
export function Chevalier() {
  return (
    <Scene>
      <path d="M16 240q2-52 50-66l54-12 54 12q48 14 50 66Z" fill={ink} />
      <path d="M30 226q4-34 40-44l14 44ZM210 226q-4-34-40-44l-14 44Z" fill={cloth} />
      <path d="M76 154V92q2-52 44-56 42 4 44 56v62l-44 22Z" fill={ink} />
      <path d="M84 104h72v14H84Z" fill={cloth} />
      <path d="M84 111h72" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M100 134v18M110 138v20M130 138v20M140 134v18" fill="none" stroke={cloth} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M114 38q-4-26 24-30 20 0 30 16-26-4-38 14Z" fill={cloth} />
      <path d="M108 240v-60l12-26 12 26v60Z" fill={ink} />
      <path d="M113 240v-58l7-17 7 17v58Z" fill={ember} />
      <path d="M90 218h60v12H90Z" fill={cloth} />
      <path d="M118 190l5 6-5 8" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}
