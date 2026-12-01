#!/usr/bin/env python3
"""Portada 1080x1920 para Shorts de Las Historias de Lena.
Uso: python3 portada.py datos.json salida.jpg
datos.json:
{
  "estilo": "periodico" | "expediente" | "polaroid",
  "lineas": [["VIVIÓ", 150, "n"], ["18 MESES", 190, "a"], ["SIN CABEZA", 140, "n"]],
     # n = color normal, a = color de acento; tamaño en px (bajar si no cabe en una línea)
  "anio": "1945",
  "imagen": "img.png",          # cuadro del video SIN textos (recortar con ffmpeg)
  "pie": "el pollo Mike · Colorado, EE. UU.",   # periodico: línea de abajo; polaroid: texto escrito en la foto
  "acento": "#D62828",          # opcional
  "fondo": "#F2E6CC"            # opcional
}
Fuentes: npm i @fontsource/anton @fontsource/playfair-display @fontsource/permanent-marker @fontsource/special-elite
(en la carpeta donde se corre). Necesita google-chrome y ffmpeg.
"""
import json, sys, os, subprocess, shutil

d = json.load(open(sys.argv[1])); out = sys.argv[2]
work = os.path.dirname(os.path.abspath(out)) or "."
F = "node_modules/@fontsource"
fonts = {"A": f"{F}/anton/files/anton-latin-400-normal.woff2",
         "PF": f"{F}/playfair-display/files/playfair-display-latin-900-normal.woff2",
         "PM": f"{F}/permanent-marker/files/permanent-marker-latin-400-normal.woff2",
         "SE": f"{F}/special-elite/files/special-elite-latin-400-normal.woff2"}
for k, p in fonts.items():
    shutil.copy(p, os.path.join(work, k + ".woff2"))
img = os.path.basename(d["imagen"])
if os.path.abspath(d["imagen"]) != os.path.join(work, img):
    shutil.copy(d["imagen"], os.path.join(work, img))
est = d["estilo"]; anio = d.get("anio", ""); pie = d.get("pie", "")

def lineas(fam, top, gap, normal, acento, extra=""):
    h, y = "", top
    for txt, size, rol in d["lineas"]:
        col = acento if rol == "a" else normal
        h += f'<div class="ab" style="left:40px;right:40px;text-align:center;top:{y}px;font:{size}px {fam};color:{col};line-height:1{extra}">{txt}</div>'
        y += int(size * gap)
    return h

head = "<!DOCTYPE html><html><head><meta charset='utf-8'><style>" + "".join(
    f"@font-face{{font-family:{k};src:url({k}.woff2)}}" for k in fonts) + \
    "html,body{margin:0;width:1080px;height:1920px;overflow:hidden;position:relative}*{box-sizing:border-box}.ab{position:absolute}"

if est == "periodico":
    ac = d.get("acento", "#D62828"); bg = d.get("fondo", "#F2E6CC")
    html = head + f"""body{{background:{bg};background-image:radial-gradient(#0000000d 1.5px,transparent 1.6px);background-size:9px 9px}}</style></head><body>
<div class="ab" style="left:60px;right:60px;top:90px;border-top:8px solid #1E1E24;border-bottom:3px solid #1E1E24;padding:18px 0;text-align:center;font:52px SE;color:#1E1E24">LAS HISTORIAS DE LENA · {anio}</div>
{lineas('PF', 270, 1.05, '#1E1E24', ac)}
<img class="ab" src="{img}" style="left:90px;top:1000px;width:900px;height:760px;object-fit:cover;border:14px solid #1E1E24;transform:rotate(-2deg)">
<div class="ab" style="right:70px;top:860px;font:120px PF;color:{ac};border:12px solid {ac};padding:0 30px;transform:rotate(10deg);opacity:.92;border-radius:14px">REAL</div>
<div class="ab" style="left:0;right:0;bottom:60px;text-align:center;font:44px SE;color:#1E1E24">{pie}</div></body></html>"""
elif est == "expediente":
    ac = d.get("acento", "#C1121F"); bg = d.get("fondo", "#E9C77B")
    html = head + f"""body{{background:#3B2F2A}}</style></head><body>
<div class="ab" style="left:40px;top:80px;width:420px;height:100px;background:{bg};border-radius:26px 26px 0 0"></div>
<div class="ab" style="left:40px;right:40px;top:150px;bottom:60px;background:{bg};border-radius:0 26px 26px 26px;box-shadow:0 20px 0 #00000040"></div>
<div class="ab" style="left:80px;top:100px;font:54px SE;color:#3B2F2A">CASO N.º {anio}</div>
{lineas('A', 250, 1.0, '#1E1E24', ac)}
<img class="ab" src="{img}" style="left:140px;top:860px;width:800px;height:800px;object-fit:cover;border:22px solid #fff;box-shadow:12px 14px 0 #00000055;transform:rotate(3deg)">
<div class="ab" style="left:420px;top:830px;width:260px;height:70px;background:#ffffffaa;transform:rotate(-8deg)"></div>
<div class="ab" style="left:110px;top:1660px;font:70px SE;color:{ac};border:8px solid {ac};padding:6px 26px;transform:rotate(-7deg)">HISTORIA REAL</div></body></html>"""
elif est == "polaroid":
    ac = d.get("acento", "#FFD93D"); bg = d.get("fondo", "#22253A")
    html = head + f"""body{{background:{bg};background-image:radial-gradient(#ffffff10 2px,transparent 2px);background-size:40px 40px}}</style></head><body>
{lineas('PM', 150, 1.05, '#fff', ac)}
<div class="ab" style="left:120px;top:880px;width:840px;height:960px;background:#fff;padding:36px 36px 0;transform:rotate(-4deg);box-shadow:16px 18px 0 #00000070">
<img src="{img}" style="width:768px;height:768px;object-fit:cover;display:block"><div style="font:64px PM;color:#22253A;text-align:center;margin-top:24px">{pie or anio}</div></div></body></html>"""
else:
    sys.exit("estilo desconocido: " + est)

page = os.path.join(work, "_portada.html"); png = os.path.join(work, "_portada.png")
open(page, "w").write(html)
subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                "--window-size=1080,1920", "--screenshot=" + png, page], stderr=subprocess.DEVNULL, check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", png, "-q:v", "2", out], check=True)
print("listo:", out)
