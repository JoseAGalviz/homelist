import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { X, Tag, Beef, Leaf, ShoppingBasket, Box, Sparkles, Coffee, Package, Droplet } from 'lucide-react-native';
import { C } from '../constants/theme';

const ICONS = {
  tag: Tag, beef: Beef, leaf: Leaf, 'shopping-basket': ShoppingBasket,
  box: Box, sparkles: Sparkles, coffee: Coffee, package: Package,
  droplet: Droplet,
};

const UNITS = ['und', 'kg', 'g', 'L', 'ml', 'pqte'];

// ─── StoreModal ───────────────────────────────────────────────────────────────
export function StoreModal({ visible, onClose, onSubmit, initialData }) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (visible && initialData) setName(initialData.name);
    else if (visible) setName('');
  }, [visible, initialData]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({ id: initialData?.id, name });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerLabel}>{initialData ? 'Editar' : 'Nueva'}</Text>
                <Text style={styles.headerTitle}>Tienda</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={16} color={C.text2} />
              </TouchableOpacity>
            </View>
            <View style={styles.body}>
              <Text style={styles.label}>Nombre</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ej. Supermercado Central"
                placeholderTextColor={C.text3}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
              <TouchableOpacity
                style={[styles.submitBtn, !name.trim() && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={!name.trim()}
              >
                <Text style={styles.submitText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── CategoryModal ────────────────────────────────────────────────────────────
export function CategoryModal({ visible, onClose, onSubmit, initialData }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('tag');

  useEffect(() => {
    if (visible && initialData) {
      setName(initialData.name);
      setIcon(initialData.icon || 'tag');
    } else if (visible) {
      setName('');
      setIcon('tag');
    }
  }, [visible, initialData]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({ id: initialData?.id, name, icon });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerLabel}>{initialData ? 'Editar' : 'Nueva'}</Text>
                <Text style={styles.headerTitle}>Categoría</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={16} color={C.text2} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Nombre</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ej. Lácteos"
                placeholderTextColor={C.text3}
                returnKeyType="done"
              />

              <Text style={[styles.label, { marginTop: 20 }]}>Icono</Text>
              <View style={styles.iconGrid}>
                {Object.keys(ICONS).map(key => {
                  const IconComp = ICONS[key];
                  const selected = icon === key;
                  return (
                    <TouchableOpacity
                      key={key}
                      style={[styles.iconBtn, selected && styles.iconBtnSelected]}
                      onPress={() => setIcon(key)}
                    >
                      <IconComp size={22} color={selected ? C.accent : C.text3} />
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity
                style={[styles.submitBtn, !name.trim() && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={!name.trim()}
              >
                <Text style={styles.submitText}>Guardar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── ProductModal ─────────────────────────────────────────────────────────────
export function ProductModal({ visible, onClose, onSubmit, categories, initialData }) {
  const [name, setName]           = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [unit, setUnit]           = useState('und');

  useEffect(() => {
    if (visible && initialData) {
      setName(initialData.name);
      setCategoryId(initialData.category_id);
      setUnit(initialData.unit || 'und');
    } else if (visible) {
      setName('');
      setCategoryId(categories.length > 0 ? categories[0].id : null);
      setUnit('und');
    }
  }, [visible, initialData, categories]);

  const handleSubmit = () => {
    if (!name.trim() || !categoryId) return;
    onSubmit({ id: initialData?.id, name, category_id: categoryId, unit });
    onClose();
  };

  const canSave = name.trim().length > 0 && !!categoryId;

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerLabel}>{initialData ? 'Editar' : 'Nuevo'}</Text>
                <Text style={styles.headerTitle}>Producto</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={16} color={C.text2} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Nombre</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Ej. Leche Deslactosada"
                placeholderTextColor={C.text3}
                returnKeyType="done"
              />

              <Text style={[styles.label, { marginTop: 20 }]}>Categoría</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 8, paddingBottom: 4 }}>
                  {categories.map(cat => {
                    const selected = categoryId === cat.id;
                    const IconComp = ICONS[cat.icon] || Tag;
                    return (
                      <TouchableOpacity
                        key={cat.id}
                        style={[styles.chip, selected && styles.chipSelected]}
                        onPress={() => setCategoryId(cat.id)}
                      >
                        <IconComp size={15} color={selected ? '#fff' : C.text3} />
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              <Text style={[styles.label, { marginTop: 20 }]}>Unidad</Text>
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

              <TouchableOpacity
                style={[styles.submitBtn, !canSave && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={!canSave}
              >
                <Text style={styles.submitText}>Guardar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── Estilos compartidos ──────────────────────────────────────────────────────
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
    paddingBottom: 40,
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
  },
  headerLabel: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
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
    marginLeft: 12,
  },
  body: {
    padding: 20,
    paddingBottom: 8,
  },
  label: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  input: {
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    fontSize: 16,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  iconBtn: {
    width: 48,
    height: 48,
    backgroundColor: C.surface2,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  iconBtnSelected: {
    backgroundColor: C.accentMuted,
    borderColor: C.accent,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.surface2,
    paddingHorizontal: 14,
    paddingVertical: 9,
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
    marginBottom: 4,
  },
  unitBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: C.surface2,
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
    fontSize: 14,
    fontWeight: '600',
  },
  unitTextSelected: {
    color: C.accent,
  },
  submitBtn: {
    backgroundColor: C.accent,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  submitBtnDisabled: {
    opacity: 0.35,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
