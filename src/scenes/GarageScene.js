(function(){
"use strict";
class GarageScene extends Phaser.Scene{
 constructor(){super("GarageScene")}
 create(){
  this.bg=this.add.graphics().setDepth(0);
  this.car=this.add.image(0,0,"car-preview").setDepth(10);
  this.refreshCar();this.draw();
  this.scale.on("resize",()=>this.draw());
  window.refreshGarageCar=()=>this.refreshCar();
  window.showGarage();this.layoutCar();
 }
 refreshCar(){
  const game=this.game;
  if(game.textures.exists("car-preview"))game.textures.remove("car-preview");
  game.textures.addCanvas("car-preview",SpriteRenderer.make(CARS[window.currentCar||0]));
  this.car.setTexture("car-preview");this.layoutCar();
 }
 layoutCar(){
  const w=this.scale.width,h=this.scale.height;
  const panel=document.querySelector("#screenUI .panel");
  const panelBottom=panel?Math.min(h-40,panel.getBoundingClientRect().bottom):h*.42;
  const previewTop=Math.max(h*.38,panelBottom+5);
  const available=Math.max(36,h-previewTop-5);
  const scale=Math.min(w*.65/320,available/112,1.35);
  this.car.setPosition(w*.55,previewTop+available/2).setScale(scale);
 }
 draw(){
  const g=this.bg,w=this.scale.width,h=this.scale.height;
  const wallBottom=h*.66,floor=wallBottom;
  g.clear();
  // Concrete workshop wall and floor.
  g.fillGradientStyle(0x25394c,0x25394c,0x121c28,0x101720,1);g.fillRect(0,0,w,h);
  g.fillStyle(0x111923,1);g.fillRect(0,0,w,h*.13);
  g.fillStyle(0x475767,1);g.fillRect(0,h*.13,w,5);
  for(let x=0;x<w;x+=Math.max(90,w/8)){
   g.fillStyle(0x182738,1);g.fillRect(x,h*.13,5,h*.53);
   g.fillStyle(0x526273,.65);g.fillRect(x+5,h*.14,2,h*.5);
  }
  // Brick courses, mortar and worn concrete panels.
  for(let row=0;row<Math.floor(h*.48/16);row++){
   const y=h*.17+row*16,offset=row%2?18:0;
   for(let x=-35+offset;x<w;x+=54){
    g.fillStyle(row%3===0?0x354557:0x2c3b4c,1);g.fillRect(x,y,50,13);
    g.fillStyle(0x627181,.36);g.fillRect(x+2,y+2,45,1);
    g.fillStyle(0x101925,.8);g.fillRect(x+49,y,2,13);
   }
  }
  // Overhead steel rafters and conduit.
  g.fillStyle(0x0e1723,1);g.fillRect(0,h*.12,w,9);
  g.fillStyle(0x71808d,1);g.fillRect(0,h*.135,w,2);
  for(let i=0;i<7;i++){
   const x=i*w/6;
   g.fillStyle(0x182533,1);g.fillRect(x,h*.12,7,h*.12);
   g.fillStyle(0x7c8b98,.55);g.fillRect(x+7,h*.21,2,h*.035);
  }
  // Shop lights with bright pixel tubes and soft halos.
  for(let i=0;i<3;i++){
   const x=w*(.22+i*.28),y=h*.205;
   g.fillStyle(0xffedb2,.10);g.fillCircle(x,y+7,Math.max(18,w*.022));
   g.fillStyle(0x101923,1);g.fillRect(x-43,y-6,86,11);
   g.fillStyle(0x9eabb6,1);g.fillRect(x-38,y-3,76,3);
   g.fillStyle(0xfff2cb,1);g.fillRect(x-33,y-2,66,2);
  }
  // Wall-mounted tool board, wrench silhouettes, and service signage.
  g.fillStyle(0x111b27,1);g.fillRect(w*.36,h*.29,w*.28,h*.12);
  g.fillStyle(0x6e7f8e,1);g.fillRect(w*.37,h*.30,w*.26,2);
  for(let i=0;i<9;i++){
   const x=w*.39+i*w*.027;
   g.fillStyle(i%2?0xc0cbd0:0xd59d54,1);g.fillRect(x,h*.32,3,h*.055);
   g.fillRect(x-2,h*.32,7,2);
  }
  g.fillStyle(0xf3c66d,1);g.fillRect(w*.455,h*.265,w*.09,3);
  g.fillStyle(0x172331,1);g.fillRect(w*.455,h*.27,w*.09,3);
  // Left mechanic workbench and red rolling tool chest.
  g.fillStyle(0x0c131c,1);g.fillRect(w*.025,h*.49,w*.28,h*.025);
  g.fillStyle(0x798894,1);g.fillRect(w*.03,h*.485,w*.27,3);
  g.fillStyle(0x26384a,1);g.fillRect(w*.045,h*.515,w*.23,h*.105);
  g.fillStyle(0x9b3d34,1);g.fillRect(w*.055,h*.54,w*.16,h*.085);
  for(let i=0;i<3;i++){
   g.fillStyle(0x171d26,1);g.fillRect(w*.065,h*(.55+i*.022),w*.14,2);
   g.fillStyle(0xd9b36e,1);g.fillRect(w*.185,h*(.55+i*.022),5,2);
  }
  g.fillStyle(0x6c7c88,1);g.fillRect(w*.045,h*.62,w*.235,4);
  // Spare tire rack and stacked wheels on the right wall.
  g.fillStyle(0x121b27,1);g.fillRect(w*.84,h*.42,w*.13,5);
  g.fillRect(w*.84,h*.42,4,h*.23);g.fillRect(w*.965,h*.42,4,h*.23);
  for(let i=0;i<3;i++){
   const cx=w*(.875+i*.045),cy=h*.51;
   g.fillStyle(0x070b10,1);g.fillCircle(cx,cy,Math.max(8,h*.037));
   g.fillStyle(0x33404b,1);g.fillCircle(cx,cy,Math.max(5,h*.024));
   g.fillStyle(0x101720,1);g.fillCircle(cx,cy,Math.max(3,h*.014));
   g.fillStyle(0x9daab2,1);g.fillCircle(cx,cy,2);
  }
  // Hydraulic lift posts and arms behind the car.
  for(const x of [w*.32,w*.78]){
   g.fillStyle(0x111923,1);g.fillRect(x,h*.45,9,h*.33);
   g.fillStyle(0xd5a84e,1);g.fillRect(x+2,h*.47,4,h*.29);
   g.fillStyle(0x232e3a,1);g.fillRect(x-14,h*.72,36,5);
   g.fillStyle(0x94a2ad,1);g.fillRect(x-17,h*.77,43,3);
  }
  // Floor concrete, service bay lines, and subtle oil marks.
  g.fillStyle(0x1a242f,1);g.fillRect(0,floor,w,h-floor);
  g.fillStyle(0x6f7d87,1);g.fillRect(0,floor,w,3);
  g.fillStyle(0xd3b66e,.65);g.fillRect(w*.08,floor+9,3,h*.3);
  g.fillRect(w*.91,floor+9,3,h*.3);
  for(let i=0;i<12;i++){
   const x=i*w/12;
   g.fillStyle(0x4c5966,.5);g.fillRect(x,floor+12,1,h*.3);
  }
  g.fillStyle(0x0b1119,.32);g.fillEllipse(w*.55,h*.91,w*.35,h*.04);
  this.layoutCar();
 }
}
window.GarageScene=GarageScene;
})();