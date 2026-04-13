import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Tag, Box, Edit2, Trash2 } from 'lucide-react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCategories } from '../../src/hooks/useCategories';
import { useProducts } from '../../src/hooks/useProducts';
import { useShoppingLists } from '../../src/hooks/useShoppingLists';
import { CategoryModal, ProductModal } from '../../src/components/CatalogModals';
import CategorySection from '../../src/components/CategorySection';
import { C } from '../../src/constants/theme';
import { getLastPricesMap } from '../../src/db/database';
import { formatCurrency } from '../../src/services/currencyService';

export default function CatalogScreen() {
  const router = useRouter();
  const { categories, addCategory, editCategory, removeCategory, refresh: refreshCats } = useCategories();
  const { productsByCategory, addProduct, editProduct, removeProduct, refresh: refreshProds } = useProducts();
  const { addItem } = useShoppingLists();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('products');
  const [lastPrices, setLastPrices] = useState({});

  const [modalCatVisible, setModalCatVisible] = useState(false);
  const [modalProdVisible, setModalProdVisible] = useState(false);
  const [editingData, setEditingData] = useState(null);

  const loadLastPrices = useCallback(async () => {
    try {
      const map = await getLastPricesMap();
      setLastPrices(map);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadLastPrices();
  }, [loadLastPrices]);

  // Recargar precios cada vez que el usuario entra a esta pantalla
  useFocusEffect(
    useCallback(() => {
      loadLastPrices();
    }, [loadLastPrices])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshCats(), refreshProds(), loadLastPrices()]);
    setRefreshing(false);
  };

  const handleCreateCategory = (data) => {
    if (data.id) editCategory(data.id, data.name, data.icon);
    else addCategory(data.name, data.icon);
  };

  const handleCreateProduct = (data) => {
    if (data.id) editProduct(data.id, { name: data.name, category_id: data.category_id, unit: data.unit });
    else addProduct({ name: data.name, category_id: data.category_id, unit: data.unit });
  };

  const openEditCat = (cat) => {
    setEditingData(cat);
    setModalCatVisible(true);
  };

  const openEditProd = (prod) => {
    setEditingData(prod);
    setModalProdVisible(true);
  };

  const handleAddToActiveList = async (product) => {
    await addItem(product.id, 1);
  };

  const sections = productsByCategory;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}
      >
        <View style={styles.screenHeader}>
          <Text style={styles.screenSub}>Administrar</Text>
          <Text style={styles.screenTitle}>Catálogo</Text>

          <View style={styles.segmentContainer}>
            <TouchableOpacity
              style={[styles.segmentBtn, activeTab === 'products' && styles.segmentActive]}
              onPress={() => setActiveTab('products')}
            >
              <Text style={[styles.segmentText, activeTab === 'products' && styles.segmentTextActive]}>
                Artículos
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segmentBtn, activeTab === 'categories' && styles.segmentActive]}
              onPress={() => setActiveTab('categories')}
            >
              <Text style={[styles.segmentText, activeTab === 'categories' && styles.segmentTextActive]}>
                Categorías
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          {activeTab === 'products' ? (
            sections.length === 0 ? (
              <Text style={styles.emptyText}>No hay artículos. Crea tu primera categoría y luego productos.</Text>
            ) : (
              sections.map(section => (
                <CategorySection key={section.title} title={section.title} icon={section.icon}>
                  {section.data.map(prod => {
                    const lp = lastPrices[prod.id];
                    return (
                      <View key={prod.id} style={styles.itemCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemName}>{prod.name}</Text>
                          <Text style={styles.itemSub}>{prod.unit}</Text>
                          {lp && (
                            <Text style={styles.itemPrice}>
                              Últ. precio: {formatCurrency(lp.price, lp.currency)}
                            </Text>
                          )}
                        </View>

                        <View style={styles.actions}>
                          <TouchableOpacity style={styles.actionBtn} onPress={() => handleAddToActiveList(prod)}>
                            <Plus size={20} color={C.accent} />
                          </TouchableOpacity>
                          <TouchableOpacity style={styles.actionBtn} onPress={() => openEditProd(prod)}>
                            <Edit2 size={18} color={C.text3} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.actionBtn}
                            onPress={() => Alert.alert(
                              'Eliminar artículo',
                              `¿Eliminar "${prod.name}" del catálogo?`,
                              [
                                { text: 'Cancelar', style: 'cancel' },
                                { text: 'Eliminar', style: 'destructive', onPress: () => removeProduct(prod.id) },
                              ]
                            )}
                          >
                            <Trash2 size={18} color={C.danger} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </CategorySection>
              ))
            )
          ) : (
            categories.length === 0 ? (
              <Text style={styles.emptyText}>No hay categorías.</Text>
            ) : (
              categories.map(cat => (
                <View key={cat.id} style={styles.itemCard}>
                  <View style={styles.catIcon}>
                    <Tag size={18} color={C.text3} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.itemName}>{cat.name}</Text>
                  </View>
                  <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionBtn} onPress={() => openEditCat(cat)}>
                      <Edit2 size={18} color={C.text3} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => Alert.alert(
                        'Eliminar categoría',
                        `¿Eliminar "${cat.name}"? Los artículos de esta categoría quedarán sin categoría.`,
                        [
                          { text: 'Cancelar', style: 'cancel' },
                          { text: 'Eliminar', style: 'destructive', onPress: () => removeCategory(cat.id) },
                        ]
                      )}
                    >
                      <Trash2 size={18} color={C.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )
          )}
        </View>
      </ScrollView>

      {/* FABs */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={[styles.fab, styles.fabSecondary]}
          onPress={() => { setEditingData(null); setModalCatVisible(true); }}
        >
          <Tag size={20} color={C.accent} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.fab, styles.fabPrimary]}
          onPress={() => { setEditingData(null); setModalProdVisible(true); }}
        >
          <Box size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <CategoryModal
        visible={modalCatVisible}
        onClose={() => setModalCatVisible(false)}
        onSubmit={handleCreateCategory}
        initialData={editingData}
      />

      <ProductModal
        visible={modalProdVisible}
        onClose={() => setModalProdVisible(false)}
        onSubmit={handleCreateProduct}
        categories={categories}
        initialData={editingData}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },
  screenHeader: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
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
    marginBottom: 16,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: C.surface,
    borderRadius: 12,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentActive: {
    backgroundColor: C.accentMuted,
  },
  segmentText: {
    color: C.text3,
    fontSize: 14,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: '#fff',
  },
  emptyText: {
    color: C.text3,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  itemName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  itemSub: {
    color: C.text3,
    fontSize: 13,
    marginTop: 2,
  },
  itemPrice: {
    color: C.warning,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    padding: 4,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 88,
    right: 16,
    alignItems: 'flex-end',
    gap: 12,
  },
  fab: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  fabPrimary: {
    width: 60,
    height: 60,
    backgroundColor: C.accent,
  },
  fabSecondary: {
    width: 50,
    height: 50,
    backgroundColor: C.accentMuted,
    borderWidth: 1,
    borderColor: C.accent,
  },
});
