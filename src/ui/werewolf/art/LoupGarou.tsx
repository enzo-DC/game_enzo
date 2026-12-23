import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Une tête de loup dans un manteau de villageois. */
export function LoupGarou() {
  return (
    <Scene>
      <path d="M18 240q4-56 62-74l40 26 40-26q58 18 62 74Z" fill={ink} />
      <path d="M120 74 104 68 78 28 72 90 52 118l19 3-11 21 24 3 14 28 22 15 22-15 14-28 24-3-11-21 19-3-20-28-6-62-26 40Z" fill={ink} />
      <g fill={cloth}>
        <path d="M83 50l-2 34 17-10ZM157 50l2 34-17-10Z" />
        <path d="M120 100l-17 36 5 28 12 9 12-9 5-28Z" />
        <path d="M80 170l-22 14 40 42 22-28ZM160 170l22 14-40 42-22-28Z" />
      </g>
      <path d="M108 138h24l-7 11h-10Z" fill={ink} />
      <path d="M120 149v9l-10 4M120 158l10 4" fill="none" stroke={ink} strokeWidth="3" />
      <path d="M109 162l6-1-2 9ZM131 162l-6-1 2 9Z" fill={moon} />
      <path d="M80 106l27 13-17 5ZM160 106l-27 13 17 5Z" fill={ember} />
    </Scene>
  );
}
