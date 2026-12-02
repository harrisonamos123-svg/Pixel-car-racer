#!/usr/bin/env python3
"""Generate original transparent pixel-art assets for BUILD v5.0 using Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw
import math, random
random.seed(50)
ROOT=Path("assets")
cars=[
("miata-na","#19b9cf","roadster"),("civic-eg6","#d7b34e","hatch"),("wrx-sti","#3f75c8","sedan"),("silvia-s15","#d54d45","coupe"),("rx7-fd","#e3a64d","coupe"),("evo-ix","#5c85cf","sedan"),("r34-gt-r","#4b8dcb","coupe"),("gr-supra","#d94e43","coupe"),
("bmw-m4","#6e9fb4","coupe"),("911-gt3rs","#d8dce0","sport"),("huracan","#d5c64e","exotic"),("chiron","#3475be","exotic"),("jesko","#d5dce0","exotic"),("huayra","#aab4bd","exotic"),("488-pista","#c63f39","exotic"),("720s","#e5a33e","exotic"),
("hellcat","#b63c39","muscle"),("viper-acr","#c63c37","sport"),("gt500","#3d6fbc","muscle"),("corvette-z06","#d9dce0","sport"),("ford-gt","#3c76bf","exotic"),("venom-f5","#d5d8dc","exotic"),("promod","#e1b344","drag")]
def rgb(h): return tuple(bytes.fromhex(h.lstrip("#")))+(255,)
def save(im,path):
 p=ROOT/path;p.parent.mkdir(parents=True,exist_ok=True);im.save(p,"PNG",optimize=True)
def car_sprite(name,color,kind):
 im=Image.new("RGBA",(256,96),(0,0,0,0));d=ImageDraw.Draw(im);body=rgb(color)
 dark=(5,10,17,255);shade=tuple(max(0,int(v*.55)) for v in body[:3])+(255,);light=tuple(min(255,int(v*1.3+18)) for v in body[:3])+(255,)
 # Silhouette profiles vary by class.
 roof={"roadster":(76,29,153,43),"hatch":(66,22,154,45),"sedan":(68,26,171,44),"coupe":(77,25,164,43),"sport":(83,27,166,43),"exotic":(87,29,170,43),"muscle":(65,30,174,44),"drag":(91,24,166,42)}[kind]
 x1,y1,x2,y2=roof
 outline=[(12,61),(18,48),(46,44),(x1, y1+9),(x1+18,y1),(x2-12,y1),(x2,y1+14),(205,47),(237,52),(245,60),(243,69),(224,72),(211,72),(204,61),(195,57),(184,61),(178,72),(70,72),(64,62),(56,58),(45,61),(39,72),(17,71)]
 d.polygon(outline,fill=body,outline=dark)
 d.line(outline+[outline[0]],fill=dark,width=2)
 d.polygon([(x1+4,y1+9),(x1+19,y1+3),(x2-13,y1+3),(x2-4,y1+14),(x1+4,y1+14)],fill=(20,43,61,255),outline=dark)
 d.line((x1+21,y1+4,x1+21,y1+15),fill=(125,190,207,255),width=2)
 d.line((x1+29,y1+4,x1+52,y1+4),fill=(118,174,193,255),width=1)
 d.polygon([(18,53),(x1+5,y1+18),(x2-5,y1+18),(226,53),(240,59),(218,57),(25,57)],fill=light)
 d.polygon([(17,59),(244,61),(240,68),(20,68)],fill=shade)
 d.line((18,62,237,62),fill=light,width=2)
 d.rectangle((15,56,24,61),fill=(235,246,255,255));d.rectangle((235,55,245,63),fill=(247,62,64,255))
 # side skirts, door seams, mirrors, handles and vents
 d.line((79,44,78,68),fill=dark,width=1);d.line((160,43,163,68),fill=dark,width=1)
 d.rectangle((116,54,128,56),fill=(226,232,230,255));d.rectangle((67,43,74,47),fill=dark)
 d.rectangle((30,64,49,68),fill=dark);d.rectangle((191,64,210,68),fill=dark)
 if kind in ("sport","exotic","drag"): d.polygon([(194,45),(211,37),(225,38),(225,43),(207,44)],fill=dark)
 if kind=="drag": d.rectangle((219,33,250,37),fill=dark);d.rectangle((225,37,230,45),fill=dark)
 # wheel arches remain transparent: wheel assets are layered in game.
 for cx in (54,194):
  d.arc((cx-18,52,cx+18,88),180,360,fill=dark,width=3)
  d.line((cx-18,70,cx-14,70),fill=dark,width=2);d.line((cx+14,70,cx+18,70),fill=dark,width=2)
 # pixel shine and grille
 d.line((x1+10,y1+11,x1+34,y1+8),fill=(197,232,238,255),width=1)
 d.rectangle((225,62,239,66),fill=(25,30,36,255))
 for x in range(227,239,3):d.line((x,62,x,66),fill=(115,129,137,255))
 return im
for name,col,kind in cars: save(car_sprite(name,col,kind),"cars/"+name+".png")
# alloy wheels, with tyre tread, ventilated disc, caliper and ten spokes
for idx,caliper in enumerate(((225,65,45,255),(230,173,50,255),(50,181,210,255),(224,224,226,255))):
 im=Image.new("RGBA",(36,36),(0,0,0,0));d=ImageDraw.Draw(im)
 d.ellipse((1,1,34,34),fill=(5,8,13,255),outline=(120,132,141,255),width=2)
 for a in range(0,360,30):
  r=math.radians(a);x=18+16*math.cos(r);y=18+16*math.sin(r);d.point((round(x),round(y)),fill=(83,92,99,255))
 d.ellipse((5,5,30,30),fill=(31,40,48,255),outline=(178,190,198,255),width=2)
 d.ellipse((8,8,27,27),fill=(120,132,139,255),outline=(229,234,235,255))
 d.ellipse((11,11,24,24),fill=(34,44,53,255),outline=(190,199,202,255))
 for a in range(0,360,36):
  r=math.radians(a);d.line((18+3*math.cos(r),18+3*math.sin(r),18+10*math.cos(r),18+10*math.sin(r)),fill=(241,244,239,255),width=2)
 d.ellipse((15,15,21,21),fill=(220,228,230,255));d.rectangle((24,11,27,17),fill=caliper)
 save(im,"wheels/alloy-"+str(idx)+".png")
 if idx==0: save(im,"wheels/alloy.png")
# Garage environment: dark brick workshop, red cabinets, tire racks and centered hydraulic lift.
im=Image.new("RGBA",(480,270),(8,12,18,255));d=ImageDraw.Draw(im)
# Deep shadowed brick wall with irregular mortar and warm shop-light falloff.
for y in range(0,198):
 for x in range(0,480):
  glow=max(0,1-math.sqrt(((x-240)/330)**2+((y-12)/180)**2))
  base=(17+int(glow*13),23+int(glow*15),31+int(glow*18))
  d.point((x,y),fill=base+(255,))
for row,y in enumerate(range(25,190,17)):
 offset=0 if row%2==0 else 22
 for x in range(-25+offset,500,44):
  tone=random.choice([(42,45,49,255),(48,47,48,255),(37,43,49,255),(55,48,45,255)])
  d.rectangle((x,y,x+41,y+14),fill=tone,outline=(14,19,25,255))
  d.line((x+3,y+3,x+37,y+3),fill=(66,65,63,255),width=1)
# Ceiling truss and hanging rectangular shop lights.
d.rectangle((0,0,480,12),fill=(7,11,17,255))
for x in (82,240,398):
 d.line((x,0,x,24),fill=(71,83,93,255),width=3)
 d.rectangle((x-38,19,x+38,26),fill=(208,216,207,255),outline=(86,99,104,255),width=2)
 d.rectangle((x-32,24,x+32,27),fill=(255,229,173,255))
# Red rolling tool cabinets left and right.
for x in (10,390):
 d.rectangle((x,96,x+76,192),fill=(101,30,29,255),outline=(10,15,21,255),width=4)
 for yy in (107,132,157):
  d.rectangle((x+7,yy,x+69,yy+19),fill=(155,42,37,255),outline=(55,23,24,255),width=2)
  d.rectangle((x+53,yy+7,x+61,yy+10),fill=(231,191,104,255))
 d.rectangle((x+4,190,x+72,196),fill=(31,37,43,255))
# Tire rack and stacked tires, left rear wall.
d.rectangle((106,75,183,170),fill=(23,31,39,255),outline=(102,115,124,255),width=3)
for y in (92,126,159):
 d.line((109,y,180,y),fill=(126,137,143,255),width=3)
for x,y in ((116,82),(151,82),(116,116),(151,116),(116,149),(151,149)):
 d.ellipse((x,y,x+29,y+29),fill=(5,8,13,255),outline=(91,101,108,255),width=3)
 d.ellipse((x+8,y+8,x+21,y+21),fill=(34,42,48,255),outline=(105,114,120,255))
# Wall mounted shelves and racing posters.
d.rectangle((296,82,374,88),fill=(117,126,128,255))
for x in (306,327,348):d.rectangle((x,58,x+15,80),fill=(20,35,47,255),outline=(127,139,143,255))
# Concrete floor with perspective seams and broad soft contact shadow.
d.rectangle((0,197,480,270),fill=(49,58,65,255))
for y in range(200,270,8):d.line((0,y,480,y),fill=(61,70,76,255))
for x in range(0,480,32):d.line((x,198,x,270),fill=(40,49,56,255))
# Hydraulic lift rails centered beneath the car.
d.rectangle((115,214,365,270),fill=(65,74,78,255),outline=(23,30,36,255),width=3)
d.rectangle((130,208,350,218),fill=(173,177,165,255),outline=(29,37,42,255),width=2)
for x in (132,340):
 d.rectangle((x-5,176,x+5,230),fill=(27,36,43,255),outline=(8,12,17,255),width=2)
 d.rectangle((x-9,211,x+9,218),fill=(216,177,63,255))
# Yellow safety stripes and floor drain.
for x in (118,360):
 for y in range(225,270,12):d.line((x,y,x+12,y+8),fill=(222,176,53,255),width=2)
d.rectangle((205,244,275,255),fill=(26,34,40,255),outline=(111,121,123,255),width=2)
for x in range(210,273,8):d.line((x,246,x+5,253),fill=(92,103,108,255))
# Ground shadow directly under the vehicle.
d.ellipse((126,205,354,242),fill=(19,25,30,150))
save(im,"env/garage.png")
# Dedicated portrait workshop composition, designed for aspect-preserving cover scaling.
im=Image.new("RGBA",(480,840),(8,12,18,255));d=ImageDraw.Draw(im)
for y in range(0,630):
 glow=max(0,1-abs(y-35)/650)
 for x in range(480):
  shade=int(glow*10)
  d.point((x,y),fill=(15+shade,21+shade,29+shade,255))
for row,y in enumerate(range(48,620,25)):
 offset=0 if row%2==0 else 30
 for x in range(-35+offset,500,60):
  tone=random.choice([(42,45,49,255),(48,47,48,255),(37,43,49,255),(55,48,45,255)])
  d.rectangle((x,y,x+56,y+21),fill=tone,outline=(13,18,24,255),width=2)
  d.line((x+4,y+4,x+52,y+4),fill=(65,65,64,255))
for x in (120,240,360):
 d.rectangle((x-42,22,x+42,31),fill=(207,216,207,255),outline=(79,91,99,255),width=2)
 d.rectangle((x-34,29,x+34,32),fill=(255,228,175,255))
# Tire rack high on the back wall, clear of the car's silhouette.
d.rectangle((145,150,335,315),fill=(23,31,39,255),outline=(104,116,125,255),width=4)
for y in (165,220,275):d.line((151,y,329,y),fill=(125,137,144,255),width=4)
for x,y in ((158,157),(215,157),(272,157),(158,212),(215,212),(272,212),(158,267),(215,267),(272,267)):
 d.ellipse((x,y,x+47,y+47),fill=(5,8,13,255),outline=(100,110,118,255),width=4)
 d.ellipse((x+13,y+13,x+34,y+34),fill=(36,44,51,255),outline=(130,140,146,255),width=3)
# Red tool cabinets on the outer sides.
for x in (60,360):
 d.rectangle((x,365,x+60,615),fill=(101,30,29,255),outline=(10,15,21,255),width=4)
 for yy in (385,455,525):
  d.rectangle((x+6,yy,x+54,yy+54),fill=(155,42,37,255),outline=(55,23,24,255),width=3)
  d.rectangle((x+41,yy+23,x+49,yy+28),fill=(231,191,104,255))
 d.rectangle((x+4,611,x+56,620),fill=(31,37,43,255))
# Concrete floor, centered lift deck, rails aligned to front/rear wheel positions.
d.rectangle((0,630,480,840),fill=(49,58,65,255))
for y in range(638,840,16):d.line((0,y,480,y),fill=(62,71,77,255))
for x in range(0,480,40):d.line((x,630,x,840),fill=(40,49,56,255))
for x in (127,353):
 d.rectangle((x-7,505,x+7,744),fill=(27,36,43,255),outline=(8,12,17,255),width=3)
 d.rectangle((x-12,690,x+12,704),fill=(216,177,63,255))
d.rectangle((50,690,430,742),fill=(65,74,78,255),outline=(23,30,36,255),width=4)
d.rectangle((66,684,414,699),fill=(173,177,165,255),outline=(29,37,42,255),width=3)
for x in (58,422):
 for y in range(750,835,16):d.line((x,y,x+12,y+8),fill=(222,176,53,255),width=3)
d.ellipse((80,688,400,760),fill=(19,25,30,150))
d.rectangle((200,780,280,797),fill=(26,34,40,255),outline=(111,121,123,255),width=2)
for x in range(205,280,9):d.line((x,782,x+6,794),fill=(92,103,108,255))
save(im,"env/garage-portrait.png")
# Night city drag strip with stands, light towers, lane markings and asphalt.
im=Image.new("RGBA",(480,270),(10,20,39,255));d=ImageDraw.Draw(im)
for y in range(150):d.line((0,y,480,y),fill=(18+int(y*.18),35+int(y*.18),63+int(y*.22),255))
for i in range(30):
 x=i*17-4;h=random.randint(35,105);d.rectangle((x,145-h,x+random.randint(8,16),145),fill=random.choice([(22,34,52,255),(28,44,64,255),(36,49,68,255)]))
 for yy in range(150-h,140,9):
  for xx in range(x+3,x+14,5):
   if random.random()<.7:d.rectangle((xx,yy,xx+2,yy+3),fill=random.choice([(255,205,119,255),(80,184,214,255)]))
d.rectangle((0,145,480,177),fill=(16,25,38,255))
for row in range(4):
 for x in range(0,480,5):d.rectangle((x,149+row*6,x+2,151+row*6),fill=random.choice([(204,139,104,255),(72,172,188,255),(204,211,215,255)]))
for x in (32,122,238,354,448):
 d.rectangle((x,26,x+4,150),fill=(38,50,66,255));d.rectangle((x-18,25,x+22,30),fill=(218,227,226,255));d.rectangle((x-12,27,x+16,29),fill=(255,244,202,255))
d.rectangle((0,177,480,270),fill=(40,47,55,255));d.rectangle((0,174,480,181),fill=(137,148,154,255))
for y in range(185,270,16):
 for x in range(0,480,24):d.point((x,y),fill=(77,85,93,255))
d.line((0,181,480,181),fill=(237,237,226,255),width=2);d.line((240,182,240,270),fill=(229,231,222,255),width=2)
for x in range(0,480,42):d.rectangle((x,178,x+17,181),fill=(231,230,219,255))
save(im,"env/drag-strip.png")
# Christmas tree light stack.
im=Image.new("RGBA",(40,144),(0,0,0,0));d=ImageDraw.Draw(im);d.rectangle((17,3,23,130),fill=(12,19,27,255),outline=(139,151,160,255));d.rectangle((13,128,27,143),fill=(102,111,118,255))
for y,c in zip((17,42,67,92,117),((239,60,62,255),(255,190,54,255),(255,190,54,255),(66,232,117,255),(66,232,117,255))):d.ellipse((10,y,30,y+14),fill=c,outline=(255,247,225,255),width=2)
save(im,"env/tree.png")
# Dense twin-dial instrument shell, gauges are live Phaser/canvas overlays.
im=Image.new("RGBA",(640,170),(5,8,13,255));d=ImageDraw.Draw(im);d.rectangle((3,3,636,166),fill=(17,26,38,255),outline=(132,147,159,255),width=4)
for cx in (160,480):
 d.ellipse((cx-77,8,cx+77,162),fill=(2,5,9,255),outline=(113,129,143,255),width=5);d.ellipse((cx-66,19,cx+66,151),fill=(19,30,42,255),outline=(68,84,99,255),width=3)
 for i in range(17):
  a=math.radians(135+i*270/16);r=48 if i%2 else 39
  d.line((cx+math.cos(a)*r,85+math.sin(a)*r,cx+math.cos(a)*57,85+math.sin(a)*57),fill=(237,240,237,255) if i<14 else (245,65,68,255),width=3 if i%2==0 else 1)
for i,c in enumerate(((47,235,114,255),(104,245,81,255),(238,205,57,255),(255,74,60,255))):d.rectangle((280+i*20,10,294+i*20,19),fill=c)
save(im,"ui/dashboard.png")
print("Generated "+str(len(cars))+" unique RGBA car sprites, four alloy wheels, garage, drag strip, Christmas tree and twin-dial dashboard.")
