import { cloth, ember, ink, Scene } from "./Scene";

/** Trois têtes, une seule écharpe. */
export function TroisFreres() {
  return (
    <Scene>
      <path d="M78 240q0-100 42-106 42 6 42 106Z" fill={ink} />
      <path d="M98 72h44v18q0 24-22 36-22-12-22-36Z" fill={cloth} />
      <path d="M92 86q-6-44 28-46 34 2 28 46l-7-12q-22 4-42 0Z" fill={ink} />
      <path d="M107 87h8M125 87h8" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M113 108q7 5 14 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 240q0-66 42-72 42 6 42 72Z" fill={ink} />
      <path d="M38 106h44v18q0 24-22 36-22-12-22-36Z" fill={cloth} />
      <path d="M32 120q-6-44 28-46 34 2 28 46l-7-12q-22 4-42 0Z" fill={ink} />
      <path d="M47 121h8M65 121h8" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M53 142q7 5 14 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M138 240q0-66 42-72 42 6 42 72Z" fill={ink} />
      <path d="M158 106h44v18q0 24-22 36-22-12-22-36Z" fill={cloth} />
      <path d="M152 120q-6-44 28-46 34 2 28 46l-7-12q-22 4-42 0Z" fill={ink} />
      <path d="M167 121h8M185 121h8" fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M173 142q7 5 14 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M26 178q34 18 68 0 26-26 52 0 34 18 68 0v18q-34 18-68 0-26-22-52 0-34 18-68 0Z" fill={ember} />
      <path d="M172 190h20v42h-20Z" fill={ember} />
      <path d="M178 222v10M186 222v10" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}
