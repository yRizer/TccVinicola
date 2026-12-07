import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type Props = {
  /** chamado uma vez por leitura (a câmera trava até a tela perder e ganhar o foco de novo) */
  onScanned: (data: string) => void;
  flashOn?: boolean;
  /** espaço livre embaixo, para o botão "Sem câmera?" não ficar atrás da barra de abas */
  bottomOffset?: number;
};

/**
 * Leitor de QR Code usado na tela cheia (qr-scanner) e na aba QR Code.
 * A câmera só abre depois da permissão e com a tela em foco: no navegador, abrir antes da
 * resposta deixava a tela cinza, e as telas continuam montadas quando outra abre por cima.
 */
export function QRReader({ onScanned, flashOn = false, bottomOffset = 0 }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const isFocused = useIsFocused();
  const lock = useRef(false);

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  useFocusEffect(
    useCallback(() => {
      lock.current = false;
    }, [])
  );

  const read = (data: string) => {
    if (!data || lock.current) return;
    lock.current = true;
    setTimeout(() => onScanned(data), 500);
  };

  const cameraOn = !!permission?.granted && isFocused;

  return (
    <View style={styles.container}>
      {cameraOn ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={flashOn}
          // na web o leitor só liga com o tipo informado (no nativo o padrão já lê QR)
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => read(data)} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.permissionContainer, { paddingBottom: 140 + bottomOffset }]}>
          <Ionicons name={permission && !permission.granted ? 'videocam-off' : 'camera'} size={60} color="#D4AF37" />
          <Text style={styles.permissionText}>
            {!permission
              ? 'Solicitando permissão da câmera...'
              : permission.granted
                ? 'Abrindo a câmera...'
                : permission.canAskAgain
                  ? 'Permita o acesso à câmera para ler o QR Code das garrafas e dos pontos da vinícola.'
                  : 'O acesso à câmera foi bloqueado. Libere nas configurações do navegador ou do aparelho.'}
          </Text>
          {permission && !permission.granted && permission.canAskAgain && (
            <TouchableOpacity style={styles.button} onPress={() => requestPermission()} activeOpacity={0.8}>
              <Text style={styles.buttonText}>Permitir câmera</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Moldura por cima da câmera (o CameraView não aceita filhos) */}
      {cameraOn && (
        <View style={styles.scanFrameContainer} pointerEvents="none">
          <View style={styles.scanFrame} />
        </View>
      )}

      {/* Na versão web (ex.: computador sem câmera), atalho para ver um item como se o QR tivesse sido lido */}
      {Platform.OS === 'web' && (
        <TouchableOpacity style={[styles.demoButton, { bottom: 48 + bottomOffset }]}
          onPress={() => read('QR009')} activeOpacity={0.8}>
          <Ionicons name="wine" size={18} color="#7B1E3A" />
          <Text style={styles.demoButtonText}>Sem câmera? Ver a Garrafa Reserva</Text>
        </TouchableOpacity>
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
  },
  permissionText: {
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 22,
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 24,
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
  scanFrameContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0000007e',
  },
  scanFrame: {
    width: 250,
    height: 250,
    backgroundColor: '#ffffff2d',
    borderRadius: 12,
  },
  demoButton: {
    position: 'absolute',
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
});
