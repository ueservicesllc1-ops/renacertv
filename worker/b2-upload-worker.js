/**
 * Cloudflare Worker seguro para subir archivos (audios, fotos, videos) a Backblaze B2
 * sin exponer jamás tu Application Key en el frontend de Renacer TV.
 *
 * Variables de entorno (Secrets en Cloudflare Workers):
 *   B2_KEY_ID           -> Tu Application Key ID de Backblaze B2
 *   B2_APPLICATION_KEY  -> Tu Application Key de Backblaze B2
 *   B2_BUCKET_ID        -> ID del bucket en Backblaze B2
 *   B2_BUCKET_NAME      -> Nombre exacto del bucket (público)
 *   ALLOWED_ORIGIN      -> Ej. https://renacertv-3f5a8.web.app (o * en pruebas)
 *   FIREBASE_WEB_API_KEY -> API Key web de Firebase para verificar el ID Token
 *
 * Despliegue rápido con Wrangler:
 *   npm i -g wrangler
 *   wrangler login
 *   wrangler secret put B2_KEY_ID
 *   wrangler secret put B2_APPLICATION_KEY
 *   wrangler secret put B2_BUCKET_ID
 *   wrangler secret put B2_BUCKET_NAME
 *   wrangler secret put FIREBASE_WEB_API_KEY
 *   wrangler deploy worker/b2-upload-worker.js --name renacer-tv-b2-upload
 */

function corsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function jsonResponse(data, status = 200, origin = '*') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(origin),
    },
  });
}

async function authorizeB2(env) {
  const credentials = btoa(`${env.B2_KEY_ID}:${env.B2_APPLICATION_KEY}`);
  const res = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!res.ok) throw new Error('Error autorizando con Backblaze B2');
  return res.json();
}

async function getUploadUrl(authData, env) {
  const res = await fetch(`${authData.apiUrl}/b2api/v2/b2_get_upload_url`, {
    method: 'POST',
    headers: {
      Authorization: authData.authorizationToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ bucketId: env.B2_BUCKET_ID }),
  });
  if (!res.ok) throw new Error('No se pudo obtener URL de subida de B2');
  return res.json();
}

async function sha1Hex(buffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-1', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || '*';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(allowedOrigin) });
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Método no permitido' }, 405, allowedOrigin);
    }

    try {
      // Validación real del Firebase Auth ID Token
      const authHeader = request.headers.get('Authorization') || '';
      if (!authHeader.startsWith('Bearer ')) {
        return jsonResponse({ error: 'No autorizado: inicia sesión en /admin.' }, 401, allowedOrigin);
      }
      const idToken = authHeader.slice(7).trim();
      if (env.FIREBASE_WEB_API_KEY) {
        const verifyRes = await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_WEB_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          }
        );
        if (!verifyRes.ok) {
          return jsonResponse({ error: 'Token de Firebase inválido o expirado.' }, 401, allowedOrigin);
        }
      }

      const formData = await request.formData();
      const file = formData.get('file');
      const folder = String(formData.get('folder') || 'media').replace(/[^a-z0-9\-_]/gi, '');
      const customKey = String(formData.get('key') || '');

      if (!file || typeof file === 'string') {
        return jsonResponse({ error: 'No se recibió ningún archivo.' }, 400, allowedOrigin);
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '-').toLowerCase();
      const key = customKey && !customKey.includes('..')
        ? customKey
        : `${folder}/${Date.now()}-${safeName}`;

      const buffer = await file.arrayBuffer();
      const sha1 = await sha1Hex(buffer);

      const authData = await authorizeB2(env);
      const uploadTarget = await getUploadUrl(authData, env);

      const uploadRes = await fetch(uploadTarget.uploadUrl, {
        method: 'POST',
        headers: {
          Authorization: uploadTarget.authorizationToken,
          'X-Bz-File-Name': encodeURIComponent(key),
          'Content-Type': file.type || 'b2/x-auto',
          'Content-Length': String(buffer.byteLength),
          'X-Bz-Content-Sha1': sha1,
        },
        body: buffer,
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        return jsonResponse({ error: `Fallo subida B2: ${errText}` }, 502, allowedOrigin);
      }

      const publicUrl = `${authData.downloadUrl}/file/${env.B2_BUCKET_NAME}/${encodeURI(key)}`;

      return jsonResponse(
        {
          url: publicUrl,
          key,
          size: buffer.byteLength,
          contentType: file.type,
        },
        200,
        allowedOrigin
      );
    } catch (err) {
      return jsonResponse({ error: err.message || 'Error interno en Worker B2' }, 500, allowedOrigin);
    }
  },
};
