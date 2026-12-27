import express from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 250 * 1024 * 1024 }, // hasta 250 MB
});

const PORT = process.env.PORT || 3000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'ueservicesllc1@gmail.com').toLowerCase();

async function verifyFirebaseAdmin(authHeader, apiKey) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Falta token de autenticación.' };
  }
  const idToken = authHeader.slice(7).trim();
  if (!apiKey) {
    return { ok: false, status: 500, error: 'Falta VITE_FIREBASE_API_KEY en el servidor.' };
  }

  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );
  if (!res.ok) {
    return { ok: false, status: 401, error: 'Sesión inválida o expirada.' };
  }
  const data = await res.json();
  const userEmail = data?.users?.[0]?.email?.toLowerCase() || '';
  if (userEmail !== ADMIN_EMAIL) {
    return { ok: false, status: 403, error: 'No tienes permiso de administrador.' };
  }
  return { ok: true, email: userEmail };
}

async function authorizeB2(keyId, appKey) {
  const credentials = Buffer.from(`${keyId}:${appKey}`).toString('base64');
  const res = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Error autorizando Backblaze B2: ${txt}`);
  }
  return res.json();
}

async function getB2UploadUrl(authData, bucketId) {
  const res = await fetch(`${authData.apiUrl}/b2api/v2/b2_get_upload_url`, {
    method: 'POST',
    headers: {
      Authorization: authData.authorizationToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ bucketId }),
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`No se pudo obtener URL de subida B2: ${txt}`);
  }
  return res.json();
}

// Endpoint seguro en Railway para subir archivos a Backblaze B2
app.post('/api/b2-upload', upload.single('file'), async (req, res) => {
  try {
    const keyId = process.env.B2_KEY_ID;
    const appKey = process.env.B2_APPLICATION_KEY;
    const bucketId = process.env.B2_BUCKET_ID;
    const bucketName = process.env.B2_BUCKET_NAME || process.env.VITE_B2_BUCKET_NAME;
    const firebaseApiKey = process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY;

    if (!keyId || !appKey || !bucketId || !bucketName) {
      return res.status(500).json({
        error:
          'Faltan variables de Backblaze B2 en Railway (B2_KEY_ID, B2_APPLICATION_KEY, B2_BUCKET_ID, B2_BUCKET_NAME).',
      });
    }

    const authCheck = await verifyFirebaseAdmin(req.headers.authorization, firebaseApiKey);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ error: authCheck.error });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No se recibió ningún archivo.' });
    }

    const folder = String(req.body.folder || 'media').replace(/[^a-z0-9\-_]/gi, '');
    const customKey = String(req.body.key || '');
    const safeName = req.file.originalname
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9.\-_]+/g, '-');

    const key =
      customKey && !customKey.includes('..')
        ? customKey
        : `${folder}/${Date.now()}-${safeName}`;

    const sha1 = crypto.createHash('sha1').update(req.file.buffer).digest('hex');

    const authData = await authorizeB2(keyId, appKey);
    const uploadTarget = await getB2UploadUrl(authData, bucketId);

    const uploadRes = await fetch(uploadTarget.uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: uploadTarget.authorizationToken,
        'X-Bz-File-Name': encodeURIComponent(key),
        'Content-Type': req.file.mimetype || 'b2/x-auto',
        'Content-Length': String(req.file.buffer.length),
        'X-Bz-Content-Sha1': sha1,
      },
      body: req.file.buffer,
    });

    if (!uploadRes.ok) {
      const errTxt = await uploadRes.text();
      return res.status(502).json({ error: `Fallo subida a Backblaze B2: ${errTxt}` });
    }

    const publicUrl = `${authData.downloadUrl}/file/${bucketName}/${encodeURI(key)}`;
    return res.json({
      url: publicUrl,
      key,
      size: req.file.buffer.length,
      contentType: req.file.mimetype,
    });
  } catch (err) {
    console.error('[B2 Upload Error]', err);
    return res.status(500).json({ error: err.message || 'Error interno al subir archivo.' });
  }
});

// Proxy CORS y streaming (con soporte Range para audios y videos) hacia Backblaze B2
app.get('/api/b2-media', async (req, res) => {
  try {
    const rawUrl = String(req.query.url || '').trim();
    if (!rawUrl || !/^https:\/\/f\d+\.backblazeb2\.com\/file\//i.test(rawUrl)) {
      return res.status(400).json({ error: 'URL de Backblaze B2 inválida.' });
    }

    const headers = {};
    if (req.headers.range) {
      headers.Range = req.headers.range;
    }

    const upstream = await fetch(rawUrl, { headers });
    if (!upstream.ok && upstream.status !== 206) {
      return res.status(upstream.status).send('No se pudo obtener el archivo de Backblaze B2.');
    }

    res.status(upstream.status);
    res.setHeader('Access-Control-Allow-Origin', '*');
    for (const h of ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control']) {
      const val = upstream.headers.get(h);
      if (val) res.setHeader(h, val);
    }

    if (upstream.body) {
      Readable.fromWeb(upstream.body).pipe(res);
    } else {
      res.end();
    }
  } catch (err) {
    console.error('[B2 Proxy Error]', err);
    res.status(500).json({ error: 'Error en proxy de Backblaze B2.' });
  }
});

// Servir frontend compilado de Vite (SPA)
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.use((_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`New Birth TV (NBTV) corriendo en puerto ${PORT}`);
});
