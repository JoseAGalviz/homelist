import { useState, useEffect, useCallback } from 'react';
import { getExchangeRates, updateExchangeRate } from '../db/database';

export function useExchangeRates() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getExchangeRates();
      setRates(data);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateRate = useCallback(async (currency, rateToUSD) => {
    await updateExchangeRate(currency, rateToUSD);
    await load();
  }, [load]);

  // Retorna la tasa para una moneda dada (útil en cálculos inline)
  const getRate = useCallback((currency) => {
    if (currency === 'USD') return 1;
    const r = rates.find(r => r.currency === currency);
    return r ? r.rate_to_usd : null;
  }, [rates]);

  return { rates, loading, error, refresh: load, updateRate, getRate };
}
