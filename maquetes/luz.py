"""Limpa o chiado da luz e grava os mapas do site. Uso: python luz.py casa estrutura"""
import os, sys
import cv2, numpy as np
from PIL import Image
A = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(A, '..', 'site', 'luz'); os.makedirs(D, exist_ok=True)
ESC = [1.5, 1.2, .12]  # máximo de cada canal; o motor multiplica de volta (as lâmpadas ganham 50x)
for nome in sys.argv[1:]:
    m = np.fromfile(f'{A}/out/luz_{nome}.f32', 'float32'); t = int((m.size / 4) ** .5); m = m.reshape(t, t, 4)
    val = (m[..., 3] > .5).astype('uint8')
    print(nome, t, 'pontos válidos', round(val.mean(), 2), 'p99', np.percentile(m[val > 0][:, :3], 99, axis=0).round(2))
    for k, canal in enumerate(['sol', 'ceu', 'lampada']):
        c = np.sqrt(np.clip(m[..., k] / ESC[k], 0, 1)).astype('float32'); v = val.copy()
        for _ in range(12):  # estende a borda de cada face para dentro das áreas cobertas
            p = cv2.blur(v.astype('float32'), (3, 3), borderType=cv2.BORDER_CONSTANT); s = cv2.blur(c * v, (3, 3), borderType=cv2.BORDER_CONSTANT)
            novo = (v == 0) & (p > 0); c[novo] = s[novo] / p[novo]; v[novo] = 1
        c[v == 0] = 0
        # filtro que respeita sombras; faces ficam separadas pela margem
        g = c if k == 0 else cv2.medianBlur(c, 3)
        g = cv2.bilateralFilter(g, 7, .05 if k == 0 else .1, 2.2)
        if k: g = cv2.bilateralFilter(g, 9, .06, 3)
        r = np.random.default_rng(1).random(g.shape) - .5
        im = np.clip(g * 255 + r * .8, 0, 255).astype('uint8')
        Image.fromarray(im).save(f'{D}/{nome}-{canal}.webp', quality=82, method=6); print(' ', canal, os.path.getsize(f'{D}/{nome}-{canal}.webp') // 1024, 'KB')
