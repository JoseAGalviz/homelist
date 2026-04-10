import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { ShoppingCart, History, Settings, Book, Store } from 'lucide-react-native';
import { C, Shadow } from '../../src/constants/theme';

function TabIcon({ Icon, focused }) {
  return (
    <View
      style={[
        styles.iconWrap,
        focused && { backgroundColor: C.accentMuted },
      ]}
    >
      <Icon
        size={22}
        color={focused ? C.accent : C.text3}
        strokeWidth={focused ? 2.2 : 1.8}
      />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={ShoppingCart} focused={focused} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={History} focused={focused} /> }}
      />
      <Tabs.Screen
        name="catalog"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={Book} focused={focused} /> }}
      />
      <Tabs.Screen
        name="stores"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={Store} focused={focused} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ tabBarIcon: ({ focused }) => <TabIcon Icon={Settings} focused={focused} /> }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 20,
    right: 20,
    height: 64,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: C.border,
    ...Shadow.lg,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
