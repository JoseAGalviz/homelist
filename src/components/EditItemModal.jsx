import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, StyleSheet, ScrollView,
} from 'react-native';
import { X, Tag } from 'lucide-react-native';
import { C } from '../constants/theme';
import { SUPPORTED_CURRENCIES, formatCurrency } from '../services/currencyService';

function CurrencySelector({ value, onChange }) {
  return (
    <View style={styles.currencyRow}>
      {SUPPORTED_CURRENCIES.map(c => (
        <TouchableOpacity
          key={c}
          style={[styles.currencyBtn, c === value && styles.currencyBtnActive]}
          onPress={() => onChange(c)}
        >
          <Text style={[styles.currencyText, c === value && styles.currencyTextActive]}>
            {c}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/**
 * Modal para editar un ítem de la lista activa.
 * Muestra el último precio registrado en listas anteriores como referencia.
 *
 * Props:
 *   visible      - boolean
 *   item         - shopping_list_item con product_name, product_unit, quantity, price, currency
 *   lastPrice    - { price, currency } | null  (último precio histórico del artículo)
 *   onClose      - () => void
 *   onSave       - (id, quantity, price, currency) => void
 */
export default function EditItemModal({ visible, item, lastPrice, stores = [], onClose, onSave }) {
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice]       = useState('');
  const [currency, setCurrency] = useState('USD');
  const [storeId, setStoreId]   = useState(null);
  const [saving, setSaving]     = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (visible && item) {
      setQuantity(String(item.quantity ?? 1));
      setStoreId(item.store_id || null);
      // Pre-fill price: use current item price, else last known price
      if (item.price && item.price > 0) {
        setPrice(String(item.price));
        setCurrency(item.currency ?? 'USD');
      } else if (lastPrice) {
        setPrice(String(lastPrice.price));
        setCurrency(lastPrice.currency ?? 'USD');
      } else {
        setPrice('');
        setCurrency('USD');
        setStoreId(null);
      }
    }
  }, [visible, item, lastPrice]);

  const parseDecimal = (str) => {
    const val = parseFloat(String(str).replace(/\s/g, '').replace(',', '.'));
    return isFinite(val) ? val : 0;
  };

  const handleSave = useCallback(async () => {
    const q = parseDecimal(quantity);
    const p = parseDecimal(price);
    if (q <= 0) return;
    if (mounted.current) setSaving(true);
    try {
      await onSave(item.id, q, p > 0 ? p : 0, currency, storeId);
      onClose();
    } finally {
      if (mounted.current) setSaving(false);
    }
  }, [quantity, price, currency, storeId, item, onSave, onClose]);

  if (!item) return null;

  const quantityValid = parseDecimal(quantity) > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.sheet}>
            {/* Handle */}
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerLabel}>Editar artículo</Text>
                <Text style={styles.headerTitle} numberOfLines={1}>
                  {item.product_name}
                </Text>
                <Text style={styles.headerUnit}>{item.product_unit}</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={16} color={C.text2} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
            >
              {/* Último precio (solo informativo) */}
              {lastPrice && (
                <View style={styles.lastPriceBadge}>
                  <Tag size={12} color={C.warning} />
                  <Text style={styles.lastPriceText}>
                    Último precio: {formatCurrency(lastPrice.price, lastPrice.currency)}
                  </Text>
                </View>
              )}

              {/* Tienda */}
              {stores.length > 0 && (
                <>
                  <Text style={styles.label}>Tienda de compra</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.storeScroll}>
                    {stores.map(store => {
                      const isSelected = storeId === store.id;
                      return (
                        <TouchableOpacity
                          key={store.id}
                          style={[styles.storeChip, isSelected && styles.storeChipSelected]}
                          onPress={() => setStoreId(isSelected ? null : store.id)}
                        >
                          <Text style={[styles.storeChipText, isSelected && styles.storeChipTextSelected]}>
                            {store.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </>
              )}

              {/* Moneda */}
              <Text style={styles.label}>Moneda</Text>
              <CurrencySelector value={currency} onChange={setCurrency} />

              {/* Precio + Cantidad */}
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Precio unitario</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="0.00"
                    placeholderTextColor={C.text3}
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="decimal-pad"
                  />
                  <Text style={styles.inputHint}>Deja vacío si no aplica</Text>
                </View>
                <View style={{ width: 100 }}>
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

              {/* Guardar */}
              <TouchableOpacity
                style={[styles.saveBtn, !quantityValid && { opacity: 0.35 }]}
                onPress={handleSave}
                disabled={!quantityValid || saving}
              >
                <Text style={styles.saveBtnText}>
                  {saving ? 'Guardando…' : 'Guardar'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
    fontWeight: '600',
  },
  headerUnit: {
    color: C.text3,
    fontSize: 13,
    marginTop: 2,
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
    gap: 4,
  },
  lastPriceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.warningMuted,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  lastPriceText: {
    color: C.warning,
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
    marginTop: 12,
  },
  currencyRow: {
    flexDirection: 'row',
    backgroundColor: C.surface2,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  currencyBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  currencyBtnActive: {
    backgroundColor: C.accent,
  },
  currencyText: {
    color: C.text2,
    fontSize: 13,
    fontWeight: '600',
  },
  currencyTextActive: {
    color: '#fff',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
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
  inputHint: {
    color: C.text3,
    fontSize: 11,
    marginTop: 4,
  },
  saveBtn: {
    marginTop: 20,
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
  saveBtnText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  storeScroll: {
    marginBottom: 4,
  },
  storeChip: {
    backgroundColor: C.surface2,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  storeChipSelected: {
    backgroundColor: C.accentMuted,
    borderColor: C.accent,
  },
  storeChipText: {
    color: C.text3,
    fontSize: 14,
    fontWeight: '500',
  },
  storeChipTextSelected: {
    color: '#fff',
  },
});
