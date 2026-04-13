import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { ShoppingCart, History, BookOpen, Store, Settings } from 'lucide-react-native';
import { C, Shadow } from '../../src/constants/theme';

function TabIcon({ Icon, color, focused }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapFocused]}>
      <Icon size={20} color={color} strokeWidth={focused ? 2.2 : 1.8} />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: true,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.text3,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: 'Lista',
          tabBarIcon: ({ color, focused }) => <TabIcon Icon={ShoppingCart} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          tabBarLabel: 'Historial',
          tabBarIcon: ({ color, focused }) => <TabIcon Icon={History} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="catalog"
        options={{
          tabBarLabel: 'Catálogo',
          tabBarIcon: ({ color, focused }) => <TabIcon Icon={BookOpen} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="stores"
        options={{
          tabBarLabel: 'Tiendas',
          tabBarIcon: ({ color, focused }) => <TabIcon Icon={Store} color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarLabel: 'Ajustes',
          tabBarIcon: ({ color, focused }) => <TabIcon Icon={Settings} color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 20 : 12,
    left: 12,
    right: 12,
    height: 66,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: C.border,
    ...Shadow.lg,
  },
  tabItem: {
    paddingVertical: 0,
    paddingTop: 8,
    paddingBottom: 6,
    gap: 2,
  },
  iconWrap: {
    width: 38,
    height: 30,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapFocused: {
    backgroundColor: C.accentMuted,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: -2,
  },
});
