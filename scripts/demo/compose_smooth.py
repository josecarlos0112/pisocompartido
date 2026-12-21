import cv2, json, sys, os, subprocess, math, tempfile
import numpy as np
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# Uso: python3 scripts/demo/compose_smooth.py 1-onboarding 2-gasto ...  (opcional: DEMO_SRC y DEMO_OUT)
SRC = os.environ.get('DEMO_SRC', os.path.join(ROOT, '.demo-rec', 'hd'))
OUT = os.environ.get('DEMO_OUT', os.path.join(ROOT, 'docs', 'media'))
TMP = tempfile.mkdtemp(prefix='demo_')
FPS = 20; SLOW = 0.6               # 20 fps de salida, al 60 % de velocidad
W, H = 780, 1688; OW = 340; OH = round(OW * H / W) // 2 * 2
os.makedirs(OUT, exist_ok=True)
cache = {}
def load(name, i):
    k = (name, i)
    if k not in cache:
        if len(cache) > 40: cache.clear()
        cache[k] = cv2.imread(f'{SRC}/{name}/{i:05d}.jpg')
    return cache[k]

def compose(name):
    d = json.load(open(f'{SRC}/{name}.json')); ev = d['events']; fr = d['frames']
    start = max(0, ev[0]['t'] - 0.4); end = fr[-1]['t'] - 0.1
    tmp = f'{TMP}/sm3_{name}'; os.makedirs(tmp, exist_ok=True)
    cx, cy, z, sp = W / 2, H / 2, 1.0, 0.0
    n = int((end - start) / SLOW * FPS)
    fi = 0
    dt_src = SLOW / FPS
    for i in range(n):
        t = start + i * dt_src
        while fi + 1 < len(fr) and fr[fi + 1]['t'] <= t: fi += 1
        # fundido entre el fotograma anterior y el siguiente según el tiempo
        if fi + 1 < len(fr):
            t0, t1 = fr[fi]['t'], fr[fi + 1]['t']
            w = 0 if t1 <= t0 else min(max((t - t0) / (t1 - t0), 0), 1)
            a_img, b_img = load(name, fr[fi]['i']), load(name, fr[fi + 1]['i'])
            sa = cv2.resize(a_img, (78, 169), interpolation=cv2.INTER_AREA); sb = cv2.resize(b_img, (78, 169), interpolation=cv2.INTER_AREA)
            diff = float(np.mean(cv2.absdiff(sa, sb)))
            if diff < 6 and 0.02 < w < 0.98:
                img = cv2.addWeighted(a_img, 1 - w, b_img, w, 0)   # cambio pequeño: fundido suave
            else:
                img = a_img if w < 0.5 else b_img                   # cambio brusco: sin imagen doble
        else:
            img = load(name, fr[fi]['i'])
        tgt = None
        for e in ev:
            if e['t'] <= t: tgt = e
        if tgt is None: ty, tz = H / 2, 1.0
        else: ty, tz = tgt['y'] * 2, (1.0001 if tgt['zoom'] > 1.01 else 1.0)
        a = 1 - math.exp(-dt_src / 0.30)     # suavizado en tiempo real de la grabación
        cy += (ty - cy) * a; z += (tz - z) * a
        sp += ((1.0 if tz > 1.01 else 0.0) - sp) * a
        cw, ch = W, H  # sin zoom: siempre la pantalla entera
        x0 = min(max(cx - cw / 2, 0), W - cw); y0 = min(max(cy - ch / 2, 0), H - ch)
        M = cv2.getAffineTransform(np.float32([[x0, y0], [x0 + cw, y0], [x0, y0 + ch]]),
                                   np.float32([[0, 0], [OW, 0], [0, OH]]))
        out = cv2.warpAffine(img, M, (OW, OH), flags=cv2.INTER_AREA)
        if sp > 0.02:
            fy = (cy - y0) * OH / ch
            yy = np.arange(OH, dtype=np.float32)[:, None]
            dist = np.clip((np.abs(yy - fy) - 55) / 36.0, 0, 1)
            k = 1 - 0.30 * sp * dist
            # cabecera (56 px) y barra inferior (~100 px) nunca se oscurecen
            sc = OH / 844
            k[: int(56 * sc)] = 1.0
            k[int(OH - 100 * sc):] = 1.0
            out = (out.astype(np.float32) * k[..., None]).astype(np.uint8)
        cv2.imwrite(f'{tmp}/{i:05d}.png', out)
    pal = f'{TMP}/smpal_{name}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png',
                    '-vf', 'palettegen=max_colors=96:stats_mode=diff', pal], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png', '-i', pal,
                    '-lavfi', 'paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle', '-loop', '0', f'{OUT}/{name}.gif'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', f'{OUT}/{name}.mp4'], check=True)
    print(name, n, 'frames', round(n / FPS, 1), 's', os.path.getsize(f'{OUT}/{name}.gif') // 1024, 'KB')

for nm in sys.argv[1:]: compose(nm)
