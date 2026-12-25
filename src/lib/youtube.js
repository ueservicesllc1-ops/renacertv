/**
 * Extrae el ID de video de YouTube desde cualquier formato de URL o ID directo.
 * Soporta:
 *  - https://www.youtube.com/watch?v=VIDEO_ID
 *  - https://youtu.be/VIDEO_ID
 *  - https://www.youtube.com/embed/VIDEO_ID
 *  - https://www.youtube.com/live/VIDEO_ID
 *  - https://www.youtube.com/shorts/VIDEO_ID
 *  - VIDEO_ID (11 caracteres)
 */
export function extractYouTubeId(input) {
  if (!input) return '';
  const trimmed = String(input).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace('/', '').split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : '';
    }
    const vParam = url.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

    const match = url.pathname.match(/\/(embed|live|shorts|v)\/([a-zA-Z0-9_-]{11})/);
    if (match) return match[2];
  } catch {
    const fallback = trimmed.match(/([a-zA-Z0-9_-]{11})/);
    return fallback ? fallback[1] : '';
  }
  return '';
}

export function getYouTubeThumbnail(urlOrId, quality = 'hqdefault') {
  const id = extractYouTubeId(urlOrId);
  if (!id) return '';
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
}

export function getYouTubeEmbedUrl(urlOrId, { autoplay = true } = {}) {
  const id = extractYouTubeId(urlOrId);
  if (!id) return '';
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    autoplay: autoplay ? '1' : '0',
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function isYouTubeUrl(url) {
  if (!url) return false;
  return /youtube\.com|youtu\.be/i.test(url);
}
