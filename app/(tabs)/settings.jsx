import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DollarSign, RefreshCw, Check, Clock } from 'lucide-react-native';
import { useExchangeRates } from '../../src/hooks/useExchangeRates';
import { C, Shadow } from '../../src/constants/theme';

const CURRENCY_INFO = {
  COP: { name: 'Peso Colombiano', flag: '🇨🇴', hint: 'Ej: 4100 COP por 1 USD' },
  VES: { name: 'Bolívar Venezolano', flag: '🇻🇪', hint: 'Ej: 36.50 VES por 1 USD' },
};

function RateCard({ currency, rate, onUpdate }) {
  const info = CURRENCY_INFO[currency] ?? {};
  const [value, setValue]   = useState(rate?.toString() ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  useEffect(() => { setValue(rate?.toString() ?? ''); }, [rate]);

  const handleSave = async () => {
    const num = parseFloat(value.replace(',', '.'));
    if (isNaN(num) || num <= 0) { Alert.alert('Valor inválido', 'Ingresa un número positivo.'); return; }
    setSaving(true);
    try {
      await onUpdate(currency, num);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally { setSaving(false); }
  };

  const changed = parseFloat(value.replace(',', '.')) !== rate;

  return (
    <View style={styles.rateCard}>
      {/* Header */}
      <View className="flex-row items-center gap-3 mb-2">
        <Text style={{ fontSize: 28 }}>{info.flag}</Text>
        <View className="flex-1">
          <Text className="text-white text-[15px] font-medium">{info.name}</Text>
          <Text className="text-label-tertiary text-xs">{currency}</Text>
        </View>
        <View className="items-end">
          <Text className="text-label-tertiary text-[10px] uppercase tracking-wider">Tasa actual</Text>
          <Text className="text-white text-[17px] font-bold">
            {rate?.toLocaleString() ?? '—'}
          </Text>
        </View>
      </View>

      <Text className="text-label-tertiary text-xs mb-3">{info.hint}</Text>

      {/* Input row */}
      <View className="flex-row gap-2">
        <View
          className="flex-1 flex-row items-center rounded-2xl border px-3 gap-2"
          style={{ backgroundColor: C.surface2, borderColor: C.border }}
        >
          <Text className="text-label-tertiary text-xs">1 USD =</Text>
          <TextInput
            className="flex-1 text-white font-semibold text-[17px]"
            style={{ paddingVertical: 12 }}
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={C.text3}
          />
          <Text className="text-label-tertiary text-xs font-semibold">{currency}</Text>
        </View>
        <TouchableOpacity
          className="w-11 h-11 rounded-2xl justify-center items-center"
          style={{
            backgroundColor: saved ? C.success : C.accent,
            opacity: !changed ? 0.3 : 1,
            ...Shadow.sm,
          }}
          onPress={handleSave}
          disabled={!changed || saving}
        >
          {saving   ? <ActivityIndicator size="small" color="#fff" />
          : saved   ? <Check size={18} color="#fff" />
                    : <RefreshCw size={18} color="#fff" />
          }
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Settings() {
  const { rates, loading, updateRate } = useExchangeRates();

  const getRate = useCallback(c => rates.find(r => r.currency === c)?.rate_to_usd ?? null, [rates]);
  const getDate = useCallback(c => {
    const r = rates.find(r => r.currency === c);
    return r?.updated_at ? new Date(r.updated_at).toLocaleDateString('es-CO') : null;
  }, [rates]);

  return (
    <SafeAreaView className="flex-1 bg-dark-bg" edges={['top']}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View className="px-4 pt-4 pb-6">
            <Text className="text-white font-bold" style={{ fontSize: 34, letterSpacing: 0.3 }}>
              Configuración
            </Text>
          </View>

          {/* Sección: Tasas */}
          <View className="mx-4 mb-6">
            <View className="flex-row items-center gap-2 mb-1">
              <View className="w-7 h-7 rounded-xl justify-center items-center" style={{ backgroundColor: C.accentMuted }}>
                <DollarSign size={15} color={C.accent} />
              </View>
              <Text className="text-white text-xl font-semibold">Tasas de Cambio</Text>
            </View>
            <Text className="text-label-tertiary text-sm leading-5 mb-4">
              Actualiza manualmente para normalizar todos los gastos a USD en el Dashboard.
            </Text>

            {loading ? (
              <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} />
            ) : (
              ['COP', 'VES'].map(currency => (
                <View key={currency}>
                  <RateCard currency={currency} rate={getRate(currency)} onUpdate={updateRate} />
                  {getDate(currency) && (
                    <View className="flex-row items-center gap-1 mb-3 mt-1 px-1">
                      <Clock size={11} color={C.text3} />
                      <Text className="text-label-tertiary text-[11px]">
                        Actualizado: {getDate(currency)}
                      </Text>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>

          {/* Acerca de */}
          <View style={styles.aboutCard}>
            <Text className="text-white text-2xl font-bold mb-2">Homelist</Text>
            <Text className="text-label-tertiary text-sm text-center leading-5 mb-3">
              Gestión de inventario y compras.{'\n'}
              100% offline — tus datos viven en tu dispositivo.
            </Text>
            <View
              className="px-3 py-1 rounded-full"
              style={{ backgroundColor: C.accentMuted }}
            >
              <Text className="text-xs font-semibold" style={{ color: C.accent }}>
                v1.0.0 · Local-First
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rateCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 4,
    ...Shadow.sm,
  },
  aboutCard: {
    backgroundColor: C.surface,
    borderRadius: 22,
    padding: 20,
    marginHorizontal: 16,
    alignItems: 'center',
    ...Shadow.sm,
  },
});
