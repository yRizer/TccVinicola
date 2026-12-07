import React, { useEffect, useState } from 'react';
import { Alert, AlertButton, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * No react-native-web o Alert.alert não faz nada, então na versão web as mensagens de erro,
 * de sucesso do cadastro e da reserva sumiam (e o botão "OK" que leva ao login nunca era tocado).
 * Este componente desenha o alerta como um modal do próprio app. No Android e no iOS continua
 * valendo o Alert nativo.
 */
type Pendente = { titulo: string; mensagem?: string; botoes: AlertButton[] };

let mostrar: ((a: Pendente) => void) | null = null;

if (Platform.OS === 'web') {
  Alert.alert = (titulo, mensagem, botoes) => {
    mostrar?.({ titulo, mensagem, botoes: botoes?.length ? botoes : [{ text: 'OK' }] });
  };
}

export function WebAlertHost() {
  const [fila, setFila] = useState<Pendente[]>([]);

  useEffect(() => {
    mostrar = (a) => setFila((f) => [...f, a]);
    return () => { mostrar = null; };
  }, []);

  if (Platform.OS !== 'web') return null;
  const atual = fila[0];

  const tocar = (botao: AlertButton) => {
    setFila((f) => f.slice(1));
    botao.onPress?.();
  };

  return (
    <Modal transparent visible={!!atual} animationType="fade" onRequestClose={() => atual && tocar({})}>
      <View style={styles.fundo}>
        {atual && (
          <View style={styles.caixa} accessibilityRole="alert">
            <Text style={styles.titulo}>{atual.titulo}</Text>
            {!!atual.mensagem && <Text style={styles.mensagem}>{atual.mensagem}</Text>}
            <View style={styles.botoes}>
              {atual.botoes.map((b, i) => (
                <Pressable key={i} onPress={() => tocar(b)} style={styles.botao}>
                  <Text style={[styles.textoBotao, b.style === 'cancel' && styles.textoCancelar]}>
                    {b.text ?? 'OK'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  caixa: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingTop: 22,
    paddingHorizontal: 22,
    paddingBottom: 8,
  },
  titulo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#7B1E3A',
    marginBottom: 8,
  },
  mensagem: {
    fontSize: 15,
    lineHeight: 21,
    color: '#4A4A4A',
  },
  botoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  botao: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  textoBotao: {
    fontSize: 15,
    fontWeight: '700',
    color: '#7B1E3A',
  },
  textoCancelar: {
    color: '#6B7280',
  },
});
