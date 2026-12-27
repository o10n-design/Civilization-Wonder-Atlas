/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CivSeriesGame = 'civ1' | 'civ2' | 'civ3' | 'civ4' | 'civ5' | 'civ6' | 'civ7';

export interface CivSeriesLogoInfo {
  id: CivSeriesGame;
  title: string;
  romanNumeral: string;
  lightSvgUrl: string;
  darkSvgUrl: string;
  illustrationPngUrl: string;
}

export const CIV_SERIES_LOGOS: Record<CivSeriesGame, CivSeriesLogoInfo> = {
  civ1: {
    id: 'civ1',
    title: 'Civilization I',
    romanNumeral: 'I',
    lightSvgUrl: '/assets/civ-logos/light/civ1.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ1.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ1.png',
  },
  civ2: {
    id: 'civ2',
    title: 'Civilization II',
    romanNumeral: 'II',
    lightSvgUrl: '/assets/civ-logos/light/civ2.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ2.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ2.png',
  },
  civ3: {
    id: 'civ3',
    title: 'Civilization III',
    romanNumeral: 'III',
    lightSvgUrl: '/assets/civ-logos/light/civ3.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ3.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ3.png',
  },
  civ4: {
    id: 'civ4',
    title: 'Civilization IV',
    romanNumeral: 'IV',
    lightSvgUrl: '/assets/civ-logos/light/civ4.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ4.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ4.png',
  },
  civ5: {
    id: 'civ5',
    title: 'Civilization V',
    romanNumeral: 'V',
    lightSvgUrl: '/assets/civ-logos/light/civ5.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ5.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ5.png',
  },
  civ6: {
    id: 'civ6',
    title: 'Civilization VI',
    romanNumeral: 'VI',
    lightSvgUrl: '/assets/civ-logos/light/civ6.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ6.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ6.png',
  },
  civ7: {
    id: 'civ7',
    title: 'Civilization VII',
    romanNumeral: 'VII',
    lightSvgUrl: '/assets/civ-logos/light/civ7.svg',
    darkSvgUrl: '/assets/civ-logos/dark/civ7.svg',
    illustrationPngUrl: '/assets/civ-logos/illustration/civ7.png',
  },
};

export const WONDER_TYPE_LOGOS = {
  world_wonder: {
    title: 'World Wonder',
    abbr: 'WW',
    lightSvgUrl: '/assets/civ-logos/light/world_wonder.svg',
    darkSvgUrl: '/assets/civ-logos/dark/world_wonder.svg',
  },
  natural_wonder: {
    title: 'Natural Wonder',
    abbr: 'NW',
    lightSvgUrl: '/assets/civ-logos/light/natural_wonder.svg',
    darkSvgUrl: '/assets/civ-logos/dark/natural_wonder.svg',
  },
};

export type CivLogoVariant = 'light' | 'dark' | 'illustration' | 'auto';

/**
 * Returns the logo URL for a Civilization series game.
 * Supports keys like 'civ5', 'civ6', 'civ7', '1', '6', etc.
 * When variant is 'auto', it uses theme ('dark' | 'light') to pick the appropriate SVG.
 */
export function getCivSeriesLogo(
  game: string | number | undefined,
  variant: CivLogoVariant = 'illustration',
  theme: 'dark' | 'light' = 'dark'
): string | undefined {
  if (!game) return undefined;
  const key = String(game).toLowerCase().replace(/[^a-z0-9]/g, '');
  const normalizedKey: CivSeriesGame | undefined = key.startsWith('civ')
    ? (key as CivSeriesGame)
    : (`civ${key}` as CivSeriesGame);

  const info = CIV_SERIES_LOGOS[normalizedKey];
  if (!info) return undefined;

  if (variant === 'illustration') return info.illustrationPngUrl;
  if (variant === 'light') return info.lightSvgUrl;
  if (variant === 'dark') return info.darkSvgUrl;
  // 'auto' picks based on app theme
  return theme === 'dark' ? info.darkSvgUrl : info.lightSvgUrl;
}

/**
 * Returns the wonder category badge icon URL (World Wonder vs Natural Wonder).
 * Supports light and dark plain versions based on variant/theme.
 */
export function getWonderTypeLogo(
  type: string,
  variant: 'light' | 'dark' | 'auto' = 'auto',
  theme: 'dark' | 'light' = 'dark'
): string {
  const normalized = type === 'natural_wonder' ? 'natural_wonder' : 'world_wonder';
  const info = WONDER_TYPE_LOGOS[normalized as keyof typeof WONDER_TYPE_LOGOS];
  if (!info) return '';
  if (variant === 'light') return info.lightSvgUrl;
  if (variant === 'dark') return info.darkSvgUrl;
  return theme === 'dark' ? info.darkSvgUrl : info.lightSvgUrl;
}
