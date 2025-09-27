import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Modal
} from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { createTables, getAllThemes, getStatsFromDB } from '../../services/dbServices';

export default function Home({ navigation }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [stats, setStats] = useState({
    themes: 0,
    questions: 0,
    completeness: 0
  });

  const [recentThemes, setRecentThemes] = useState([]);
  const [temasDisponiveis, setTemasDisponiveis] = useState([]);

  const loadData = async () => {
    await createTables();

    const themes = await getAllThemes();
    setRecentThemes([...themes].reverse());
    setTemasDisponiveis(themes);

    const statsData = await getStatsFromDB();
    setStats(statsData);
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const handleActionPress = (action) => {
    switch (action) {
      case 'new-theme':
        navigation.navigate('ListaTema');
        break;
      case 'new-question':
        navigation.navigate('CadastroPergunta');
        break;
      case 'quick-quiz':
        setModalVisible(true);
        break;
      default:
        break;
    }
  };

  const selecionarTema = (tema) => {
    setModalVisible(false);
    navigation.navigate('Quiz', { tema });
  };

  const renderActionCard = (icon, title, subtitle, action, color) => (
    <TouchableOpacity
      style={[styles.actionCard, { backgroundColor: color }]}
      onPress={() => handleActionPress(action)}
      activeOpacity={0.7}
    >
      <FontAwesome5 name={icon} size={32} color="#FFFFFF" />
      <Text style={styles.actionCardTitle}>{title}</Text>
      <Text style={styles.actionCardSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );

  const renderThemeCard = (theme, index) => (
    <View
      key={`theme-${theme.id ?? 'noid'}-${index}`}
      style={[styles.themeCard, { borderLeftColor: theme.color || '#4361EE' }]}
    >
      <Text style={styles.themeName}>{theme.name ?? 'Sem nome'}</Text>
      <Text style={styles.themeDescription}>{theme.description ?? 'Sem descrição'}</Text>
      <View style={styles.themeStats}>
        <Text style={styles.themeStatText}>
          {`${theme.answered ?? 0}/${theme.questions ?? 0} perguntas`}
        </Text>
        <Text style={styles.themeStatText}>
          {String(theme.progress ?? 0)}%
        </Text>
      </View>
    </View>
  );

  const renderProgressItem = (theme, index) => (
    <View key={`progress-${index}`} style={styles.progressItem}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressLabel}>{theme.name ?? 'Sem nome'}</Text>
        <Text style={styles.progressPercentage}>
          {`${theme.answered ?? 0}/${theme.questions ?? 0}`} ({String(theme.progress ?? 0)}%)
        </Text>
      </View>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${theme.progress ?? 0}%` }]} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <View style={styles.logo}>
          <FontAwesome5 name="brain" size={28} color="#FFFFFF" />
          <Text style={styles.logoText}>QuizFutur</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeTitle}>Olá!</Text>
          <Text style={styles.welcomeSubtitle}>Pronta(o) para criar quizzes incríveis?</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{recentThemes.length}</Text>
              <Text style={styles.statLabel}>Temas</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{stats.questions}</Text>
              <Text style={styles.statLabel}>Perguntas</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionCards}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: '#4361EE' }]}
            onPress={() => navigation.navigate('CadastroTema')}>
            <FontAwesome5 name="folder-plus" size={32} color="#FFFFFF" />
            <Text style={styles.actionCardTitle}>Novo Tema</Text>
            <Text style={styles.actionCardSubtitle}>Criar categoria</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: '#7209B7' }]}
            onPress={() => navigation.navigate('CadastroPergunta')}
            activeOpacity={0.7}>
            <FontAwesome5 name="question-circle" size={32} color="#FFFFFF" />
            <Text style={styles.actionCardTitle}>Nova Pergunta</Text>
            <Text style={styles.actionCardSubtitle}>Adicionar quiz</Text>
          </TouchableOpacity>

          {renderActionCard(
            'bolt',
            'Quiz Rápido',
            'Iniciar agora',
            'quick-quiz',
            '#4CC9F0'
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Temas Recentes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('ListaTema')}>
              <Text style={styles.viewAllText}>Ver todos</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.themesScroll}
          >
            {recentThemes.map((theme, index) => renderThemeCard(theme, index))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seu Progresso</Text>
          <View style={styles.progressCard}>
            {recentThemes.map((theme, index) => renderProgressItem(theme, index))}
          </View>
        </View>
      </ScrollView>

      {/* Modal Quiz Rápido */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Selecionar Tema</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.quizOptions}>
              {temasDisponiveis.map((tema) => (
                <TouchableOpacity
                  key={tema.id}
                  style={styles.quizOption}
                  onPress={() => selecionarTema(tema)}
                >
                  <View
                    style={[
                      styles.temaCor,
                      { backgroundColor: tema.color || '#4361EE' }
                    ]}
                  />
                  <View>
                    <Text style={styles.quizOptionTitle}>{tema.name}</Text>
                    <Text style={styles.quizOptionSubtitle}>
                      {tema.description || 'Sem descrição'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#4361EE'
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoText: { fontSize: 20, fontWeight: '700', color: '#FFFFFF' },
  content: { flex: 1, padding: 20, paddingBottom: 80 },
  welcomeCard: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 25
  },
  welcomeTitle: { fontSize: 24, fontWeight: '600', color: '#4CC9F0' },
  welcomeSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginBottom: 15 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  statItem: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 28, fontWeight: '700', color: '#4361EE' },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  actionCards: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    elevation: 5
  },
  actionCardTitle: { fontSize: 16, fontWeight: '600', color: '#FFF', marginTop: 10 },
  actionCardSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.9)' },
  section: { marginBottom: 25 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15
  },
  sectionTitle: { fontSize: 20, fontWeight: '600', color: '#4CC9F0' },
  viewAllText: { fontSize: 14, color: '#4361EE' },
  themesScroll: { flexDirection: 'row' },
  themeCard: {
    width: 200,
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 15,
    marginRight: 15,
    borderLeftWidth: 4
  },
  themeName: { fontSize: 18, fontWeight: '600', color: '#FFF' },
  themeDescription: { fontSize: 12, color: 'rgba(255,255,255,0.8)' },
  themeStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  themeStatText: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  progressCard: { backgroundColor: '#1E1E2E', borderRadius: 16, padding: 20 },
  progressItem: { marginBottom: 15 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 14, color: '#FFF' },
  progressPercentage: { fontSize: 14, color: '#4361EE', fontWeight: '600' },
  progressBar: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4 },
  progressFill: { height: '100%', backgroundColor: '#4CC9F0', borderRadius: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  modalContent: { backgroundColor: '#1E1E2E', borderRadius: 16, padding: 25, width: '100%', maxWidth: 400 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '600', color: '#4CC9F0' },
  quizOptions: { gap: 15 },
  quizOption: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 15, marginBottom: 12 },
  quizOptionTitle: { fontSize: 16, color: '#FFF', fontWeight: '500' },
  quizOptionSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  temaCor: { width: 18, height: 18, borderRadius: 9, marginRight: 10 }
});