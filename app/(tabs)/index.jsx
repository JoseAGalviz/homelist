import { useState, useCallback, useEffect, useMemo } from 'react';
import { useFocusEffect } from 'expo-router';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, CheckCircle, List, ShoppingBag } from 'lucide-react-native';
import { useShoppingLists } from '../../src/hooks/useShoppingLists';
import { useProducts } from '../../src/hooks/useProducts';
import { useCategories } from '../../src/hooks/useCategories';
import { useStores } from '../../src/hooks/useStores';
import ListItemCard from '../../src/components/ListItemCard';
import CategorySection from '../../src/components/CategorySection';
import EditItemModal from '../../src/components/EditItemModal';
import PurchaseModal from '../../src/components/PurchaseModal';
import ProductPickerModal from '../../src/components/ProductPickerModal';
import StoreAssignmentModal from '../../src/components/StoreAssignmentModal';
import { C } from '../../src/constants/theme';
import { getLastPricesMap } from '../../src/db/database';

export default function ActiveListScreen() {
  const {
    activeList, items, refreshing, refresh,
    itemsByCategory, toggleChecked, checkItem, removeItem, finishList, updateItemInfo, addItem,
    assignStoreToItems,
  } = useShoppingLists();

  const { productsByCategory, addProduct, refresh: refreshProducts } = useProducts();
  const { categories } = useCategories();
  const { stores, refresh: refreshStores } = useStores();

  const [editingItem, setEditingItem]         = useState(null);
  const [purchasingItem, setPurchasingItem]   = useState(null);
  const [pickerVisible, setPickerVisible]     = useState(false);
  const [lastPrices, setLastPrices]           = useState({});
  const [storeAssignVisible, setStoreAssignVisible] = useState(false);

  const loadLastPrices = useCallback(async () => {
    try {
      const map = await getLastPricesMap();
      setLastPrices(map);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => { loadLastPrices(); }, [loadLastPrices]);
  useEffect(() => { if (activeList) loadLastPrices(); }, [activeList?.id, loadLastPrices]);

  // Recargar productos y categorías cada vez que el usuario vuelve a esta pantalla
  useFocusEffect(
    useCallback(() => {
      refreshProducts();
    }, [refreshProducts])
  );

  const addedProductIds = useMemo(() => new Set(items.map(i => i.product_id)), [items]);

  // Resumen: ítems comprados vs total
  const checkedCount = useMemo(() => items.filter(i => i.checked).length, [items]);

  const handleFinishList = () => {
    if (items.length === 0) {
      Alert.alert('Lista vacía', 'Agrega artículos antes de finalizar.');
      return;
    }
    const checkedItems = items.filter(i => i.checked);
    if (checkedItems.length === 0) {
      Alert.alert('Sin artículos comprados', 'Marca al menos un artículo como comprado antes de finalizar.');
      return;
    }
    // Artículos comprados que aún no tienen tienda
    const withoutStore = checkedItems.filter(i => !i.store_id);
    if (withoutStore.length > 0) {
      // Abrir modal de asignación de tiendas
      setStoreAssignVisible(true);
      return;
    }
    // Todos tienen tienda → confirmar y finalizar
    Alert.alert(
      'Finalizar compra',
      checkedCount < items.length
        ? `Solo marcaste ${checkedCount} de ${items.length} artículos. ¿Finalizar igual?`
        : '¿Marcar esta compra como finalizada?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Finalizar',
          style: 'default',
          onPress: async () => {
            await finishList();
            loadLastPrices();
            Alert.alert('¡Listo!', 'Compra guardada en el historial.');
          },
        },
      ]
    );
  };

  // Al tildar: abre PurchaseModal para registrar precio + tienda
  const handleCheck = useCallback((item) => {
    setPurchasingItem(item);
  }, []);

  // Al destildar: simplemente quita el check
  const handleUncheck = useCallback((id) => {
    toggleChecked(id, true); // currently checked → will set to false
  }, [toggleChecked]);

  // Guardar precio + tienda y marcar como comprado
  const handlePurchaseSave = useCallback(async (id, price, currency, storeId) => {
    await checkItem(id, price, currency, storeId);
    setPurchasingItem(null);
    loadLastPrices();
  }, [checkItem, loadLastPrices]);

  // Marcar como comprado sin precio
  const handlePurchaseSkip = useCallback(async (id) => {
    await toggleChecked(id, false); // false = currently unchecked → will check
    setPurchasingItem(null);
  }, [toggleChecked]);

  const handleSaveEdit = useCallback(async (id, quantity, price, currency, storeId) => {
    await updateItemInfo(id, quantity, price, currency, storeId);
    loadLastPrices();
  }, [updateItemInfo, loadLastPrices]);

  const handleAddFromPicker = useCallback(async (productId) => {
    await addItem(productId, 1);
  }, [addItem]);

  const handleCreateAndAdd = useCallback(async (name, categoryId, unit) => {
    const newId = await addProduct({ name, category_id: categoryId, unit });
    await refreshProducts();
    await addItem(newId, 1);
  }, [addProduct, refreshProducts, addItem]);

  // Asignar tienda a ítems desde el modal de asignación
  const handleAssignStore = useCallback(async (itemIds, storeId) => {
    await assignStoreToItems(itemIds, storeId);
  }, [assignStoreToItems]);

  // Finalizar lista desde el modal de asignación (cuando todos ya tienen tienda)
  const handleFinishFromModal = useCallback(async () => {
    setStoreAssignVisible(false);
    await finishList();
    loadLastPrices();
    Alert.alert('¡Listo!', 'Compra guardada en el historial.');
  }, [finishList, loadLastPrices]);

  const sections = itemsByCategory;
  const catalogSections = productsByCategory;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 130 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => { await refreshStores(); await refresh(); }}
            tintColor={C.accent}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSub}>Lista activa</Text>
            <Text style={styles.headerTitle}>
              {activeList ? activeList.name : 'Mi Lista'}
            </Text>
          </View>
          {items.length > 0 && (
            <View style={styles.progressChip}>
              <Text style={styles.progressText}>
                {checkedCount}/{items.length}
              </Text>
            </View>
          )}
        </View>

        {/* Barra de progreso */}
        {items.length > 0 && (
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${(checkedCount / items.length) * 100}%` },
              ]}
            />
          </View>
        )}

        {/* Contenido */}
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <ShoppingBag size={38} color={C.accent} />
            </View>
            <Text style={styles.emptyTitle}>Tu lista está vacía</Text>
            <Text style={styles.emptySubtitle}>
              Toca el botón + para agregar artículos
            </Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {sections.map(section => (
              <CategorySection key={section.title} title={section.title} icon={section.icon}>
                {section.data.map(item => (
                  <ListItemCard
                    key={item.id}
                    item={item}
                    lastPrice={lastPrices[item.product_id] ?? null}
                    onCheck={handleCheck}
                    onUncheck={handleUncheck}
                    onRemove={removeItem}
                    onEdit={setEditingItem}
                  />
                ))}
              </CategorySection>
            ))}

            <TouchableOpacity style={styles.finishBtn} onPress={handleFinishList}>
              <CheckCircle size={20} color="#fff" />
              <Text style={styles.finishBtnText}>Finalizar compra</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setPickerVisible(true)}>
        <Plus size={26} color="#fff" />
      </TouchableOpacity>

      {/* Modales */}
      <ProductPickerModal
        visible={pickerVisible}
        sections={catalogSections}
        categories={categories}
        addedIds={addedProductIds}
        onAdd={handleAddFromPicker}
        onCreateAndAdd={handleCreateAndAdd}
        onClose={() => setPickerVisible(false)}
      />

      <PurchaseModal
        visible={!!purchasingItem}
        item={purchasingItem}
        lastPrice={purchasingItem ? (lastPrices[purchasingItem.product_id] ?? null) : null}
        stores={stores}
        onSave={handlePurchaseSave}
        onSkip={handlePurchaseSkip}
        onClose={() => setPurchasingItem(null)}
      />

      <EditItemModal
        visible={!!editingItem}
        item={editingItem}
        lastPrice={editingItem ? (lastPrices[editingItem.product_id] ?? null) : null}
        stores={stores}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveEdit}
      />

      <StoreAssignmentModal
        visible={storeAssignVisible}
        items={items.filter(i => i.checked && !i.store_id)}
        stores={stores}
        onAssign={handleAssignStore}
        onFinish={handleFinishFromModal}
        onClose={() => setStoreAssignVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerSub: {
    color: C.text3,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  progressChip: {
    backgroundColor: C.accentMuted,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: C.accentStrong,
  },
  progressText: {
    color: C.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  progressBar: {
    height: 3,
    backgroundColor: C.surface2,
    marginHorizontal: 20,
    borderRadius: 2,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: C.success,
    borderRadius: 2,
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
    backgroundColor: C.accentMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: C.accentStrong,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: C.text3,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.success,
    paddingVertical: 15,
    borderRadius: 18,
    marginTop: 20,
    gap: 8,
    shadowColor: C.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  finishBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    right: 20,
    width: 58,
    height: 58,
    backgroundColor: C.accent,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
});
