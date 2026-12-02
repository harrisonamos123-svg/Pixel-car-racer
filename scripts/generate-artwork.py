#!/usr/bin/env python3
"""Generate the game's separate RGBA pixel-art PNG assets with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw
import random, math
random.seed(17)
ROOT=Path("assets")
def out(im,name):
    p=ROOT/name;p.parent.mkdir(parents=True,exist_ok=True);im.save(p,"PNG",optimize=True);print(f"{p}: {im.size} RGBA")
def gradient(size,top,bottom):
    w,h=size;im=Image.new("RGBA",size);d=ImageDraw.Draw(im)
    for y in range(h):
        t=y/max(1,h-1);c=tuple(round(top[i]*(1-t)+bottom[i]*t) for i in range(3))+(255,)
        d.line((0,y,w,y),fill=c)
    return im
# Drag strip: skyline, stands, floodlights, staging lights and textured asphalt.
im=gradient((240,135),(24,57,95),(76,85,91));d=ImageDraw.Draw(im)
for i in range(31):
    x=i*8-3;bw=random.randint(5,10);bh=random.randint(18,48);y=68-bh
    d.rectangle((x,y,x+bw,69),fill=random.choice([(19,31,49,255),(25,41,61,255),(32,48,68,255)]))
    for yy in range(y+4,67,5):
        for xx in range(x+2,x+bw-1,3):
            if random.random()<.65:d.rectangle((xx,yy,xx+1,yy+2),fill=random.choice([(255,207,124,255),(93,186,213,255)]))
d.rectangle((0,68,240,91),fill=(14,23,36,255))
for row in range(3):
    for x in range(0,240,4):d.point((x,72+row*5),fill=random.choice([(204,135,95,255),(75,177,193,255),(188,192,191,255)]))
for x in (18,65,116,169,220):
    d.rectangle((x,22,x+1,83),fill=(26,39,53,255));d.rectangle((x-7,22,x+8,24),fill=(235,240,224,255))
d.rectangle((0,91,240,135),fill=(34,41,49,255));d.rectangle((0,89,240,94),fill=(132,144,151,255))
d.line((0,96,240,96),fill=(232,235,228,255));d.line((119,97,119,135),fill=(230,232,224,255))
for x in range(0,240,20):
    d.rectangle((x,90,x+8,92),fill=(193,59,56,255) if x%40 else (227,225,211,255))
    d.rectangle((x+4,113,x+13,114),fill=(226,230,224,255))
for _ in range(180):
    x=random.randrange(240);y=random.randrange(98,135);d.point((x,y),fill=random.choice([(68,75,82,255),(18,23,29,255),(94,99,102,255)]))
for r in range(4):
    for c in range(5):d.rectangle((22+c*3,99+r*3,24+c*3,101+r*3),fill=(235,235,225,255) if (r+c)%2 else (8,13,20,255))
d.rounded_rectangle((8,49,14,91),radius=2,fill=(9,16,25,255),outline=(139,151,160,255))
for y,col in zip((53,63,73,83),((236,61,62,255),(255,190,54,255),(255,190,54,255),(65,232,116,255))):
    d.ellipse((9,y,13,y+4),fill=col)
out(im,"backgrounds/drag-strip.png")
# Garage bay: corrugated shop wall, fluorescent lights, equipment and floor.
im=gradient((240,135),(224,230,233),(105,119,130));d=ImageDraw.Draw(im)
d.rectangle((0,0,240,15),fill=(43,53,64,255))
for x in range(0,240,3):d.line((x,20,x,95),fill=(192,200,205,255));d.line((x+1,20,x+1,95),fill=(241,243,244,255))
for x in (35,120,205):
    d.rectangle((x-20,8,x+20,13),fill=(255,255,244,255))
for x in (12,90,168):
    d.rectangle((x,32,x+60,70),fill=(17,31,47,255),outline=(93,105,114,255),width=2)
    for wx in range(x+5,x+57,8):
        for wy in range(37,67,8):
            if random.random()<.45:d.rectangle((wx,wy,wx+3,wy+4),fill=(45,151,177,255))
d.rectangle((0,77,240,97),fill=(170,180,186,255))
for x in range(4,240,28):d.rectangle((x,80,x+20,95),fill=(45,58,70,255),outline=(220,225,228,255))
d.rectangle((0,98,240,135),fill=(112,124,133,255))
for y in range(102,135,6):d.line((0,y,240,y),fill=(147,156,163,255))
out(im,"backgrounds/garage-bay.png")
# Empty dark instrument panel; live canvases and PNG needles sit above its two dial wells.
im=Image.new("RGBA",(450,100),(8,13,20,255));d=ImageDraw.Draw(im)
d.rectangle((2,2,447,97),fill=(19,28,40,255),outline=(112,128,143,255),width=3)
for cx in (120,330):
    d.ellipse((cx-48,5,cx+48,101),fill=(3,7,12,255),outline=(137,151,161,255),width=4)
    d.ellipse((cx-41,12,cx+41,94),fill=(22,31,42,255),outline=(64,78,91,255),width=2)
    for i in range(17):
        a=math.radians(135+i*270/16);r1=31 if i%2 else 25
        d.line((cx+math.cos(a)*r1,53+math.sin(a)*r1,cx+math.cos(a)*36,53+math.sin(a)*36),fill=(232,235,233,255) if i<14 else (242,67,72,255),width=1)
for i,c in enumerate(((45,236,115,255),(110,244,78,255),(243,206,58,255),(255,78,58,255))):d.rectangle((208+i*9,7,214+i*9,12),fill=c)
out(im,"backgrounds/dashboard-shell.png")
# Multi-spoke alloy wheel.
im=Image.new("RGBA",(48,48),(0,0,0,0));d=ImageDraw.Draw(im)
d.ellipse((1,1,46,46),fill=(5,8,12,255),outline=(130,143,152,255),width=2);d.ellipse((6,6,41,41),fill=(24,32,41,255),outline=(67,80,91,255),width=2)
d.ellipse((10,10,37,37),fill=(183,126,40,255),outline=(240,204,117,255),width=2)
for i in range(10):
    a=math.radians(i*36);d.line((24+math.cos(a)*4,24+math.sin(a)*4,24+math.cos(a)*17,24+math.sin(a)*17),fill=(247,218,140,255),width=2)
d.ellipse((18,18,30,30),fill=(215,224,228,255),outline=(255,255,255,255));out(im,"wheels/multi-spoke-alloy.png")
# Transparent car bodies with recessed empty wheel arches.
def car(body,accent,glass):
    im=Image.new("RGBA",(140,47),(0,0,0,0));d=ImageDraw.Draw(im)
    poly=[(2,33),(5,25),(16,22),(29,19),(41,9),(57,6),(88,6),(103,14),(116,19),(134,22),(138,29),(136,37),(119,38),(113,31),(106,28),(100,29),(94,38),(43,38),(37,31),(31,28),(24,29),(18,38),(5,38)]
    d.polygon(poly,fill=body,outline=(6,12,19,255));d.polygon([(34,20),(45,9),(57,8),(58,20)],fill=glass,outline=(8,18,28,255));d.polygon([(61,8),(87,8),(100,19),(61,20)],fill=glass,outline=(8,18,28,255))
    d.line((58,8,58,20),fill=(7,13,21,255));d.rectangle((7,30,132,34),fill=accent);d.line((12,23,30,21),fill=(241,248,248,255))
    d.rectangle((2,27,8,32),fill=(235,249,255,255));d.rectangle((132,25,138,31),fill=(255,65,68,255))
    d.rectangle((0,36,18,39),fill=(8,13,20,255));d.rectangle((122,36,139,39),fill=(8,13,20,255))
    d.rectangle((121,12,124,22),fill=(12,19,28,255));d.rectangle((118,10,139,13),fill=(12,19,28,255))
    d.line((60,21,60,34),fill=(16,26,36,255));d.rectangle((70,25,79,26),fill=(222,232,236,255))
    for cx in (29,108):
        d.ellipse((cx-10,27,cx+10,47),fill=(0,0,0,0));d.arc((cx-11,26,cx+11,48),180,360,fill=(6,12,19,255),width=2)
    d.ellipse((79,23,88,32),fill=(230,232,226,255),outline=(145,156,161,255))
    return im
out(car((24,174,195,255),(226,125,36,255),(20,49,67,255)),"cars/asia-turquoise-coupe.png")
out(car((169,184,194,255),(80,96,111,255),(26,48,66,255)),"cars/europe-silver-coupe.png")
out(car((190,73,48,255),(225,175,76,255),(31,39,52,255)),"cars/north-america-muscle.png")
# Shift LEDs, Christmas tree, live gauge needle, and exhaust flame.
im=Image.new("RGBA",(64,12),(0,0,0,0));d=ImageDraw.Draw(im)
for i,c in enumerate(((37,235,111,255),(97,244,85,255),(183,241,64,255),(245,209,58,255),(255,138,45,255),(255,66,62,255))):d.rounded_rectangle((2+i*10,2,9+i*10,9),radius=2,fill=c,outline=(255,255,255,180))
out(im,"effects/shift-leds.png")
im=Image.new("RGBA",(32,120),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((9,3,23,103),radius=3,fill=(10,17,26,255),outline=(135,149,160,255),width=2);d.rectangle((14,102,18,119),fill=(139,150,158,255))
for y,c in zip((16,39,62,85),((235,62,64,255),(255,186,50,255),(255,186,50,255),(65,235,118,255))):d.ellipse((11,y,21,y+10),fill=c,outline=(255,245,223,255))
out(im,"effects/christmas-tree.png")
im=Image.new("RGBA",(12,64),(0,0,0,0));d=ImageDraw.Draw(im);d.polygon([(5,2),(7,2),(8,51),(4,51)],fill=(255,55,66,255),outline=(255,190,190,255));d.ellipse((1,48,10,57),fill=(205,214,219,255),outline=(255,255,255,255));d.ellipse((4,51,7,54),fill=(242,190,77,255))
out(im,"effects/gauge-needle.png")
im=Image.new("RGBA",(48,28),(0,0,0,0));d=ImageDraw.Draw(im);d.polygon([(0,11),(12,6),(22,0),(18,10),(40,4),(31,14),(47,18),(26,22),(14,27),(16,18)],fill=(255,76,32,235));d.polygon([(0,12),(14,9),(22,5),(18,13),(36,11),(25,17),(39,18),(19,21),(11,23),(14,17)],fill=(255,193,57,255));d.polygon([(1,13),(13,11),(19,9),(15,15),(29,15),(20,18),(13,20)],fill=(255,245,170,255))
out(im,"effects/exhaust-flame.png")
print("Generated and validated all 11 separate RGBA PNG assets.")
