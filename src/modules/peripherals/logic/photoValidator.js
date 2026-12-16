export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

/**
 * Valida una foto seleccionada antes de subirla al servidor (JPG o PNG, <= 2 MB).
 * Si el sistema no informa el peso (`bytes === undefined`), permite continuar para que
 * el servidor realice la verificación final.
 */
export function validatePhoto(photo) {
  if (!photo || !photo.uri) {
    return 'No se seleccionó ninguna imagen válida.';
  }

  const normalizedType = (photo.type || '').toLowerCase().trim();
  const normalizedName = (photo.name || '').toLowerCase().trim();
  const hasValidMime = ALLOWED_PHOTO_TYPES.includes(normalizedType);
  const hasValidExt =
    normalizedName.endsWith('.jpg') ||
    normalizedName.endsWith('.jpeg') ||
    normalizedName.endsWith('.png');

  if (!hasValidMime && !(normalizedType === '' && hasValidExt)) {
    return 'Solo se aceptan fotos JPG o PNG.';
  }

  if (typeof photo.bytes === 'number' && photo.bytes > PHOTO_MAX_BYTES) {
    return 'La foto no puede superar 2 MB.';
  }

  return null;
}
