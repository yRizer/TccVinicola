import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as NavigationBar from 'expo-navigation-bar';
import { useIsFocused } from '@react-navigation/native';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


export default function QRScannerScreen() {
  const router = useRouter();
  const [hasPermission, setHasPermission] = useCameraPermissions();
  const [flashOn, setFlashOn] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const qrCodeLock = useRef(false);
  const isFocused = useIsFocused();

  NavigationBar.setVisibilityAsync('hidden')
  NavigationBar.setBehaviorAsync('overlay-swipe')

  useFocusEffect(
    React.useCallback(() => {
      qrCodeLock.current = false;
      setShowInstructions(false); // Opcional: reseta instruções
      return () => { };
    }, [])
  );

  useEffect(() => {
    const requestPermission = async () => {
      setHasPermission();
    };
    requestPermission();
  }, [setHasPermission]);

  const simulateQRScan = () => {
    setShowInstructions(false);
  };

  const handleBack = () => {
    router.back();
  };

  const toggleFlash = () => {
    setFlashOn(!flashOn);
  };

  function handleQRCodeScanned(data: string) {
    router.push({ pathname: '/qr-description', params: { QRCode: data } });
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Header */}
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Escanear QR Code</Text>
          <TouchableOpacity
            style={styles.flashButton}
            onPress={toggleFlash}
            activeOpacity={0.7}
          >
            <Ionicons
              name={flashOn ? "flash" : "flash-off"}
              size={24}
              color="#ffffff"
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <View style={styles.cameraContainer}>
        {/* A câmera só abre depois da permissão e com a tela em foco: no navegador, abrir antes da
            resposta deixava a tela cinza, e a tela continua montada quando outra abre por cima. */}
        {hasPermission?.granted && isFocused ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={flashOn}
            // na web o leitor só liga com o tipo informado (no nativo o padrão já lê QR)
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              if (data && !qrCodeLock.current) {
                qrCodeLock.current = true
                setTimeout(() => handleQRCodeScanned(data), 500)
              }
            }} />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.permissionContainer]}>
            <Ionicons name={hasPermission && !hasPermission.granted ? 'videocam-off' : 'camera'} size={60} color="#D4AF37" />
            <Text style={styles.permissionText}>
              {!hasPermission
                ? 'Solicitando permissão da câmera...'
                : hasPermission.granted
                  ? 'Abrindo a câmera...'
                  : hasPermission.canAskAgain
                    ? 'Permita o acesso à câmera para ler o QR Code das garrafas e dos pontos da vinícola.'
                    : 'O acesso à câmera foi bloqueado. Libere nas configurações do navegador ou do aparelho.'}
            </Text>
            {hasPermission && !hasPermission.granted && hasPermission.canAskAgain && (
              <TouchableOpacity style={styles.button} onPress={() => setHasPermission()} activeOpacity={0.8}>
                <Text style={styles.buttonText}>Permitir câmera</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        {/* Moldura por cima da câmera (o CameraView não aceita filhos) */}
        {hasPermission?.granted && isFocused && (
          <View style={styles.scanFrameContainer} pointerEvents="none">
            <View style={styles.scanFrame} />
          </View>
        )}
        {/* Na versão web (ex.: computador sem câmera), atalho para ver um item como se o QR tivesse sido lido */}
        {Platform.OS === 'web' && (
          <TouchableOpacity style={styles.demoButton} onPress={() => handleQRCodeScanned('QR009')} activeOpacity={0.8}>
            <Ionicons name="wine" size={18} color="#7B1E3A" />
            <Text style={styles.demoButtonText}>Sem câmera? Ver a Garrafa Reserva</Text>
          </TouchableOpacity>
        )}
      </View>

      {showInstructions && (
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>Como usar:</Text>
          <Text style={styles.instructionsText}>
            • Aponte a câmera para o QR{'\n'}
            • Mantenha o código dentro da área marcada{'\n'}
            • O escaneamento é automático
          </Text>
        </View>
      )}

      {showInstructions && (
        <SafeAreaView style={styles.bottomContainer}>
          <TouchableOpacity
            style={styles.testButton}
            onPress={simulateQRScan}
            activeOpacity={0.8}
          >
            <Text style={styles.testButtonText}>Continuar Escaneamento</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  permissionContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 40,
    paddingBottom: 140,
  },
  permissionText: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 24,
  },
  demoButton: {
    position: 'absolute',
    bottom: 48,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  demoButtonText: {
    color: '#7B1E3A',
    fontWeight: '600',
    fontSize: 15,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerContainer: {
    backgroundColor: 'rgba(123, 30, 58, 0.9)',
    justifyContent: "flex-end",
    height: "auto",
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  flashButton: {
    padding: 8,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrameContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0000007e'
  },
  scanFrame: {
    width: 250,
    height: 250,
    backgroundColor: '#ffffff2d',
    borderRadius: 12,
  },
  instructionsContainer: {
    backgroundColor: 'rgba(123, 30, 58, 0.9)',
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  instructionsTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  instructionsText: {
    color: '#D4AF37',
    fontSize: 14,
    lineHeight: 20,
  },
  bottomContainer: {
    paddingHorizontal: 30,
    paddingBottom: 20,
    backgroundColor: 'rgba(123, 30, 58, 0.9)',
  },
  button: {
    backgroundColor: '#7B1E3A',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  testButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  testButtonText: {
    color: '#4A4A4A',
    fontSize: 16,
    fontWeight: '600',
  },
});
