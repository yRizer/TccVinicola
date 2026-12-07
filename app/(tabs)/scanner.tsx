import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as NavigationBar from 'expo-navigation-bar';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { QRReader } from '@/components/QRReader';

/** Guarda que o visitante já viu as instruções: daí em diante a aba abre direto no leitor. */
const CHAVE_INSTRUCOES = 'vinicola:instrucoes-qr-vistas';
/** Espaço da barra de abas (altura + margem), para nada ficar atrás dela. */
const ESPACO_ABAS = Platform.select({ ios: 120, android: 96, default: 110 });

export default function ScannerScreen() {
  // null enquanto lê o armazenamento
  const [instrucoesVistas, setInstrucoesVistas] = useState<boolean | null>(null);

  NavigationBar.setVisibilityAsync('hidden')
  NavigationBar.setBehaviorAsync('overlay-swipe')

  useEffect(() => {
    AsyncStorage.getItem(CHAVE_INSTRUCOES)
      .then((v) => setInstrucoesVistas(v === '1'))
      .catch(() => setInstrucoesVistas(false));
  }, []);

  const handleScanQR = () => {
    setInstrucoesVistas(true);
    AsyncStorage.setItem(CHAVE_INSTRUCOES, '1').catch(() => {});
  };

  const handleQRCodeScanned = (data: string) => {
    router.push({ pathname: '/qr-description', params: { QRCode: data } });
  };

  if (instrucoesVistas === null) return <View style={styles.containerLeitor} />;

  // Depois da primeira vez, a aba é o próprio leitor
  if (instrucoesVistas) {
    return (
      <View style={styles.containerLeitor}>
        <View style={styles.cabecalhoLeitor}>
          <Text style={styles.tituloLeitor}>Scanner QR Code</Text>
          <TouchableOpacity onPress={() => setInstrucoesVistas(false)} style={styles.botaoAjuda}
            accessibilityLabel="Como escanear" activeOpacity={0.7}>
            <Ionicons name="help-circle-outline" size={26} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <QRReader onScanned={handleQRCodeScanned} bottomOffset={ESPACO_ABAS} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <Text style={styles.tituloCabecalho}>Scanner QR Code</Text>
        <Text style={styles.subtituloCabecalho}>
          Escaneie o código QR da garrafa para descobrir sua história
        </Text>
      </View>

      <View style={styles.conteudo}>
        <View style={styles.containerScanner}>
          <View style={styles.containerIconeQR}>
            <Ionicons name="qr-code-outline" size={120} color="#7B1E3A" />
          </View>
          
          <Text style={styles.tituloInstrucoes}>Como escanear:</Text>
          <View style={styles.listaInstrucoes}>
            <View style={styles.itemInstrucao}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.textoInstrucao}>
                Posicione o código QR dentro do quadro
              </Text>
            </View>
            <View style={styles.itemInstrucao}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.textoInstrucao}>
                Mantenha o celular estável
              </Text>
            </View>
            <View style={styles.itemInstrucao}>
              <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
              <Text style={styles.textoInstrucao}>
                Aguarde o reconhecimento automático
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.botaoScan} onPress={handleScanQR}>
          <Ionicons name="camera" size={24} color="#fff" />
          <Text style={styles.textoBotaoScan}>Iniciar Scanner</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  containerLeitor: {
    flex: 1,
    backgroundColor: '#000000',
  },
  cabecalhoLeitor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(123, 30, 58, 0.95)',
  },
  tituloLeitor: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  botaoAjuda: {
    position: 'absolute',
    right: 16,
    bottom: 12,
    padding: 4,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  cabecalho: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#F8F8F8',
    alignItems: 'center',
  },
  tituloCabecalho: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtituloCabecalho: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  conteudo: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    paddingBottom: Platform.select({
      ios: 120,
      android: 96,
      // web: altura da barra de abas (70) + margem (20) + folga
      default: 110,
    }),
  },
  containerScanner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerIconeQR: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#FFF8DC',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    borderWidth: 3,
    borderColor: '#7B1E3A',
    borderStyle: 'dashed',
  },
  tituloInstrucoes: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  listaInstrucoes: {
    alignItems: 'flex-start',
  },
  itemInstrucao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 10,
  },
  textoInstrucao: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
    flex: 1,
  },
  botaoScan: {
    backgroundColor: '#7B1E3A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },
  textoBotaoScan: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});