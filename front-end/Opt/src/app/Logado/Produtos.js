import { StatusBar } from 'expo-status-bar';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useState, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faPlus, faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import api from '../../service/api';

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);

  useFocusEffect(
    useCallback(() => {
      api.get('/produtos')
        .then((response) => {
          setProdutos(response.data.produtos);
        })
        .catch((error) => {
          console.error(error);
        });
    }, [])
  );

  async function deletarProduto(id) {
    try {
      await api.delete(`/produtos/${id}`);
      setProdutos(produtos.filter((produto) => produto.id !== id));
      Alert.alert('Sucesso', 'Produto deletado com sucesso!');
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Erro ao deletar produto: ' + error.message);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push('/Logado/AddProduto')}
      >
        <FontAwesomeIcon icon={faPlus} size={20} color="white" />
      </TouchableOpacity>

      {/* Cabeçalho alinhado com a ordem das colunas */}
      <View style={[styles.row, styles.header]}>
        <Text style={[styles.headerCell, { flex: 2 }]}>Produto</Text>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Preço</Text>
        <Text style={[styles.headerCell, { flex: 1.2 }]}>Garantia</Text>
        <Text style={[styles.headerCell, { flex: 0.8 }]}>Ed.</Text>
        <Text style={[styles.headerCell, { flex: 0.8 }]}>Ex.</Text>
      </View>

      <ScrollView style={{ width: '100%' }}>
        {produtos.map((produto) => (
          <View key={produto.id} style={styles.row}>
            <Text style={[styles.cell, { flex: 2 }]}>{produto.nome}</Text>
            <Text style={[styles.cell, { flex: 1.2 }]}>R$ {produto.precoVenda}</Text>
            <Text style={[styles.cell, { flex: 1.2 }]}>{produto.garantia > 0 ? `${produto.garantia} meses` : 'Sem garantia'}</Text>

            <TouchableOpacity
              style={[styles.cell, styles.iconCell, { flex: 0.8 }]}
              onPress={() => {
                router.push({
                  pathname: '/Logado/produto/[id]',
                  params: { id: produto.id },
                });
              }}
            >
              <FontAwesomeIcon icon={faPencil} size={14} color="#1976D2" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.cell, styles.iconCell, { flex: 0.8 }]}
              onPress={() => {
                Alert.alert(
                  'Confirmar Exclusão',
                  'Deseja realmente excluir este produto?',
                  [
                    { text: 'Cancelar', style: 'cancel' },
                    { text: 'Excluir', onPress: () => deletarProduto(produto.id) },
                  ]
                );
              }}
            >
              <FontAwesomeIcon icon={faTrash} size={14} color="#D32F2F" />
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    width: '100%',
  },
  header: {
    backgroundColor: '#1976D2',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  headerCell: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderWidth: 0.5,
    borderColor: '#ccc',
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#fff',
    fontSize: 12,
  },
  cell: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderWidth: 0.5,
    borderColor: '#ccc',
    textAlign: 'center',
    color: '#333',
    fontSize: 12,
    textAlignVertical: 'center',
  },
  iconCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    backgroundColor: '#5427F5',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginVertical: 12,
  },
});