import { StatusBar } from 'expo-status-bar';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faPlus, faMinus } from '@fortawesome/free-solid-svg-icons';
import api from '../../service/api';

// Formata "2026-12-31" para "31/12/2026"
function formatarData(data) {
  if (!data) return '-';
  const [ano, mes, dia] = String(data).split('T')[0].split('-');
  return `${dia}/${mes}/${ano}`;
}

// Retorna { texto, cor } conforme a data de término
function statusGarantia(dataFim) {
  const fim = new Date(`${String(dataFim).split('T')[0]}T23:59:59`);
  const hoje = new Date();
  const dias = Math.ceil((fim - hoje) / (1000 * 60 * 60 * 24));

  if (dias < 0) return { texto: 'Vencida', cor: '#C62828' };
  if (dias <= 30) return { texto: `Vence em ${dias}d`, cor: '#EF6C00' };
  return { texto: 'Ativa', cor: '#2E7D32' };
}

export default function Garantias() {
  const [garantias, setGarantias] = useState([]);

  // Recarrega a lista sempre que a tela ganha foco (ex.: ao voltar do AddGarantia)
  useFocusEffect(
    useCallback(() => {
      api.get('/garantias')
        .then((response) => {
          // Ajustar a chave se o controller devolver outro nome
          setGarantias(response.data.garantias ?? response.data);
        })
        .catch((error) => {
          console.error(error);
          alert('Erro ao carregar garantias: ' + error.message);
        });
    }, [])
  );

  async function deletarGarantia(id) {
    try {
      await api.delete(`/garantias/${id}`);
      setGarantias(garantias.filter((g) => g.id !== id));
      alert('Garantia deletada com sucesso!');
    } catch (error) {
      console.error(error);
      alert('Erro ao deletar garantia: ' + error.message);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push('/Logado/AddGarantia')}
      >
        <FontAwesomeIcon icon={faPlus} size={20} color="white" />
      </TouchableOpacity>

      <ScrollView horizontal>
        <View>
          <View style={[styles.row, styles.header]}>
            <Text style={styles.headerCell}>Cliente</Text>
            <Text style={styles.headerCell}>Serviço</Text>
            <Text style={styles.headerCell}>Início</Text>
            <Text style={styles.headerCell}>Fim</Text>
            <Text style={styles.headerCell}>Status</Text>
            <Text style={styles.headerCell}>Excluir</Text>
          </View>

          {garantias.map((garantia) => {
            const status = statusGarantia(garantia.dataFim);
            return (
              <View key={garantia.id} style={styles.row}>
                <Text style={styles.cell}>
                  {garantia.Cliente?.nome ?? `#${garantia.clienteId}`}
                </Text>
                <Text style={styles.cell}>
                  {garantia.Servico?.nome ?? garantia.Servico?.descricao ?? `#${garantia.servicoId}`}
                </Text>
                <Text style={styles.cell}>{formatarData(garantia.dataInicio)}</Text>
                <Text style={styles.cell}>{formatarData(garantia.dataFim)}</Text>
                <Text style={[styles.cell, { color: status.cor, fontWeight: 'bold' }]}>
                  {status.texto}
                </Text>
                <TouchableOpacity
                  style={styles.cell}
                  onPress={() => {
                    Alert.alert(
                      'Confirmar Exclusão',
                      'Deseja realmente excluir esta garantia?',
                      [
                        { text: 'Cancelar', style: 'cancel' },
                        { text: 'Excluir', onPress: () => deletarGarantia(garantia.id) },
                      ]
                    );
                  }}
                >
                  <FontAwesomeIcon icon={faMinus} size={10} color="black" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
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
  },
  row: {
    flexDirection: 'row',
  },
  header: {
    backgroundColor: '#1976D2',
  },
  cell: {
    width: 110,
    padding: 12,
    borderWidth: 0.5,
    borderColor: '#ccc',
    textAlign: 'center',
    color: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCell: {
    width: 110,
    padding: 12,
    borderWidth: 0.5,
    borderColor: '#ccc',
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#fff',
  },
  button: {
    backgroundColor: '#5427F5',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginBottom: 10,
    marginTop: 10,
  },
});
