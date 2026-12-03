#!/usr/bin/env python3
"""Generate original layered BUILD v6 RGBA pixel-art assets with Pillow."""
from PIL import Image,ImageDraw,ImageFilter,ImageFont
from pathlib import Path
import random,math
random.seed(602)
ROOT=Path(__file__).resolve().parents[1]; E=ROOT/"assets/env"; C=ROOT/"assets/cars"
E.mkdir(parents=True,exist_ok=True); C.mkdir(parents=True,exist_ok=True)
def grad(sz,a,b):
 w,h=sz; im=Image.new("RGBA",sz); p=im.load()
 for y in range(h):
  t=y/max(1,h-1); col=tuple(round(a[i]*(1-t)+b[i]*t) for i in range(3))
  for x in range(w): p[x,y]=(*col,255)
 return im
def bricks(im,area,bw,bh):
 d=ImageDraw.Draw(im);x0,y0,x1,y1=area
 for row,y in enumerate(range(y0,y1,bh)):
  off=0 if row%2==0 else -bw//2
  for x in range(x0+off,x1,bw):
   c=random.choice([(37,42,51),(48,43,45),(40,48,57),(54,45,43)])
   d.rounded_rectangle((x+2,y+2,x+bw-3,y+bh-3),4,fill=(*c,255),outline=(13,18,26,255),width=3)
   d.line((x+8,y+7,x+bw-12,y+7),fill=(76,76,80,255),width=2)
def tire(d,x,y,r):
 d.ellipse((x-r,y-r,x+r,y+r),fill=(3,6,11,255),outline=(110,120,129,255),width=5)
 for k in range(16):
  a=k*math.pi/8; d.line((x+math.cos(a)*r*.75,y+math.sin(a)*r*.75,x+math.cos(a)*r*.91,y+math.sin(a)*r*.91),fill=(48,56,65,255),width=3)
 d.ellipse((x-r*.55,y-r*.55,x+r*.55,y+r*.55),fill=(91,102,111,255),outline=(204,209,206,255),width=4)
 d.ellipse((x-r*.23,y-r*.23,x+r*.23,y+r*.23),fill=(28,38,48,255),outline=(222,224,216,255),width=3)
 for k in range(10):
  a=k*math.pi/5; d.line((x+math.cos(a)*r*.18,y+math.sin(a)*r*.18,x+math.cos(a)*r*.48,y+math.sin(a)*r*.48),fill=(230,232,222,255),width=4)
def garage(sz):
 w,h=sz; im=grad(sz,(16,24,36),(31,39,47));bricks(im,(0,0,w,int(h*.68)),max(56,w//16),max(24,h//40));d=ImageDraw.Draw(im)
 for x in range(int(w*.12),w,int(w*.25)):
  d.line((x,0,x+18,int(h*.12)),fill=(7,12,20,255),width=13)
  d.rounded_rectangle((x-72,int(h*.055),x+96,int(h*.085)),7,fill=(207,223,221,255),outline=(66,80,94,255),width=5)
  d.line((x-54,int(h*.09),x+78,int(h*.09)),fill=(255,222,167,255),width=5)
 x0,x1=int(w*.34),int(w*.67);y0,y1=int(h*.17),int(h*.43)
 d.rectangle((x0,y0,x1,y1),fill=(12,19,28,255),outline=(137,150,157,255),width=7)
 for y in (y0+int((y1-y0)/3),y0+int((y1-y0)*2/3)):d.line((x0+6,y,x1-6,y),fill=(160,169,170,255),width=8)
 r=int(min(w,h)*.047)
 for row in range(3):
  for col in range(3):tire(d,x0+int((col+.5)*(x1-x0)/3),y0+int((row+.5)*(y1-y0)/3),r)
 for x in (int(w*.035),int(w*.82)):
  y=int(h*.39);cw=int(w*.145);ch=int(h*.29)
  d.rounded_rectangle((x,y,x+cw,y+ch),8,fill=(78,23,30,255),outline=(7,11,17,255),width=7)
  d.rectangle((x+8,y+8,x+cw-8,y+30),fill=(155,47,48,255),outline=(29,17,22,255),width=3)
  for yy in range(y+42,y+ch-12,max(45,ch//4)):
   d.rounded_rectangle((x+10,yy,x+cw-10,yy+36),4,fill=(116,34,39,255),outline=(34,20,25,255),width=3)
   d.line((x+18,yy+6,x+cw-20,yy+6),fill=(185,91,80,255),width=3);d.rectangle((x+cw-31,yy+15,x+cw-18,yy+21),fill=(236,197,122,255))
 fy=int(h*.70);d.rectangle((0,fy,w,h),fill=(48,57,66,255))
 for y in range(fy+10,h,25):d.line((0,y,w,y),fill=(66,74,81,255),width=2)
 for x in range(0,w,56):d.line((x,fy,x,h),fill=(36,46,55,255),width=2)
 lx0,lx1=int(w*.17),int(w*.83);d.rounded_rectangle((lx0,fy+int(h*.12),lx1,h-int(h*.055)),10,fill=(75,86,94,255),outline=(11,17,23,255),width=9)
 d.rectangle((lx0+14,fy+int(h*.12),lx1-14,fy+int(h*.12)+18),fill=(176,183,177,255))
 for x in (int(w*.24),int(w*.76)):
  d.rectangle((x-10,fy-int(h*.1),x+10,h-int(h*.05)),fill=(22,32,42,255),outline=(7,12,18,255),width=4)
  d.rectangle((x-18,fy+int(h*.18),x+18,fy+int(h*.21)),fill=(222,177,62,255))
 d.ellipse((int(w*.27),fy+int(h*.1),int(w*.73),fy+int(h*.28)),fill=(12,17,24,90))
 glow=Image.new("RGBA",sz,(0,0,0,0));gd=ImageDraw.Draw(glow)
 for x in (int(w*.2),int(w*.5),int(w*.8)):gd.ellipse((x-w*.13,0,x+w*.13,h*.45),fill=(115,157,190,22))
 return Image.alpha_composite(im,glow.filter(ImageFilter.GaussianBlur(max(12,w//70))))
def car(body,accent,glass):
 w,h=384,144;im=Image.new("RGBA",(w,h),(0,0,0,0));d=ImageDraw.Draw(im);d.ellipse((18,119,370,139),fill=(3,6,11,105))
 out=[(13,91),(25,78),(72,75),(108,47),(147,29),(246,29),(281,49),(309,67),(355,74),(372,86),(373,105),(356,114),(28,114),(13,103)]
 d.polygon(out,fill=(4,8,14,255));bodyline=[(20,90),(33,83),(82,79),(116,53),(151,37),(241,37),(273,54),(300,72),(351,79),(363,88),(360,103),(345,107),(33,107),(20,99)]
 d.polygon(bodyline,fill=(*body,255));hi=tuple(min(255,v+42) for v in body);lo=tuple(max(0,v-35) for v in body)
 d.polygon([(34,84),(85,79),(118,54),(153,40),(241,40),(270,56),(299,74),(351,81),(348,88),(34,91)],fill=(*hi,255));d.polygon([(30,96),(354,96),(345,107),(33,107)],fill=(*lo,255))
 d.line([(33,84),(85,79),(118,54),(153,40),(241,40),(270,56),(299,74),(351,81)],fill=tuple(min(255,v+72) for v in body)+(255,),width=3)
 d.polygon([(117,56),(151,42),(188,42),(188,73),(100,73)],fill=(*glass,255),outline=(3,10,18,255));d.polygon([(196,42),(239,42),(267,58),(287,74),(196,74)],fill=(*glass,255),outline=(3,10,18,255))
 d.line((127,58,157,46,181,46),fill=(190,229,242,255),width=3);d.line((205,46,237,47,266,65),fill=(178,223,239,255),width=3);d.line((192,40,192,78),fill=(6,11,18,255),width=4)
 d.line((93,81,93,103),fill=(8,13,20,255),width=3);d.line((277,79,277,102),fill=(8,13,20,255),width=3);d.rectangle((346,85,364,93),fill=(255,224,164,255));d.rectangle((19,89,32,98),fill=(244,55,46,255));d.rectangle((35,100,352,103),fill=(*accent,255))
 for cx in (98,292):
  d.ellipse((cx-38,74,cx+38,146),fill=(3,6,11,255));d.ellipse((cx-29,84,cx+29,137),fill=(25,33,42,255),outline=(112,124,133,255),width=3);d.ellipse((cx-21,92,cx+21,133),fill=(130,143,151,255),outline=(223,226,218,255),width=3);d.ellipse((cx-7,105,cx+7,119),fill=(40,50,60,255))
  for a in range(0,360,45):
   q=math.radians(a);d.line((cx+math.cos(q)*8,112+math.sin(q)*8,cx+math.cos(q)*19,112+math.sin(q)*19),fill=(236,237,225,255),width=3)
 d.rectangle((318,59,325,81),fill=(7,10,16,255));d.polygon([(304,54),(373,54),(379,62),(302,62)],fill=(8,12,18,255),outline=(102,115,125,255));d.line((42,108,339,108),fill=(238,226,188,255),width=2)
 return im
def race_art():
 W,H=1024,1536;im=grad((W,H),(5,10,23),(18,27,43));d=ImageDraw.Draw(im)
 for _ in range(220):
  x=random.randrange(W);y=random.randrange(40,560);d.rectangle((x,y,x+random.randrange(2,8),y+random.randrange(3,7)),fill=random.choice([(85,153,210,255),(239,184,103,255),(67,117,174,255)]))
 for x in range(-20,W,72):
  bw=random.randrange(44,79);bh=random.randrange(160,410);by=560-bh;d.rectangle((x,by,x+bw,560),fill=random.choice([(15,25,46,255),(20,32,56,255),(28,31,52,255)]),outline=(49,66,91,255),width=3)
  for yy in range(by+17,550,27):
   for xx in range(x+8,x+bw-4,17):
    if random.random()>.28:d.rectangle((xx,yy,xx+6,yy+9),fill=random.choice([(245,183,99,255),(83,160,220,255),(125,188,229,255)]))
 d.rectangle((0,490,W,1055),fill=(39,46,57,255))
 for y in range(590,1050,5):
  for x in range(0,W,7):
   v=random.randrange(-7,8);d.point((x,y),fill=(max(0,53+v),max(0,57+v),max(0,63+v),255))
 for x in (310,714):d.line((x,570,x,1048),fill=(229,202,116,255),width=8)
 for y in range(600,1040,86):d.line((512,y,512,y+48),fill=(228,228,216,255),width=8)
 d.polygon([(0,500),(1024,500),(1024,586),(0,586)],fill=(88,100,112,255),outline=(12,18,27,255))
 for x in range(0,1024,100):d.line((x,507,x,580),fill=(43,55,68,255),width=5)
 tx,ty=95,520;d.rectangle((tx-7,ty,tx+7,810),fill=(9,15,23,255),outline=(133,145,151,255),width=3);d.rounded_rectangle((tx-31,ty-18,tx+31,ty+156),5,fill=(7,12,20,255),outline=(156,166,168,255),width=4)
 for i,col in enumerate([(48,220,88),(240,194,57),(238,56,52),(48,220,88),(48,220,88)]):
  yy=ty+8+i*28;d.ellipse((tx-17,yy-12,tx+17,yy+12),fill=(*col,255),outline=(235,231,208,255),width=3)
 d.rectangle((0,1055,W,H),fill=(5,8,14,255));d.rectangle((0,1055,W,1072),fill=(114,128,139,255))
 for y in range(1080,H,14):d.line((0,y,W,y),fill=(14,20,29,255),width=2)
 def dial(cx,cy,r,title,unit):
  d.ellipse((cx-r-13,cy-r-13,cx+r+13,cy+r+13),fill=(2,5,10,255),outline=(126,144,156,255),width=9);d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(12,19,29,255),outline=(57,73,87,255),width=5);d.ellipse((cx-r+15,cy-r+15,cx+r-15,cy+r-15),outline=(103,119,132,255),width=3)
  for i in range(41):
   a=math.radians(135+i*270/40);rr=r-18;d.line((cx+math.cos(a)*rr,cy+math.sin(a)*rr,cx+math.cos(a)*(rr-(17 if i%5==0 else 8)),cy+math.sin(a)*(rr-(17 if i%5==0 else 8))),fill=(234,236,229,255),width=4 if i%5==0 else 2)
  font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",24);small=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",18);d.text((cx-54,cy+43),title,font=font,fill=(224,230,234,255));d.text((cx-42,cy+76),unit,font=small,fill=(123,192,222,255))
 dial(280,1285,155,"RPM","x1000");dial(744,1285,155,"MPH","MPH")
 d.rounded_rectangle((423,1125,601,1169),7,fill=(5,12,18,255),outline=(113,132,144,255),width=4);d.text((464,1133),"SHIFT",font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",24),fill=(107,234,133,255))
 for i,col in enumerate([(52,220,88),(228,209,60),(243,147,47),(241,54,48),(241,54,48)]):
  x=421+i*45;d.ellipse((x,1180,x+27,1207),fill=(*col,255),outline=(216,226,218,255),width=3)
 d.rounded_rectangle((423,1424,601,1470),7,fill=(5,12,19,255),outline=(112,130,143,255),width=3);d.text((462,1434),"0 MPH",font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",23),fill=(239,242,232,255))
 for i,label in enumerate(("CLUTCH","SHIFT -","NOS","SHIFT +","GAS")):
  x=22+i*198;d.rounded_rectangle((x,1480,x+178,1531),7,fill=(34,46,58,255),outline=(155,171,180,255),width=4);d.line((x+8,1488,x+169,1488),fill=(206,214,211,255),width=2);font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",20);box=d.textbbox((0,0),label,font=font);d.text((x+(178-(box[2]-box[0]))//2,1494),label,font=font,fill=(240,230,200,255))
 return im
def race_wide():
 W,H=1680,780;im=grad((W,H),(5,10,23),(18,27,43));d=ImageDraw.Draw(im)
 for _ in range(240):
  x=random.randrange(W);y=random.randrange(20,255);d.rectangle((x,y,x+random.randrange(3,10),y+random.randrange(3,8)),fill=random.choice([(85,153,210,255),(239,184,103,255),(67,117,174,255)]))
 for x in range(-20,W,95):
  bw=random.randrange(55,100);bh=random.randrange(90,225);by=260-bh;d.rectangle((x,by,x+bw,260),fill=random.choice([(15,25,46,255),(20,32,56,255),(28,31,52,255)]),outline=(49,66,91,255),width=3)
  for yy in range(by+13,252,22):
   for xx in range(x+8,x+bw-4,19):
    if random.random()>.28:d.rectangle((xx,yy,xx+7,yy+10),fill=random.choice([(245,183,99,255),(83,160,220,255),(125,188,229,255)]))
 d.rectangle((0,260,W,525),fill=(39,46,57,255))
 for y in range(300,520,4):
  for x in range(0,W,8):
   v=random.randrange(-7,8);d.point((x,y),fill=(max(0,53+v),max(0,57+v),max(0,63+v),255))
 for x in (510,1170):d.line((x,280,x,520),fill=(229,202,116,255),width=8)
 for y in range(310,520,60):d.line((840,y,840,y+32),fill=(228,228,216,255),width=8)
 d.polygon([(0,260),(1680,260),(1680,300),(0,300)],fill=(88,100,112,255),outline=(12,18,27,255))
 for x in range(0,W,130):d.line((x,265,x,297),fill=(43,55,68,255),width=5)
 tx,ty=110,290;d.rectangle((tx-7,ty,tx+7,500),fill=(9,15,23,255),outline=(133,145,151,255),width=3);d.rounded_rectangle((tx-31,ty-18,tx+31,ty+150),5,fill=(7,12,20,255),outline=(156,166,168,255),width=4)
 for i,col in enumerate([(48,220,88),(240,194,57),(238,56,52),(48,220,88),(48,220,88)]):
  yy=ty+8+i*27;d.ellipse((tx-17,yy-12,tx+17,yy+12),fill=(*col,255),outline=(235,231,208,255),width=3)
 d.rectangle((0,525,W,H),fill=(5,8,14,255));d.rectangle((0,525,W,540),fill=(114,128,139,255))
 for y in range(548,H,12):d.line((0,y,W,y),fill=(14,20,29,255),width=2)
 font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",22);small=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",17)
 def dial(cx,cy,r,title,unit):
  d.ellipse((cx-r-12,cy-r-12,cx+r+12,cy+r+12),fill=(2,5,10,255),outline=(126,144,156,255),width=8);d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(12,19,29,255),outline=(57,73,87,255),width=5);d.ellipse((cx-r+14,cy-r+14,cx+r-14,cy+r-14),outline=(103,119,132,255),width=3)
  for i in range(41):
   a=math.radians(135+i*270/40);rr=r-17;d.line((cx+math.cos(a)*rr,cy+math.sin(a)*rr,cx+math.cos(a)*(rr-(16 if i%5==0 else 7)),cy+math.sin(a)*(rr-(16 if i%5==0 else 7))),fill=(234,236,229,255),width=4 if i%5==0 else 2)
  d.text((cx-50,cy+34),title,font=font,fill=(224,230,234,255));d.text((cx-35,cy+63),unit,font=small,fill=(123,192,222,255))
 dial(460,630,126,"RPM","x1000");dial(1220,630,126,"MPH","MPH")
 d.rounded_rectangle((755,545,925,585),6,fill=(5,12,18,255),outline=(113,132,144,255),width=3);d.text((795,552),"SHIFT",font=font,fill=(107,234,133,255))
 for i,col in enumerate([(52,220,88),(228,209,60),(243,147,47),(241,54,48),(241,54,48)]):
  x=730+i*45;d.ellipse((x,592,x+27,619),fill=(*col,255),outline=(216,226,218,255),width=3)
 d.rounded_rectangle((760,715,920,752),6,fill=(5,12,19,255),outline=(112,130,143,255),width=3);d.text((790,721),"0 MPH",font=font,fill=(239,242,232,255))
 labels=("CLUTCH","SHIFT -","NOS","SHIFT +","GAS");fontp=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",19)
 for i,label in enumerate(labels):
  x=15+i*333;d.rounded_rectangle((x,754,x+318,776),5,fill=(34,46,58,255),outline=(155,171,180,255),width=2);box=d.textbbox((0,0),label,font=fontp);d.text((x+(318-(box[2]-box[0]))//2,754),label,font=fontp,fill=(240,230,200,255))
 return im
garage((1024,1536)).save(E/"garage-v6-portrait.png",optimize=True);garage((1536,1024)).save(E/"garage-v6.png",optimize=True)
race=race_art();race.save(E/"race-v6.png",optimize=True);race_wide().save(E/"race-v6-wide.png",optimize=True)
palette={
"miata-na":((20,168,187),(235,165,62),(13,42,57)),"civic-eg6":((190,45,42),(228,170,57),(15,36,54)),"wrx-sti":((50,86,160),(224,184,65),(15,37,61)),"silvia-s15":((168,39,47),(228,168,62),(15,36,54)),"rx7-fd":((179,43,45),(233,179,64),(14,38,59)),"evo-ix":((53,73,151),(224,185,63),(14,38,61)),"r34-gt-r":((35,83,164),(40,180,217),(13,39,62)),"gr-supra":((23,151,141),(227,165,57),(13,43,55)),"bmw-m4":((73,111,132),(222,178,75),(14,38,55)),"911-gt3rs":((184,190,191),(232,182,68),(17,40,56)),"huracan":((180,43,37),(241,191,62),(15,38,54)),"chiron":((35,59,117),(221,170,66),(13,37,59)),"jesko":((174,179,181),(229,185,67),(17,39,56)),"huayra":((134,145,152),(223,174,69),(16,39,55)),"488-pista":((174,35,35),(239,181,61),(15,37,53)),"720s":((209,125,38),(236,187,70),(17,40,57)),"hellcat":((124,26,31),(226,166,61),(14,33,50)),"viper-acr":((178,34,39),(235,190,66),(14,37,56)),"gt500":((43,76,146),(228,178,65),(13,35,57)),"corvette-z06":((195,198,190),(230,179,66),(15,37,53)),"ford-gt":((43,91,157),(228,175,65),(14,38,58)),"venom-f5":((190,193,190),(231,182,68),(16,39,54)),"promod":((191,145,39),(244,207,99),(17,34,48))}
for slug,colors in palette.items():car(*colors).save(C/(slug+"-v6.png"),optimize=True)
Image.open(C/"r34-gt-r-v6.png").save(C/"r34-blue-v6.png",optimize=True);Image.open(C/"gr-supra-v6.png").save(C/"supra-teal-v6.png",optimize=True)
print("Generated",len(list(E.glob("*.png"))),"environment and",len(list(C.glob("*.png"))),"car PNGs")
