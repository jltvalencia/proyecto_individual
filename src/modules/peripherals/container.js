import { ExpoBiometricAdapter } from './adapters/expoBiometricAdapter';
import { ExpoHapticsAdapter } from './adapters/expoHapticsAdapter';
import { ExpoImagePickerAdapter } from './adapters/expoImagePickerAdapter';
import { ExpoLocationAdapter } from './adapters/expoLocationAdapter';
import { ExpoMotionAdapter } from './adapters/expoMotionAdapter';
import { NativeShareAdapter } from './adapters/nativeShareAdapter';
import { BiometricService } from './services/biometricService';
import { LocationService } from './services/locationService';
import { MotionService } from './services/motionService';
import { PhotoService } from './services/photoService';
import { ShareService } from './services/shareService';

/**
 * RAÍZ DE COMPOSICIÓN DE LOS PERIFÉRICOS (Principios O y D de SOLID).
 * Es el único archivo que conecta cada servicio con su adaptador real de Expo/React Native.
 */
export const locationService = new LocationService(new ExpoLocationAdapter());
export const photoService = new PhotoService(new ExpoImagePickerAdapter());
export const biometricService = new BiometricService(new ExpoBiometricAdapter());
export const motionService = new MotionService(new ExpoMotionAdapter());
export const shareService = new ShareService(new NativeShareAdapter());
export const haptics = new ExpoHapticsAdapter();
