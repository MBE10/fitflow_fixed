import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { Search, Dumbbell, Clock, Flame, Zap } from 'lucide-react-native';
import { TextInput } from 'react-native';

const WORKOUT_TEMPLATES = [
  { name: 'Full Body HIIT', type: 'gym', duration: 30, calories: 350, intensity: 'high', emoji: '🔥' },
  { name: '5K Run', type: 'running', duration: 25, calories: 280, intensity: 'moderate', emoji: '🏃' },
  { name: 'Upper Body Strength', type: 'gym', duration: 45, calories: 300, intensity: 'high', emoji: '💪' },
  { name: 'Yoga Flow', type: 'yoga', duration: 40, calories: 150, intensity: 'low', emoji: '🧘' },
  { name: 'Cycling Session', type: 'cycling', duration: 35, calories: 320, intensity: 'moderate', emoji: '🚴' },
  { name: 'Swimming Laps', type: 'swimming', duration: 30, calories: 300, intensity: 'moderate', emoji: '🏊' },
  { name: 'Morning Walk', type: 'walking', duration: 30, calories: 120, intensity: 'low', emoji: '🚶' },
  { name: 'Trail Hike', type: 'hiking', duration: 60, calories: 400, intensity: 'moderate', emoji: '🥾' },
  { name: 'Core & Abs', type: 'gym', duration: 20, calories: 180, intensity: 'high', emoji: '🎯' },
  { name: 'Stretching', type: 'yoga', duration: 15, calories: 50, intensity: 'low', emoji: '🤸' },
];

type Activity = {
  id: string;
  type: string;
  title: string;
  duration_minutes: number;
  calories_burned: number;
  intensity: string;
  completed_at: string;
};

export default function WorkoutsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [recentWorkouts, setRecentWorkouts] = useState<Activity[]>([]);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [starting, setStarting] = useState<string | null>(null);

  const fetchWorkouts = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', user.id)
      .in('type', ['gym', 'running', 'cycling', 'swimming', 'yoga', 'hiking', 'sports'])
      .order('completed_at', { ascending: false })
      .limit(20);
    if (data) setRecentWorkouts(data as Activity[]);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchWorkouts();
    }, [fetchWorkouts])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchWorkouts();
    setRefreshing(false);
  };

  const startWorkout = async (template: typeof WORKOUT_TEMPLATES[0]) => {
    if (!user) return;
    setStarting(template.name);
    await supabase.from('activities').insert({
      user_id: user.id,
      type: template.type,
      title: template.name,
      duration_minutes: template.duration,
      calories_burned: template.calories,
      intensity: template.intensity,
    });
    setStarting(null);
    fetchWorkouts();
  };

  const filteredTemplates = WORKOUT_TEMPLATES.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.type.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRecent = recentWorkouts.filter(
    (w) =>
      w.title.toLowerCase().includes(search.toLowerCase()) ||
      w.type.toLowerCase().includes(search.toLowerCase())
  );

  const intensityColor = (i: string) => {
    switch (i) {
      case 'low': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'high': return '#E8553A';
      default: return '#888';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8553A" />}
    >
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Workouts</Text>
      </View>

      <View style={styles.searchWrap}>
        <Search size={18} color="#666" strokeWidth={2} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search workouts..."
          placeholderTextColor="#666"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <Text style={styles.sectionTitle}>Quick Start</Text>
      <View style={styles.templateGrid}>
        {filteredTemplates.map((t) => (
          <TouchableOpacity
            key={t.name}
            style={styles.templateCard}
            onPress={() => startWorkout(t)}
            activeOpacity={0.7}
            disabled={starting === t.name}
          >
            <Text style={styles.templateEmoji}>{t.emoji}</Text>
            <Text style={styles.templateName}>{t.name}</Text>
            <View style={styles.templateMeta}>
              <View style={styles.templateMetaItem}>
                <Clock size={12} color="#777" strokeWidth={2} />
                <Text style={styles.templateMetaText}>{t.duration}m</Text>
              </View>
              <View style={styles.templateMetaItem}>
                <Flame size={12} color="#777" strokeWidth={2} />
                <Text style={styles.templateMetaText}>{t.calories}cal</Text>
              </View>
            </View>
            <View style={[styles.intensityDot, { backgroundColor: intensityColor(t.intensity) }]} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Workouts</Text>
      </View>

      {filteredRecent.length === 0 ? (
        <View style={styles.emptyState}>
          <Dumbbell size={32} color="#444" strokeWidth={1.5} />
          <Text style={styles.emptyText}>No workouts yet</Text>
          <Text style={styles.emptySub}>Pick a template above to get started</Text>
        </View>
      ) : (
        filteredRecent.map((w) => (
          <View key={w.id} style={styles.recentCard}>
            <View style={styles.recentLeft}>
              <View style={[styles.recentIntensity, { backgroundColor: intensityColor(w.intensity) + '22' }]}>
                <Zap size={16} color={intensityColor(w.intensity)} strokeWidth={2} />
              </View>
              <View>
                <Text style={styles.recentName}>{w.title}</Text>
                <Text style={styles.recentMeta}>
                  {w.duration_minutes}min · {w.calories_burned}cal · {w.intensity}
                </Text>
              </View>
            </View>
            <Text style={styles.recentDate}>
              {new Date(w.completed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
          </View>
        ))
      )}

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  content: { paddingHorizontal: 20, paddingTop: 56 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pageTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 28,
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151515',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    gap: 10,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'DMSans-Regular',
    fontSize: 15,
    color: '#F5F5F5',
    paddingVertical: 12,
  },
  sectionTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 18,
    color: '#F5F5F5',
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 14,
  },
  templateGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  templateCard: {
    width: '47%',
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    position: 'relative',
  },
  templateEmoji: { fontSize: 28, marginBottom: 8 },
  templateName: {
    fontFamily: 'DMSans-Medium',
    fontSize: 14,
    color: '#F5F5F5',
    marginBottom: 8,
  },
  templateMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  templateMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  templateMetaText: {
    fontFamily: 'DMSans-Regular',
    fontSize: 11,
    color: '#777',
  },
  intensityDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#151515',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  emptyText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 16,
    color: '#888',
    marginTop: 12,
  },
  emptySub: {
    fontFamily: 'DMSans-Regular',
    fontSize: 13,
    color: '#555',
    marginTop: 4,
  },
  recentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#151515',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  recentIntensity: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentName: {
    fontFamily: 'DMSans-Medium',
    fontSize: 14,
    color: '#F5F5F5',
  },
  recentMeta: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  recentDate: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#555',
  },
});
