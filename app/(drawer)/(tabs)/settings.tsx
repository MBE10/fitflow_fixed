import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { Settings, Bell, Shield, Palette, Circle as HelpCircle, Info, ChevronRight } from 'lucide-react-native';

const settingsItems = [
  { icon: Bell, label: 'Notifications', desc: 'Reminders and alerts' },
  { icon: Shield, label: 'Privacy', desc: 'Data and permissions' },
  { icon: Palette, label: 'Appearance', desc: 'Theme and display' },
  { icon: HelpCircle, label: 'Help & Support', desc: 'FAQ and contact' },
  { icon: Info, label: 'About', desc: 'Version and info' },
];

export default function SettingsScreen() {
  const { signOut } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Settings</Text>
      </View>

      <View style={styles.section}>
        {settingsItems.map((item) => {
          const Icon = item.icon;
          return (
            <TouchableOpacity key={item.label} style={styles.settingItem} activeOpacity={0.7}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIconWrap}>
                  <Icon size={20} color="#E8553A" strokeWidth={2} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  <Text style={styles.settingDesc}>{item.desc}</Text>
                </View>
              </View>
              <ChevronRight size={18} color="#444" strokeWidth={2} />
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.versionWrap}>
        <Text style={styles.versionText}>FitFlow v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  content: { paddingHorizontal: 20, paddingTop: 56 },
  header: { marginBottom: 24 },
  pageTitle: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 28,
    color: '#F5F5F5',
    letterSpacing: -0.5,
  },
  section: {
    backgroundColor: '#151515',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E1E1E',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#F5F5F5',
  },
  settingDesc: {
    fontFamily: 'DMSans-Regular',
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  versionWrap: {
    alignItems: 'center',
    marginTop: 32,
  },
  versionText: {
    fontFamily: 'DMSans-Regular',
    fontSize: 13,
    color: '#444',
  },
});
