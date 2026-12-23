import { cloth, ember, ink, Scene } from "./Scene";

/** Pressé de remonter là-haut. */
export function Ange() {
  return (
    <Scene>
      <path d="M92 176Q22 200 8 130q14 6 22 4Q8 112 14 72q14 14 26 14-8-22 0-42 44 40 56 124ZM148 176q70 24 84-46-14 6-22 4 22-22 16-62-14 14-26 14 8-22 0-42-44 40-56 124Z" fill={ink} />
      <path d="M88 164Q42 176 26 146q16 0 22-6-20-14-22-40 16 12 26 8-8-14-4-32 30 32 40 88ZM152 164q46 12 62-18-16 0-22-6 20-14 22-40-16 12-26 8 8-14 4-32-30 32-40 88Z" fill={cloth} />
      <path d="M56 240q2-56 64-68 62 12 64 68Z" fill={ink} />
      <path d="M100 140h40v34h-40Z" fill={ink} />
      <path d="M84 100q-4-46 36-48 40 2 36 48 6 26-6 44H90q-12-18-6-44Z" fill={ink} />
      <path d="M94 92q14 0 26-12 12 12 26 12v20q0 28-26 42-26-14-26-42Z" fill={cloth} />
      <path d="M100 110q6 6 13 0M127 110q6 6 13 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M112 136q8 5 16 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="120" cy="34" rx="36" ry="10" fill="none" stroke={ink} strokeWidth="13" />
      <ellipse cx="120" cy="34" rx="36" ry="10" fill="none" stroke={ember} strokeWidth="7" />
      <path d="M92 180l28 20 28-20 6 60H86Z" fill={cloth} />
    </Scene>
  );
}
