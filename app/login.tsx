import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage'; // INSTALE: npx expo install @react-native-async-storage/async-storage
import * as NavigationBar from 'expo-navigation-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import apiService, { MODO_DEMO } from '../services/apiService';
import { USUARIO_DEMO } from '../services/demoApi';
import { setUsuarioAtual } from '../services/session';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  NavigationBar.setVisibilityAsync('hidden')
  NavigationBar.setBehaviorAsync('overlay-swipe')

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiService.login(email.trim(), password);

      if (response.status === 'success' && response.data) {

        setUsuarioAtual(response.data);
        Alert.alert('Sucesso!', 'Login realizado com sucesso!');
        router.replace('/(tabs)');
      } else {
        Alert.alert('Erro', 'Email ou senha incorretos');
      }
    } catch (error: any) {
      console.error('Erro no login:', error);
      Alert.alert('Erro', error.message || 'Erro ao realizar login. Verifique sua conexão.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Recuperar Senha',
      'Um link de recuperação será enviado para seu e-mail.',
      [{ text: 'OK' }]
    );
  };

  const handleBackToWelcome = () => {
    router.back();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor="#7B1E3A" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBackToWelcome}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Login</Text>
      </View>

      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Ionicons name="wine" size={60} color="#ffffff" />
        </View>
        <Text style={styles.logoText}>Vinícola</Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.inputContainer}>
          <Ionicons name="mail" size={20} color="#7B1E3A" style={styles.inputIcon} />
          <TextInput
            style={styles.textInput}
            placeholder="E-mail"
            placeholderTextColor="#4A4A4A"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed" size={20} color="#7B1E3A" style={styles.inputIcon} />
          <TextInput
            style={[styles.textInput, styles.passwordInput]}
            placeholder="Senha"
            placeholderTextColor="#4A4A4A"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name={showPassword ? "eye-off" : "eye"}
              size={20}
              color="#7B1E3A"
            />
          </TouchableOpacity>
        </View>

        {MODO_DEMO && (
          <TouchableOpacity
            style={styles.demoHint}
            onPress={() => { setEmail(USUARIO_DEMO.email); setPassword(USUARIO_DEMO.senha); }}
            activeOpacity={0.7}
          >
            <Ionicons name="flask-outline" size={18} color="#7B1E3A" />
            <Text style={styles.demoHintText}>
              Demonstração: toque para usar a conta {USUARIO_DEMO.email} (senha {USUARIO_DEMO.senha})
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotPassword}>
          <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <Text style={styles.loginButtonText}>Entrando...</Text>
          ) : (
            <Text style={styles.loginButtonText}>Entrar</Text>
          )}
        </TouchableOpacity>
        <SafeAreaView style={styles.footer}>
          <Text style={styles.footerText}>Não tem uma conta?</Text>
          <TouchableOpacity
            onPress={() => router.push('/cadastro')}
            activeOpacity={0.7}
          >
            <Text style={styles.signUpText}>Cadastre-se</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  demoHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF8DC',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  demoHintText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#4A4A4A',
  },
  container: {
    flex: 1,
    backgroundColor: '#7B1E3A',
  },
  contentContainer: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 40,
  },
  logoContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  logoCircle: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderRadius: 40,
    padding: 15,
    marginBottom: 15,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  formContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 30,
    paddingTop: 40,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: '#f9f9f9',
  },
  inputIcon: {
    paddingLeft: 15,
    paddingRight: 10,
  },
  textInput: {
    flex: 1,
    paddingVertical: 15,
    paddingRight: 15,
    fontSize: 16,
    color: '#4A4A4A',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeButton: {
    position: 'absolute',
    right: 15,
    padding: 5,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: '#7B1E3A',
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: '#7B1E3A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  loginButtonDisabled: {
    backgroundColor: '#4A4A4A',
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#FFFFFF',
    gap: 5,
  },
  footerText: {
    color: '#4A4A4A',
    fontSize: 14,
  },
  signUpText: {
    color: '#7B1E3A',
    fontSize: 14,
    fontWeight: '600',
  },
});
