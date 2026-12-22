import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { DrawerContentScrollView, DrawerContentComponentProps } from '@react-navigation/drawer';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';
import { Hop as Home, Activity, UtensilsCrossed, Dumbbell, User, Target, Settings, LogOut, ChevronRight } from 'lucide-react-native';

const menuItems = [
  { label: 'Dashboard', icon: Home, route: '/(drawer)/(tabs)' },
  { label: 'Activities', icon: Activity, route: '/(drawer)/(tabs)/activities' },
  { label: 'Nutrition', icon: UtensilsCrossed, route: '/(drawer)/(tabs)/nutrition' },
  { label: 'Workouts', icon: Dumbbell, route: '/(drawer)/(tabs)/workouts' },
  { label: 'Goals', icon: Target, route: '/(drawer)/(tabs)/goals' },
  { label: 'Profile', icon: User, route: '/(drawer)/(tabs)/profile' },
  { label: 'Settings', icon: Settings, route: '/(drawer)/(tabs)/settings' },
];

export default function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleNavigate = (route: string) => {
    router.push(route as any);
    props.navigation.closeDrawer();
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView {...props} scrollEnabled={false}>
        <View style={styles.header}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {user?.email?.[0]?.toUpperCase() || 'U'}
            </Text>
          </View>
          <Text style={styles.userName} numberOfLines={1}>
            {user?.email || 'User'}
          </Text>
          <Text style={styles.userSub}>Keep moving forward</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.menuSection}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.label}
                style={styles.menuItem}
                onPress={() => handleNavigate(item.route)}
                activeOpacity={0.7}
              >
                <View style={styles.menuItemLeft}>
                  <Icon size={20} color="#E8553A" strokeWidth={2} />
                  <Text style={styles.menuItemText}>{item.label}</Text>
                </View>
                <ChevronRight size={16} color="#555" strokeWidth={2} />
              </TouchableOpacity>
            );
          })}
        </View>
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.logoutButton} onPress={signOut} activeOpacity={0.7}>
          <LogOut size={20} color="#E8553A" strokeWidth={2} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E8553A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 24,
    color: '#fff',
  },
  userName: {
    fontFamily: 'SpaceGrotesk-Bold',
    fontSize: 18,
    color: '#F5F5F5',
  },
  userSub: {
    fontFamily: 'DMSans-Regular',
    fontSize: 13,
    color: '#777',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#222',
    marginHorizontal: 24,
  },
  menuSection: {
    paddingTop: 12,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuItemText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#CCC',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    marginTop: 12,
  },
  logoutText: {
    fontFamily: 'DMSans-Medium',
    fontSize: 15,
    color: '#E8553A',
  },
});
