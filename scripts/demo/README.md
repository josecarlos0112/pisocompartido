# Grabación de GIFs de demostración

1. `VITE_DEMO=1 npx vite build --outDir /tmp/demo-dist`: build con backend en memoria (`src/lib/mockSupabase.js`), sin tocar Supabase.
2. `npx vite preview --outDir /tmp/demo-dist --port 4174`
3. `node scripts/demo/record.mjs`: Playwright + Chrome a 390×844 @2x, captura por CDP screencast y guarda los fotogramas con las marcas de cada toque.
4. `python3 scripts/demo/compose_smooth.py 1-onboarding 2-gasto 3-editar 4-perfil`: cámara lenta al 60 % a 20 fps, con fundido solo entre fotogramas parecidos (sin imagen doble) y un foco suave que nunca oscurece la cabecera ni la barra inferior. Salida GIF y MP4 en `docs/media/`.
