import { useState, useCallback, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, CheckCircle, List } from 'lucide-react-native';
import { useShoppingLists } from '../../src/hooks/useShoppingLists';
import { useProducts } from '../../src/hooks/useProducts';
import { useCategories } from '../../src/hooks/useCategories';
import { useStores } from '../../src/hooks/useStores';
import ListItemCard from '../../src/components/ListItemCard';
import CategorySection from '../../src/components/CategorySection';
import EditItemModal from '../../src/components/EditItemModal';
import ProductPickerModal from '../../src/components/ProductPickerModal';
import { C } from '../../src/constants/theme';
import { getLastPricesMap } from '../../src/db/database';

export default function ActiveListScreen() {
  const {
    activeList, items, refreshing, refresh,
    itemsByCategory, toggleChecked, removeItem, finishList, updateItemInfo, addItem,
  } = useShoppingLists();

  const { productsByCategory, addProduct, refresh: refreshProducts } = useProducts();
  const { categories } = useCategories();
  const { stores, refresh: refreshStores } = useStores();

  const [editingItem, setEditingItem]   = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [lastPrices, setLastPrices]     = useState({});

  const loadLastPrices = useCallback(async () => {
    try {
      const map = await getLastPricesMap();
      setLastPrices(map);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => { loadLastPrices(); }, [loadLastPrices]);
  useEffect(() => { if (activeList) loadLastPrices(); }, [activeList?.id]);

  // Set de product_ids ya en la lista activa
  const addedProductIds = useMemo(() => new Set(items.map(i => i.product_id)), [items]);

  const handleFinishList = () => {
    if (items.length === 0) {
      Alert.alert('Lista vacía', 'Agrega artículos a la lista antes de completarla.');
      return;
    }
    Alert.alert(
      'Completar lista',
      '¿Estás seguro de que deseas marcar esta lista como completada?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Completar',
          style: 'default',
          onPress: async () => {
            await finishList();
            loadLastPrices();
            Alert.alert('¡Éxito!', 'Lista completada y guardada en el historial.');
          },
        },
      ]
    );
  };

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

  const sections = itemsByCategory();
  const catalogSections = productsByCategory();

  return (
    <SafeAreaView className="flex-1 bg-dark-bg" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              await refreshStores();
              await refresh();
            }}
            tintColor={C.accent}
          />
        }
      >
        <View className="px-4 mb-5">
          <Text className="text-label-tertiary text-sm mb-0.5">Lista Activa</Text>
          <Text className="text-white font-bold" style={{ fontSize: 30 }}>
            {activeList ? activeList.name : 'Mi Lista Actual'}
          </Text>
        </View>

        {items.length === 0 ? (
          <View className="items-center mt-10 px-8">
            <View
              className="w-20 h-20 rounded-3xl justify-center items-center mb-4"
              style={{ backgroundColor: C.accentMuted }}
            >
              <List size={36} color={C.accent} />
            </View>
            <Text className="text-white text-xl font-bold mb-2">Tu lista está vacía</Text>
            <Text className="text-label-tertiary text-center text-[15px] leading-6 mb-6">
              Presiona el botón + para agregar artículos.
            </Text>
          </View>
        ) : (
          <View className="px-4">
            {sections.map(section => (
              <CategorySection key={section.title} title={section.title} icon={section.icon}>
                {section.data.map(item => (
                  <ListItemCard
                    key={item.id}
                    item={item}
                    lastPrice={lastPrices[item.product_id] ?? null}
                    onToggle={toggleChecked}
                    onRemove={removeItem}
                    onEdit={setEditingItem}
                  />
                ))}
              </CategorySection>
            ))}

            <TouchableOpacity style={styles.finishBtn} onPress={handleFinishList}>
              <CheckCircle size={20} color="#fff" />
              <Text className="text-white font-semibold text-base">Completar Compra</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* FAB: abre el selector de artículos */}
      <TouchableOpacity style={styles.fab} onPress={() => setPickerVisible(true)}>
        <Plus size={24} color="#fff" />
      </TouchableOpacity>

      {/* Modal para seleccionar artículos del catálogo */}
      <ProductPickerModal
        visible={pickerVisible}
        sections={catalogSections}
        categories={categories}
        addedIds={addedProductIds}
        onAdd={handleAddFromPicker}
        onCreateAndAdd={handleCreateAndAdd}
        onClose={() => setPickerVisible(false)}
      />

      {/* Modal para editar un ítem (cantidad, precio, moneda) */}
      <EditItemModal
        visible={!!editingItem}
        item={editingItem}
        lastPrice={editingItem ? (lastPrices[editingItem.product_id] ?? null) : null}
        stores={stores}
        onClose={() => setEditingItem(null)}
        onSave={handleSaveEdit}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 88,
    right: 16,
    width: 56,
    height: 56,
    backgroundColor: C.accent,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.success,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 24,
    gap: 8,
  },
});
