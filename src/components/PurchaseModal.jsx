import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform,
  ActivityIndicator, StyleSheet,
} from 'react-native';
import { X, Store, Plus } from 'lucide-react-native';
import { C, Shadow } from '../constants/theme';
import { SUPPORTED_CURRENCIES } from '../services/currencyService';

// ─── Selector de moneda ───────────────────────────────────────────────────────
function CurrencySelector({ value, onChange }) {
  return (
    <View className="flex-row bg-dark-surface2 rounded-2xl p-1 gap-1">
      {SUPPORTED_CURRENCIES.map(c => (
        <TouchableOpacity
          key={c}
          className="flex-1 py-2 rounded-xl items-center"
          style={c === value ? { backgroundColor: C.accent } : undefined}
          onPress={() => onChange(c)}
        >
          <Text
            className="text-sm font-semibold"
            style={{ color: c === value ? '#fff' : C.text2 }}
          >
            {c}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

// ─── Selector de tienda ───────────────────────────────────────────────────────
function StoreSelector({ stores, value, onChange, onNewStore }) {
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    const t = newName.trim();
    if (!t) return;
    onNewStore(t);
    setNewName('');
    setShowNew(false);
  };

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row gap-2 pb-1">
          {stores.map(s => (
            <TouchableOpacity
              key={s.id}
              className="flex-row items-center gap-1.5 px-3 py-2 rounded-full border"
              style={{
                backgroundColor: value === s.id ? C.accent : C.surface2,
                borderColor:     value === s.id ? C.accent : C.border,
              }}
              onPress={() => onChange(s.id)}
            >
              <Store size={11} color={value === s.id ? '#fff' : C.text2} />
              <Text
                className="text-xs font-medium"
                style={{ color: value === s.id ? '#fff' : C.text2 }}
              >
                {s.name}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            className="flex-row items-center gap-1.5 px-3 py-2 rounded-full border"
            style={{ backgroundColor: C.accentMuted, borderColor: C.accentStrong }}
            onPress={() => setShowNew(v => !v)}
          >
            <Plus size={11} color={C.accent} />
            <Text className="text-xs font-semibold" style={{ color: C.accent }}>Nueva</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {showNew && (
        <View className="flex-row gap-2 mt-2">
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Nombre de la tienda"
            placeholderTextColor={C.text3}
            value={newName}
            onChangeText={setNewName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleAdd}
          />
          <TouchableOpacity
            className="px-4 rounded-xl justify-center"
            style={{ backgroundColor: C.accent }}
            onPress={handleAdd}
          >
            <Text className="text-white text-sm font-semibold">Añadir</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ─── Modal principal ──────────────────────────────────────────────────────────
export default function PurchaseModal({ visible, product, stores, onClose, onSubmit }) {
  const [price, setPrice]         = useState('');
  const [quantity, setQuantity]   = useState('1');
  const [currency, setCurrency]   = useState('USD');
  const [storeId, setStoreId]     = useState(null);
  const [storeName, setStoreName] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) { setPrice(''); setQuantity('1'); setCurrency('USD'); setStoreId(null); setStoreName(null); }
  }, [visible]);

  const handleSubmit = useCallback(async () => {
    const p = parseFloat(price.replace(',', '.'));
    const q = parseFloat(quantity.replace(',', '.'));
    if (!p || p <= 0 || !q || q <= 0) return;
    setSubmitting(true);
    try {
      await onSubmit({ product_id: product.id, store_id: storeId, store_name: storeName, price: p, currency, quantity: q });
      onClose();
    } finally { setSubmitting(false); }
  }, [price, quantity, currency, storeId, storeName, product, onSubmit, onClose]);

  if (!product) return null;
  const isValid = parseFloat(price) > 0 && parseFloat(quantity) > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View className="flex-1 justify-end" style={{ backgroundColor: C.overlay }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.sheet}>
            {/* Handle */}
            <View className="w-9 h-1 rounded-full self-center mt-2.5 mb-1" style={{ backgroundColor: C.surface3 }} />

            {/* Header */}
            <View className="flex-row justify-between items-start px-5 py-4" style={styles.headerBorder}>
              <View>
                <Text className="text-label-tertiary text-xs mb-1">Registrar compra</Text>
                <Text className="text-white text-xl font-semibold" numberOfLines={1}>
                  {product.name}
                </Text>
              </View>
              <TouchableOpacity
                className="w-8 h-8 rounded-full justify-center items-center"
                style={{ backgroundColor: C.surface2 }}
                onPress={onClose}
              >
                <X size={16} color={C.text2} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: 20, gap: 4 }} keyboardShouldPersistTaps="handled">
              {/* Moneda */}
              <Text style={styles.label}>Moneda</Text>
              <CurrencySelector value={currency} onChange={setCurrency} />

              {/* Precio + Cantidad */}
              <View className="flex-row gap-3 mt-2">
                <View className="flex-1">
                  <Text style={styles.label}>Precio unitario</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    placeholderTextColor={C.text3}
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={{ width: 96 }}>
                  <Text style={styles.label}>Cantidad</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="1"
                    placeholderTextColor={C.text3}
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              {/* Tienda */}
              <Text style={[styles.label, { marginTop: 12 }]}>Tienda</Text>
              <StoreSelector
                stores={stores}
                value={storeId}
                onChange={id => { setStoreId(id); setStoreName(null); }}
                onNewStore={n => { setStoreName(n); setStoreId(null); }}
              />
              {storeName && (
                <Text className="text-xs mt-1" style={{ color: C.accent }}>
                  Nueva tienda: "{storeName}"
                </Text>
              )}

              {/* Botón */}
              <TouchableOpacity
                style={[styles.submitBtn, !isValid && { opacity: 0.35 }]}
                onPress={handleSubmit}
                disabled={!isValid || submitting}
              >
                {submitting
                  ? <ActivityIndicator color="#fff" />
                  : <Text className="text-white text-[17px] font-semibold">Registrar compra</Text>
                }
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 40,
    maxHeight: '92%',
  },
  headerBorder: {
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  label: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    backgroundColor: C.surface2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 17,
    color: '#fff',
    borderWidth: 1,
    borderColor: C.border,
  },
  submitBtn: {
    marginTop: 24,
    backgroundColor: C.accent,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: C.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
});
