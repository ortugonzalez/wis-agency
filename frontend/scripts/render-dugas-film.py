"""Render both cuts of the illustrative DUGAS film. Requires Pillow, numpy and ffmpeg."""
from pathlib import Path
import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

DEST = Path(__file__).resolve().parents[1] / 'public' / 'pruebas' / 'dual'
FONT_DIR = Path(os.environ.get('WINDIR', 'C:/Windows')) / 'Fonts'
FPS = 24
SHOT = 88

def font(size, serif=False, bold=False):
    filename = ('georgiab.ttf' if bold else 'georgia.ttf') if serif else ('segoeuib.ttf' if bold else 'segoeui.ttf')
    return ImageFont.truetype(str(FONT_DIR / filename), size)

def surface(scene):
    w,h = [(440,758),(590,520),(570,440)][scene]
    img = Image.new('RGBA',(w,h))
    d = ImageDraw.Draw(img)
    if scene == 0:
        d.rounded_rectangle((1,1,w-2,h-2),53,fill='#333c39',outline='#d1c6a4',width=4)
        d.rounded_rectangle((8,8,w-9,h-9),48,fill='#0d1d1b',outline='#78817a',width=2)
        d.rounded_rectangle((167,23,272,46),15,fill='#070d0d')
        d.text((34,99),'DUGAS',font=font(28,True),fill='#ffe5ad')
        d.text((34,144),'Pedidos por WhatsApp',font=font(19),fill='#b3c7bc')
        d.line((32,188,408,188),fill='#475852',width=2)
        d.rounded_rectangle((63,233,408,324),18,fill='#e4dec3')
        d.text((84,256),'Quisiera hacer un pedido.',font=font(23),fill='#21342d')
        d.rounded_rectangle((33,354,366,470),18,fill='#314e41')
        d.multiline_text((53,376),'¿Qué necesitás y dónde\nlo entregamos?',font=font(24),fill='#f4f0de',spacing=5)
        d.rounded_rectangle((110,526,408,601),18,fill='#e4dec3')
        d.text((130,548),'Te paso los datos.',font=font(22),fill='#21342d')
        d.rounded_rectangle((39,666,402,712),22,outline='#65796d',width=2)
        d.text((58,673),'Mensaje',font=font(17),fill='#9db0a7')
        d.rounded_rectangle((168,731,271,735),2,fill='#9fa89e')
    else:
        paper,ink = ('#e4d8ad','#222f29') if scene==1 else ('#284e43','#f2e9cb')
        d.rounded_rectangle((1,1,w-2,h-2),12,fill=paper,outline='#a69b73',width=2)
        d.text((40,32),'DUGAS   /   RECEPCIÓN',font=font(17,bold=True),fill=ink)
        d.line((40,76,w-40,76),fill=ink,width=2)
        d.multiline_text((35,98),'Datos del\npedido' if scene==1 else 'Pedido listo\npara revisar.',font=font(62,True),fill=ink,spacing=-8)
        rows=['Producto','Cantidad','Dirección de entrega'] if scene==1 else ['Información reunida','Continuar con el equipo']
        y=282 if scene==1 else 264
        for row in rows:
            d.line((40,y,w-40,y),fill=ink)
            d.text((44,y+9),row,font=font(22),fill=ink)
            d.line((w-69,y+28,w-62,y+35,w-48,y+18),fill=ink,width=3)
            y+=58
    return img

def backdrop(w,h,scene):
    yy,xx=np.mgrid[:h,:w]
    x,y=xx/w,yy/h
    light=np.exp(-((x-.68)**2/.22+(y-.42)**2/.24))
    shafts=np.maximum(0,np.cos((x*.84+y*.34)*28-1.1))**7
    shafts*=np.exp(-((y-.28)**2/.16))
    bases=[(8,21,21),(18,22,19),(9,21,19)]
    lits=[(51,65,54),(104,83,48),(53,77,62)]
    rgb=np.zeros((h,w,3))
    for k in range(3):
        rgb[:,:,k]=bases[scene][k]+light*lits[scene][k]+shafts*(15-k*3)
    noise=np.random.default_rng(17+scene).normal(0,1.5,(h,w,1))
    return Image.fromarray(np.uint8(np.clip(rgb+noise,0,255))).convert('RGBA')

def project(img, cx, cy, scale, yaw, tilt, roll):
    w,h=img.size
    vs=np.array([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]])*scale
    x,y=vs.T
    z=-x*math.sin(yaw)+y*math.sin(tilt)
    x=x*math.cos(yaw)
    y=y*math.cos(tilt)
    u=(x*math.cos(roll)-y*math.sin(roll))*1150/(1150-z)
    v=(x*math.sin(roll)+y*math.cos(roll))*1150/(1150-z)
    return np.array([cx+u,cy+v]).T

def place(frame, tex, poly):
    left,top=np.maximum([0,0],np.floor(poly.min(axis=0)-2)).astype(int)
    right,bottom=np.minimum(frame.size,np.ceil(poly.max(axis=0)+2)).astype(int)
    if right<=left or bottom<=top: return
    points=poly-[left,top]
    matrix=[]
    w,h=tex.size
    src=[(0,0),(w,0),(w,h),(0,h)]
    for (x,y),(u,v) in zip(points,src):
        matrix.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]])
    coef=np.linalg.solve(matrix,np.array(src).reshape(-1))
    warp=tex.transform((right-left,bottom-top),Image.Transform.PERSPECTIVE,coef,Image.Resampling.BICUBIC)
    frame.alpha_composite(warp,(left,top))

def render(w,h,name):
    plates=[surface(i) for i in range(3)]
    backs=[backdrop(w,h,i) for i in range(3)]
    proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',str(DEST/(name+'.mp4'))],stdin=subprocess.PIPE)
    try:
        for n in range(3*SHOT):
            scene=n//SHOT
            t=(n%SHOT)/(SHOT-1)
            snap=(1-t)**6
            frame=backs[scene].copy()
            mobile=w<h
            cx=w*(.52 if mobile else .68)
            cy=h*(.45 if mobile else .47)
            if scene==0:
                scale=h/(930 if mobile else 850)*(1.16-.20*t)
                poly=project(plates[0],cx+w*.07*snap,cy,scale,.58-.64*t,.08,-.19+.11*t)
                place(frame,plates[0],poly)
            elif scene==1:
                scale=min(w/700,h/570)*(.98+.09*t)
                for j in [2,1,0]:
                    poly=project(plates[1],cx+j*14-w*.11*snap,cy+j*14,scale,.23-.34*t,-.16,-.11+j*.045)
                    place(frame,plates[1],poly)
            else:
                scale=min(w/680,h/520)*(.91+.08*t)
                place(frame,plates[1],project(plates[1],cx-44,cy+18,scale*.85,-.21,.13,-.16))
                place(frame,plates[2],project(plates[2],cx+w*.18*snap,cy,scale,-.32+.25*t,.1,.09-.06*t))
            if n%SHOT<5 or n%SHOT>SHOT-6:
                fade=min(1,.64+.08*min(n%SHOT,SHOT-1-n%SHOT))
                frame=Image.blend(backs[scene],frame,fade)
            frame=frame.convert('RGB')
            if n==21:frame.save(DEST/(name+'.webp'),quality=87)
            proc.stdin.write(frame.tobytes())
    finally:
        proc.stdin.close()
        if proc.wait():raise RuntimeError('Video encoding failed')
    print(name,flush=True)
if __name__=='__main__':
    DEST.mkdir(parents=True,exist_ok=True)
    render(560,720,'dugas-vertical') if 'vertical' in sys.argv else render(1160,680,'dugas-wide')
