import { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { C } from '../constants/theme';
import { Check, Edit2, Trash2, MapPin } from 'lucide-react-native';
import { formatCurrency } from '../services/currencyService';

function ListItemCard({ item, lastPrice, onCheck, onUncheck, onEdit, onRemove }) {
  const isChecked       = Boolean(item.checked);
  const hasCurrentPrice = Boolean(item.price && item.price > 0);
  const showLastPrice   = Boolean(!hasCurrentPrice && lastPrice);

  const handleCheckboxPress = () => {
    if (isChecked) {
      onUncheck(item.id);
    } else {
      onCheck(item);
    }
  };

  return (
    <View style={[styles.card, isChecked && styles.cardChecked]}>
      <TouchableOpacity
        style={[styles.checkbox, isChecked && styles.checkboxChecked]}
        onPress={handleCheckboxPress}
        activeOpacity={0.7}
      >
        {isChecked && <Check size={14} color="#fff" strokeWidth={3} />}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.name, isChecked && styles.nameChecked]} numberOfLines={1}>
          {item.product_name}
        </Text>
        <Text style={styles.quantity}>
          {item.quantity} {item.product_unit}
        </Text>
        {item.store_name && (
          <View style={styles.storeRow}>
            <MapPin size={10} color={C.text3} />
            <Text style={styles.storeName}>{item.store_name}</Text>
          </View>
        )}
      </View>

      <View style={styles.right}>
        {hasCurrentPrice && (
          <View style={[styles.priceBadge, isChecked && styles.priceBadgeChecked]}>
            <Text style={[styles.priceText, isChecked && styles.priceTextChecked]}>
              {formatCurrency(item.price, item.currency)}
            </Text>
          </View>
        )}
        {showLastPrice && (
          <Text style={styles.lastPrice}>
            ref. {formatCurrency(lastPrice.price, lastPrice.currency)}
          </Text>
        )}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(item)}>
            <Edit2 size={16} color={C.text3} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => onRemove(item.id)}>
            <Trash2 size={16} color={C.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default memo(ListItemCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardChecked: {
    backgroundColor: C.surface2,
    borderColor: 'transparent',
    opacity: 0.75,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: C.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  checkboxChecked: {
    backgroundColor: C.success,
    borderColor: C.success,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  nameChecked: {
    textDecorationLine: 'line-through',
    color: C.text3,
  },
  quantity: {
    color: C.text3,
    fontSize: 12,
    marginTop: 1,
  },
  storeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 3,
  },
  storeName: {
    color: C.text3,
    fontSize: 11,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  priceBadge: {
    backgroundColor: C.accentMuted,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: C.accentStrong,
  },
  priceBadgeChecked: {
    backgroundColor: C.successMuted,
    borderColor: C.success,
  },
  priceText: {
    color: C.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  priceTextChecked: {
    color: C.success,
  },
  lastPrice: {
    color: C.warning,
    fontSize: 11,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 2,
    marginTop: 2,
  },
  actionBtn: {
    padding: 5,
  },
});
