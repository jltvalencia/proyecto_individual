import * as ImagePicker from 'expo-image-picker';
import { PERMISSION_STATE } from '../contracts';

const PICKER_OPTIONS = {
  mediaTypes: ['images'],
  quality: 0.7,
  allowsEditing: true,
};

function toPickedPhoto(result) {
  if (!result || result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }
  const asset = result.assets[0];
  return {
    uri: asset.uri,
    name: asset.fileName ?? 'apunte.jpg',
    type: asset.mimeType ?? 'image/jpeg',
    bytes: asset.fileSize,
  };
}

/**
 * Adaptador de cámara y galería con `expo-image-picker`.
 */
export class ExpoImagePickerAdapter {
  async requestCameraPermission() {
    const response = await ImagePicker.requestCameraPermissionsAsync();
    if (response.granted) return PERMISSION_STATE.GRANTED;
    return response.canAskAgain ? PERMISSION_STATE.DENIED : PERMISSION_STATE.BLOCKED;
  }

  async takePhoto() {
    return toPickedPhoto(await ImagePicker.launchCameraAsync(PICKER_OPTIONS));
  }

  async pickFromGallery() {
    return toPickedPhoto(await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
  }
}
