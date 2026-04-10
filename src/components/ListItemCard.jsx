import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { C } from '../constants/theme';
import { Check, Edit, Trash2 } from 'lucide-react-native';
import { formatCurrency } from '../services/currencyService';

export default function ListItemCard({ item, lastPrice, onToggle, onEdit, onRemove }) {
  const isChecked       = Boolean(item.checked);
  const hasCurrentPrice = Boolean(item.price && item.price > 0);
  const showLastPrice   = Boolean(!hasCurrentPrice && lastPrice);

  return (
    <View style={[styles.card, isChecked && styles.cardChecked]}>
      <TouchableOpacity
        style={[styles.checkbox, isChecked && styles.checkboxChecked]}
        onPress={() => onToggle(item.id, item.checked)}
      >
        {isChecked && <Check size={16} color="#fff" strokeWidth={3} />}
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.name, isChecked && styles.nameChecked]}>
          {item.product_name}
        </Text>
        <Text style={styles.quantity}>
          {item.quantity} {item.product_unit}
          {item.store_name ? ` • ${item.store_name}` : ''}
        </Text>
        {hasCurrentPrice && (
          <Text style={styles.price}>
            {formatCurrency(item.price, item.currency)}
          </Text>
        )}
        {showLastPrice && (
          <Text style={styles.lastPrice}>
            Últ. precio: {formatCurrency(lastPrice.price, lastPrice.currency)}
          </Text>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(item)}>
          <Edit size={18} color={C.text3} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onRemove(item.id)}>
          <Trash2 size={18} color={C.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  cardChecked: {
    opacity: 0.6,
    backgroundColor: C.bg,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: C.border,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: C.success,
    borderColor: C.success,
  },
  content: {
    flex: 1,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  nameChecked: {
    textDecorationLine: 'line-through',
    color: C.text3,
  },
  quantity: {
    color: C.text3,
    fontSize: 13,
  },
  price: {
    color: C.accent,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 3,
  },
  lastPrice: {
    color: C.warning,
    fontSize: 12,
    marginTop: 3,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 6,
  }
});
