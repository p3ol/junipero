export declare type LogoProduct =
  | 'poool'
  | 'access'
  | 'engage'
  | 'flow'
  | 'split'
  | 'pages'
  | 'junipero'
  | 'konqueror'
  | 'darwin';

export const productNames: Record<LogoProduct, string> = {
  poool: 'Poool',
  access: 'Access',
  engage: 'Engage',
  flow: 'Flow',
  split: 'Split',
  pages: 'Pages',
  junipero: 'Junipero',
  konqueror: 'Konqueror',
  darwin: 'Darwin',
};

const gradients: Record<LogoProduct, string[]> = {
  poool: [
    'radial-gradient(55% 55% at 72% 28%, rgb(255 255 255 / 0.14) 0%, ' +
      'rgb(255 255 255 / 0) 100%)',
    'conic-gradient(from 180deg at 50% 50%, rgb(40 40 40) 0%, ' +
      'rgb(48 48 48) 12.5%, rgb(69 69 69) 25%, rgb(99 99 99) 37.5%, ' +
      'rgb(133 133 133) 50%, rgb(167 167 167) 62.5%, ' +
      'rgb(197 197 197) 75%, rgb(218 218 218) 87.5%, ' +
      'rgb(226 226 226) 100%)',
  ],
  access: [
    'conic-gradient(from 155deg at 50% 20%, rgb(236 236 236) 0%, ' +
      'rgb(120 120 120) 13.89%, rgb(52 52 52) 13.89%, ' +
      'rgb(150 150 150) 100%)',
  ],
  engage: [
    'radial-gradient(60% 60% at 30% 30%, rgb(255 255 255 / 0.1) 0%, ' +
      'rgb(255 255 255 / 0) 100%)',
    'conic-gradient(from 90deg at 50% 52%, rgb(40 40 40) 0%, ' +
      'rgb(48 48 48) 12.5%, rgb(69 69 69) 25%, rgb(98 98 98) 37.5%, ' +
      'rgb(132 132 132) 50%, rgb(166 166 166) 62.5%, ' +
      'rgb(195 195 195) 75%, rgb(216 216 216) 87.5%, ' +
      'rgb(224 224 224) 100%)',
  ],
  flow: [
    'conic-gradient(from 90deg at 38% 32%, rgb(40 40 40) 0%, ' +
      'rgb(40 40 40 / 0) 30%, rgb(228 228 228 / 0) 70%, ' +
      'rgb(228 228 228) 100%)',
    'conic-gradient(from 90deg at 50% 60%, rgb(46 46 46) 0%, ' +
      'rgb(46 46 46 / 0) 30%, rgb(210 210 210 / 0) 70%, ' +
      'rgb(210 210 210) 100%)',
    'linear-gradient(90deg, rgb(200 200 200) 0%, rgb(194 194 194) 12.5%, ' +
      'rgb(180 180 180) 25%, rgb(159 159 159) 37.5%, ' +
      'rgb(135 135 135) 50%, rgb(111 111 111) 62.5%, rgb(90 90 90) 75%, ' +
      'rgb(76 76 76) 87.5%, rgb(70 70 70) 100%)',
  ],
  split: [
    'conic-gradient(from 90deg at 60% 40%, rgb(44 44 44) 0%, ' +
      'rgb(44 44 44 / 0) 30%, rgb(228 228 228 / 0) 70%, ' +
      'rgb(228 228 228) 100%)',
    'conic-gradient(from 270deg at 40% 60%, rgb(44 44 44) 0%, ' +
      'rgb(44 44 44 / 0) 30%, rgb(228 228 228 / 0) 70%, ' +
      'rgb(228 228 228) 100%)',
    'linear-gradient(180deg, rgb(170 170 170) 0%, ' +
      'rgb(167 167 167) 12.5%, rgb(158 158 158) 25%, ' +
      'rgb(145 145 145) 37.5%, rgb(130 130 130) 50%, ' +
      'rgb(115 115 115) 62.5%, rgb(102 102 102) 75%, ' +
      'rgb(93 93 93) 87.5%, rgb(90 90 90) 100%)',
  ],
  pages: [
    'radial-gradient(55% 55% at 60% 25%, rgb(255 255 255 / 0.14) 0%, ' +
      'rgb(255 255 255 / 0) 100%)',
    'conic-gradient(from 180deg at 42% 50%, rgb(226 226 226) 0%, ' +
      'rgb(218 218 218) 12.5%, rgb(197 197 197) 25%, ' +
      'rgb(167 167 167) 37.5%, rgb(133 133 133) 50%, ' +
      'rgb(99 99 99) 62.5%, rgb(69 69 69) 75%, rgb(48 48 48) 87.5%, ' +
      'rgb(40 40 40) 100%)',
  ],
  junipero: [
    'conic-gradient(from 0deg at 60% 52%, rgb(226 226 226) 0%, ' +
      'rgb(218 218 218) 12.5%, rgb(197 197 197) 25%, ' +
      'rgb(167 167 167) 37.5%, rgb(133 133 133) 50%, ' +
      'rgb(99 99 99) 62.5%, rgb(69 69 69) 75%, rgb(48 48 48) 87.5%, ' +
      'rgb(40 40 40) 100%)',
  ],
  konqueror: [
    'conic-gradient(from 50deg at 48% 50%, rgb(236 236 236) 0%, ' +
      'rgb(120 120 120) 22.22%, rgb(52 52 52) 22.22%, ' +
      'rgb(150 150 150) 100%)',
  ],
  darwin: [
    'conic-gradient(from 270deg at 50% 50%, rgb(248 248 248) 0%, ' +
      'rgb(180 180 180) 50%, rgb(24 24 24) 100%)',
  ],
};

export const getLogoBackground = (product: LogoProduct) => [
  'radial-gradient(95% 95% at 50% 45%, rgb(0 0 0 / 0) 0%, ' +
    'rgb(0 0 0 / 0) 60%, rgb(0 0 0 / 0.35) 100%)',
  ...gradients[product],
].join(', ');
