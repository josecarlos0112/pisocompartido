import cv2, json, sys, os, subprocess, math, tempfile
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
# Uso: python3 scripts/demo/compose.py 1-onboarding 2-gasto ...  (opcional: DEMO_SRC y DEMO_OUT)
SRC = os.environ.get('DEMO_SRC', os.path.join(ROOT, '.demo-rec', 'hd'))
OUT = os.environ.get('DEMO_OUT', os.path.join(ROOT, 'docs', 'media'))
TMP = tempfile.mkdtemp(prefix='demo_')
FPS = 12; W, H = 780, 1688; OW = 360; OH = round(OW * H / W) // 2 * 2

def compose(name):
    d = json.load(open(f'{SRC}/{name}.json')); ev = d['events']; fr = d['frames']
    start = max(0, ev[0]['t'] - 0.4); end = fr[-1]['t'] - 0.1
    tmp = f'{TMP}/v4_{name}'; os.makedirs(tmp, exist_ok=True)
    cx, cy, z = W / 2, H / 2, 1.0          # cámara actual
    sp = 0.0  # intensidad del foco (0 = sin foco)
    k = 0
    n = int((end - start) * FPS)
    fi = 0
    for i in range(n):
        t = start + i / FPS
        while fi + 1 < len(fr) and fr[fi + 1]['t'] <= t: fi += 1
        # objetivo: último evento ya iniciado
        tgt = None
        for e in ev:
            if e['t'] <= t: tgt = e
        if tgt is None: tx, ty, tz = W / 2, H / 2, 1.0
        else: tx, ty, tz = W / 2, tgt['y'] * 2, (1.06 if tgt['zoom'] > 1.01 else 1.0)
        a = 1 - math.exp(-(1 / FPS) / 0.30)      # suavizado (≈0,22 s)
        cx += (tx - cx) * a; cy += (ty - cy) * a; z += (tz - z) * a
        sp += ((1.0 if tz > 1.01 else 0.0) - sp) * a
        img = cv2.imread(f"{SRC}/{name}/{fr[fi]['i']:05d}.jpg")
        cw, ch = W / z, H / z
        x0 = min(max(cx - cw / 2, 0), W - cw); y0 = min(max(cy - ch / 2, 0), H - ch)
        M = cv2.getAffineTransform(
            __import__('numpy').float32([[x0, y0], [x0 + cw, y0], [x0, y0 + ch]]),
            __import__('numpy').float32([[0, 0], [OW, 0], [0, OH]]))
        out = cv2.warpAffine(img, M, (OW, OH), flags=cv2.INTER_AREA if z < 1.9 else cv2.INTER_CUBIC)
        if sp > 0.02:
            # foco: oscurece fuera de una franja alrededor del punto de acción
            import numpy as np
            fy = (cy - y0) * OH / ch
            band = 120
            yy = np.arange(OH, dtype=np.float32)[:, None]
            dist = np.clip((np.abs(yy - fy) - band / 2) / 40.0, 0, 1)
            k = (1 - 0.42 * sp * dist)
            out = (out.astype(np.float32) * k[..., None]).astype(np.uint8) if out.ndim == 3 else out
        cv2.imwrite(f'{tmp}/{i:05d}.png', out)
    pal = f'{TMP}/pal_{name}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png',
                    '-vf', 'palettegen=max_colors=96:stats_mode=diff', pal], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png', '-i', pal,
                    '-lavfi', 'paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-loop', '0', f'{OUT}/{name}.gif'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%05d.png',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', f'{OUT}/{name}.mp4'], check=True)
    print(name, n, 'frames', os.path.getsize(f'{OUT}/{name}.gif') // 1024, 'KB')

for nm in sys.argv[1:]: compose(nm)
