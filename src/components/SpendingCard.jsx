import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react-native';
import { C, Shadow } from '../constants/theme';
import { formatUSD } from '../services/currencyService';

const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function MiniBar({ month, value, maxValue, isCurrent }) {
  const ratio   = maxValue > 0 ? value / maxValue : 0;
  const monthIdx = month ? parseInt(month.split('-')[1], 10) - 1 : 0;

  return (
    <View className="flex-1 items-center justify-end h-full">
      <View className="w-full justify-end overflow-hidden rounded-t-sm" style={{ height: '85%', backgroundColor: C.surface3 }}>
        <View
          style={{
            width: '100%',
            height: `${Math.max(ratio * 100, 4)}%`,
            backgroundColor: isCurrent ? C.accent : C.surface2,
            borderRadius: 3,
          }}
        />
      </View>
      <Text
        className="text-[10px] mt-1"
        style={{ color: isCurrent ? C.accent : C.text3 }}
      >
        {MONTHS[monthIdx] ?? ''}
      </Text>
    </View>
  );
}

function SpendingCard({ monthlyTotal, trendData, categoryBreakdown }) {
  const now          = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const maxVal       = Math.max(...trendData.map(d => d.total_usd), 0.01);

  const prevMonth = trendData.find(d => {
    const date = new Date(d.month + '-01');
    return date.getMonth() === now.getMonth() - 1 && date.getFullYear() === now.getFullYear();
  });

  let trend = 'stable', trendPct = 0;
  if (prevMonth && prevMonth.total_usd > 0) {
    trendPct = ((monthlyTotal - prevMonth.total_usd) / prevMonth.total_usd) * 100;
    if (trendPct > 2)  trend = 'up';
    if (trendPct < -2) trend = 'down';
  }

  const TrendIcon  = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? C.danger : trend === 'down' ? C.success : C.text3;

  return (
    <View style={styles.card}>
      {/* Encabezado */}
      <View className="flex-row justify-between items-start mb-5">
        <View>
          <Text className="text-label-tertiary text-xs mb-1">Gasto este mes</Text>
          <Text className="text-white font-bold" style={{ fontSize: 38, letterSpacing: -1.5 }}>
            {formatUSD(monthlyTotal)}
          </Text>
        </View>
        {trendPct !== 0 && (
          <View
            className="flex-row items-center gap-1 rounded-full px-2 py-1"
            style={{ backgroundColor: `${trendColor}22` }}
          >
            <TrendIcon size={13} color={trendColor} />
            <Text className="text-xs font-semibold" style={{ color: trendColor }}>
              {Math.abs(trendPct).toFixed(1)}%
            </Text>
          </View>
        )}
      </View>

      {/* Mini gráfico */}
      {trendData.length > 0 && (
        <View className="flex-row items-end gap-1 mb-5" style={{ height: 64 }}>
          {trendData.map(d => (
            <MiniBar
              key={d.month}
              month={d.month}
              value={d.total_usd}
              maxValue={maxVal}
              isCurrent={d.month === currentMonth}
            />
          ))}
        </View>
      )}

      {/* Breakdown por categoría */}
      {categoryBreakdown.length > 0 && (
        <View style={styles.breakdown}>
          <Text className="text-label-tertiary text-[11px] font-semibold uppercase tracking-widest mb-2">
            Por categoría
          </Text>
          {categoryBreakdown.slice(0, 4).map(cat => {
            const pct = monthlyTotal > 0 ? (cat.total_usd / monthlyTotal) * 100 : 0;
            return (
              <View key={cat.category_name} className="flex-row items-center gap-2 mb-2">
                <Text className="text-label-secondary text-xs" style={{ width: 64 }} numberOfLines={1}>
                  {cat.category_name}
                </Text>
                <View className="flex-1 h-1 rounded-full overflow-hidden" style={{ backgroundColor: C.surface3 }}>
                  <View style={{ width: `${pct}%`, height: '100%', backgroundColor: C.accent, borderRadius: 4 }} />
                </View>
                <Text className="text-label-tertiary text-xs" style={{ width: 52, textAlign: 'right' }}>
                  {formatUSD(cat.total_usd)}
                </Text>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default memo(SpendingCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.surface,
    borderRadius: 22,
    padding: 20,
    marginHorizontal: 16,
    ...Shadow.md,
  },
  breakdown: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 14,
  },
});
