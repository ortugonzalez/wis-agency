"""Render the original paper-set film for the integrated WIS homepage preview."""
import math
import subprocess
from pathlib import Path
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parents[1] / "public" / "pruebas" / "integrada"
OUT.mkdir(parents=True, exist_ok=True)
W, H, FPS, SHOT = 960, 660, 24, 4
INK, CREAM, GOLD, TEAL = "#152c2b", "#f5eedb", "#eab94f", "#446d64"
FONTS = Path("C:/Windows/Fonts")


@lru_cache(None)
def font(size, serif=False):
    return ImageFont.truetype(str(FONTS / ("georgia.ttf" if serif else "segoeui.ttf")), size)


def sheet(chapter):
    sheet = Image.new("RGB", (660, 470), CREAM)
    d = ImageDraw.Draw(sheet)
    def label(x, y, text, size=22, color=INK, serif=False):
        d.text((x, y), text, font=font(size, serif), fill=color)
    def rule(y, x=34, end=626):
        d.line((x, y, end, y), fill="#aaa693", width=2)
    if chapter == 0:
        d.rectangle((0, 0, 660, 42), fill=INK)
        for x in (24, 41, 58):
            d.ellipse((x,17,x+7,24),fill=GOLD)
        label(32, 73, "Catálogo industrial", 46, serif=True)
        label(34, 157, "Equipos y servicios")
        d.rectangle((35, 354, 291, 413),fill=TEAL)
        label(55, 363, "Consultar al equipo", 23, CREAM)
        for i in range(13):
            x = 458 + i*7
            d.arc((x-110,164+i*2,x+90,360+i*2), 5, 321,fill=TEAL,width=6)
    elif chapter == 1:
        d.rectangle((0,0,660,83),fill=INK)
        label(30,19,"Recepción de pedidos", 32, CREAM)
        for i,(txt,x) in enumerate([("Quisiera hacer un pedido.",35),("¿En qué dirección lo recibís?",120),("Dirección confirmada",35)]):
            y=117+i*93
            d.rounded_rectangle((x,y,x+440,y+63),17,fill=("#ded9c6", "#c9d9cb")[i%2])
            label(x+19,y+13,txt,24)
        label(38,402,"Pedido listo para el equipo",22,TEAL)
    elif chapter == 2:
        label(32,31,"Registro documental",43,serif=True)
        rule(108)
        for i,txt in enumerate(["Fecha del documento","Referencia de archivo","Datos para revisión"]):
            y=138+86*i
            label(36,y,txt,27)
            d.line([(535,y+23),(547,y+34),(573,y+4)],fill=TEAL,width=6)
            rule(y+56)
    elif chapter == 3:
        label(33,27,"Pedidos por canal",45,serif=True)
        rule(119)
        for i,(name,tag) in enumerate([("Mercado Libre","Pedido recibido"),("Tiendanube","Pedido recibido")]):
            y=158+105*i
            d.ellipse((37,y+6,63,y+32),fill=GOLD if i==0 else TEAL)
            label(81,y,name,30)
            label(421,y+4,tag,22)
            rule(y+65)
        label(35,391,"Ingresos y gastos",24)
    else:
        d.rectangle((0,0,180,470),fill=INK)
        label(22,37,"Gestión",30,CREAM,True)
        for i,txt in enumerate(["Clientes","Tareas","Reportes"]):
            label(23,128+65*i,txt,22,GOLD if i==1 else CREAM)
        label(204,40,"Próximos pasos",36,serif=True)
        for i,txt in enumerate(["Revisar consulta","Preparar propuesta","Confirmar el envío"]):
            y=146+85*i
            d.rectangle((213,y+9,233,y+29),outline=TEAL,width=2)
            label(252,y,txt,24)
            rule(y+50,205,618)
    return sheet


def plane(texture, center, sx, sy, tilt):
    # The two basis vectors give the paper a shallow oblique perspective.
    a,b = sx*math.cos(tilt), -sy*math.sin(tilt)*.65
    c,d = sx*math.sin(tilt)*.72, sy*math.cos(tilt)
    ox,oy = center[0]-a*330-b*235, center[1]-c*330-d*235
    det=a*d-b*c
    inv=(d/det,-b/det,(b*oy-d*ox)/det,-c/det,a/det,(c*ox-a*oy)/det)
    corners=[(ox+a*x+b*y,oy+c*x+d*y) for x,y in ((0,0),(660,0),(660,470),(0,470))]
    return texture.transform((W,H),Image.Transform.AFFINE,inv,Image.Resampling.BILINEAR),corners


def backdrop(color):
    y,x=np.mgrid[0:H,0:W]
    light=np.exp(-((x-180)/800)**2-((y-45)/590)**2)*42
    shade=light-15+np.random.default_rng(64).normal(0,1.4,(H,W))
    return Image.fromarray(np.uint8(np.clip(np.array(color)+shade[:,:,None],0,255)))


textures=[sheet(i) for i in range(5)]
sets=[backdrop(rgb) for rgb in [(170,141,85),(78,107,97),(169,159,136),(158,128,81),(75,100,96)]]


def render(index, p):
    canvas=sets[index].copy()
    # Letterpress registration lines traverse the set as the camera tracks.
    d=ImageDraw.Draw(canvas,"RGBA")
    for i in range(-4,9):
        x=i*145-p*42
        d.line((x,-8,x+440,H+8),fill=(250,239,205,41),width=1)
    tilt=(-.19,.16,-.13,.17,-.11)[index]+.052*math.sin(p*math.pi)
    cx,cy=463+42*p,326-18*p
    size=.95+.07*p
    obj,corners=plane(textures[index],(cx,cy),size,size*.97,tilt)
    shadow=Image.new("L",(W,H))
    ImageDraw.Draw(shadow).polygon([(x+13,y+34) for x,y in corners],fill=134)
    canvas.paste("#202724",(0,0,W,H),shadow.filter(ImageFilter.GaussianBlur(18)))
    d=ImageDraw.Draw(canvas)
    for depth in (17,11,5):
        d.polygon([(x+depth*.38,y+depth) for x,y in corners], fill=("#a39777" if depth==11 else "#e3d6b7"))
    mask=Image.new("L",(W,H))
    ImageDraw.Draw(mask).polygon(corners,fill=255)
    canvas.paste(obj,mask=mask)
    # A moving brass registration tab ties the five match cuts together.
    a,b=corners[:2]
    t=.14+.58*p
    x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
    d.polygon([(x-17,y-7),(x+19,y-8),(x+19,y+19),(x,y+31),(x-17,y+20)],fill=GOLD)
    return canvas


def movie():
    output=OUT/"alcance-wis.mp4"
    cmd=["ffmpeg","-hide_banner","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-an","-c:v","libx264","-crf","22","-preset","fast","-pix_fmt","yuv420p","-movflags","+faststart",str(output)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
        for n in range(5*SHOT*FPS):
            idx=n//(SHOT*FPS)
            p=n%(SHOT*FPS)/(SHOT*FPS)
            frame=render(idx,p)
            if n%(SHOT*FPS)==0:
                frame.save(OUT/f"plano-{idx+1}.webp",quality=85)
            if p>.89:
                mix=(p-.89)/.11
                shift=round(W*mix*mix*(3-2*mix))
                frame.paste(frame.copy(),(-shift,0))
                frame.paste(render((idx+1)%5,0),(W-shift,0))
            encoder.stdin.write(frame.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError("Falló la codificación de la película")


if __name__ == "__main__":
    movie()
