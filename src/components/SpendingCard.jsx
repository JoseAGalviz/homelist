import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react-native';
import { C, Shadow } from '../constants/theme';
import { formatUSD } from '../services/currencyService';

const MONTHS = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function MiniBar({ month, value, maxValue, isCurrent }) {
  const ratio    = maxValue > 0 ? value / maxValue : 0;
  const monthIdx = month ? parseInt(month.split('-')[1], 10) - 1 : 0;

  return (
    <View style={styles.barCol}>
      <View style={[styles.barTrack, { backgroundColor: C.surface3 }]}>
        <View
          style={{
            width: '100%',
            height: `${Math.max(ratio * 100, 4)}%`,
            backgroundColor: isCurrent ? C.accent : C.surface2,
            borderRadius: 3,
          }}
        />
      </View>
      <Text style={[styles.barLabel, { color: isCurrent ? C.accent : C.text3 }]}>
        {MONTHS[monthIdx] ?? ''}
      </Text>
    </View>
  );
}

function SpendingCard({ monthlyTotal, trendData, categoryBreakdown }) {
  const now          = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const maxVal       = Math.max(...trendData.map(d => d.total_usd), 0.01);

  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = trendData.find(d => {
    const date = new Date(d.month + '-01');
    return date.getMonth() === prevMonthDate.getMonth() && date.getFullYear() === prevMonthDate.getFullYear();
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
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.cardHeaderLabel}>Gasto este mes</Text>
          <Text style={styles.cardHeaderAmount}>{formatUSD(monthlyTotal)}</Text>
        </View>
        {trendPct !== 0 && (
          <View style={[styles.trendBadge, { backgroundColor: `${trendColor}22` }]}>
            <TrendIcon size={13} color={trendColor} />
            <Text style={[styles.trendText, { color: trendColor }]}>
              {Math.abs(trendPct).toFixed(1)}%
            </Text>
          </View>
        )}
      </View>

      {trendData.length > 0 && (
        <View style={styles.chartRow}>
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

      {categoryBreakdown.length > 0 && (
        <View style={styles.breakdown}>
          <Text style={styles.breakdownLabel}>Por categoría</Text>
          {categoryBreakdown.slice(0, 4).map(cat => {
            const pct = monthlyTotal > 0 ? (cat.total_usd / monthlyTotal) * 100 : 0;
            return (
              <View key={cat.category_name} style={styles.breakdownRow}>
                <Text style={styles.breakdownCat} numberOfLines={1}>{cat.category_name}</Text>
                <View style={[styles.breakdownBar, { backgroundColor: C.surface3 }]}>
                  <View style={{ width: `${pct}%`, height: '100%', backgroundColor: C.accent, borderRadius: 4 }} />
                </View>
                <Text style={styles.breakdownAmount}>{formatUSD(cat.total_usd)}</Text>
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  cardHeaderLabel: {
    color: C.text3,
    fontSize: 12,
    marginBottom: 4,
  },
  cardHeaderAmount: {
    color: '#fff',
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: -1.5,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 64,
    marginBottom: 20,
  },
  barCol: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: '100%',
    height: '85%',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  barLabel: {
    fontSize: 10,
    marginTop: 4,
  },
  breakdown: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 14,
  },
  breakdownLabel: {
    color: C.text3,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  breakdownCat: {
    color: C.text2,
    fontSize: 12,
    width: 64,
  },
  breakdownBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  breakdownAmount: {
    color: C.text3,
    fontSize: 12,
    width: 52,
    textAlign: 'right',
  },
});
