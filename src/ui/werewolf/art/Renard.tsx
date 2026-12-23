import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Museau levé, il a senti quelque chose. */
export function Renard() {
  return (
    <Scene>
      <path d="M34 240q10-52 62-62h48q52 10 62 62Z" fill={ink} />
      <path d="M88 82Q66 60 54 30q-10 50 4 80-12 14-14 26 34 10 52 40l24 16 24-16q18-30 52-40-2-12-14-26 14-30 4-80-12 30-34 52-32-12-64 0Z" fill={ink} />
      <path d="M62 52q-2 26 6 44l14-10q-12-14-20-34ZM178 52q2 26-6 44l-14-10q12-14 20-34Z" fill={cloth} />
      <path d="M120 92q-34-6-52 30 26 8 38 34l14 20 14-20q12-26 38-34-18-36-52-30Z" fill={ember} />
      <path d="M120 134q-8 0-14 22l14 20 14-20q-6-22-14-22Z" fill={moon} />
      <path d="M108 168h24l-12 14Z" fill={ink} />
      <path d="M86 116q12-6 20 6-14 4-20-6ZM154 116q-12-6-20 6 14 4 20-6Z" fill={ink} />
      <path d="M96 200l24 16 24-16-8 40h-32Z" fill={cloth} />
    </Scene>
  );
}
