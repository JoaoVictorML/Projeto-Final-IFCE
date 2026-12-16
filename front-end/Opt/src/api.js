import * as SecureStore from 'expo-secure-store';

export const API_URL = 'http://10.0.0.161:3000/api/v1';

const TOKEN_KEY = 'auth_token';

export async function salvarToken(token) {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function lerToken() {
    return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function apagarToken() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
    const headers = {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
    };

    if (auth) {
        const token = await lerToken();
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
    }

    let resposta;
    try {
        resposta = await fetch(`${API_URL}${path}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch (e) {
        throw new Error('Não foi possível conectar ao servidor. Confira o IP, o Wi-Fi e se o back-end está rodando.');
    }

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        const erro = new Error(dados.msg || dados.ms || dados.error || `Erro ${resposta.status}`);
        erro.status = resposta.status;
        throw erro;
    }

    return dados;
}

export async function login(loginUsuario, password) {
    const dados = await request('/users/login', {
        method: 'POST',
        auth: false,
        body: { login: loginUsuario, password },
    });

    await salvarToken(dados.token);
    return dados;
}

export async function logout() {
    await apagarToken();
}

