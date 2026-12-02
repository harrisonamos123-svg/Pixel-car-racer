(function(){
"use strict";
class GarageScene extends Phaser.Scene{
 constructor(){super("GarageScene")}
 preload(){ArtAssets.preload(this)}
 create(){
  this.bg=this.add.graphics().setDepth(0);
  this.backdrop=this.add.image(0,0,"art-garage").setOrigin(0).setDepth(-1).setVisible(this.textures.exists("art-garage"));
  this.car=this.add.image(0,0,"art-car-asia").setDepth(10);
  this.previewWheels=[this.add.image(0,0,"art-wheel").setDepth(9),this.add.image(0,0,"art-wheel").setDepth(9)];
  this.refreshCar();this.draw();
  this.scale.on("resize",()=>{this.draw();this.layoutCar()});window.garageScene=this;
  window.refreshGarageCar=()=>this.refreshCar();
  window.showGarage();this.layoutCar();
 }
 refreshCar(){
  const game=this.game;
  if(game.textures.exists("car-preview"))game.textures.remove("car-preview");
  const selected=CARS[window.currentCar||0],assetKey=ArtAssets.carKey(selected.continent);
  if(this.textures.exists(assetKey)){this.car.setTexture(assetKey)}else{game.textures.addCanvas("car-preview",SpriteRenderer.make(selected));this.car.setTexture("car-preview")}this.layoutCar();
 }
 layoutCar(){
  const w=this.scale.width,h=this.scale.height;
  if(this.backdrop)this.backdrop.setDisplaySize(w,h);
  if(w>h*1.15){
   const scale=Math.min(w*.37/140,1.1);
   this.car.setPosition(w*.68,h*.73).setScale(scale);
   this.positionPreviewWheels();
   return;
  }
  const panel=document.querySelector("#screenUI .garage-panel");
  const panelBottom=panel?Math.min(h-50,panel.getBoundingClientRect().bottom):h*.42;
  const previewTop=Math.max(h*.39,panelBottom+8);
  const available=Math.max(48,h-previewTop-8);
  const scale=Math.min(w*.50/140,available/55,1.1);
  this.car.setPosition(w*.5,previewTop+available*.53).setScale(scale);
  this.positionPreviewWheels();
 }
 positionPreviewWheels(){
  if(!this.previewWheels||!this.car)return;
  const scale=this.car.scaleX||1;
  const offsets=[-41,38];
  this.previewWheels.forEach((wheel,i)=>wheel.setPosition(this.car.x+offsets[i]*scale,this.car.y+13.5*scale).setScale(scale*.38).setVisible(this.textures.exists("art-wheel")));
 }
 draw(){
  const g=this.bg,w=this.scale.width,h=this.scale.height;
  if(this.backdrop&&this.backdrop.visible){g.clear();return}
  const wallBottom=h*.68,floor=wallBottom;
  g.clear();
  // Bright concrete tuning bay, pale corrugated wall and glossy workshop floor.
  g.fillGradientStyle(0xe6e9eb,0xd7dce0,0x9fa9b1,0x89949d,1);g.fillRect(0,0,w,h);
  // Ceiling shadow and structural beams.
  g.fillStyle(0x3f4850,1);g.fillRect(0,0,w,h*.105);
  g.fillStyle(0x89939b,1);g.fillRect(0,h*.105,w,5);
  g.fillStyle(0x59636b,1);g.fillRect(0,h*.12,w,3);
  for(let i=0;i<5;i++){
   const x=w*(.08+i*.21);
   g.fillStyle(0x8b969d,1);g.fillRect(x,0,5,h*.17);
   g.fillStyle(0xc2c9ce,.8);g.fillRect(x+5,h*.11,2,h*.05);
  }
  // Long fluorescent shop tubes with bright white cores.
  for(let i=0;i<3;i++){
   const x=w*(.18+i*.31),y=h*.16;
   g.fillStyle(0xffffff,.18);g.fillRect(x-58,y-9,116,24);
   g.fillStyle(0x27323b,1);g.fillRect(x-56,y-6,112,12);
   g.fillStyle(0xbcc5cb,1);g.fillRect(x-53,y-4,106,8);
   g.fillStyle(0xffffff,1);g.fillRect(x-48,y-3,96,5);
   g.fillStyle(0xfff5d2,.72);g.fillRect(x-35,y-2,70,2);
  }
  // Main light-grey rear wall with thin horizontal corrugation.
  g.fillStyle(0xd3d8dc,1);g.fillRect(0,h*.19,w,h*.47);
  for(let y=h*.205;y<h*.65;y+=7){
   g.fillStyle(0xf3f4f4,.9);g.fillRect(0,y,w,1);
   g.fillStyle(0x9ca7ae,.52);g.fillRect(0,y+2,w,1);
  }
  // Wall seams and heavy concrete posts.
  for(let i=0;i<6;i++){
   const x=i*w/5;
   g.fillStyle(0x89949b,.9);g.fillRect(x,h*.19,4,h*.47);
   g.fillStyle(0xf5f6f6,.8);g.fillRect(x+4,h*.19,2,h*.47);
  }
  // Grey service door on the rear wall.
  g.fillStyle(0xa5aeb4,1);g.fillRect(w*.20,h*.29,w*.13,h*.34);
  g.fillStyle(0x707b83,1);g.fillRect(w*.20,h*.29,w*.13,3);
  g.fillStyle(0xe0e3e5,1);g.fillRect(w*.205,h*.30,w*.12,h*.32);
  g.fillStyle(0x8d999f,1);g.fillRect(w*.31,h*.45,3,12);
  // Four wall-mounted performance tyres, arranged as in the reference workshop.
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
   const cx=w*(.43+col*.085),cy=h*(.34+row*.16),r=Math.max(11,Math.min(22,h*.052));
   g.fillStyle(0x161d24,1);g.fillCircle(cx,cy,r);
   g.fillStyle(0x39434c,1);g.fillCircle(cx,cy,r*.72);
   g.fillStyle(0x10161d,1);g.fillCircle(cx,cy,r*.50);
   g.fillStyle(0x88939a,1);g.fillCircle(cx,cy,3);
   for(let t=0;t<8;t++){
    const a=t*Math.PI/4;
    g.fillStyle(0x68747c,.8);g.fillRect(cx+Math.cos(a)*r*.78-1,cy+Math.sin(a)*r*.78-2,3,4);
   }
  }
  // Black wall display and a neat line of hanging workshop tools.
  g.fillStyle(0x111820,1);g.fillRect(w*.58,h*.35,w*.14,h*.15);
  g.fillStyle(0x56616a,1);g.fillRect(w*.575,h*.345,w*.15,3);
  g.fillStyle(0x070b10,1);g.fillRect(w*.588,h*.365,w*.124,h*.12);
  g.fillStyle(0x93d6ce,1);g.fillRect(w*.755,h*.355,w*.10,3);
  for(let i=0;i<7;i++){
   const x=w*(.76+i*.023);
   g.fillStyle(i%2?0x555f67:0x8c969c,1);g.fillRect(x,h*.40,3,h*.08);
   g.fillRect(x-2,h*.40,7,3);
  }
  // Right-side white cabinets, work surface and red toolbox.
  g.fillStyle(0xe8ebed,1);g.fillRect(w*.74,h*.48,w*.235,h*.16);
  g.fillStyle(0x9da7ad,1);g.fillRect(w*.74,h*.48,w*.235,4);
  for(let i=0;i<4;i++){
   const x=w*(.75+i*.055);
   g.fillStyle(0xb4bdc3,1);g.fillRect(x,h*.52,w*.048,h*.115);
   g.fillStyle(0xf4f5f5,1);g.fillRect(x+2,h*.523,w*.043,h*.105);
   g.fillStyle(0x7b858b,1);g.fillRect(x+w*.032,h*.57,4,2);
  }
  g.fillStyle(0xb52f2e,1);g.fillRect(w*.83,h*.445,w*.055,h*.034);
  g.fillStyle(0xe64a42,1);g.fillRect(w*.835,h*.45,w*.045,h*.018);
  // Left parts shelves, bottles and a red rolling tool chest.
  g.fillStyle(0x6c7880,1);g.fillRect(w*.015,h*.28,w*.13,5);
  g.fillRect(w*.015,h*.43,w*.13,5);
  g.fillRect(w*.015,h*.28,4,h*.31);g.fillRect(w*.14,h*.28,4,h*.31);
  for(let i=0;i<5;i++){
   const x=w*(.025+i*.023);
   g.fillStyle([0x276c87,0x37434d,0xc8d0d4,0x9e3434,0x334c5a][i],1);
   g.fillRect(x,h*.31,10,26);g.fillStyle(0xd9e1e5,.8);g.fillRect(x+2,h*.315,6,3);
   g.fillStyle(0x8a969c,1);g.fillRect(x-1,h*.355,12,3);
  }
  g.fillStyle(0x8d302d,1);g.fillRect(w*.035,h*.52,w*.105,h*.105);
  g.fillStyle(0xc54a42,1);g.fillRect(w*.038,h*.525,w*.099,h*.025);
  for(let i=0;i<3;i++){
   const y=h*(.56+i*.02);
   g.fillStyle(0x222a31,1);g.fillRect(w*.045,y,w*.075,2);
   g.fillStyle(0xd8b76b,1);g.fillRect(w*.105,y-1,4,4);
  }
  // Mechanic silhouette, kept at the far edge of the service bay.
  const mx=w*.165,my=h*.62;
  g.fillStyle(0x252d34,1);g.fillCircle(mx,my-h*.11,Math.max(5,h*.014));
  g.fillStyle(0x18222c,1);g.fillRect(mx-5,my-h*.10,10,h*.075);
  g.fillStyle(0x202b34,1);g.fillRect(mx-8,my-h*.05,5,h*.06);g.fillRect(mx+3,my-h*.05,5,h*.06);
  g.fillStyle(0xb8c0c5,1);g.fillRect(mx-9,my-h*.02,5,h*.07);g.fillRect(mx+4,my-h*.02,5,h*.07);
  // Hydraulic two-post lift with yellow safety rails.
  for(const x of [w*.36,w*.83]){
   g.fillStyle(0x56636b,1);g.fillRect(x,h*.43,7,h*.34);
   g.fillStyle(0xf1c84d,1);g.fillRect(x+2,h*.45,3,h*.30);
   g.fillStyle(0x303a42,1);g.fillRect(x-16,h*.69,39,5);
   g.fillStyle(0x9aa5aa,1);g.fillRect(x-19,h*.75,45,3);
  }
  // Polished concrete floor and broad soft reflections.
  g.fillGradientStyle(0xb5bdc2,0x9ca8b0,0x555f67,0x39444d,1);g.fillRect(0,floor,w,h-floor);
  g.fillStyle(0xe7ecef,.8);g.fillRect(0,floor,w,3);
  for(let i=0;i<16;i++){
   const x=i*w/16;
   g.fillStyle(0x75828a,.34);g.fillRect(x,floor+8,1,h-floor-8);
  }
  g.fillStyle(0xe7e9e8,.18);g.fillEllipse(w*.68,h*.88,w*.42,h*.12);
  g.fillStyle(0xf5f7f7,.12);g.fillEllipse(w*.68,h*.90,w*.30,h*.055);
  g.fillStyle(0x222b32,.5);g.fillEllipse(w*.68,h*.90,w*.32,h*.035);
  // Yellow service-bay floor lines.
  g.fillStyle(0xd8b84e,.8);g.fillRect(w*.31,floor+4,3,h*.30);g.fillRect(w*.88,floor+4,3,h*.30);
  this.layoutCar();
 }
}
window.GarageScene=GarageScene;
})();