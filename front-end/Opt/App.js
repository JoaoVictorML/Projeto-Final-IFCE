import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { View, Text, Button, ActivityIndicator } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import { lerToken, logout } from './src/api';

export default function App() {
  const [logado, setLogado] = useState(false);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    lerToken()
      .then((token) => setLogado(!!token))
      .catch(() => setLogado(false))
      .finally(() => setVerificando(false));
  }, []);

  async function sair() {
    await logout();
    setLogado(false);
  }

  if (verificando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!logado) {
    return (
      <>
        <LoginScreen onLogin={() => setLogado(true)} />
        <StatusBar style="auto" />
      </>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 20, marginBottom: 16 }}>Login realizado com sucesso!</Text>
      <Button title="Sair" onPress={sair} />
      <StatusBar style="auto" />
    </View>
  );
}