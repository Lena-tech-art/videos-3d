# Crea las imágenes de las capas de encima (public/fondo/): papel.png (textura suave), rayos.png (sol en
# exteriores de día) y ventana.png (luz cálida de ventana en interiores). Correr una vez en ~/corto.
import os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
os.makedirs('public/fondo', exist_ok=True)
rng = np.random.default_rng(7); W, H = 1080, 1920
g = rng.normal(0, 1, (H, W)).astype(np.float32)
fine = np.array(Image.fromarray(((g*18)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), np.float32) - 128
blot = rng.normal(0, 1, (H//24, W//24)).astype(np.float32)
blot = np.array(Image.fromarray(((blot*40)+128).clip(0,255).astype(np.uint8)).resize((W,H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(30)), np.float32) - 128
im = Image.fromarray((128+fine*0.9+blot*0.7).clip(0,255).astype(np.uint8)); d = ImageDraw.Draw(im)
for i in range(900):
    x, y = rng.uniform(0,W), rng.uniform(0,H); a = rng.uniform(0,np.pi); L = rng.uniform(8,30); c = int(rng.choice([108,148]))
    d.line([(x,y),(x+L*np.cos(a),y+L*np.sin(a))], fill=c, width=1)
im.convert('RGB').save('public/fondo/papel.png')
R = Image.new('L', (W,H), 0); d = ImageDraw.Draw(R); ox, oy = W+80, -120
for ang, wd, a in [(118,4,150),(126,3,110),(133,5,140),(142,3,90),(150,4,120),(160,3,80)]:
    t, t2, L = np.radians(ang), np.radians(ang+wd), 2600
    d.polygon([(ox,oy),(ox+L*np.cos(t),oy+L*np.sin(t)),(ox+L*np.cos(t2),oy+L*np.sin(t2))], fill=a)
R = R.filter(ImageFilter.GaussianBlur(18))
yy, xx = np.mgrid[0:H,0:W].astype(np.float32); dist = np.hypot(xx-ox, yy-oy)
A = (np.array(R,np.float32)*np.clip(1-dist/1900,0,1)**1.6 + np.clip(1-dist/700,0,1)**2*200).clip(0,255)
def rgba(col, A):
    o = np.zeros((H,W,4), np.uint8); o[...,0], o[...,1], o[...,2] = col; o[...,3] = A.astype(np.uint8); return Image.fromarray(o)
rgba((255,240,205), A).save('public/fondo/rayos.png')
dv = np.hypot(xx+150, (yy-350)/1.3)
rgba((255,226,180), np.clip(1-dv/1500,0,1)**2*170).save('public/fondo/ventana.png')
print('ok')
