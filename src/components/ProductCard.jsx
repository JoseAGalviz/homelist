import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ShoppingCart, Package, AlertCircle, ChevronRight } from 'lucide-react-native';
import { C, Shadow } from '../constants/theme';

const StockBar = ({ current, min }) => {
  const ratio = min > 0 ? Math.min(current / min, 2) : 1;
  const color =
    ratio <= 1   ? C.danger :
    ratio < 1.5  ? C.warning :
                   C.success;
  const pct = `${Math.min(ratio * 50, 100)}%`;

  return (
    <View className="h-1 rounded-full bg-dark-border overflow-hidden my-1">
      <View style={{ width: pct, backgroundColor: color, height: '100%', borderRadius: 4 }} />
    </View>
  );
};

function ProductCard({ product, onPress, onQuickBuy }) {
  const isLow = product.current_stock <= product.min_stock;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isLow && styles.cardLow,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Ícono estado */}
      <View className="w-8 items-center">
        {isLow
          ? <AlertCircle size={18} color={C.danger} />
          : <Package size={18} color={C.text3} />
        }
      </View>

      {/* Contenido */}
      <View className="flex-1 mx-2">
        <View className="flex-row items-center gap-2 mb-0.5">
          <Text
            className="text-label-primary text-[15px] font-medium flex-1"
            numberOfLines={1}
          >
            {product.name}
          </Text>
          {isLow && (
            <View className="bg-danger-muted rounded-full px-2 py-0.5">
              <Text className="text-danger text-[11px] font-semibold">Bajo</Text>
            </View>
          )}
        </View>

        <StockBar current={product.current_stock} min={product.min_stock} />

        <Text className="text-label-tertiary text-xs">
          {product.current_stock} / {product.min_stock} {product.unit}
        </Text>
      </View>

      {/* Acciones */}
      <View className="items-center gap-1">
        <TouchableOpacity
          className="w-8 h-8 rounded-xl bg-accent-muted justify-center items-center"
          onPress={() => onQuickBuy?.(product)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ShoppingCart size={15} color={C.accent} />
        </TouchableOpacity>
        <ChevronRight size={13} color={C.text3} />
      </View>
    </TouchableOpacity>
  );
}

export default memo(ProductCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    ...Shadow.sm,
  },
  cardLow: {
    backgroundColor: 'rgba(255,69,58,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,69,58,0.22)',
  },
});
