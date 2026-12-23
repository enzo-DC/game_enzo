import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Une victime ne lui suffit pas. */
export function GrandMechant() {
  return (
    <Scene>
      <path d="M10 240q4-56 70-72h80q66 16 70 72Z" fill={ink} />
      <path d="M120 58 100 52 66 8l-4 66-28 36 20 4-14 26 26 4 14 40 40 26 40-26 14-40 26-4-14-26 20-4-28-36-4-66-34 44Z" fill={ink} />
      <path d="M74 36l-2 34 20-12ZM166 36l2 34-20-12Z" fill={cloth} />
      <path d="M66 88l36 14-24 8ZM174 88l-36 14 24 8Z" fill={moon} />
      <path d="M120 88l-18 28h36Z" fill={cloth} />
      <path d="M108 112h24l-12 11Z" fill={ink} />
      <path d="M78 126q42 12 84 0-4 56-42 66-38-10-42-66Z" fill={ember} />
      <path d="M80 126l10 20 8-17 10 18 12-18 12 18 10-18 8 17 10-20q-40 12-80 0Z" fill={moon} />
      <path d="M96 176l8-14 8 18 8-12 8 12 8-18 8 14q-10 14-24 17-14-3-24-17Z" fill={moon} />
      <path d="M70 196l50 20 50-20-10 44H80Z" fill={cloth} />
    </Scene>
  );
}
