import { cloth, ember, ink, moon, Scene } from "./Scene";

/** Une potion dans chaque main : la vie brille, la mort non. */
export function Sorciere() {
  return (
    <Scene>
      <path d="M84 92q-14 40-22 66-36 18-42 82h200q-6-64-42-82-8-26-22-66Z" fill={ink} />
      <path d="M94 92h52v22q0 24-26 38-26-14-26-38Z" fill={cloth} />
      <path d="M101 115h12M127 115h12M112 138q9 4 16-3" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M121 113l-6 15h9" fill="none" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      <path d="M40 98q34-16 42-18 6-46 34-62 22-10 42 12-18-4-22 8 18 18 22 42 8 2 42 18-80 16-160 0Z" fill={ink} />
      <path d="M81 82q39 10 78 0l-2-11q-37 9-74 0Z" fill={cloth} />
      <path d="M56 166h20v16q16 8 16 26 0 20-26 20t-26-20q0-18 16-26Z" fill={ember} />
      <path d="M164 166h20v16q16 8 16 26 0 20-26 20t-26-20q0-18 16-26Z" fill={moon} />
      <path d="M53 158h26v9H53ZM161 158h26v9h-26Z" fill={cloth} />
      <path d="M66 217q-16-10-9-18 6-4 9 3 3-7 9-3 7 8-9 18Z" fill={ink} />
      <path d="M174 193q13 0 13 12 0 6-5 8v6h-16v-6q-5-2-5-8 0-12 13-12Z" fill={ink} />
      <path d="M166 205h5v5h-5ZM177 205h5v5h-5Z" fill={moon} />
      <path d="M34 214q14 20 36 18l4 8H30ZM206 214q-14 20-36 18l-4 8h44Z" fill={cloth} />
    </Scene>
  );
}
