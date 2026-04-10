import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { X, Tag, Beef, Leaf, ShoppingBasket, Box, Sparkles, Coffee, Package, Droplet, Check } from 'lucide-react-native';
import { C, Shadow } from '../constants/theme';

const ICONS = {
  tag: Tag, beef: Beef, leaf: Leaf, 'shopping-basket': ShoppingBasket, 
  box: Box, sparkles: Sparkles, coffee: Coffee, package: Package,
  droplet: Droplet,
};

export function StoreModal({ visible, onClose, onSubmit, initialData }) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (visible && initialData) {
      setName(initialData.name);
    } else if (visible) {
      setName('');
    }
  }, [visible, initialData]);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSubmit({ id: initialData?.id, name });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>{initialData ? 'Editar Tienda' : 'Nueva Tienda'}</Text>
            <TouchableOpacity onPress={onClose}><X size={24} color={C.text3} /></TouchableOpacity>
          </View>
          
          <Text style={styles.label}>Nombre de la tienda</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej. Supermercado Central"
            placeholderTextColor={C.text3}
          />

          <TouchableOpacity style={[styles.submitBtn, !name.trim() && { opacity: 0.5 }]} onPress={handleSubmit} disabled={!name.trim()}>
            <Text style={styles.submitText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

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
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>{initialData ? 'Editar Categoría' : 'Nueva Categoría'}</Text>
            <TouchableOpacity onPress={onClose}><X size={24} color={C.text3} /></TouchableOpacity>
          </View>
          
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej. Lácteos"
            placeholderTextColor={C.text3}
          />

          <Text style={styles.label}>Icono</Text>
          <View style={styles.iconGrid}>
            {Object.keys(ICONS).map(key => {
              const IconComp = ICONS[key];
              const isSelected = icon === key;
              return (
                <TouchableOpacity 
                  key={key} 
                  style={[styles.iconBtn, isSelected && styles.iconBtnSelected]}
                  onPress={() => setIcon(key)}
                >
                  <IconComp size={24} color={isSelected ? '#fff' : C.text3} />
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={[styles.submitBtn, !name.trim() && { opacity: 0.5 }]} onPress={handleSubmit} disabled={!name.trim()}>
            <Text style={styles.submitText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ProductModal({ visible, onClose, onSubmit, categories, initialData }) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [unit, setUnit] = useState('und');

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

  const UNITS = ['und', 'kg', 'g', 'L', 'ml', 'pqte'];

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBg}>
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>{initialData ? 'Editar Producto' : 'Nuevo Producto'}</Text>
            <TouchableOpacity onPress={onClose}><X size={24} color={C.text3} /></TouchableOpacity>
          </View>
          
          <Text style={styles.label}>Nombre</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Ej. Leche Deslactosada"
            placeholderTextColor={C.text3}
          />

          <Text style={styles.label}>Categoría</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {categories.map(cat => {
                const isSelected = categoryId === cat.id;
                const IconComp = ICONS[cat.icon] || Tag;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.chip, isSelected && styles.chipSelected]}
                    onPress={() => setCategoryId(cat.id)}
                  >
                    <IconComp size={16} color={isSelected ? '#fff' : C.text3} />
                    <Text style={[styles.chipText, isSelected && { color: '#fff' }]}>{cat.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <Text style={styles.label}>Unidad</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, mb: 20 }}>
            {UNITS.map(u => (
              <TouchableOpacity
                key={u}
                style={[styles.unitBtn, unit === u && styles.unitBtnSelected]}
                onPress={() => setUnit(u)}
              >
                <Text style={[styles.unitText, unit === u && { color: '#fff' }]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={[styles.submitBtn, (!name.trim() || !categoryId) && { opacity: 0.5 }]} onPress={handleSubmit} disabled={!name.trim() || !categoryId}>
            <Text style={styles.submitText}>Guardar</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    ...Shadow.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  label: {
    color: C.text3,
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.borderFocus,
    borderRadius: 12,
    padding: 14,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  iconBtn: {
    width: 48,
    height: 48,
    backgroundColor: C.surface,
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
  submitBtn: {
    backgroundColor: C.accent,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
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
  unitBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: C.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 16,
  },
  unitBtnSelected: {
    backgroundColor: C.successMuted,
    borderColor: C.success,
  },
  unitText: {
    color: C.text3,
    fontWeight: '600',
  }
});
