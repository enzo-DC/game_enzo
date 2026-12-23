import { cloth, ember, ink, Scene } from "./Scene";

/** Le même cœur, coupé en deux. */
export function DeuxSoeurs() {
  return (
    <Scene>
      <path d="M32 240q2-54 46-62 44 8 46 62Z" fill={ink} />
      <path d="M78 62q-36 2-36 46 0 30 10 50h52q10-20 10-50 0-44-36-46Z" fill={ink} />
      <path d="M56 98q22-4 30 -14 6 14 8 14v14q0 26-22 38-22-12-22-38Z" fill={cloth} />
      <path d="M64 116q5 5 10 0M82 116q5 5 10 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M71 136q7 5 14 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M116 240q2-54 46-62 44 8 46 62Z" fill={ink} />
      <path d="M162 62q-36 2-36 46 0 30 10 50h52q10-20 10-50 0-44-36-46Z" fill={ink} />
      <path d="M140 98q22-4 14 -14 22 14 8 14v14q0 26-22 38-22-12-22-38Z" fill={cloth} />
      <path d="M148 116q5 5 10 0M166 116q5 5 10 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M155 136q7 5 14 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M44 130l-6 20 8 16-6 20M196 130l6 20-8 16 6 20" fill="none" stroke={ink} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 184h14v8H34ZM192 184h14v8h-14Z" fill={cloth} />
      <path d="M78 178q20 22 38 22M162 178q-20 22-38 22" fill="none" stroke={cloth} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M118 226q-26-16-18-32 10-10 18 4ZM122 226q26-16 18-32-10-10-18 4Z" fill={ember} />
    </Scene>
  );
}
