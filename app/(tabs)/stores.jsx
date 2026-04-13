import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Store, Edit2, Trash2, Plus } from 'lucide-react-native';
import { useStores } from '../../src/hooks/useStores';
import { StoreModal } from '../../src/components/CatalogModals';
import { C } from '../../src/constants/theme';

export default function StoresScreen() {
  const { stores, addStore, editStore, removeStore, refresh, refreshing } = useStores();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingData, setEditingData] = useState(null);

  const handleCreateStore = (data) => {
    if (data.id) editStore(data.id, data.name);
    else addStore(data.name);
  };

  const openEdit = (store) => {
    setEditingData(store);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.accent} />}
      >
        <View style={styles.screenHeader}>
          <Text style={styles.screenSub}>Administrar</Text>
          <Text style={styles.screenTitle}>Tiendas</Text>
        </View>

        <View style={{ paddingHorizontal: 16 }}>
          {stores.length === 0 ? (
            <Text style={styles.emptyText}>No hay tiendas registradas.</Text>
          ) : (
            stores.map(store => (
              <View key={store.id} style={styles.itemCard}>
                <View style={styles.storeIcon}>
                  <Store size={18} color={C.text3} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.itemName}>{store.name}</Text>
                </View>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(store)}>
                    <Edit2 size={18} color={C.text3} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => removeStore(store.id)}
                  >
                    <Trash2 size={18} color={C.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => { setEditingData(null); setModalVisible(true); }}
      >
        <Plus size={24} color="#fff" />
      </TouchableOpacity>

      <StoreModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleCreateStore}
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
  storeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionBtn: {
    padding: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 88,
    right: 16,
    width: 60,
    height: 60,
    backgroundColor: C.accent,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 10,
  },
});
