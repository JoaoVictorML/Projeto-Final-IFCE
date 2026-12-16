import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { TextInput, PaperProvider } from 'react-native-paper';
import { useState, useEffect } from 'react';
import api from '../../../../service/api';

export default function Index() {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [precoCompra, setPrecoCompra] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  const [lucro, setLucro] = useState('');
  const [garantia, setGarantia] = useState('0');
  const local = useLocalSearchParams();

  useEffect(() => {
    if (local.id) {
      api.get(`/produtos/${local.id}`)
        .then((response) => {
          const produto = response.data;
          setNome(produto.nome || '');
          setDescricao(produto.descricao || '');
          setPrecoCompra(String(produto.precoCompra ?? ''));
          setPrecoVenda(String(produto.precoVenda ?? ''));
          setLucro(String(produto.lucro ?? ''));
          setGarantia(String(produto.garantia ?? 0));
        })
        .catch((error) => {
          console.error(error);
        });
    }
  }, [local.id]);

  async function salvar() {
    const produto = {
      nome,
      descricao,
      precoCompra: parseFloat(String(precoCompra).replace(',', '.')) || 0,
      precoVenda: parseFloat(String(precoVenda).replace(',', '.')) || 0,
      lucro: parseFloat(String(lucro).replace(',', '.')) || 0,
      garantia: parseInt(garantia, 10) || 0,
    };

    await api.put(`/produtos/${local.id}`, produto)
      .then(() => {
        alert('Produto atualizado com sucesso!');
        router.push('/Logado/Produtos');
      })
      .catch((error) => {
        alert('Erro ao atualizar produto: ' + error.message);
      });
  }

  return (
    <PaperProvider>
      <ScrollView contentContainerStyle={styles.container}>
        <TextInput
          style={styles.input}
          label="Nome"
          mode="outlined"
          value={nome}
          onChangeText={setNome}
        />

        <TextInput
          style={styles.input}
          label="Descrição"
          mode="outlined"
          value={descricao}
          onChangeText={setDescricao}
        />

        <TextInput
          style={styles.input}
          label="Preço de Compra"
          mode="outlined"
          keyboardType="numeric"
          value={precoCompra}
          onChangeText={setPrecoCompra}
        />

        <TextInput
          style={styles.input}
          label="Preço de Venda"
          mode="outlined"
          keyboardType="numeric"
          value={precoVenda}
          onChangeText={setPrecoVenda}
        />

        <TextInput
          style={styles.input}
          label="Lucro"
          mode="outlined"
          keyboardType="numeric"
          value={lucro}
          onChangeText={setLucro}
        />

        {/* Campo de Garantia + Atalhos Rápidos */}
        <View style={styles.garantiaContainer}>
          <TextInput
            label="Garantia (em meses)"
            mode="outlined"
            keyboardType="numeric"
            value={garantia}
            onChangeText={setGarantia}
          />

          <View style={styles.atalhosRow}>
            {[
              { label: 'Sem', valor: '0' },
              { label: '3 meses', valor: '3' },
              { label: '6 meses', valor: '6' },
              { label: '12 meses', valor: '12' },
            ].map((opcao) => {
              const ativo = garantia === opcao.valor;
              return (
                <TouchableOpacity
                  key={opcao.valor}
                  onPress={() => setGarantia(opcao.valor)}
                  style={[styles.atalhoBtn, ativo && styles.atalhoBtnAtivo]}
                >
                  <Text style={[styles.atalhoText, ativo && styles.atalhoTextAtivo]}>
                    {opcao.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <StatusBar style="auto" />

        <TouchableOpacity style={styles.button} onPress={salvar}>
          <Text style={styles.buttonText}>Salvar</Text>
        </TouchableOpacity>
      </ScrollView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingVertical: 20,
  },
  input: {
    width: '80%',
    marginBottom: 10,
  },
  garantiaContainer: {
    width: '80%',
    marginBottom: 16,
  },
  atalhosRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  atalhoBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f5f5f5',
  },
  atalhoBtnAtivo: {
    borderColor: '#5427F5',
    backgroundColor: '#5427F5',
  },
  atalhoText: {
    fontSize: 12,
    color: '#333',
    fontWeight: 'bold',
  },
  atalhoTextAtivo: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#5427F5',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 5,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});