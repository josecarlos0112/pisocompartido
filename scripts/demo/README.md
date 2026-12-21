# Grabación de GIFs de demostración

Todos los comandos se ejecutan desde la raíz del repositorio. Las rutas son relativas al repo.

1. `VITE_DEMO=1 npx vite build --outDir dist-demo`: build con backend en memoria (`src/lib/mockSupabase.js`), sin tocar Supabase.
2. `npx vite preview --outDir dist-demo --port 4174`
3. Grabar (Playwright, 390×844 @2x, captura por CDP screencast con las marcas de cada toque):
   - Español: `node scripts/demo/record.mjs` → `.demo-rec/hd/`
   - Inglés: `node scripts/demo/record_en.mjs` → `.demo-rec/hd_en/`
4. Componer (cámara lenta al 60 % a 20 fps, fundido solo entre fotogramas parecidos y foco suave que no oscurece la cabecera ni la barra inferior). Salida GIF y MP4:
   - Español: `python3 scripts/demo/compose_smooth.py 1-onboarding 2-gasto 3-editar 4-perfil` → `docs/media/`
   - Inglés: `DEMO_SRC=.demo-rec/hd_en DEMO_OUT=docs/media/en python3 scripts/demo/compose_smooth.py 1-onboarding 2-gasto 3-editar 4-perfil`

Variables opcionales: `DEMO_URL` (por defecto `http://localhost:4174`), `DEMO_OUT`/`DEMO_SRC` (carpetas) y `CHROME_PATH` (usar un Chrome instalado en vez del de Playwright).
Requisitos: Node 22, `npx playwright install chromium`, Python 3 con `opencv-python` y `numpy`, y `ffmpeg` en el PATH.
