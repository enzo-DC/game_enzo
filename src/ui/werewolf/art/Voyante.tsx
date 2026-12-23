import { cloth, ember, ink, Scene } from "./Scene";

/** Yeux fermés, mais sa boule regarde. */
export function Voyante() {
  return (
    <Scene>
      <path d="M120 30c-46 0-58 46-58 96 0 22-34 44-40 114h196c-6-70-40-92-40-114 0-50-12-96-58-96Z" fill={ink} />
      <path d="M120 58c-22 0-29 18-29 40 0 24 15 42 29 42s29-18 29-42c0-22-7-40-29-40Z" fill={cloth} />
      <path d="M88 88q32-24 64 0V52H88Z" fill={ink} />
      <path d="M98 101q8 7 16 0M126 101q8 7 16 0M113 124q7 4 14 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="120" cy="190" r="34" fill={ember} />
      <path d="M96 190q24-26 48 0-24 26-48 0Z" fill={ink} />
      <circle cx="120" cy="190" r="8" fill={ember} />
      <path d="M58 240q-4-30 16-52 7-6 10 1 3 26 24 40l-4 11ZM182 240q4-30-16-52-7-6-10 1-3 26-24 40l4 11Z" fill={cloth} />
    </Scene>
  );
}
