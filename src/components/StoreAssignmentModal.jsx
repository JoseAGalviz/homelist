import React, { useState, useMemo, useCallback } from 'react';
import {
  Modal, View, Text, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
} from 'react-native';
import { MapPin, CheckCircle2, Store, ArrowRight, ShoppingBag } from 'lucide-react-native';
import { C } from '../constants/theme';

/**
 * Modal que aparece antes de finalizar la lista.
 * Permite asignar tienda a los artículos comprados que aún no tienen una.
 *
 * Props:
 *   visible        - boolean
 *   items          - shopping_list_items[] (solo los checked sin store_id)
 *   stores         - [{ id, name }]
 *   onAssign       - async (itemIds: number[], storeId: number) => void
 *   onFinish       - async () => void   (cuando todos tienen tienda)
 *   onClose        - () => void
 */
export default function StoreAssignmentModal({
  visible,
  items = [],
  stores = [],
  onAssign,
  onFinish,
  onClose,
}) {
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [pendingItems, setPendingItems] = useState([]);
  const [finishing, setFinishing] = useState(false);

  // Sincroniza la lista interna cuando cambian los items del prop
  React.useEffect(() => {
    if (visible) {
      setPendingItems(items.map(i => ({ ...i })));
      setSelectedIds(new Set());
    }
  }, [visible, items]);

  const allDone = pendingItems.length === 0;

  const toggleSelect = useCallback((id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(pendingItems.map(i => i.id)));
  }, [pendingItems]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const handleAssignStore = useCallback(async (store) => {
    if (selectedIds.size === 0) {
      Alert.alert('Sin selección', 'Selecciona al menos un artículo primero.');
      return;
    }
    const ids = Array.from(selectedIds);
    await onAssign(ids, store.id);
    // Quitar los ítems asignados de la lista pendiente
    setPendingItems(prev => prev.filter(i => !selectedIds.has(i.id)));
    setSelectedIds(new Set());
  }, [selectedIds, onAssign]);

  const handleFinish = useCallback(async () => {
    setFinishing(true);
    try {
      await onFinish();
    } finally {
      setFinishing(false);
    }
  }, [onFinish]);

  const someSelected = selectedIds.size > 0;
  const allSelected = pendingItems.length > 0 && selectedIds.size === pendingItems.length;

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconWrap}>
              <MapPin size={20} color={C.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerLabel}>Antes de finalizar</Text>
              <Text style={styles.headerTitle}>Asignar tiendas</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          {allDone ? (
            /* ── Estado: todos asignados ── */
            <View style={styles.doneContainer}>
              <View style={styles.doneIconWrap}>
                <CheckCircle2 size={48} color={C.success} />
              </View>
              <Text style={styles.doneTitle}>¡Todo listo!</Text>
              <Text style={styles.doneSubtitle}>
                Todos los artículos tienen tienda asignada.
              </Text>
              <TouchableOpacity
                style={styles.finishBtn}
                onPress={handleFinish}
                disabled={finishing}
              >
                <CheckCircle2 size={18} color="#fff" />
                <Text style={styles.finishBtnText}>
                  {finishing ? 'Finalizando…' : 'Finalizar compra'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Instrucción */}
              <View style={styles.instruction}>
                <Text style={styles.instructionText}>
                  Selecciona los artículos y luego elige la tienda donde los compraste.
                </Text>
                <View style={styles.counterRow}>
                  <View style={styles.counterChip}>
                    <ShoppingBag size={12} color={C.warning} />
                    <Text style={styles.counterText}>
                      {pendingItems.length} sin tienda
                    </Text>
                  </View>
                  {someSelected && (
                    <View style={[styles.counterChip, styles.selectedChip]}>
                      <Text style={styles.selectedChipText}>
                        {selectedIds.size} seleccionados
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Selector rápido */}
              <View style={styles.quickSelectRow}>
                <TouchableOpacity
                  style={styles.quickSelectBtn}
                  onPress={allSelected ? clearSelection : selectAll}
                >
                  <Text style={styles.quickSelectText}>
                    {allSelected ? 'Deseleccionar todo' : 'Seleccionar todo'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Lista de artículos */}
              <ScrollView
                style={styles.itemsList}
                contentContainerStyle={{ paddingBottom: 8 }}
                showsVerticalScrollIndicator={false}
              >
                {pendingItems.map(item => {
                  const selected = selectedIds.has(item.id);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.itemRow, selected && styles.itemRowSelected]}
                      onPress={() => toggleSelect(item.id)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.checkbox, selected && styles.checkboxActive]}>
                        {selected && <Text style={styles.checkMark}>✓</Text>}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.itemName, selected && styles.itemNameSelected]}>
                          {item.product_name}
                        </Text>
                        {item.category_name ? (
                          <Text style={styles.itemCategory}>{item.category_name}</Text>
                        ) : null}
                      </View>
                      <Text style={styles.itemQty}>
                        {item.quantity} {item.product_unit}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Panel de tiendas */}
              <View style={styles.storesPanel}>
                <View style={styles.storesPanelHeader}>
                  <Store size={13} color={C.text3} />
                  <Text style={styles.storesPanelLabel}>
                    {someSelected
                      ? `Asignar tienda a ${selectedIds.size} artículo${selectedIds.size > 1 ? 's' : ''}`
                      : 'Elige artículos arriba'}
                  </Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.storesRow}
                >
                  {stores.map(store => (
                    <TouchableOpacity
                      key={store.id}
                      style={[
                        styles.storeChip,
                        !someSelected && styles.storeChipDisabled,
                      ]}
                      onPress={() => someSelected && handleAssignStore(store)}
                      activeOpacity={someSelected ? 0.7 : 1}
                    >
                      <MapPin size={12} color={someSelected ? C.accent : C.text3} />
                      <Text
                        style={[
                          styles.storeChipText,
                          someSelected && styles.storeChipTextActive,
                        ]}
                      >
                        {store.name}
                      </Text>
                      {someSelected && (
                        <ArrowRight size={12} color={C.accent} />
                      )}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: C.overlay,
  },
  sheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '88%',
    paddingBottom: 32,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: C.surface3,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.accentMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  headerLabel: {
    color: C.accent,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.surface2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    color: C.text2,
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Instrucción ──
  instruction: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 4,
    gap: 8,
  },
  instructionText: {
    color: C.text2,
    fontSize: 13,
    lineHeight: 18,
  },
  counterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  counterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.warningMuted,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  counterText: {
    color: C.warning,
    fontSize: 12,
    fontWeight: '600',
  },
  selectedChip: {
    backgroundColor: C.accentMuted,
  },
  selectedChipText: {
    color: C.accent,
    fontSize: 12,
    fontWeight: '600',
  },

  // ── Select all ──
  quickSelectRow: {
    paddingHorizontal: 20,
    paddingVertical: 6,
    alignItems: 'flex-end',
  },
  quickSelectBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
  },
  quickSelectText: {
    color: C.text2,
    fontSize: 12,
    fontWeight: '600',
  },

  // ── Lista de artículos ──
  itemsList: {
    maxHeight: 240,
    paddingHorizontal: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 12,
    marginBottom: 6,
    borderRadius: 14,
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
    gap: 12,
  },
  itemRowSelected: {
    backgroundColor: C.accentMuted,
    borderColor: C.accent,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: C.surface3,
    backgroundColor: C.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxActive: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },
  checkMark: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 15,
  },
  itemName: {
    color: C.text2,
    fontSize: 15,
    fontWeight: '500',
  },
  itemNameSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  itemCategory: {
    color: C.text3,
    fontSize: 11,
    marginTop: 1,
  },
  itemQty: {
    color: C.text3,
    fontSize: 12,
    fontWeight: '500',
  },

  // ── Panel de tiendas ──
  storesPanel: {
    marginTop: 12,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  storesPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  storesPanelLabel: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  storesRow: {
    paddingHorizontal: 16,
    gap: 8,
    flexDirection: 'row',
  },
  storeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: C.accentMuted,
    borderWidth: 1,
    borderColor: C.accentStrong,
  },
  storeChipDisabled: {
    backgroundColor: C.surface2,
    borderColor: C.border,
  },
  storeChipText: {
    color: C.text3,
    fontSize: 14,
    fontWeight: '500',
  },
  storeChipTextActive: {
    color: C.accent,
    fontWeight: '700',
  },

  // ── Estado: done ──
  doneContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 32,
    gap: 12,
  },
  doneIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 26,
    backgroundColor: C.successMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  doneTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
  },
  doneSubtitle: {
    color: C.text2,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 15,
    paddingHorizontal: 32,
    borderRadius: 18,
    backgroundColor: C.success,
    shadowColor: C.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  finishBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
