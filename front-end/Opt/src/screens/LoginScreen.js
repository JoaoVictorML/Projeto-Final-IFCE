import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { login } from 'front-end/Opt/src/api.js';

export default function LoginScreen({ onLogin }) {
    const [usuario, setUsuario] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    async function entrar() {
        setErro('');

        if (!usuario || !senha) {
            setErro('Preencha o login e a senha.');
            return;
        }

        setCarregando(true);
        try {
            await login(usuario, senha);
            onLogin();
        } catch (e) {
            setErro(e.message);
        } finally {
            setCarregando(false);
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Entrar</Text>

            <TextInput
                style={styles.input}
                placeholder="Login"
                autoCapitalize="none"
                value={usuario}
                onChangeText={setUsuario}
            />

            <TextInput
                style={styles.input}
                placeholder="Senha"
                secureTextEntry
                value={senha}
                onChangeText={setSenha}
            />

            {erro ? <Text style={styles.erro}>{erro}</Text> : null}

            <TouchableOpacity style={styles.botao} onPress={entrar} disabled={carregando}>
                {carregando ? <ActivityIndicator color="#fff" /> : <Text style={styles.botaoTexto}>Entrar</Text>}
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
    titulo: { fontSize: 28, fontWeight: '700', marginBottom: 24, color: '#1a1a1a' },
    input: {
        borderWidth: 1,
        borderColor: '#c9c9c9',
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        fontSize: 16,
    },
    erro: { color: '#b00020', marginBottom: 12 },
    botao: {
        backgroundColor: '#1f4e79',
        borderRadius: 8,
        padding: 14,
        alignItems: 'center',
        marginTop: 4,
    },
    botaoTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
