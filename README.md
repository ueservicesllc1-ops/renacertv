# Renacer TV — Web App Oficial

Aplicación web moderna para canal de televisión cristiano (**Renacer TV**) con identidad visual **azul real y dorado**, construida con **React + Vite + Tailwind CSS**, datos en **Firebase Firestore**, autenticación en **Firebase Auth** y almacenamiento multimedia preparado para **Backblaze B2** y **YouTube**.

---

## Características principales

- **Banner Hero dinámico** con soporte para slides, señal en vivo y accesos directos.
- **Menú responsivo** con indicador de transmisión **EN VIVO** y acceso al panel administrativo.
- **Galería de Videos (`/programas`)**: muestra programas transmitidos desde **YouTube** (o MP4 de Backblaze B2) con filtros por categoría, búsqueda y reproductor modal integrado.
- **Biblioteca de Audios (`/audios`)**: devocionales, prédicas, adoración y podcasts con **reproductor global flotante** que sigue sonando mientras navegas por el sitio.
- **Galería de Fotos (`/galeria`)**: álbumes filtrables y visor **Lightbox** con navegación por teclado.
- **Horarios (`/horarios`)**: vista por día (resaltando automáticamente el día actual y el programa *Al Aire Ahora*) y vista semanal.
- **Quiénes Somos (`/nosotros`)**: misión, visión, valores y equipo.
- **Contacto y Peticiones de Oración (`/contacto`)**: formulario doble conectado a Firestore y botón directo de WhatsApp.
- **Panel de Administración (`/admin`)**: protegido con Firebase Auth para gestionar banners, videos, audios, fotos, horarios, mensajes/oraciones y configuración general. Incluye botón **«Cargar datos demo a Firestore»** para poblar la base de datos en un clic.

---

## Configuración inicial

### 1. Instalar y ejecutar localmente
```bash
npm install
npm run dev
```

### 2. Firebase (`renacertv-3f5a8`)
El archivo `.env` ya contiene tu configuración web de Firebase. En **Firebase Console**:
1. Ve a **Authentication → Sign-in method** y habilita **Correo electrónico/contraseña**.
2. En **Authentication → Users**, agrega tu usuario administrador.
3. Ve a **Firestore Database**, crea la base de datos y aplica las reglas de `firestore.rules` (puedes copiarlas o desplegar con `firebase deploy --only firestore:rules`).
4. Inicia sesión en `/admin` y pulsa **«Cargar datos demo a Firestore»**.

### 3. Backblaze B2 (audios, fotos y videos propios)
1. Crea un bucket público en [Backblaze B2](https://www.backblazeb2.com/) (ej. `renacertv-media`).
2. **Opción rápida (URL pública directa)**: sube tus archivos MP3/JPG/MP4 al bucket, copia su URL pública (`https://f005.backblazeb2.com/file/tu-bucket/...`) y pégala desde `/admin`.
3. **Opción integrada (subida directa desde `/admin`)**: despliega `worker/b2-upload-worker.js` en Cloudflare Workers (nunca pongas tu `B2_APPLICATION_KEY` en el frontend) y agrega `VITE_B2_UPLOAD_API_URL` en `.env`.

### 4. Reemplazar el logo
El logo temporal azul y dorado está en `src/components/RenacerLogo.jsx` y `public/logo.svg`. Cuando tengas tu logo oficial (PNG/SVG), guárdalo en `public/logo.png` y reemplaza el SVG dentro de `RenacerLogo.jsx`.

---

## Compilar y desplegar en Firebase Hosting
```bash
npm run build
firebase deploy
```
