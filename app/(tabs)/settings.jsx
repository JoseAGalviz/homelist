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
      <View style={styles.rateCardHeader}>
        <Text style={styles.rateFlag}>{info.flag}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.rateName}>{info.name}</Text>
          <Text style={styles.rateCurrencyCode}>{currency}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.rateCurrentLabel}>Tasa actual</Text>
          <Text style={styles.rateCurrentValue}>
            {rate?.toLocaleString() ?? '—'}
          </Text>
        </View>
      </View>

      <Text style={styles.rateHint}>{info.hint}</Text>

      <View style={styles.rateInputRow}>
        <View style={styles.rateInputWrap}>
          <Text style={styles.rateInputPrefix}>1 USD =</Text>
          <TextInput
            style={styles.rateInput}
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={C.text3}
          />
          <Text style={styles.rateInputSuffix}>{currency}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.rateSaveBtn,
            { backgroundColor: saved ? C.success : C.accent, opacity: !changed ? 0.3 : 1 },
          ]}
          onPress={handleSave}
          disabled={!changed || saving}
        >
          {saving  ? <ActivityIndicator size="small" color="#fff" />
          : saved  ? <Check size={18} color="#fff" />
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
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.screenHeader}>
            <Text style={styles.screenTitle}>Configuración</Text>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.sectionIcon}>
                <DollarSign size={15} color={C.accent} />
              </View>
              <Text style={styles.sectionTitle}>Tasas de Cambio</Text>
            </View>
            <Text style={styles.sectionDesc}>
              Actualiza manualmente para normalizar todos los gastos a USD en el Dashboard.
            </Text>

            {loading ? (
              <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} />
            ) : (
              ['COP', 'VES'].map(currency => (
                <View key={currency}>
                  <RateCard currency={currency} rate={getRate(currency)} onUpdate={updateRate} />
                  {getDate(currency) && (
                    <View style={styles.dateRow}>
                      <Clock size={11} color={C.text3} />
                      <Text style={styles.dateText}>
                        Actualizado: {getDate(currency)}
                      </Text>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>

          <View style={styles.aboutCard}>
            <Text style={styles.aboutTitle}>Homelist</Text>
            <Text style={styles.aboutDesc}>
              Gestión de inventario y compras.{'\n'}
              100% offline — tus datos viven en tu dispositivo.
            </Text>
            <View style={styles.versionBadge}>
              <Text style={styles.versionText}>v1.0.0 · Local-First</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingBottom: 24,
  },
  screenTitle: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: C.accentMuted,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  sectionDesc: {
    color: C.text3,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  dateText: {
    color: C.text3,
    fontSize: 11,
  },
  rateCard: {
    backgroundColor: C.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 4,
    ...Shadow.sm,
  },
  rateCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  rateFlag: {
    fontSize: 28,
  },
  rateName: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '500',
  },
  rateCurrencyCode: {
    color: C.text3,
    fontSize: 12,
  },
  rateCurrentLabel: {
    color: C.text3,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rateCurrentValue: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  rateHint: {
    color: C.text3,
    fontSize: 12,
    marginBottom: 12,
  },
  rateInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  rateInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
    backgroundColor: C.surface2,
    borderColor: C.border,
  },
  rateInputPrefix: {
    color: C.text3,
    fontSize: 12,
  },
  rateInput: {
    flex: 1,
    color: '#fff',
    fontWeight: '600',
    fontSize: 17,
    paddingVertical: 12,
  },
  rateInputSuffix: {
    color: C.text3,
    fontSize: 12,
    fontWeight: '600',
  },
  rateSaveBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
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
  aboutTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  aboutDesc: {
    color: C.text3,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  versionBadge: {
    backgroundColor: C.accentMuted,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  versionText: {
    color: C.accent,
    fontSize: 12,
    fontWeight: '600',
  },
});
