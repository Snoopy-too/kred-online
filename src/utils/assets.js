/**
 * Asset URL helper: resolves asset paths with correct base URL across
 * standalone dev/preview, lobby subpath hosting, and static deployments.
 */
const BASE_URL = '/game_modules/kred/';

export function getAssetUrl(path) {
  if (!path) return '';
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${BASE_URL}${cleanPath}`;
}

export function getTileImageUrl(tileId) {
  if (!tileId || tileId === 'HIDDEN') return getAssetUrl('images/___.svg');
  return getAssetUrl(`images/${encodeURIComponent(String(tileId))}.svg`);
}

export function getBoardImageUrl(numPlayers) {
  const map = {
    3: getAssetUrl('images/KREDonline_3P.png'),
    4: getAssetUrl('images/KREDonline_4P.png'),
    5: getAssetUrl('images/KREDonline_5P.png')
  };
  return map[numPlayers] || map[3];
}

export function getPieceIconUrl(type, isPawn = false) {
  if (isPawn || type === 'Pawn') return getAssetUrl('images/pawn-transparent_bg.png');
  if (type === 'Heel') return getAssetUrl('images/heel-transparent_bg.png');
  return getAssetUrl('images/mark-transparent_bg.png');
}

export function getCredibilityIconUrl(credScore) {
  return getAssetUrl(`images/${credScore}_credibility.svg`);
}
