import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, StyleSheet, ScrollView,
} from 'react-native';
import { X, ShoppingBag, Tag, MapPin } from 'lucide-react-native';
import { C } from '../constants/theme';
import { SUPPORTED_CURRENCIES, formatCurrency } from '../services/currencyService';

/**
 * Modal que aparece al tildar un ítem de la lista activa.
 * Props:
 *   visible   - boolean
 *   item      - shopping_list_item (product_name, product_unit, quantity, id)
 *   lastPrice - { price, currency } | null
 *   stores    - [{ id, name }]
 *   onSave    - async (id, price, currency, storeId) => void  (guarda precio y marca comprado)
 *   onSkip    - async (id) => void  (marca comprado sin precio)
 *   onClose   - () => void  (cancela sin marcar)
 */
export default function PurchaseModal({ visible, item, lastPrice, stores = [], onSave, onSkip, onClose }) {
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
      if (lastPrice) {
        setPrice(String(lastPrice.price));
        setCurrency(lastPrice.currency ?? 'USD');
      } else {
        setPrice('');
        setCurrency('USD');
      }
      setStoreId(null);
    }
  }, [visible, item, lastPrice]);

  const parseDecimal = (str) => {
    const val = parseFloat(String(str).replace(/\s/g, '').replace(',', '.'));
    return isFinite(val) ? val : 0;
  };

  const handleSave = useCallback(async () => {
    const p = parseDecimal(price);
    if (mounted.current) setSaving(true);
    try {
      await onSave(item.id, p, currency, storeId);
    } finally {
      if (mounted.current) setSaving(false);
    }
  }, [price, currency, storeId, item, onSave]);

  const handleSkip = useCallback(async () => {
    if (mounted.current) setSaving(true);
    try {
      await onSkip(item.id);
    } finally {
      if (mounted.current) setSaving(false);
    }
  }, [item, onSkip]);

  if (!item) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent presentationStyle="overFullScreen">
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.sheet}>
            <View style={styles.handle} />

            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <ShoppingBag size={20} color={C.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerLabel}>Registrar compra</Text>
                <Text style={styles.headerTitle} numberOfLines={1}>{item.product_name}</Text>
                <Text style={styles.headerUnit}>{item.quantity} {item.product_unit}</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <X size={16} color={C.text2} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              {/* Último precio de referencia */}
              {lastPrice && (
                <View style={styles.refBadge}>
                  <Tag size={12} color={C.warning} />
                  <Text style={styles.refText}>
                    Último precio: {formatCurrency(lastPrice.price, lastPrice.currency)}
                  </Text>
                </View>
              )}

              {/* Moneda */}
              <Text style={styles.label}>Moneda</Text>
              <View style={styles.currencyRow}>
                {SUPPORTED_CURRENCIES.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.currencyBtn, c === currency && styles.currencyBtnActive]}
                    onPress={() => setCurrency(c)}
                  >
                    <Text style={[styles.currencyText, c === currency && styles.currencyTextActive]}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Precio */}
              <Text style={styles.label}>Precio pagado</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor={C.text3}
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
              <Text style={styles.inputHint}>Opcional — usa "Sin precio" para omitirlo</Text>

              {/* Tienda */}
              {stores.length > 0 && (
                <>
                  <View style={styles.labelRow}>
                    <MapPin size={12} color={C.text3} />
                    <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>Tienda</Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: 'row', gap: 8, paddingBottom: 4 }}>
                      {stores.map(store => {
                        const sel = storeId === store.id;
                        return (
                          <TouchableOpacity
                            key={store.id}
                            style={[styles.storeChip, sel && styles.storeChipActive]}
                            onPress={() => setStoreId(sel ? null : store.id)}
                          >
                            <Text style={[styles.storeChipText, sel && styles.storeChipTextActive]}>
                              {store.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>
                </>
              )}

              {/* Acciones */}
              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.skipBtn} onPress={handleSkip} disabled={saving}>
                  <Text style={styles.skipBtnText}>Sin precio</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                  <Text style={styles.saveBtnText}>{saving ? 'Guardando…' : 'Guardar'}</Text>
                </TouchableOpacity>
              </View>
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
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.successMuted,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  headerLabel: {
    color: C.success,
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
  },
  body: {
    padding: 20,
    gap: 4,
  },
  refBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.warningMuted,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 4,
  },
  refText: {
    color: C.warning,
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    marginTop: 16,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 16,
    marginBottom: 8,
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
    paddingVertical: 10,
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
  input: {
    backgroundColor: C.surface2,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
    borderWidth: 1,
    borderColor: C.border,
    letterSpacing: -0.5,
  },
  inputHint: {
    color: C.text3,
    fontSize: 11,
    marginTop: 4,
  },
  storeChip: {
    backgroundColor: C.surface2,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  storeChipActive: {
    backgroundColor: C.accentMuted,
    borderColor: C.accent,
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
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
  skipBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: C.surface2,
    borderWidth: 1,
    borderColor: C.border,
  },
  skipBtnText: {
    color: C.text2,
    fontSize: 15,
    fontWeight: '600',
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    backgroundColor: C.success,
    shadowColor: C.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
