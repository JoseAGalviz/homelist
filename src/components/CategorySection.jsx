import React, { memo } from 'react';
import { View, Text } from 'react-native';
import { Sparkles, ShoppingBasket, Beef, Leaf, Box } from 'lucide-react-native';
import { CatColor } from '../constants/theme';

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
    <View style={{ marginBottom: 16 }}>
      <View className="flex-row items-center gap-2 px-4 pt-5 pb-2 flex-1">
        <View
          className="w-6 h-6 rounded-lg justify-center items-center"
          style={{ backgroundColor: `${color}25` }}
        >
          <Icon size={13} color={color} />
        </View>
        <Text className="text-label-secondary text-xs font-semibold tracking-widest uppercase flex-1">
          {title}
        </Text>
        {count != null && (
          <View className="bg-dark-surface3 rounded-full px-2 py-0.5">
            <Text className="text-label-tertiary text-[11px] font-semibold">{count}</Text>
          </View>
        )}
      </View>
      <View>
        {children}
      </View>
    </View>
  );
}

export default memo(CategorySection);
