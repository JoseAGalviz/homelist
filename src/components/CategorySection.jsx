import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Sparkles, ShoppingBasket, Beef, Leaf, Box } from 'lucide-react-native';
import { C, CatColor } from '../constants/theme';

const ICON_MAP = {
  sparkles:          Sparkles,
  'shopping-basket': ShoppingBasket,
  beef:              Beef,
  leaf:              Leaf,
  box:               Box,
};

function CategorySection({ title, icon, count, children }) {
  const Icon  = ICON_MAP[icon] ?? Box;
  const color = CatColor[title] ?? CatColor.default;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: `${color}25` }]}>
          <Icon size={13} color={color} />
        </View>
        <Text style={styles.title}>{title}</Text>
        {count != null && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{count}</Text>
          </View>
        )}
      </View>
      <View>{children}</View>
    </View>
  );
}

export default memo(CategorySection);

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
    paddingTop: 20,
    paddingBottom: 8,
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    color: C.text2,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  countBadge: {
    backgroundColor: C.surface3,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  countText: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '600',
  },
});
