import { cloth, ember, ink, Scene } from "./Scene";

/** Mains sur les yeux, mais un œil dépasse entre les doigts. */
export function PetiteFille() {
  return (
    <Scene>
      <path d="M44 240q6-50 76-54 70 4 76 54Z" fill={ink} />
      <path d="M120 52c-42 0-56 32-54 66 2 44 26 72 54 72s52-28 54-72c2-34-12-66-54-66Z" fill={ink} />
      <path d="M68 104q-34-8-46 22-6 24 8 42 4-18 16-22 16-8 26-26ZM172 104q34-8 46 22 6 24-8 42-4-18-16-22-16-8-26-26Z" fill={ink} />
      <path d="M58 96l18 6-6 18-16-6ZM182 96l-18 6 6 18 16-6Z" fill={cloth} />
      <path d="M78 116q20-6 30-28 14 20 54 26 0 66-42 66t-42-64Z" fill={cloth} />
      <path d="M126 128q17-15 34 0-17 14-34 0Z" fill={ember} />
      <circle cx="143" cy="128" r="5.5" fill={ink} />
      <g fill="none" stroke={ink} strokeWidth="21" strokeLinecap="round">
        <path d="M72 224 80 140M84 222 95 124M97 222l13-88M168 224l-3-68M156 222l-16-70" />
      </g>
      <g fill="none" stroke={cloth} strokeWidth="13" strokeLinecap="round">
        <path d="M72 232 80 140M84 232 95 124M97 232l13-98M168 232l-3-76M156 232l-16-80" />
      </g>
      <path d="M71 184h37v30H71ZM148 190h22v24h-20Z" fill={cloth} />
      <path d="M56 206h58v34H52ZM132 206h52l4 34h-56Z" fill={ink} />
    </Scene>
  );
}
