import { Ionicons } from '@expo/vector-icons';
import * as NavigationBar from 'expo-navigation-bar';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QRReader } from '@/components/QRReader';

export default function QRScannerScreen() {
  const router = useRouter();
  const [flashOn, setFlashOn] = useState(false);

  NavigationBar.setVisibilityAsync('hidden')
  NavigationBar.setBehaviorAsync('overlay-swipe')

  function handleQRCodeScanned(data: string) {
    router.push({ pathname: '/qr-description', params: { QRCode: data } });
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={24} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Escanear QR Code</Text>
          <TouchableOpacity style={styles.headerButton} onPress={() => setFlashOn(!flashOn)} activeOpacity={0.7}>
            <Ionicons name={flashOn ? 'flash' : 'flash-off'} size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <QRReader onScanned={handleQRCodeScanned} flashOn={flashOn} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  headerContainer: {
    backgroundColor: 'rgba(123, 30, 58, 0.9)',
    justifyContent: 'flex-end',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
