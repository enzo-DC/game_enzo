const PHOTO_SIZE = 256;

export function squareCrop(width: number, height: number) {
  const size = Math.min(width, height);
  return { x: (width - size) / 2, y: (height - size) / 2, size };
}

/** Réduit une photo en carré JPEG léger. Échoue si le fichier n'est pas une image lisible. */
export async function photoToSquare(file: Blob): Promise<string> {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = PHOTO_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas indisponible");
    const { x, y, size } = squareCrop(image.width, image.height);
    context.drawImage(image, x, y, size, size, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
    return canvas.toDataURL("image/jpeg", 0.8);
  } finally {
    image.close();
  }
}
