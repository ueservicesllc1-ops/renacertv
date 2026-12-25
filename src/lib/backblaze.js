/**
 * Servicio de integración con Backblaze B2 para audios, videos propios y galería de fotos.
 *
 * Las llaves privadas (B2_KEY_ID, B2_APPLICATION_KEY) viven únicamente en las variables
 * de entorno del servidor en Railway (`server.js` -> POST /api/b2-upload), nunca en el navegador.
 */

export const b2Config = {
  publicBaseUrl: (import.meta.env.VITE_B2_PUBLIC_BASE_URL || 'https://f005.backblazeb2.com/file/renacertv').replace(/\/+$/, ''),
  bucketName: import.meta.env.VITE_B2_BUCKET_NAME || 'renacertv',
  uploadApiUrl: (import.meta.env.VITE_B2_UPLOAD_API_URL || '/api/b2-upload').replace(/\/+$/, ''),
};

export function isB2UploadConfigured() {
  return Boolean(b2Config.uploadApiUrl);
}

export function resolveB2Url(pathOrUrl, customBaseUrl = '') {
  if (!pathOrUrl) return '';
  let fullUrl = pathOrUrl;
  if (!/^https?:\/\//i.test(pathOrUrl) && !pathOrUrl.startsWith('data:') && !pathOrUrl.startsWith('/')) {
    const base = (customBaseUrl || b2Config.publicBaseUrl).replace(/\/+$/, '');
    fullUrl = base ? `${base}/${pathOrUrl.replace(/^\/+/, '')}` : pathOrUrl;
  }

  // En producción (Railway), pasa los archivos de Backblaze B2 por el proxy /api/b2-media para evitar CORS
  if (
    typeof window !== 'undefined' &&
    window.location.port !== '5173' &&
    /^https:\/\/f\d+\.backblazeb2\.com\/file\//i.test(fullUrl)
  ) {
    return `/api/b2-media?url=${encodeURIComponent(fullUrl)}`;
  }

  return fullUrl;
}

/**
 * Sube un archivo a Backblaze B2 a través del Worker seguro configurado.
 * @param {File} file Archivo seleccionado (audio, imagen o video).
 * @param {string} folder Carpeta destino en el bucket ('audios' | 'fotos' | 'videos' | 'hero').
 * @param {object} options { idToken, onProgress, uploadApiUrl }
 * @returns {Promise<{ url: string, key: string, size: number, contentType: string }>}
 */
export async function uploadToBackblazeB2(file, folder = 'media', options = {}) {
  const endpoint = (options.uploadApiUrl || b2Config.uploadApiUrl || '').replace(/\/+$/, '');
  if (!endpoint) {
    throw new Error(
      'El endpoint de subida a Backblaze B2 no está configurado. Define VITE_B2_UPLOAD_API_URL en .env o pega directamente la URL pública de Backblaze B2.'
    );
  }

  const safeName = file.name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9.\-_]+/g, '-');

  const key = `${folder}/${Date.now()}-${safeName}`;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  formData.append('key', key);

  const headers = {};
  if (options.idToken) {
    headers.Authorization = `Bearer ${options.idToken}`;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!response.ok) {
    let errText = 'Error al subir el archivo a Backblaze B2.';
    try {
      const data = await response.json();
      if (data?.error) errText = data.error;
    } catch {
      // ignore json parse error
    }
    throw new Error(errText);
  }

  return response.json();
}

export function formatFileSize(bytes) {
  if (!bytes || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
