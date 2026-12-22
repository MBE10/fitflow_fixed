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
import { Plus, Target, X, Check } from 'lucide-react-native';

const GOAL_TYPES = [
  { value: 'steps', label: 'Steps', unit: 'steps', emoji: '🚶' },
  { value: 'calories_burned', label: 'Calories Burned', unit: 'cal', emoji: '🔥' },
  { value: 'calories_consumed', label: 'Calories Eaten', unit: 'cal', emoji: '🍽️' },
  { value: 'distance', label: 'Distance', unit: 'km', emoji: '📏' },
  { value: 'workouts', label: 'Workouts', unit: 'sessions', emoji: '🏋️' },
  { value: 'protein', label: 'Protein', unit: 'g', emoji: '🥩' },
];

const PERIODS = ['daily', 'weekly', 'monthly'];

type Goal = {
  id: string;
  type: string;
  title: string;
  target_value: number;
  current_value: number;
  unit: string;
  period: string;
  is_active: boolean;
};

export default function GoalsScreen() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [formType, setFormType] = useState('steps');
  const [formTitle, setFormTitle] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formPeriod, setFormPeriod] = useState('daily');
  const [saving, setSaving] = useState(false);

  const fetchGoals = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setGoals(data as Goal[]);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, [fetchGoals])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchGoals();
    setRefreshing(false);
  };

  const resetForm = () => {
    setFormType('steps');
    setFormTitle('');
    setFormTarget('');
    setFormPeriod('daily');
  };

  const handleSave = async () => {
    if (!user || !formTarget) return;
    setSaving(true);
    const typeObj = GOAL_TYPES.find((t) => t.value === formType);
    await supabase.from('goals').insert({
      user_id: user.id,
      type: formType,
      title: formTitle || typeObj?.label || formType,
      target_value: parseFloat(formTarget) || 0,
      current_value: 0,
      unit: typeObj?.unit || '',
      period: formPeriod,
    });
    resetForm();
    setShowModal(false);
    setSaving(false);
    fetchGoals();
  };

  const toggleGoal = async (goal: Goal) => {
    await supabase
      .from('goals')
      .update({ is_active: !goal.is_active })
      .eq('id', goal.id);
    fetchGoals();
  };

  const updateProgress = async (goal: Goal, val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) return;
    await supabase
      .from('goals')
      .update({ current_value: num })
      .eq('id', goal.id);
    fetchGoals();
  };

  const goalEmoji = (type: string) => {
    const found = GOAL_TYPES.find((t) => t.value === type);
    return found?.emoji || '🎯';
  };

  const progressPct = (goal: Goal) => {
    if (goal.target_value === 0) return 0;
    return Math.min((goal.current_value / goal.target_value) * 100, 100);
  };

  const activeGoals = goals.filter((g) => g.is_active);
  const completedGoals = goals.filter((g) => !g.is_active);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Goals</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setShowModal(true)} activeOpacity={0.7}>
          <Plus size={20} color="#fff" strokeWidth={2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#E8553A" />}
      >
        {activeGoals.length === 0 && completedGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <Target size={32} color="#444" strokeWidth={1.5} />
            <Text style={styles.emptyText}>No goals set</Text>
            <Text style={styles.emptySub}>Set a goal to stay motivated</Text>
          </View>
        ) : (
          <>
            {activeGoals.length > 0 && (
              <Text style={styles.sectionLabel}>Active Goals</Text>
            )}
            {activeGoals.map((goal) => {
              const pct = progressPct(goal);
              const isComplete = pct >= 100;
              return (
                <View key={goal.id} style={styles.goalCard}>
                  <View style={styles.goalTop}>
                    <View style={styles.goalLeft}>
                      <Text style={styles.goalEmoji}>{goalEmoji(goal.type)}</Text>
                      <View>
                        <Text style={styles.goalTitle}>{goal.title}</Text>
                        <Text style={styles.goalPeriod}>
                          {goal.period.charAt(0).toUpperCase() + goal.period.slice(1)} · {goal.unit}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => toggleGoal(goal)} style={styles.checkButton}>
                      <Check
                        size={18}
                        color={isComplete ? '#4CAF50' : '#444'}
                        strokeWidth={2}
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: isComplete ? '#4CAF50' : '#E8553A' }]} />
                  </View>

                  <View style={styles.progressRow}>
                    <Text style={styles.progressValue}>{goal.current_value} / {goal.target_value}</Text>
                    <Text style={styles.progressPct}>{pct.toFixed(0)}%</Text>
                  </View>

                  <View style={styles.updateRow}>
                    <TextInput
                      style={styles.updateInput}
                      placeholder="Update progress"
                      placeholderTextColor="#555"
                      keyboardType="numeric"
                      onSubmitEditing={(e) => updateProgress(goal, e.nativeEvent.text)}
                    />
                  </View>
                </View>
              );
            })}

            {completedGoals.length > 0 && (
              <Text style={[styles.sectionLabel, { marginTop: 20 }]}>Completed</Text>
            )}
            {completedGoals.map((goal) => (
              <View key={goal.id} style={[styles.goalCard, { opacity: 0.6 }]}>
                <View style={styles.goalTop}>
                  <View style={styles.goalLeft}>
                    <Text style={styles.goalEmoji}>{goalEmoji(goal.type)}</Text>
                    <View>
                      <Text style={[styles.goalTitle, { textDecorationLine: 'line-through' }]}>{goal.title}</Text>
                      <Text style={styles.goalPeriod}>{goal.period}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => toggleGoal(goal)}>
                    <Text style={styles.reactivateText}>Reactivate</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Goal</Text>
              <TouchableOpacity onPress={() => { setShowModal(false); resetForm(); }}>
                <X size={24} color="#888" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.formLabel}>Goal Type</Text>
              <View style={styles.typeGrid}>
                {GOAL_TYPES.map((t) => (
                  <TouchableOpacity
                    key={t.value}
                    style={[styles.typeChip, formType === t.value && styles.typeChipActive]}
                    onPress={() => setFormType(t.value)}
                  >
                    <Text style={styles.typeEmoji}>{t.emoji}</Text>
                    <Text style={[styles.typeLabel, formType === t.value && styles.typeLabelActive]}>
                      {t.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Title (optional)</Text>
              <TextInput
                style={styles.formInput}
                placeholder="e.g. Walk 10K steps daily"
                placeholderTextColor="#666"
                value={formTitle}
                onChangeText={setFormTitle}
              />

              <Text style={styles.formLabel}>Target Value</Text>
              <TextInput
                style={styles.formInput}
                placeholder="10000"
                placeholderTextColor="#666"
                value={formTarget}
                onChangeText={setFormTarget}
                keyboardType="numeric"
              />

              <Text style={styles.formLabel}>Period</Text>
              <View style={styles.periodRow}>
                {PERIODS.map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.periodChip, formPeriod === p && styles.periodChipActive]}
                    onPress={() => setFormPeriod(p)}
                  >
                    <Text style={[styles.periodText, formPeriod === p && styles.periodTextActive]}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Create Goal'}</Text>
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
  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingBottom: 24 },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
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
  sectionLabel: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 16,
    color: '#AAA',
    marginBottom: 12,
  },
  goalCard: {
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  goalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  goalEmoji: { fontSize: 24 },
  goalTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#F5F5F5',
  },
  goalPeriod: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  checkButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressTrack: {
    height: 6,
    backgroundColor: '#1E1E1E',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressValue: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
  },
  progressPct: {
    fontFamily: 'DMSans-Medium',
    fontSize: 12,
    color: '#E8553A',
  },
  updateRow: { marginTop: 8 },
  updateInput: {
    fontFamily: 'DMSans-Regular',
    fontSize: 13,
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    padding: 10,
    color: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  reactivateText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#E8553A',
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
  periodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  periodChip: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  periodChipActive: {
    backgroundColor: '#E8553A22',
    borderColor: '#E8553A',
  },
  periodText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#888',
  },
  periodTextActive: { color: '#E8553A' },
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