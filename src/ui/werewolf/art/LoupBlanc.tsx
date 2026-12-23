import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Il hurle avec les autres, mais chasse pour lui. */
export function LoupBlanc() {
  return (
    <Scene>
      <path d="M10 240q0-70 40-104-14-86 28-124l30 34h24l30-34q42 38 28 124 40 34 40 104Z" fill={ink} />
      <path d="M120 74 104 68 78 28 72 90 52 118l19 3-11 21 24 3 14 28 22 15 22-15 14-28 24-3-11-21 19-3-20-28-6-62-26 40Z" fill={moon} />
      <path d="M83 50l-2 34 17-10ZM157 50l2 34-17-10Z" fill={cloth} />
      <path d="M120 100l-15 36 5 28 10 8 10-8 5-28Z" fill={cloth} />
      <path d="M108 138h24l-7 11h-10Z" fill={ink} />
      <path d="M120 149v9l-9 4M120 158l9 4" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M80 106l27 13-17 5ZM160 106l-27 13 17 5Z" fill={ember} />
      <path d="M80 106l27 13M160 106l-27 13" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M64 178l24 8 10-8 22 26 22-26 10 8 24-8-16 40-18-10-22 24-22-24-18 10Z" fill={cloth} />
    </Scene>
  );
}
