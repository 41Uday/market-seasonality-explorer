export const VOL_COLORS = {
  low: '#a5d6a7', // green
  med: '#ffe082', // yellow/orange
  high: '#ef9a9a', // red
};

export const LIQ_PATTERNS = [
  'none', // low
  'linear-gradient(135deg, #bbdefb 15%, #e3f2fd 85%)', // med
  'repeating-linear-gradient(135deg, #fbc02d 0 3px, #fffde7 4px 10px)', // high
];

export const PERF_COLORS = {
  pos: '#43a047',
  neg: '#e53935',
  neu: '#757575',
};

export const THEME_COLORS = [
  { name: 'Default', palette: VOL_COLORS },
  {
    name: 'High Contrast',
    palette: { low: '#00ff00', med: '#ffff00', high: '#ff0000' },
  },
  {
    name: 'Colorblind',
    palette: { low: '#e0e0e0', med: '#9e9e9e', high: '#212121' },
  },
];

export const ASSETS = [
  { id: 'BTCUSDT', name: 'Bitcoin' },
  { id: 'ETHUSDT', name: 'Ethereum' },
  { id: 'LTCUSDT', name: 'Litecoin' },
  { id: 'BNBUSDT', name: 'BNB' },
];
