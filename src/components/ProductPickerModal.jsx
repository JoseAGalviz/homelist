import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  SectionList, StyleSheet, SafeAreaView, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { X, Search, Plus, Check, ArrowLeft } from 'lucide-react-native';
import { C } from '../constants/theme';

const UNITS = ['und', 'kg', 'g', 'L', 'ml', 'pqte'];

// ─── Vista: Creación rápida de artículo ──────────────────────────────────────
function QuickCreateView({ initialName, categories, onBack, onSave }) {
  const [name, setName]         = useState(initialName ?? '');
  const [categoryId, setCategory] = useState(null);
  const [unit, setUnit]         = useState('und');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    setName(initialName ?? '');
    setCategory(categories.length > 0 ? categories[0].id : null);
    setUnit('und');
  }, [initialName, categories]);

  const canSave = name.trim().length > 0 && !!categoryId;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await onSave(name.trim(), categoryId, unit);
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <ArrowLeft size={18} color={C.text2} />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerSub}>Nuevo artículo</Text>
          <Text style={styles.headerTitle}>Crear y agregar</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.createBody}
        keyboardShouldPersistTaps="handled"
      >
        {/* Nombre */}
        <Text style={styles.fieldLabel}>Nombre del artículo</Text>
        <TextInput
          style={styles.textInput}
          value={name}
          onChangeText={setName}
          placeholder="Ej. Aceite de oliva"
          placeholderTextColor={C.text3}
          autoFocus
          returnKeyType="done"
        />

        {/* Categoría */}
        <Text style={[styles.fieldLabel, { marginTop: 20 }]}>Categoría</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8, paddingBottom: 4 }}>
            {categories.map(cat => {
              const selected = categoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Unidad */}
        <Text style={[styles.fieldLabel, { marginTop: 20 }]}>Unidad</Text>
        <View style={styles.unitsRow}>
          {UNITS.map(u => (
            <TouchableOpacity
              key={u}
              style={[styles.unitBtn, unit === u && styles.unitBtnSelected]}
              onPress={() => setUnit(u)}
            >
              <Text style={[styles.unitText, unit === u && styles.unitTextSelected]}>{u}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Guardar */}
        <TouchableOpacity
          style={[styles.saveBtn, !canSave && { opacity: 0.35 }]}
          onPress={handleSave}
          disabled={!canSave || saving}
        >
          {saving
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.saveBtnText}>Guardar y agregar a la lista</Text>
          }
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Vista: Selector de artículos ────────────────────────────────────────────
function PickerView({ sections, addedIds, onAdd, onOpenCreate, onClose }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map(sec => ({ ...sec, data: sec.data.filter(p => p.name.toLowerCase().includes(q)) }))
      .filter(sec => sec.data.length > 0);
  }, [sections, query]);

  const noResults = filtered.length === 0;
  const trimmedQuery = query.trim();

  const renderItem = useCallback(({ item }) => {
    const added = addedIds.has(item.id);
    return (
      <View style={styles.productRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.productName}>{item.name}</Text>
          <Text style={styles.productUnit}>{item.unit}</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, added && styles.addBtnAdded]}
          onPress={() => onAdd(item.id)}
          activeOpacity={0.75}
        >
          {added
            ? <Check size={16} color={C.success} strokeWidth={2.5} />
            : <Plus size={16} color={C.accent} strokeWidth={2.5} />
          }
        </TouchableOpacity>
      </View>
    );
  }, [addedIds, onAdd]);

  const renderSectionHeader = useCallback(({ section }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
    </View>
  ), []);

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerSub}>Lista activa</Text>
          <Text style={styles.headerTitle}>Agregar artículos</Text>
        </View>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <X size={18} color={C.text2} />
        </TouchableOpacity>
      </View>

      {/* Búsqueda */}
      <View style={styles.searchWrapper}>
        <Search size={16} color={C.text3} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar artículo…"
          placeholderTextColor={C.text3}
          value={query}
          onChangeText={setQuery}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Lista o estado vacío */}
      {noResults ? (
        <View style={styles.emptyState}>
          {trimmedQuery ? (
            <>
              <Text style={styles.emptyText}>
                No se encontró "{trimmedQuery}"
              </Text>
              <TouchableOpacity
                style={styles.createFromQueryBtn}
                onPress={() => onOpenCreate(trimmedQuery)}
              >
                <Plus size={16} color="#fff" />
                <Text style={styles.createFromQueryText}>
                  Crear "{trimmedQuery}" y agregar
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.emptyText}>No hay artículos en el catálogo.</Text>
          )}
        </View>
      ) : (
        <SectionList
          sections={filtered}
          keyExtractor={item => String(item.id)}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          contentContainerStyle={{ paddingBottom: 100 }}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.newArticleBtn} onPress={() => onOpenCreate('')}>
          <Plus size={16} color={C.accent} />
          <Text style={styles.newArticleText}>Nuevo artículo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
          <Text style={styles.doneBtnText}>Listo</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

// ─── Modal principal ──────────────────────────────────────────────────────────
/**
 * Props:
 *   visible          - boolean
 *   sections         - [{ title, icon, data: [product] }]
 *   categories       - [{ id, name, icon }]
 *   addedIds         - Set<number>
 *   onAdd            - (productId) => void
 *   onCreateAndAdd   - (name, categoryId, unit) => Promise<void>
 *   onClose          - () => void
 */
export default function ProductPickerModal({
  visible, sections, categories, addedIds, onAdd, onCreateAndAdd, onClose,
}) {
  const [view, setView]           = useState('picker'); // 'picker' | 'create'
  const [createName, setCreateName] = useState('');

  const openCreate = useCallback((name) => {
    setCreateName(name);
    setView('create');
  }, []);

  const handleClose = useCallback(() => {
    setView('picker');
    setCreateName('');
    onClose();
  }, [onClose]);

  const handleSaveNew = useCallback(async (name, categoryId, unit) => {
    try {
      await onCreateAndAdd(name, categoryId, unit);
      setView('picker');
      setCreateName('');
    } catch (e) {
      Alert.alert('Error', 'No se pudo crear el artículo. Intenta de nuevo.');
    }
  }, [onCreateAndAdd]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.container}>
        {view === 'picker' ? (
          <PickerView
            sections={sections}
            addedIds={addedIds}
            onAdd={onAdd}
            onOpenCreate={openCreate}
            onClose={handleClose}
          />
        ) : (
          <QuickCreateView
            initialName={createName}
            categories={categories}
            onBack={() => setView('picker')}
            onSave={handleSaveNew}
          />
        )}
      </SafeAreaView>
    </Modal>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bg,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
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
    fontSize: 22,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.surface2,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },

  // Search
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },

  // Section list
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    color: C.text3,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  productName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  productUnit: {
    color: C.text3,
    fontSize: 13,
    marginTop: 2,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.accentMuted,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.accentStrong,
  },
  addBtnAdded: {
    backgroundColor: C.successMuted,
    borderColor: C.success,
  },

  // Empty
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
  },
  emptyText: {
    color: C.text3,
    fontSize: 15,
    textAlign: 'center',
  },
  createFromQueryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: C.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  createFromQueryText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: C.border,
    backgroundColor: C.bg,
  },
  newArticleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: C.accentStrong,
    backgroundColor: C.accentMuted,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  newArticleText: {
    color: C.accent,
    fontSize: 15,
    fontWeight: '600',
  },
  doneBtn: {
    flex: 1,
    backgroundColor: C.accent,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  doneBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },

  // Quick create form
  createBody: {
    padding: 20,
    paddingBottom: 60,
  },
  fieldLabel: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    fontSize: 17,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: C.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  chipSelected: {
    backgroundColor: C.accent,
    borderColor: C.accent,
  },
  chipText: {
    color: C.text3,
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  unitsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  unitBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: C.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.border,
  },
  unitBtnSelected: {
    backgroundColor: C.accentMuted,
    borderColor: C.accent,
  },
  unitText: {
    color: C.text3,
    fontWeight: '600',
    fontSize: 14,
  },
  unitTextSelected: {
    color: C.accent,
  },
  saveBtn: {
    marginTop: 32,
    backgroundColor: C.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 5,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
