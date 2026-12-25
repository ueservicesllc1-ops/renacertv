/**
 * Servicio de integración con Backblaze B2 para audios, videos propios y galería de fotos.
 *
 * Por seguridad, la Application Key de Backblaze B2 NUNCA debe colocarse en el frontend.
 * Para subidas directas desde el panel /admin:
 *  1) Despliega `worker/b2-upload-worker.js` en Cloudflare Workers (o tu backend Node).
 *  2) Define VITE_B2_UPLOAD_API_URL y VITE_B2_PUBLIC_BASE_URL en `.env`.
 *  3) El archivo se sube mediante el endpoint autenticado (Firebase ID Token) y
 *     devuelve la URL pública lista para guardarse en Firestore.
 */

export const b2Config = {
  publicBaseUrl: (import.meta.env.VITE_B2_PUBLIC_BASE_URL || '').replace(/\/+$/, ''),
  bucketName: import.meta.env.VITE_B2_BUCKET_NAME || '',
  uploadApiUrl: (import.meta.env.VITE_B2_UPLOAD_API_URL || '').replace(/\/+$/, ''),
};

export function isB2UploadConfigured() {
  return Boolean(b2Config.uploadApiUrl);
}

export function resolveB2Url(pathOrUrl, customBaseUrl = '') {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith('data:') || pathOrUrl.startsWith('/')) {
    return pathOrUrl;
  }
  const base = (customBaseUrl || b2Config.publicBaseUrl).replace(/\/+$/, '');
  if (!base) return pathOrUrl;
  return `${base}/${pathOrUrl.replace(/^\/+/, '')}`;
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
