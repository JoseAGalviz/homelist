/**
 * currencyService.js
 * Lógica de normalización de precios a USD usando las tasas almacenadas localmente.
 */

const CURRENCY_SYMBOLS = {
  USD: '$',
  COP: '$',
  VES: 'Bs.',
};

const CURRENCY_LABELS = {
  USD: 'Dólar (USD)',
  COP: 'Peso colombiano (COP)',
  VES: 'Bolívar (VES)',
};

export const SUPPORTED_CURRENCIES = ['USD', 'COP', 'VES'];

/**
 * Convierte un precio en una moneda dada a USD.
 * @param {number} price - Precio en la moneda original.
 * @param {'USD'|'COP'|'VES'} currency - Moneda del precio.
 * @param {Array<{currency: string, rate_to_usd: number}>} rates - Tasas de cambio.
 * @returns {number} Precio en USD.
 */
export function toUSD(price, currency, rates) {
  if (currency === 'USD') return price;

  const rateObj = rates.find(r => r.currency === currency);
  if (!rateObj || rateObj.rate_to_usd <= 0) {
    console.warn(`[currencyService] No rate found for ${currency}, returning raw price.`);
    return price;
  }

  return price / rateObj.rate_to_usd;
}

/**
 * Convierte un precio desde USD a la moneda destino.
 */
export function fromUSD(priceUSD, targetCurrency, rates) {
  if (targetCurrency === 'USD') return priceUSD;

  const rateObj = rates.find(r => r.currency === targetCurrency);
  if (!rateObj || rateObj.rate_to_usd <= 0) return priceUSD;

  return priceUSD * rateObj.rate_to_usd;
}

/**
 * Normaliza una lista de compras a USD y retorna el total.
 * @param {Array<{price: number, quantity: number, currency: string}>} purchases
 * @param {Array} rates
 * @returns {number}
 */
export function sumToUSD(purchases, rates) {
  return purchases.reduce((acc, p) => {
    return acc + toUSD(p.price, p.currency, rates) * p.quantity;
  }, 0);
}

/**
 * Formatea un número como moneda.
 * @param {number} amount
 * @param {'USD'|'COP'|'VES'} currency
 * @param {number} [decimals=2]
 */
export function formatCurrency(amount, currency = 'USD', decimals = 2) {
  const safe = (typeof amount === 'number' && isFinite(amount)) ? amount : 0;
  const symbol = CURRENCY_SYMBOLS[currency] ?? '';
  const formatted = safe.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${symbol}${formatted} ${currency}`;
}

/**
 * Formatea solo el valor en USD de forma compacta para el dashboard.
 */
export function formatUSD(amount) {
  const safe = (typeof amount === 'number' && isFinite(amount)) ? amount : 0;
  if (safe >= 1000) {
    return `$${(safe / 1000).toFixed(1)}K`;
  }
  return `$${safe.toFixed(2)}`;
}

export function getCurrencyLabel(currency) {
  return CURRENCY_LABELS[currency] ?? currency;
}

export function getCurrencySymbol(currency) {
  return CURRENCY_SYMBOLS[currency] ?? '';
}

/**
 * Compara los últimos precios de un producto (normalizados a USD)
 * y retorna la variación porcentual respecto al precio más reciente.
 * @param {Array<{price, currency, date, store_name, rate_to_usd}>} history
 * @param {Array} rates
 * @returns {{ entries: Array, trend: 'up'|'down'|'stable' }}
 */
export function analyzePriceHistory(history, rates) {
  const entries = history.map(h => ({
    date: h.date,
    store: h.store_name ?? 'Sin tienda',
    originalPrice: h.price,
    currency: h.currency,
    priceUSD: toUSD(h.price, h.currency, rates),
  }));

  let trend = 'stable';
  if (entries.length >= 2) {
    const latest = entries[0].priceUSD;
    const prev   = entries[1].priceUSD;
    if (latest > prev * 1.01)  trend = 'up';
    if (latest < prev * 0.99)  trend = 'down';
  }

  return { entries, trend };
}
