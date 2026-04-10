/**
 * theme.js — Paleta Dark + tokens de diseño.
 * Se usa únicamente en los casos donde NativeWind no alcanza
 * (e.g. props de color de iconos lucide, borderColor dinámico en StyleSheet).
 */

export const C = {
  // Fondos
  bg:       '#000000',
  surface:  '#1C1C1E',
  surface2: '#2C2C2E',
  surface3: '#3A3A3C',
  border:   '#38383A',
  overlay:  'rgba(0,0,0,0.65)',

  // Texto
  text1: '#FFFFFF',
  text2: 'rgba(235,235,245,0.6)',
  text3: 'rgba(235,235,245,0.3)',

  // Acento
  accent:       '#0A84FF',
  accentMuted:  'rgba(10,132,255,0.2)',
  accentStrong: 'rgba(10,132,255,0.35)',

  // Semánticos
  success:       '#30D158',
  successMuted:  'rgba(48,209,88,0.18)',
  warning:       '#FF9F0A',
  warningMuted:  'rgba(255,159,10,0.18)',
  danger:        '#FF453A',
  dangerMuted:   'rgba(255,69,58,0.18)',

  // Shadow (para elevation en Android)
  shadow: '#000000',
};

export const Shadow = {
  sm: {
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 6,
  },
  lg: {
    shadowColor: C.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.7,
    shadowRadius: 32,
    elevation: 12,
  },
};

// Colores de categorías
export const CatColor = {
  'Limpieza': '#5AC8FA',
  'Víveres':  '#30D158',
  'Proteína': '#FF6B6B',
  'Verdura':  '#34C759',
  'Otros':    '#BF5AF2',
  default:    '#0A84FF',
};
