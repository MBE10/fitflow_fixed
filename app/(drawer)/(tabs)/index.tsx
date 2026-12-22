import { useState, useEffect, useCallback } from 'react';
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
import { useRouter } from 'expo-router';
import {
  Activity,
  UtensilsCrossed,
  Dumbbell,
  Flame,
  Footprints,
  TrendingUp,
  Menu,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';

type ActivitySummary = {
  total_activities: number;
  total_calories: number;
  total_duration: number;
  total_distance: number;
};

type MealSummary = {
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fats: number;
  meal_count: number;
};

type RecentActivity = {
  id: string;
  type: string;
  title: string;
  duration_minutes: number;
  calories_burned: number;
  completed_at: string;
};

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [activitySummary, setActivitySummary] = useState<ActivitySummary>({
    total_activities: 0,
    total_calories: 0,
    total_duration: 0,
    total_distance: 0,
  });
  const [mealSummary, setMealSummary] = useState<MealSummary>({
    total_calories: 0,
    total_protein: 0,
    total_carbs: 0,
    total_fats: 0,
    meal_count: 0,
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = useCallback(async () => {
    if (!user) return;

    const { data: actData } = await supabase
      .from('activities')
      .select('id, type, title, duration_minutes, calories_burned, completed_at')
      .eq('user_id', user.id)
      .gte('completed_at', today)
      .order('completed_at', { ascending: false })
      .limit(5);

    const { data: actAgg } = await supabase
      .from('activities')
      .select('calories_burned, duration_minutes, distance_km')
      .eq('user_id', user.id)
      .gte('completed_at', today);

    const { data: mealAgg } = await supabase
      .from('meals')
      .select('calories, protein_g, carbs_g, fats_g')
      .eq('user_id', user.id)
      .gte('logged_at', today);

    if (actAgg && actAgg.length > 0) {
      setActivitySummary({
        total_activities: actAgg.length,
        total_calories: actAgg.reduce((s, a) => s + (a.calories_burned || 0), 0),
        total_duration: actAgg.reduce((s, a) => s + (a.duration_minutes || 0), 0),
        total_distance: actAgg.reduce((s, a) => s + (a.distance_km || 0), 0),
      });
    } else {
      setActivitySummary({ total_activities: 0, total_calories: 0, total_duration: 0, total_distance: 0 });
    }

    if (mealAgg && mealAgg.length > 0) {
      setMealSummary({
        total_calories: mealAgg.reduce((s, m) => s + (m.calories || 0), 0),
        total_protein: mealAgg.reduce((s, m) => s + (m.protein_g || 0), 0),
        total_carbs: mealAgg.reduce((s, m) => s + (m.carbs_g || 0), 0),
        total_fats: mealAgg.reduce((s, m) => s + (m.fats_g || 0), 0),
        meal_count: mealAgg.length,
      });
    } else {
      setMealSummary({ total_calories: 0, total_protein: 0, total_carbs: 0, total_fats: 0, meal_count: 0 });
    }

    if (actData) setRecentActivities(actData as RecentActivity[]);
  }, [user, today]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const openDrawer = () => {
    router.push('/(drawer)' as any);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const activityTypeIcon = (type: string) => {
    switch (type) {
      case 'running': return '🏃';
      case 'walking': return '🚶';
      case 'cycling': return '🚴';
      case 'swimming': return '🏊';
      case 'gym': return '🏋️';
      case 'yoga': return '🧘';
      case 'hiking': return '🥾';
      case 'sports': return '⚽';
      default: return '💪';
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8553A" />}
    >
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>
        <TouchableOpacity onPress={openDrawer} activeOpacity={0.7} style={styles.menuButton}>
          <Menu size={24} color="#F5F5F5" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Today's Overview</Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { borderLeftColor: '#E8553A' }]}>
          <Flame size={20} color="#E8553A" strokeWidth={2} />
          <Text style={styles.statValue}>{activitySummary.total_calories}</Text>
          <Text style={styles.statLabel}>Calories Burned</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#3B9AE1' }]}>
          <Activity size={20} color="#3B9AE1" strokeWidth={2} />
          <Text style={styles.statValue}>{activitySummary.total_duration}</Text>
          <Text style={styles.statLabel}>Minutes Active</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#4CAF50' }]}>
          <UtensilsCrossed size={20} color="#4CAF50" strokeWidth={2} />
          <Text style={styles.statValue}>{mealSummary.total_calories}</Text>
          <Text style={styles.statLabel}>Calories Eaten</Text>
        </View>
        <View style={[styles.statCard, { borderLeftColor: '#FF9800' }]}>
          <Footprints size={20} color="#FF9800" strokeWidth={2} />
          <Text style={styles.statValue}>{activitySummary.total_distance.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Km Covered</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nutrition Breakdown</Text>
      </View>

      <View style={styles.macroRow}>
        <View style={styles.macroItem}>
          <View style={[styles.macroDot, { backgroundColor: '#E8553A' }]} />
          <Text style={styles.macroLabel}>Protein</Text>
          <Text style={styles.macroValue}>{mealSummary.total_protein.toFixed(0)}g</Text>
        </View>
        <View style={styles.macroItem}>
          <View style={[styles.macroDot, { backgroundColor: '#3B9AE1' }]} />
          <Text style={styles.macroLabel}>Carbs</Text>
          <Text style={styles.macroValue}>{mealSummary.total_carbs.toFixed(0)}g</Text>
        </View>
        <View style={styles.macroItem}>
          <View style={[styles.macroDot, { backgroundColor: '#FF9800' }]} />
          <Text style={styles.macroLabel}>Fats</Text>
          <Text style={styles.macroValue}>{mealSummary.total_fats.toFixed(0)}g</Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <TouchableOpacity onPress={() => router.push('/(drawer)/(tabs)/activities')}>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>

      {recentActivities.length === 0 ? (
        <View style={styles.emptyState}>
          <Dumbbell size={32} color="#444" strokeWidth={1.5} />
          <Text style={styles.emptyText}>No activities logged today</Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push('/(drawer)/(tabs)/activities')}
          >
            <Text style={styles.emptyButtonText}>Log an activity</Text>
          </TouchableOpacity>
        </View>
      ) : (
        recentActivities.map((act) => (
          <View key={act.id} style={styles.activityItem}>
            <View style={styles.activityIconWrap}>
              <Text style={styles.activityEmoji}>{activityTypeIcon(act.type)}</Text>
            </View>
            <View style={styles.activityInfo}>
              <Text style={styles.activityTitle}>{act.title || act.type}</Text>
              <Text style={styles.activityMeta}>
                {act.duration_minutes}min · {act.calories_burned} cal
              </Text>
            </View>
            <View style={styles.activityRight}>
              <Text style={styles.activityTime}>
                {new Date(act.completed_at).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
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
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 28,
  },
  greeting: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 28,
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  dateText: {
    fontFamily: 'DMSans-Regular',
    fontSize: 14,
    color: '#777',
    marginTop: 4,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 8,
  },
  sectionTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 18,
    color: '#F5F5F5',
  },
  seeAllText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#E8553A',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '47%',
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 3,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  statValue: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 28,
    color: '#F5F5F5',
    marginTop: 8,
  },
  statLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  macroRow: {
    flexDirection: 'row',
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    justifyContent: 'space-around',
  },
  macroItem: { alignItems: 'center', gap: 6 },
  macroDot: { width: 8, height: 8, borderRadius: 4 },
  macroLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#888',
  },
  macroValue: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 18,
    color: '#F5F5F5',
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
    fontFamily: 'DMSans-Regular',
    fontSize: 14,
    color: '#666',
    marginTop: 12,
  },
  emptyButton: {
    marginTop: 14,
    backgroundColor: '#E8553A',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  emptyButtonText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 14,
    color: '#fff',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151515',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  activityIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityEmoji: { fontSize: 18 },
  activityInfo: { flex: 1, marginLeft: 12 },
  activityTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#F5F5F5',
  },
  activityMeta: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  activityRight: { alignItems: 'flex-end' },
  activityTime: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#666',
  },
});
