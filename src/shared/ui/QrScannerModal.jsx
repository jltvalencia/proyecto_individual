import { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Linking,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { haptics } from '../../modules/peripherals/container';
import { UI_COLORS, CARD_SHADOW } from '../constants/ui';
import { parseScannedQr } from '../utils/qrParser';
import { Button } from './Button';

const SUPPORTED_CODE_TYPES = ['qr', 'ean13', 'ean8', 'upc_a', 'code128', 'code39'];

function QrScannerContent({
  onClose,
  onCreateClass,
  onCreateTask,
  onOpenClassById,
  onOpenTaskById,
  onSearchSchedule,
  onSearchTasks,
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torchOn, setTorchOn] = useState(false);
  const [scanned, setScanned] = useState(null);
  // Seguro instantáneo para evitar disparos múltiples por segundo antes del re-render
  const scanLockRef = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'web' && permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleBarcodeScanned = ({ data, type }) => {
    if (scanLockRef.current) return;
    const parsed = parseScannedQr(data, type);
    if (parsed.kind === 'empty') return;

    scanLockRef.current = true;
    void haptics.success();
    setScanned(parsed);
  };

  const resetScanner = () => {
    scanLockRef.current = false;
    setScanned(null);
  };

  const handleOpenUrl = async () => {
    if (!scanned?.url) return;
    try {
      await Linking.openURL(scanned.url);
    } catch {
      // Ignorar si no se puede abrir el enlace
    }
  };

  const handleCreateTaskFromScan = () => {
    if (!scanned) return;
    const prefill =
      scanned.kind === 'task'
        ? scanned.prefill
        : scanned.kind === 'url'
        ? { title: 'Revisar enlace QR', description: scanned.url }
        : { title: scanned.raw.slice(0, 120) };
    onClose();
    onCreateTask?.(prefill);
  };

  const handleCreateClassFromScan = () => {
    if (!scanned) return;
    const prefill =
      scanned.kind === 'class'
        ? scanned.prefill
        : { subject: scanned.raw.slice(0, 80) };
    onClose();
    onCreateClass?.(prefill);
  };

  const handleSearchIn = (target) => {
    const query = scanned?.query || scanned?.raw || '';
    onClose();
    if (target === 'schedule') {
      onSearchSchedule?.(query);
    } else {
      onSearchTasks?.(query);
    }
  };

  const renderBody = () => {
    if (Platform.OS === 'web') {
      return (
        <View style={styles.permissionCard}>
          <Text style={styles.permissionIcon}>📷</Text>
          <Text style={styles.permissionTitle}>Escáner QR y códigos de barras en móvil</Text>
          <Text style={styles.permissionText}>
            Abre la app en Expo Go o en tu APK desde el celular para usar la cámara y escanear códigos QR o de barras.
          </Text>
          <Button title="Cerrar" onPress={onClose} />
        </View>
      );
    }

    if (!permission) {
      return (
        <View style={styles.permissionCard}>
          <Text style={styles.permissionText}>Verificando permiso de cámara...</Text>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.permissionCard}>
          <Text style={styles.permissionIcon}>📸</Text>
          <Text style={styles.permissionTitle}>Permiso de cámara requerido</Text>
          <Text style={styles.permissionText}>
            Necesitamos acceso a tu cámara para leer códigos QR y códigos de barras de clases, libros o entregas.
          </Text>
          <Button
            title={permission.canAskAgain ? 'Permitir cámara' : 'Abrir ajustes'}
            onPress={
              permission.canAskAgain ? requestPermission : () => Linking.openSettings()
            }
          />
        </View>
      );
    }

    return (
      <View style={styles.cameraWrap}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          enableTorch={torchOn}
          barcodeScannerSettings={{ barcodeTypes: SUPPORTED_CODE_TYPES }}
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />

        <View style={styles.overlayTop}>
          <Text style={styles.guideText}>Apunta al código QR o de barras dentro del recuadro</Text>
        </View>

        <View style={styles.frameWrap}>
          <View style={styles.scanFrame} />
        </View>

        {scanned ? (
          <View style={styles.resultCard}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {scanned.kind === 'class' || scanned.kind === 'classById'
                  ? '📚 CLASE DETECTADA'
                  : scanned.kind === 'task' || scanned.kind === 'taskById'
                  ? '✅ ACTIVIDAD DETECTADA'
                  : scanned.kind === 'barcode'
                  ? '🏷️ CÓDIGO DE BARRAS'
                  : scanned.kind === 'search'
                  ? '🔍 BÚSQUEDA QR'
                  : scanned.kind === 'url'
                  ? '🔗 ENLACE WEB'
                  : '📝 QR ESCANEADO'}
              </Text>
            </View>

            <Text style={styles.resultPreview} numberOfLines={3}>
              {scanned.kind === 'class'
                ? `${scanned.prefill.subject || 'Clase'}${
                    scanned.prefill.room ? ` • Aula ${scanned.prefill.room}` : ''
                  }`
                : scanned.kind === 'task'
                ? scanned.prefill.title || scanned.raw
                : scanned.raw}
            </Text>

            <View style={styles.resultActions}>
              {scanned.kind === 'class' ? (
                <Button title="Agregar al Horario" onPress={handleCreateClassFromScan} />
              ) : null}

              {scanned.kind === 'task' ? (
                <Button title="Agregar a Tareas" onPress={handleCreateTaskFromScan} />
              ) : null}

              {scanned.kind === 'classById' ? (
                <Button
                  title="Abrir clase para editar"
                  onPress={() => {
                    onClose();
                    onOpenClassById?.(scanned.id);
                  }}
                />
              ) : null}

              {scanned.kind === 'taskById' ? (
                <Button
                  title="Abrir actividad para editar"
                  onPress={() => {
                    onClose();
                    onOpenTaskById?.(scanned.id);
                  }}
                />
              ) : null}

              {scanned.kind === 'url' ? (
                <>
                  <Button title="Abrir enlace" onPress={handleOpenUrl} />
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.secondaryBtn}
                    onPress={handleCreateTaskFromScan}
                  >
                    <Text style={styles.secondaryBtnText}>Guardar como Actividad</Text>
                  </TouchableOpacity>
                </>
              ) : null}

              {scanned.kind === 'barcode' || scanned.kind === 'search' || scanned.kind === 'text' ? (
                <>
                  <View style={styles.rowBtns}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.secondaryBtn, styles.halfBtn]}
                      onPress={() => handleSearchIn('schedule')}
                    >
                      <Text style={styles.secondaryBtnText}>Buscar en Horario</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.primaryMiniBtn, styles.halfBtn]}
                      onPress={() => handleSearchIn('tasks')}
                    >
                      <Text style={styles.primaryMiniBtnText}>Buscar en Tareas</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.rowBtns}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.secondaryBtn, styles.halfBtn]}
                      onPress={handleCreateClassFromScan}
                    >
                      <Text style={styles.secondaryBtnText}>Crear Clase</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={[styles.secondaryBtn, styles.halfBtn]}
                      onPress={handleCreateTaskFromScan}
                    >
                      <Text style={styles.secondaryBtnText}>Crear Actividad</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.rescanBtn}
                onPress={resetScanner}
              >
                <Text style={styles.rescanText}>Escanear otro código</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.bottomControls}>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.torchBtn, torchOn && styles.torchBtnActive]}
              onPress={() => setTorchOn((prev) => !prev)}
            >
              <Text style={styles.torchText}>{torchOn ? '🔦 Apagar linterna' : '🔦 Linterna'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Escáner QR / Barras</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>Cerrar</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>{renderBody()}</View>
    </SafeAreaView>
  );
}

export function QrScannerModal({ visible, ...props }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={props.onClose}>
      {visible ? <QrScannerContent {...props} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: UI_COLORS.primaryDeep,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: UI_COLORS.primary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: UI_COLORS.surface,
  },
  closeBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  closeText: {
    color: UI_COLORS.surface,
    fontWeight: '800',
    fontSize: 13,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
  },
  cameraWrap: {
    flex: 1,
    justifyContent: 'space-between',
  },
  overlayTop: {
    alignItems: 'center',
    paddingTop: 22,
    paddingHorizontal: 20,
  },
  guideText: {
    backgroundColor: 'rgba(17, 24, 39, 0.65)',
    color: UI_COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    fontSize: 13,
    fontWeight: '700',
    overflow: 'hidden',
  },
  frameWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanFrame: {
    width: 240,
    height: 240,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: UI_COLORS.accent,
    backgroundColor: 'transparent',
  },
  bottomControls: {
    alignItems: 'center',
    paddingBottom: 28,
  },
  torchBtn: {
    backgroundColor: 'rgba(17, 24, 39, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  torchBtnActive: {
    backgroundColor: UI_COLORS.primaryVibrant,
    borderColor: UI_COLORS.surface,
  },
  torchText: {
    color: UI_COLORS.surface,
    fontWeight: '800',
    fontSize: 13,
  },
  resultCard: {
    margin: 16,
    backgroundColor: UI_COLORS.surface,
    borderRadius: 22,
    padding: 18,
    ...CARD_SHADOW,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: UI_COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '900',
    color: UI_COLORS.primary,
  },
  resultPreview: {
    fontSize: 14.5,
    fontWeight: '700',
    color: UI_COLORS.textPrimary,
    marginBottom: 14,
  },
  resultActions: {
    gap: 10,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  halfBtn: {
    flex: 1,
  },
  secondaryBtn: {
    backgroundColor: UI_COLORS.primaryLight,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: UI_COLORS.primary,
    fontWeight: '800',
    fontSize: 13.5,
  },
  primaryMiniBtn: {
    backgroundColor: UI_COLORS.primaryVibrant,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryMiniBtnText: {
    color: UI_COLORS.surface,
    fontWeight: '800',
    fontSize: 13.5,
  },
  rescanBtn: {
    paddingVertical: 6,
    alignItems: 'center',
  },
  rescanText: {
    color: UI_COLORS.textSubtle,
    fontWeight: '700',
    fontSize: 13,
  },
  permissionCard: {
    margin: 20,
    backgroundColor: UI_COLORS.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    ...CARD_SHADOW,
  },
  permissionIcon: {
    fontSize: 36,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: UI_COLORS.textPrimary,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 13.5,
    lineHeight: 19,
    color: UI_COLORS.textSubtle,
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 4,
  },
});
