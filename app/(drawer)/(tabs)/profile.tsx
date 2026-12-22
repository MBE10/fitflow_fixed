import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { User, Mail, Ruler, Weight, Calendar, Save, LogOut } from 'lucide-react-native';

type Profile = {
  username: string;
  full_name: string;
  weight_kg: number;
  height_cm: number;
  date_of_birth: string | null;
};

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile>({
    username: '',
    full_name: '',
    weight_kg: 0,
    height_cm: 0,
    date_of_birth: null,
  });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formName, setFormName] = useState('');
  const [formWeight, setFormWeight] = useState('');
  const [formHeight, setFormHeight] = useState('');
  const [formDob, setFormDob] = useState('');

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();
    if (data) {
      setProfile({
        username: data.username || '',
        full_name: data.full_name || '',
        weight_kg: data.weight_kg || 0,
        height_cm: data.height_cm || 0,
        date_of_birth: data.date_of_birth,
      });
      setFormName(data.full_name || '');
      setFormWeight(data.weight_kg ? String(data.weight_kg) : '');
      setFormHeight(data.height_cm ? String(data.height_cm) : '');
      setFormDob(data.date_of_birth || '');
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [fetchProfile])
  );

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    await supabase
      .from('profiles')
      .update({
        full_name: formName,
        weight_kg: parseFloat(formWeight) || 0,
        height_cm: parseFloat(formHeight) || 0,
        date_of_birth: formDob || null,
      })
      .eq('id', user.id);
    setEditing(false);
    setSaving(false);
    fetchProfile();
  };

  const bmi = profile.height_cm > 0
    ? (profile.weight_kg / ((profile.height_cm / 100) ** 2)).toFixed(1)
    : '0';

  const bmiCategory = () => {
    const val = parseFloat(bmi as string);
    if (val < 18.5) return { label: 'Underweight', color: '#3B9AE1' };
    if (val < 25) return { label: 'Normal', color: '#4CAF50' };
    if (val < 30) return { label: 'Overweight', color: '#FF9800' };
    return { label: 'Obese', color: '#E8553A' };
  };

  const cat = bmiCategory();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Profile</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setEditing(!editing)}
          activeOpacity={0.7}
        >
          <Text style={styles.editButtonText}>{editing ? 'Cancel' : 'Edit'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>
            {profile.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
          </Text>
        </View>
        <Text style={styles.username}>{profile.username || 'User'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      {editing ? (
        <View style={styles.formSection}>
          <Text style={styles.formLabel}>Full Name</Text>
          <View style={styles.inputRow}>
            <User size={18} color="#777" strokeWidth={2} />
            <TextInput
              style={styles.formInput}
              placeholder="Your name"
              placeholderTextColor="#666"
              value={formName}
              onChangeText={setFormName}
            />
          </View>

          <Text style={styles.formLabel}>Weight (kg)</Text>
          <View style={styles.inputRow}>
            <Weight size={18} color="#777" strokeWidth={2} />
            <TextInput
              style={styles.formInput}
              placeholder="70"
              placeholderTextColor="#666"
              value={formWeight}
              onChangeText={setFormWeight}
              keyboardType="numeric"
            />
          </View>

          <Text style={styles.formLabel}>Height (cm)</Text>
          <View style={styles.inputRow}>
            <Ruler size={18} color="#777" strokeWidth={2} />
            <TextInput
              style={styles.formInput}
              placeholder="175"
              placeholderTextColor="#666"
              value={formHeight}
              onChangeText={setFormHeight}
              keyboardType="numeric"
            />
          </View>

          <Text style={styles.formLabel}>Date of Birth</Text>
          <View style={styles.inputRow}>
            <Calendar size={18} color="#777" strokeWidth={2} />
            <TextInput
              style={styles.formInput}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#666"
              value={formDob}
              onChangeText={setFormDob}
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            <Save size={18} color="#fff" strokeWidth={2} />
            <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save Changes'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <User size={18} color="#E8553A" strokeWidth={2} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Full Name</Text>
                <Text style={styles.infoValue}>{profile.full_name || 'Not set'}</Text>
              </View>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Weight size={18} color="#E8553A" strokeWidth={2} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Weight</Text>
                <Text style={styles.infoValue}>{profile.weight_kg ? `${profile.weight_kg} kg` : 'Not set'}</Text>
              </View>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Ruler size={18} color="#E8553A" strokeWidth={2} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Height</Text>
                <Text style={styles.infoValue}>{profile.height_cm ? `${profile.height_cm} cm` : 'Not set'}</Text>
              </View>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <Calendar size={18} color="#E8553A" strokeWidth={2} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Date of Birth</Text>
                <Text style={styles.infoValue}>{profile.date_of_birth || 'Not set'}</Text>
              </View>
            </View>
          </View>

          {profile.weight_kg > 0 && profile.height_cm > 0 && (
            <View style={styles.bmiCard}>
              <Text style={styles.bmiLabel}>BMI</Text>
              <Text style={styles.bmiValue}>{bmi}</Text>
              <View style={[styles.bmiBadge, { backgroundColor: cat.color + '22' }]}>
                <Text style={[styles.bmiCategory, { color: cat.color }]}>{cat.label}</Text>
              </View>
            </View>
          )}
        </View>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={signOut} activeOpacity={0.7}>
        <LogOut size={20} color="#E8553A" strokeWidth={2} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 32 }} />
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
    marginBottom: 24,
  },
  pageTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 28,
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  editButtonText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 14,
    color: '#E8553A',
  },
  avatarSection: { alignItems: 'center', marginBottom: 28 },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#E8553A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 32,
    color: '#fff',
  },
  username: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 22,
    color: '#F5F5F5',
  },
  email: {
    fontFamily: 'DMSans-Regular',
    fontSize: 14,
    color: '#777',
    marginTop: 2,
  },
  formSection: { marginBottom: 24 },
  formLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
    color: '#AAA',
    marginBottom: 8,
    marginTop: 14,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    borderRadius: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    gap: 10,
  },
  formInput: {
    flex: 1,
    fontFamily: 'DMSans-Regular',
    fontSize: 15,
    color: '#F5F5F5',
    paddingVertical: 14,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8553A',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    gap: 8,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 16,
    color: '#fff',
  },
  infoSection: { marginBottom: 24 },
  infoCard: {
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E1E1E',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
  },
  infoContent: { flex: 1 },
  infoLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
  },
  infoValue: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#F5F5F5',
    marginTop: 2,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#1E1E1E',
    marginLeft: 32,
  },
  bmiCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151515',
    borderRadius: 14,
    padding: 18,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    gap: 12,
  },
  bmiLabel: {
    fontFamily: 'DMSans-Regular',
    fontSize: 14,
    color: '#777',
  },
  bmiValue: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 24,
    color: '#F5F5F5',
  },
  bmiBadge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginLeft: 'auto',
  },
  bmiCategory: {
    fontFamily: 'DMSans-Medium',
    fontSize: 13,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#2A2A2A',
    marginTop: 8,
  },
  logoutText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#E8553A',
  },
});
