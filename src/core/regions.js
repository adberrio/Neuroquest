// Cortical labels are atlas parcels, never task activations. A few functional
// terms point to explicitly identified anatomical landmarks (see regions.json).
export const groups = {
  Reasoning: ['rlpfc', 'dlpfc', 'ifg', 'ipl', 'precuneus', 'temporal', 'acc', 'anterior-insula'],
  Cerebrum: [
    'hemisphere',
    'frontal',
    'parietal',
    'temporal',
    'occipital',
    'insula',
    'cingulate',
    'white',
  ],
  'Gyri & landmarks': [
    'precentral',
    'postcentral',
    'superior-frontal',
    'superior-parietal',
    'supramarginal',
    'superior-temporal',
    'middle-temporal',
    'inferior-temporal',
    'fusiform',
    'parahippocampal',
    'cuneus',
    'lingual',
    'orbitofrontal',
    'paracentral',
  ],
  'Sulci & fissures': [
    'central',
    'lateral',
    'intraparietal',
    'calcarine',
    'parieto-occipital',
    'sts',
    'superior-frontal-sulcus',
    'precentral-sulcus',
    'postcentral-sulcus',
  ],
  'Deep structures': [
    'callosum',
    'thalamus',
    'ventral',
    'hippocampus',
    'amygdala',
    'caudate',
    'putamen',
    'pallidum',
    'accumbens',
  ],
  Ventricles: ['lateral-ventricle', 'third-ventricle', 'fourth-ventricle'],
  'Hindbrain & stem': ['cerebellum', 'brainstem'],
};
export const parcels = {
  rlpfc: [32],
  dlpfc: [3, 27],
  ifg: [18, 19, 20],
  ipl: [8, 31],
  precuneus: [25],
  acc: [2, 26],
  temporal: [1, 6, 7, 9, 15, 16, 30, 33, 34],
  frontal: [3, 12, 14, 18, 19, 20, 24, 27, 28, 32],
  parietal: [8, 17, 22, 25, 29, 31],
  occipital: [5, 11, 13, 21],
  insula: [35],
  cingulate: [2, 10, 23, 26],
  precentral: [24],
  postcentral: [22],
  'superior-frontal': [28],
  'superior-parietal': [29],
  supramarginal: [31],
  'superior-temporal': [30, 34],
  'middle-temporal': [15],
  'inferior-temporal': [9],
  fusiform: [7],
  parahippocampal: [6, 16],
  cuneus: [5],
  lingual: [13],
  orbitofrontal: [12, 14],
  paracentral: [17],
};
export const landmarks = {
  'anterior-insula': [18],
  central: [46],
  lateral: [39, 40, 41],
  intraparietal: [57],
  calcarine: [45],
  'parieto-occipital': [66],
  sts: [74],
  'superior-frontal-sulcus': [55],
  'precentral-sulcus': [69, 70],
  'postcentral-sulcus': [68],
};
export const names = {
  Cortex: 'hemisphere',
  Thalamus: 'thalamus',
  Caudate: 'caudate',
  Putamen: 'putamen',
  Pallidum: 'pallidum',
  Hippocampus: 'hippocampus',
  Amygdala: 'amygdala',
  Accumbens: 'accumbens',
  VentralDC: 'ventral',
  LateralVentricle: 'lateral-ventricle',
  ThirdVentricle: 'third-ventricle',
  FourthVentricle: 'fourth-ventricle',
  Callosum: 'callosum',
  White: 'white',
  Cerebellum: 'cerebellum',
  BrainStem: 'brainstem',
};
export const single = new Set(['third-ventricle', 'fourth-ventricle', 'callosum', 'brainstem']);
export const deep = new Set([...groups['Deep structures'], ...groups.Ventricles, 'white']);
export const medial = new Set([
  'precuneus',
  'acc',
  'cingulate',
  'cuneus',
  'lingual',
  'paracentral',
  'parieto-occipital',
  'calcarine',
]);
export const hidden = new Set(['insula', 'anterior-insula', 'lateral']);
export const ventral = new Set([
  'inferior-temporal',
  'orbitofrontal',
  'fusiform',
  'parahippocampal',
  'lingual',
]);
export const cortical = (id) => id === 'hemisphere' || !!parcels[id] || !!landmarks[id];
export const sideName = (side) => (side === 'L' ? 'Left' : side === 'R' ? 'Right' : '');
export const displayName = (regions, id, side) => (sideName(side) + ' ' + regions[id].name).trim();
export const halves = (name) => (name.endsWith('_L') ? 'L' : name.endsWith('_R') ? 'R' : '');
export const color = {
  hemisphere: '#d1b8a3',
  cerebellum: '#b99176',
  brainstem: '#d8bb91',
  white: '#e4d5b8',
  thalamus: '#be877e',
  hippocampus: '#9aab91',
  amygdala: '#c67b56',
  caudate: '#ce9e63',
  putamen: '#b26955',
  pallidum: '#dac78b',
  accumbens: '#c59381',
  ventral: '#a7a279',
  callosum: '#e9d4a4',
  'lateral-ventricle': '#77949a',
  'third-ventricle': '#7d989d',
  'fourth-ventricle': '#89a3a3',
};
const dk = [
  'hemisphere',
  'temporal',
  'acc',
  'dlpfc',
  'hemisphere',
  'cuneus',
  'parahippocampal',
  'fusiform',
  'ipl',
  'inferior-temporal',
  'cingulate',
  'occipital',
  'orbitofrontal',
  'lingual',
  'orbitofrontal',
  'middle-temporal',
  'parahippocampal',
  'paracentral',
  'ifg',
  'ifg',
  'ifg',
  'occipital',
  'postcentral',
  'cingulate',
  'precentral',
  'precuneus',
  'acc',
  'dlpfc',
  'superior-frontal',
  'superior-parietal',
  'superior-temporal',
  'supramarginal',
  'rlpfc',
  'temporal',
  'superior-temporal',
  'insula',
];
const des = Object.fromEntries(
  Object.entries(landmarks).flatMap(([k, ids]) => ids.map((i) => [i, k])),
);
// A DK bank is not the sulcus itself. Finer sulcal assignments come from Destrieux.

export function surfaceRegion(d, s) {
  return des[s] || dk[d] || 'hemisphere';
}
export function contains(id, d, s) {
  return id === 'hemisphere' || parcels[id]?.includes(d) || landmarks[id]?.includes(s) || false;
}
const codes = {
  2: 'white',
  4: 'lateral-ventricle',
  5: 'lateral-ventricle',
  7: 'cerebellum',
  8: 'cerebellum',
  10: 'thalamus',
  11: 'caudate',
  12: 'putamen',
  13: 'pallidum',
  14: 'third-ventricle',
  15: 'fourth-ventricle',
  16: 'brainstem',
  17: 'hippocampus',
  18: 'amygdala',
  26: 'accumbens',
  28: 'ventral',
  41: 'white',
  43: 'lateral-ventricle',
  44: 'lateral-ventricle',
  46: 'cerebellum',
  47: 'cerebellum',
  49: 'thalamus',
  50: 'caudate',
  51: 'putamen',
  52: 'pallidum',
  53: 'hippocampus',
  54: 'amygdala',
  58: 'accumbens',
  60: 'ventral',
  251: 'callosum',
  252: 'callosum',
  253: 'callosum',
  254: 'callosum',
  255: 'callosum',
};
export function voxel(code) {
  if (code >= 100 && code < 190) {
    const d = code % 50;
    return { id: surfaceRegion(d), d, side: code >= 150 ? 'R' : 'L' };
  }
  const id = codes[code];
  return id ? { id, side: single.has(id) ? '' : code >= 41 ? 'R' : 'L' } : null;
}
