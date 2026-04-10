import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Store, Edit2, Trash2 } from 'lucide-react-native';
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
    <SafeAreaView className="flex-1 bg-dark-bg" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.accent} />}
      >
        <View className="px-4 mb-5">
          <Text className="text-label-tertiary text-sm mb-0.5">Administrar</Text>
          <Text className="text-white font-bold mb-4" style={{ fontSize: 34, letterSpacing: 0.3 }}>
            Tiendas
          </Text>
        </View>

        <View className="px-4">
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
                  <TouchableOpacity style={styles.actionBtn} onPress={() => removeStore(store.id)}>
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
        <Store size={24} color="#fff" />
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  }
});
