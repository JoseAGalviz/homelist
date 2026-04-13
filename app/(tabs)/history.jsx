import { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { History as HistoryIcon, ChevronDown, ChevronUp, ShoppingBag, Check } from 'lucide-react-native';
import { useShoppingLists } from '../../src/hooks/useShoppingLists';
import { useExchangeRates } from '../../src/hooks/useExchangeRates';
import { getListItems } from '../../src/db/database';
import { formatCurrency, toUSD, fromUSD, SUPPORTED_CURRENCIES } from '../../src/services/currencyService';
import { C } from '../../src/constants/theme';

// ─── Card expandible ──────────────────────────────────────────────────────��───
function HistoryCard({ list, rates }) {
  const [expanded, setExpanded]             = useState(false);
  const [items, setItems]                   = useState([]);
  const [loading, setLoading]               = useState(false);
  const [loaded, setLoaded]                 = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState('USD');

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

  const checkedCount  = items.filter(i => i.checked).length;
  const purchasedItems = items.filter(i => i.checked && i.price > 0);

  // Total convertido a la moneda seleccionada
  const totalInCurrency = purchasedItems.reduce((sum, i) => {
    const usd = toUSD(i.price * i.quantity, i.currency, rates);
    return sum + fromUSD(usd, displayCurrency, rates);
  }, 0);

  const hasTotal = purchasedItems.length > 0;

  const dateLabel = list.completed_at
    ? new Date(list.completed_at).toLocaleDateString('es-ES', {
        day: '2-digit', month: 'long', year: 'numeric',
      })
    : '—';

  return (
    <View style={styles.card}>
      {/* Cabecera */}
      <TouchableOpacity style={styles.cardHeader} onPress={toggle} activeOpacity={0.7}>
        <View style={{ flex: 1 }}>
          <Text style={styles.listName}>{list.name}</Text>
          <Text style={styles.dateLabel}>{dateLabel}</Text>
          {loaded && items.length > 0 && (
            <Text style={styles.itemCount}>{checkedCount}/{items.length} artículos comprados</Text>
          )}
        </View>
        <View style={styles.cardRight}>
          <View style={styles.doneBadge}>
            <Check size={10} color={C.success} strokeWidth={3} />
            <Text style={styles.doneText}>Hecha</Text>
          </View>
          {loading
            ? <ActivityIndicator size="small" color={C.accent} style={{ marginTop: 8 }} />
            : expanded
              ? <ChevronUp size={18} color={C.text3} style={{ marginTop: 8 }} />
              : <ChevronDown size={18} color={C.text3} style={{ marginTop: 8 }} />
          }
        </View>
      </TouchableOpacity>

      {/* Detalle */}
      {expanded && loaded && (
        <View style={styles.expandedBody}>
          {items.length === 0 ? (
            <Text style={styles.emptyItems}>Sin artículos registrados.</Text>
          ) : (
            <>
              {/* Selector de moneda */}
              {hasTotal && (
                <View style={styles.currencySelector}>
                  {SUPPORTED_CURRENCIES.map(c => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.currencyBtn, c === displayCurrency && styles.currencyBtnActive]}
                      onPress={() => setDisplayCurrency(c)}
                    >
                      <Text style={[styles.currencyText, c === displayCurrency && styles.currencyTextActive]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Total destacado */}
              {hasTotal && (
                <View style={styles.totalRow}>
                  <ShoppingBag size={14} color={C.accent} />
                  <Text style={styles.totalLabel}>Total gastado</Text>
                  <Text style={styles.totalAmount}>
                    {formatCurrency(totalInCurrency, displayCurrency)}
                  </Text>
                </View>
              )}

              {/* Lista de ítems */}
              <View style={styles.itemList}>
                {items.map(item => (
                  <View key={item.id} style={styles.itemRow}>
                    <View style={[styles.dot, { backgroundColor: item.checked ? C.success : C.surface3 }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
                        {item.product_name}
                      </Text>
                      <Text style={styles.itemMeta}>
                        {item.quantity} {item.product_unit}
                        {item.store_name ? ` · ${item.store_name}` : ''}
                      </Text>
                    </View>
                    {item.price > 0 && (
                      <Text style={styles.itemPrice}>
                        {formatCurrency(item.price, item.currency)}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Pantalla ─────────────────────────────────────────────────────────────────
export default function HistoryScreen() {
  const { history, refreshingHistory, refreshHistory } = useShoppingLists();
  const { rates } = useExchangeRates();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshingHistory} onRefresh={refreshHistory} tintColor={C.accent} />
        }
      >
        <View style={styles.screenHeader}>
          <Text style={styles.screenSub}>Registro</Text>
          <Text style={styles.screenTitle}>Historial</Text>
        </View>

        {history.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <HistoryIcon size={36} color={C.text3} />
            </View>
            <Text style={styles.emptyTitle}>Historial vacío</Text>
            <Text style={styles.emptySubtitle}>
              Aún no has finalizado ninguna lista de compras.
            </Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {history.map(list => (
              <HistoryCard key={list.id} list={list} rates={rates} />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screenHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
  },
  screenSub: {
    color: C.text3,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  screenTitle: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 32,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: C.text3,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Card
  card: {
    backgroundColor: C.surface,
    borderRadius: 18,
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
    fontWeight: '700',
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
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.successMuted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.success,
  },
  doneText: {
    color: C.success,
    fontSize: 11,
    fontWeight: '700',
  },

  // Expanded
  expandedBody: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    padding: 16,
    gap: 12,
  },
  emptyItems: {
    color: C.text3,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 8,
  },
  currencySelector: {
    flexDirection: 'row',
    backgroundColor: C.surface2,
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  currencyBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
  },
  currencyBtnActive: {
    backgroundColor: C.accent,
  },
  currencyText: {
    color: C.text3,
    fontSize: 12,
    fontWeight: '600',
  },
  currencyTextActive: {
    color: '#fff',
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.accentMuted,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.accentStrong,
  },
  totalLabel: {
    color: C.text2,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  totalAmount: {
    color: C.accent,
    fontSize: 16,
    fontWeight: '800',
  },
  itemList: {
    gap: 0,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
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
  itemMeta: {
    color: C.text3,
    fontSize: 12,
    marginTop: 1,
  },
  itemPrice: {
    color: C.accent,
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 0,
  },
});
