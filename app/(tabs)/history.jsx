import { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { History as HistoryIcon, ChevronDown, ChevronUp, ShoppingCart } from 'lucide-react-native';
import { useShoppingLists } from '../../src/hooks/useShoppingLists';
import { getListItems } from '../../src/db/database';
import { formatCurrency } from '../../src/services/currencyService';
import { C } from '../../src/constants/theme';

// ─── Card expandible para cada lista del historial ────────────────────────────
function HistoryCard({ list }) {
  const [expanded, setExpanded] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const toggle = useCallback(async () => {
    if (!expanded && !loaded) {
      setLoading(true);
      try {
        const data = await getListItems(list.id);
        setItems(data);
        setLoaded(true);
      } finally {
        setLoading(false);
      }
    }
    setExpanded(v => !v);
  }, [expanded, loaded, list.id]);

  // Calcular totales por moneda
  const totals = {};
  for (const item of items) {
    if (item.price > 0) {
      const key = item.currency ?? 'USD';
      totals[key] = (totals[key] ?? 0) + item.price * item.quantity;
    }
  }
  const hasTotals = Object.keys(totals).length > 0;
  const checkedCount = items.filter(i => i.checked).length;

  return (
    <View style={styles.historyCard}>
      {/* Cabecera */}
      <TouchableOpacity style={styles.cardHeader} onPress={toggle} activeOpacity={0.7}>
        <View style={{ flex: 1 }}>
          <Text style={styles.listName}>{list.name}</Text>
          <Text style={styles.dateLabel}>
            {new Date(list.completed_at).toLocaleDateString('es-ES', {
              day: '2-digit', month: 'long', year: 'numeric'
            })}
          </Text>
          {loaded && items.length > 0 && (
            <Text style={styles.itemCount}>
              {checkedCount}/{items.length} artículos marcados
            </Text>
          )}
        </View>
        <View style={styles.cardRight}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>Hecha</Text>
          </View>
          {loading
            ? <ActivityIndicator size="small" color={C.accent} style={{ marginTop: 6 }} />
            : expanded
              ? <ChevronUp size={18} color={C.text3} style={{ marginTop: 6 }} />
              : <ChevronDown size={18} color={C.text3} style={{ marginTop: 6 }} />
          }
        </View>
      </TouchableOpacity>

      {/* Detalle expandible */}
      {expanded && loaded && (
        <View style={styles.expandedBody}>
          {items.length === 0 ? (
            <Text style={styles.emptyItems}>Sin artículos registrados.</Text>
          ) : (
            <>
              {items.map(item => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={[styles.dot, { backgroundColor: item.checked ? C.success : C.border }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
                      {item.product_name}
                    </Text>
                    <Text style={styles.itemQty}>
                      {item.quantity} {item.product_unit}
                    </Text>
                  </View>
                  {item.price > 0 && (
                    <Text style={styles.itemPrice}>
                      {formatCurrency(item.price, item.currency)}
                    </Text>
                  )}
                </View>
              ))}

              {hasTotals && (
                <View style={styles.totalsRow}>
                  <ShoppingCart size={14} color={C.accent} />
                  <Text style={styles.totalsLabel}>Total gastado:</Text>
                  <View style={styles.totalsAmounts}>
                    {Object.entries(totals).map(([cur, amt]) => (
                      <Text key={cur} style={styles.totalAmount}>
                        {formatCurrency(amt, cur)}
                      </Text>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Pantalla principal ───────────────────────────────────────────────────────
export default function HistoryScreen() {
  const { history, refreshingHistory, refreshHistory } = useShoppingLists();

  return (
    <SafeAreaView className="flex-1 bg-dark-bg" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshingHistory} onRefresh={refreshHistory} tintColor={C.accent} />
        }
      >
        <View className="px-4 mb-5">
          <Text className="text-label-tertiary text-sm mb-0.5">Registro</Text>
          <Text className="text-white font-bold" style={{ fontSize: 34, letterSpacing: 0.3 }}>
            Historial
          </Text>
        </View>

        {history.length === 0 ? (
          <View className="items-center mt-10 px-8">
            <View className="w-20 h-20 rounded-3xl justify-center items-center mb-4"
              style={{ backgroundColor: C.surface }}>
              <HistoryIcon size={36} color={C.text3} />
            </View>
            <Text className="text-white text-xl font-bold mb-2">Historial vacío</Text>
            <Text className="text-label-tertiary text-center text-[15px] leading-6">
              Aún no has completado ninguna lista de compras.
            </Text>
          </View>
        ) : (
          <View className="px-4">
            {history.map((list) => (
              <HistoryCard key={list.id} list={list} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  historyCard: {
    backgroundColor: C.surface,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
  },
  cardRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  listName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateLabel: {
    color: C.text3,
    fontSize: 13,
  },
  itemCount: {
    color: C.text3,
    fontSize: 12,
    marginTop: 4,
  },
  statusBadge: {
    backgroundColor: C.successMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: C.success,
    fontSize: 12,
    fontWeight: '700',
  },
  expandedBody: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 12,
    gap: 6,
  },
  emptyItems: {
    color: C.text3,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  itemName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: C.text3,
  },
  itemQty: {
    color: C.text3,
    fontSize: 12,
  },
  itemPrice: {
    color: C.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  totalsLabel: {
    color: C.text2,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  totalsAmounts: {
    alignItems: 'flex-end',
    gap: 2,
  },
  totalAmount: {
    color: C.accent,
    fontSize: 14,
    fontWeight: '700',
  },
});
