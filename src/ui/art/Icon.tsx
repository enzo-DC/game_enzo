const icons = {
  retour: "M13,1 L16,8 L23,8 L22,16 L15,16 L15,23 L1,12Z",
  suite: "M11,1 L8,8 L1,8 L2,16 L9,16 L9,23 L23,12Z",
  deplacer: "M12,0 L18,7 L14,7 L14,17 L18,17 L12,24 L6,17 L10,17 L10,7 L6,7Z",
  crayon: "M16,1 L23,8 L8,23 L1,22.5 L1.5,15.5Z",
  enlever: "M5,2 L12,9 L18,2 L22,6 L15,12 L22,19 L18,23 L12,16 L5,22 L2,18 L9,12 L2,6Z",
} as const;

/** Icône découpée, de la couleur du texte. */
export function Icon({ name, size = 24 }: { name: keyof typeof icons; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path fill="currentColor" d={icons[name]} /></svg>;
}
