import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, View, FlatList, Image, TouchableOpacity } from 'react-native';

import logoImg from '../../assets/logo.png';
import useIncidents from '../../hooks/useIncidents';
import formatCurrency from '../../utils/formatCurrency';

import styles from './styles';

export default function Incidents() {
  const router = useRouter();

  const { incidents, total, loadIncidents } = useIncidents();

  function navigateToDetail(incident) {
    router.push({ pathname: '/detail', params: incident });
  }

  return (
    <View testID="incidents-screen" style={styles.container}>
      <View testID="incidents-header" style={styles.header}>
        <Image source={logoImg} />
        <Text style={styles.headerText}>
          Total de <Text style={styles.headerTextBold}>{total} casos</Text>.
        </Text>
      </View>

      <Text style={styles.title}>Bem-vindo!</Text>
      <Text style={styles.description}>Escolha um dos casos abaixo e salve o dia</Text>

      <FlatList
        testID="incident-list"
        style={styles.incidentList}
        keyExtractor={incident => String(incident.id)}
        // showsVerticalScrollIndicator={false}
        onEndReached={loadIncidents}
        onEndReachedThreshold={0.2}
        data={incidents}
        renderItem={({ item: incident }) => (
          <View style={styles.incident}>
            <Text style={styles.incidentProperty}>ONG:</Text>
            <Text style={styles.incidentValue}>{incident.name}</Text>

            <Text style={styles.incidentProperty}>CASO:</Text>
            <Text style={styles.incidentValue}>{incident.title}</Text>

            <Text style={styles.incidentProperty}>VALOR:</Text>
            <Text style={styles.incidentValue}>{formatCurrency(incident.value)}</Text>

            <TouchableOpacity style={styles.detailsButton} onPress={() => navigateToDetail(incident)}>
              <Text style={styles.detailsButtonText}>Ver mais detalhes</Text>
              <Feather name="arrow-right" size={16} color="#E02041" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
