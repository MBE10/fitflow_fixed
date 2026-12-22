import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Search, X } from 'lucide-react-native';

const MEAL_TYPES = [
  { value: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { value: 'lunch', label: 'Lunch', emoji: '☀️' },
  { value: 'dinner', label: 'Dinner', emoji: '🌙' },
  { value: 'snack', label: 'Snack', emoji: '🍎' },
];

type Meal = {
  id: string;
  name: string;
  meal_type: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fats_g: number;
  notes: string;
  logged_at: string;
};

export default function NutritionScreen() {
  const { user } = useAuth();
  const [meals, setMeals] = useState<Meal[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filterMeal, setFilterMeal] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formMealType, setFormMealType] = useState('lunch');
  const [formCalories, setFormCalories] = useState('');
  const [formProtein, setFormProtein] = useState('');
  const [formCarbs, setFormCarbs] = useState('');
  const [formFats, setFormFats] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchMeals = useCallback(async () => {
    if (!user) return;
    let query = supabase
      .from('meals')
      .select('*')
      .eq('user_id', user.id)
      .order('logged_at', { ascending: false })
      .limit(50);

    if (filterMeal) query = query.eq('meal_type', filterMeal);

    const { data } = await query;
    if (data) setMeals(data as Meal[]);
  }, [user, filterMeal]);

  useFocusEffect(
    useCallback(() => {
      fetchMeals();
    }, [fetchMeals])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMeals();
    setRefreshing(false);
  };

  const resetForm = () => {
    setFormName('');
    setFormMealType('lunch');
    setFormCalories('');
    setFormProtein('');
    setFormCarbs('');
    setFormFats('');
    setFormNotes('');
  };

  const handleSave = async () => {
    if (!user || !formName || !formCalories) return;
    setSaving(true);
    await supabase.from('meals').insert({
      user_id: user.id,
      name: formName,
      meal_type: formMealType,
      calories: parseInt(formCalories) || 0,
      protein_g: parseFloat(formProtein) || 0,
      carbs_g: parseFloat(formCarbs) || 0,
      fats_g: parseFloat(formFats) || 0,
      notes: formNotes,
    });
    resetForm();
    setShowModal(false);
    setSaving(false);
    fetchMeals();
  };

  const filtered = meals.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.meal_type.toLowerCase().includes(search.toLowerCase())
  );

  const mealEmoji = (type: string) => {
    const found = MEAL_TYPES.find((t) => t.value === type);
    return found?.emoji || '🍽️';
  };

  const totalCalories = filtered.reduce((s, m) => s + m.calories, 0);
  const totalProtein = filtered.reduce((s, m) => s + (m.protein_g || 0), 0);
  const totalCarbs = filtered.reduce((s, m) => s + (m.carbs_g || 0), 0);
  const totalFats = filtered.reduce((s, m) => s + (m.fats_g || 0), 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Nutrition</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowModal(true)} activeOpacity={0.7}>
          <Plus size={20} color="#fff" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchWrap}>
          <Search size={18} color="#666" strokeWidth={2} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search meals..."
            placeholderTextColor="#666"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterRow}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[styles.filterChip, !filterMeal && styles.filterChipActive]}
          onPress={() => setFilterMeal(null)}
        >
          <Text style={[styles.filterText, !filterMeal && styles.filterTextActive]}>All</Text>
        </TouchableOpacity>
        {MEAL_TYPES.map((t) => (
          <TouchableOpacity
            key={t.value}
            style={[styles.filterChip, filterMeal === t.value && styles.filterChipActive]}
            onPress={() => setFilterMeal(filterMeal === t.value ? null : t.value)}
          >
            <Text style={styles.filterEmoji}>{t.emoji}</Text>
            <Text style={[styles.filterText, filterMeal === t.value && styles.filterTextActive]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.summaryRow}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{totalCalories}</Text>
          <Text style={styles.summaryLabel}>Calories</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{totalProtein.toFixed(0)}g</Text>
          <Text style={styles.summaryLabel}>Protein</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{totalCarbs.toFixed(0)}g</Text>
          <Text style={styles.summaryLabel}>Carbs</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{totalFats.toFixed(0)}g</Text>
          <Text style={styles.summaryLabel}>Fats</Text>
        </View>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8553A" />}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🍽️</Text>
            <Text style={styles.emptyText}>No meals logged</Text>
            <Text style={styles.emptySub}>Track what you eat to stay on top</Text>
          </View>
        ) : (
          filtered.map((meal) => (
            <View key={meal.id} style={styles.mealCard}>
              <View style={styles.mealLeft}>
                <View style={styles.mealEmojiWrap}>
                  <Text style={styles.mealEmojiChar}>{mealEmoji(meal.meal_type)}</Text>
                </View>
                <View style={styles.mealInfo}>
                  <Text style={styles.mealName}>{meal.name}</Text>
                  <Text style={styles.mealMeta}>
                    {meal.meal_type.charAt(0).toUpperCase() + meal.meal_type.slice(1)} · {meal.calories} cal
                  </Text>
                  <View style={styles.macroRow}>
                    <Text style={styles.macroTag}>P: {meal.protein_g}g</Text>
                    <Text style={styles.macroTag}>C: {meal.carbs_g}g</Text>
                    <Text style={styles.macroTag}>F: {meal.fats_g}g</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.mealDate}>
                {new Date(meal.logged_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Log Meal</Text>
              <TouchableOpacity onPress={() => { setShowModal(false); resetForm(); }}>
                <X size={24} color="#888" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.formLabel}>Meal Type</Text>
              <View style={styles.typeGrid}>
                {MEAL_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t.value}
                    style={[styles.typeChip, formMealType === t.value && styles.typeChipActive]}
                    onPress={() => setFormMealType(t.value)}
                  >
                    <Text style={styles.typeEmoji}>{t.emoji}</Text>
                    <Text style={[styles.typeLabel, formMealType === t.value && styles.typeLabelActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Meal Name</Text>
              <TextInput
                style={styles.formInput}
                placeholder="e.g. Grilled chicken salad"
                placeholderTextColor="#666"
                value={formName}
                onChangeText={setFormName}
              />

              <Text style={styles.formLabel}>Calories</Text>
              <TextInput
                style={styles.formInput}
                placeholder="450"
                placeholderTextColor="#666"
                value={formCalories}
                onChangeText={setFormCalories}
                keyboardType="numeric"
              />

              <View style={styles.formRow}>
                <View style={styles.formThird}>
                  <Text style={styles.formLabel}>Protein (g)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="30"
                    placeholderTextColor="#666"
                    value={formProtein}
                    onChangeText={setFormProtein}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.formThird}>
                  <Text style={styles.formLabel}>Carbs (g)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="40"
                    placeholderTextColor="#666"
                    value={formCarbs}
                    onChangeText={setFormCarbs}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.formThird}>
                  <Text style={styles.formLabel}>Fats (g)</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="15"
                    placeholderTextColor="#666"
                    value={formFats}
                    onChangeText={setFormFats}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={styles.formLabel}>Notes (optional)</Text>
              <TextInput
                style={[styles.formInput, { height: 70 }]}
                placeholder="Any details..."
                placeholderTextColor="#666"
                value={formNotes}
                onChangeText={setFormNotes}
                multiline
                textAlignVertical="top"
              />

              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Log Meal'}</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 12,
  },
  pageTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 28,
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#E8553A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchRow: { paddingHorizontal: 20, marginBottom: 12 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151515',
    borderRadius: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'DMSans-Regular',
    fontSize: 15,
    color: '#F5F5F5',
    paddingVertical: 12,
  },
  filterRow: { maxHeight: 44, marginBottom: 12 },
  filterContent: { paddingHorizontal: 20, gap: 8 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  filterChipActive: {
    backgroundColor: '#E8553A22',
    borderColor: '#E8553A',
  },
  filterEmoji: { fontSize: 14 },
  filterText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#888',
  },
  filterTextActive: { color: '#E8553A' },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: { alignItems: 'center' },
  summaryValue: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 20,
    color: '#F5F5F5',
  },
  summaryLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: 11,
    color: '#777',
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#2A2A2A',
  },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 16,
    color: '#888',
  },
  emptySub: {
    fontFamily: 'DMSans-Regular',
    fontSize: 13,
    color: '#555',
    marginTop: 4,
  },
  mealCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  mealLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  mealEmojiWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealEmojiChar: { fontSize: 20 },
  mealInfo: { marginLeft: 12, flex: 1 },
  mealName: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#F5F5F5',
  },
  mealMeta: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  macroTag: {
    fontFamily: 'DMSans-Regular',
    fontSize: 11,
    color: '#555',
  },
  mealDate: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#555',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#111',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 22,
    color: '#F5F5F5',
  },
  formLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#AAA',
    marginBottom: 8,
    marginTop: 12,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  typeChipActive: {
    backgroundColor: '#E8553A22',
    borderColor: '#E8553A',
  },
  typeEmoji: { fontSize: 16 },
  typeLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#888',
  },
  typeLabelActive: { color: '#E8553A' },
  formInput: {
    fontFamily: 'DMSans-Regular',
    fontSize: 15,
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    padding: 14,
    color: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  formRow: {
    flexDirection: 'row',
    gap: 8,
  },
  formThird: { flex: 1 },
  saveButton: {
    backgroundColor: '#E8553A',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 32,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 16,
    color: '#fff',
  },
});
