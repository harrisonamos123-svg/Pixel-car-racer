(function(){
"use strict";
class RaceScene extends Phaser.Scene{
 constructor(){super("RaceScene")}
 preload(){ArtAssets.preload(this)}
 create(){
  this.distance=0;this.speed=0;this.rpm=950;this.gear=0;this.elapsed=0;this.finished=false;
  this.target=window.raceDistance||402;this.scroll=0;this.rivalSpeed=0;this.rivalDistance=0;this.tireTemp=20;
  this.backdrop=this.add.image(0,0,"art-track").setOrigin(0).setDepth(0).setVisible(this.textures.exists("art-track"));
  this.graphics=this.add.graphics().setDepth(1);
  const selected=CARS[window.currentCar||0],rivalCar=CARS[(window.currentCar+4)%CARS.length];
  const playerKey=ArtAssets.carKey(selected.continent),rivalKey=ArtAssets.carKey(rivalCar.continent);
  this.player=this.add.image(0,0,this.textures.exists(playerKey)?playerKey:"race-car").setDepth(8);
  this.rival=this.add.image(0,0,this.textures.exists(rivalKey)?rivalKey:"rival-car").setDepth(7).setAlpha(.96);
  if(!this.textures.exists("race-wheel")){if(this.textures.exists("art-wheel"))this.textures.renameTexture?.("art-wheel","race-wheel");else this.textures.addCanvas("race-wheel",SpriteRenderer.makeWheel())}
  this.wheels=[];
  for(const car of [this.player,this.rival]){
   for(const offset of [-43,43]){
    const wheel=this.add.image(0,0,this.textures.exists("art-wheel")?"art-wheel":"race-wheel").setDepth(car===this.player?9:8.5);
    this.wheels.push({sprite:wheel,car,offset,angle:0});
   }
  }
  this.treeSprite=this.add.image(0,0,"art-tree").setDepth(6).setVisible(this.textures.exists("art-tree"));
  this.flameSprite=this.add.image(0,0,"art-flame").setDepth(10).setVisible(false);
  this.smoke=this.add.graphics().setDepth(9);
  this.scale.on("resize",()=>this.layout());this.layout();
  window.raceScene=this;window.showRace();window.toast("SHIFT + to select 1st gear, then hold GAS");
  this.input.keyboard.on("keydown-SPACE",()=>this.shiftUp());
  this.input.keyboard.on("keydown-ARROWDOWN",()=>this.shiftDown());
  this.input.keyboard.on("keydown-ARROWUP",()=>window.InputState.gas=true);
  this.input.keyboard.on("keyup-ARROWUP",()=>window.InputState.gas=false);
  this.input.keyboard.on("keydown-ARROWLEFT",()=>window.InputState.clutch=true);
  this.input.keyboard.on("keyup-ARROWLEFT",()=>window.InputState.clutch=false);
 }
 layout(){
  const w=this.scale.width,h=this.scale.height;
  if(this.backdrop)this.backdrop.setDisplaySize(w,h);
  const dashH=h>=w?190:160;
  const useArtwork=this.player.texture&&this.player.texture.key.startsWith("art-car");
  const spriteScale=useArtwork?Math.min(w*.42/140,.82,(h-dashH-10)/47):Math.min(w*.42/320,.82,(h-dashH-10)/112);
  const spriteH=112*spriteScale,carY=h-dashH-spriteH/2-3;
  this.player.setPosition(w*.25,carY).setScale(spriteScale);
  this.rival.setPosition(w*.75,carY-18*spriteScale).setScale(spriteScale*.94);
  if(this.treeSprite)this.treeSprite.setPosition(w*.075,h*.42+h*.055-3).setScale(Math.min(.7,h/540));
  this.positionWheels();
 }
 positionWheels(){
  for(const item of this.wheels){
   const scale=item.car.scaleX||1;
   const assetCar=item.car.texture&&item.car.texture.key.startsWith("art-car");
   const offset=assetCar?item.offset:item.offset;
   item.sprite.setPosition(item.car.x+offset*scale,item.car.y+(assetCar?13:27)*scale).setScale(assetCar?scale*.22:scale).setAngle(item.angle);
  }
 }
 shiftUp(){
  if(this.gear<9){this.gear=Math.max(1,this.gear+1);this.rpm=Math.max(1900,this.rpm*.66);window.audio.pop()}
 }
 shiftDown(){
  if(this.gear>1){this.gear--;this.rpm=Math.min(8500,this.rpm*1.25);window.audio.pop()}
  else this.gear=0;
 }
 update(time,delta){
  if(this.finished)return;
  const dt=Math.min(delta/1000,.05),c=window.InputState,s=window.currentStats();
  const ratios=[0,3.2,2.25,1.65,1.28,1.02,.84,.72,.62,.54];
  const topSpeeds=[0,45,72,103,135,168,202,238,276,315];
  const ratio=ratios[this.gear]||0,gearTop=topSpeeds[this.gear]||0;
  this.elapsed+=dt;
  if(c.gas){
   if(this.gear===0||c.clutch){
    this.rpm=Math.min(s.redline,this.rpm+7200*dt);
    this.tireTemp=Math.min(110,this.tireTemp+22*dt);
   }else{
    const acceleration=(s.hp/100)*ratio*2.8*s.grip;
    this.speed=Math.max(0,this.speed+(acceleration-this.speed*.025)*dt);
    if(c.nos&&s.nos)this.speed+=s.nos*.0007*dt;
    this.speed=Math.min(gearTop,this.speed);
    const rpmTarget=950+Math.min(1,this.speed/gearTop)*(s.redline-1150);
    this.rpm+=(rpmTarget-this.rpm)*Math.min(1,dt*8);
    this.tireTemp=Math.min(110,this.tireTemp+5*dt);
   }
  }else{
   this.speed=Math.max(0,this.speed-7*dt);
   this.rpm+=(950-this.rpm)*Math.min(1,dt*3.2);
   this.tireTemp=Math.max(20,this.tireTemp-1.2*dt);
  }
  if(this.gear>0&&!c.clutch&&c.gas)this.distance+=this.speed*.44704*dt;
  this.rivalSpeed=Math.min(215,this.rivalSpeed+72*dt);
  this.rivalDistance+=this.rivalSpeed*.44704*dt;
  this.scroll+=Math.max(18,this.speed)*dt;
  this.drawTrack();
  this.player.x=this.scale.width*.25+Math.sin(this.elapsed*19)*Math.min(1,this.speed/90)*1.2;
  this.rival.x=this.scale.width*.75;
  for(const item of this.wheels){
   const wheelSpeed=item.car===this.player?this.speed:this.rivalSpeed;
   item.angle+=wheelSpeed*dt*8;
  }
  this.positionWheels();
  this.smoke.clear();
  if(this.flameSprite){this.flameSprite.setVisible(c.gas&&this.rpm>s.redline*.88).setPosition(this.player.x-64,this.player.y+8).setScale(.42+Math.random()*.16).setAlpha(.75+Math.random()*.25)}
  if(c.gas&&(this.gear===0||c.clutch)){
   for(let i=0;i<9;i++){
    const pulse=(this.elapsed*26+i*17)%65,alpha=Math.max(.05,.3-pulse/260);
    this.smoke.fillStyle(0xd9e2e8,alpha);
    this.smoke.fillCircle(this.player.x-68-pulse*.55,this.player.y+17-pulse*.18+Math.sin(this.elapsed*5+i)*4,4+pulse*.16);
   }
  }
  window.audio.rpm(this.rpm);
  $("distance").textContent=Math.floor(this.distance)+"m";
  $("targetDistance").textContent=this.target+"m";
  $("progressFill").style.width=Math.min(100,this.distance/this.target*100)+"%";
  $("mphRead").textContent=Math.floor(this.speed)+" MPH";
  $("gearRead").textContent=this.gear||"N";
  const boost=c.nos?18:0,temp=Math.round(this.tireTemp);
  $("boostRead").innerHTML='<span>BOOST '+boost+' PSI</span><i class="miniBar boostBar"><b style="width:'+(boost/30*100)+'%"></b></i>';
  $("tempRead").innerHTML='<span>TEMP '+temp+'°C</span><i class="miniBar tempBar"><b style="width:'+Math.max(0,Math.min(100,(temp-20)/90*100))+'%"></b></i>';
  $("neutralLamp").classList.toggle("active",this.gear===0);
  $("shiftLight").classList.toggle("red",this.rpm>s.redline*.9);
  window.drawTach(this.rpm,s.redline);window.drawSpeedo(this.speed);window.updateGaugeNeedles(this.rpm,s.redline,this.speed);
  if(this.distance>=this.target){this.finished=true;window.finishRace(this.speed,this.elapsed,this.distance)}
 }
 drawTrack(){
  const g=this.graphics,w=this.scale.width,h=this.scale.height,top=h*.42,roadTop=top+h*.055;
  g.clear();
  if(this.backdrop&&this.backdrop.visible){return}
  // Layered dusk sky and distant urban skyline.
  g.fillGradientStyle(0x2f78b7,0x65a8e1,0xdce6e5,0xa8c6dc,1);g.fillRect(0,0,w,h);
  g.fillStyle(0xffc27a,.68);g.fillCircle(w*.79,h*.245,Math.max(25,h*.07));
  for(let i=0;i<32;i++){
   const x=i*w/31,seed=(i*37)%89,bh=h*(.11+seed/520),bw=w/34+2;
   g.fillStyle(i%3===0?0x1c2a43:0x26334c,1);g.fillRect(x,top-bh,bw,bh);
   for(let y=top-bh+7;y<top-4;y+=12)for(let xx=x+4;xx<x+bw-2;xx+=8){
    g.fillStyle((i+Math.floor(y))%4===0?0xffd58b:0x92a4b9,.43);g.fillRect(xx,y,3,4);
   }
  }
  // Stadium tiers and crowd pixels.
  g.fillStyle(0x111c2b,1);g.fillRect(0,top,w,h*.13);
  g.fillStyle(0x3e4d61,1);g.fillRect(0,top+7,w,h*.075);
  for(let row=0;row<4;row++)for(let i=0;i<Math.ceil(w/10);i++){
   const x=i*10-this.scroll*1.1%10;
   g.fillStyle([0xd4a26d,0x62b7c6,0xb65f62,0xd8dce3][(i+row)%4],.8);
   g.fillRect(x,top+12+row*7,5,3);
  }
  // Floodlights and their glow.
  for(let i=0;i<8;i++){
   const x=(i*w/7-this.scroll*.17%(w/7)+w/7)%(w+w/7)-w/14;
   g.fillStyle(0x253246,1);g.fillRect(x,top-h*.22,4,h*.24);
   g.fillStyle(0xbfcfdb,1);g.fillRect(x-13,top-h*.22,30,4);
   g.fillStyle(0xfff0c6,1);g.fillRect(x-10,top-h*.225,24,3);
   g.fillStyle(0xfff3d3,.95);g.fillRect(x-8,top-h*.225,5,3);g.fillRect(x,top-h*.225,5,3);g.fillRect(x+8,top-h*.225,5,3);
  }
  // Two-lane asphalt, shoulder and guardrails.
  g.fillStyle(0xc6b6a1,1);g.fillRect(0,roadTop,w,h-roadTop);
  g.fillStyle(0x222a34,1);g.fillRect(0,roadTop+6,w,h-roadTop-6);
  g.fillStyle(0x929da3,1);g.fillRect(0,roadTop-8,w,12);g.fillStyle(0xd5dadd,1);g.fillRect(0,roadTop-8,w,2);g.fillStyle(0x65727a,1);g.fillRect(0,roadTop+2,w,2);for(let i=0;i<Math.ceil(w/28);i++){const bx=i*28;g.fillStyle(i%2?0x9e3434:0xe0e1db,1);g.fillRect(bx,roadTop-6,14,5);g.fillStyle(0x747f86,.7);g.fillRect(bx+14,roadTop-6,14,5)}
  g.fillStyle(0x353f4a,1);g.fillRect(0,roadTop+9,w,h-roadTop-9);
  for(let i=0;i<240;i++){
   const x=(i*47-this.scroll*2.5%(w+20)+w+20)%(w+20);
   const y=roadTop+13+(i*29%(h-roadTop-18));
   g.fillStyle(i%2?0x9aa0a5:0x090e16,i%3===0?.24:.12);g.fillRect(x,y,i%5===0?3:1,1);
  }
  // Metal guardrails with supports and segmented reflectors.
  for(let side=0;side<2;side++){
   const gy=roadTop+9+side*(h-roadTop-30);
   g.fillStyle(0x161e29,.95);g.fillRect(0,gy+7,w,5);
   g.fillStyle(0x82909b,1);g.fillRect(0,gy,w,4);
   g.fillStyle(0xd2d8db,1);g.fillRect(0,gy+1,w,1);
   for(let i=0;i<Math.ceil(w/42);i++){
    const x=i*42-this.scroll*1.7%42;
    g.fillStyle(i%2?0xe8d9ac:0xb4c0c5,.85);g.fillRect(x,gy+1,12,2);
    g.fillStyle(0x141d27,1);g.fillRect(x+15,gy+4,3,12);
   }
  }
  // Lane lines and distance dashes.
  g.fillStyle(0xf0eee5,1);g.fillRect(0,roadTop+9,w,2);g.fillRect(0,h-9,w,3);
  g.fillStyle(0xe5e8e5,.85);g.fillRect(w*.5-2,roadTop+10,3,h-roadTop-20);
  for(let i=0;i<20;i++){
   const x=(i*78-this.scroll*3%(w+78)+w+78)%(w+78);
   g.fillStyle(0xe6e8e4,.86);g.fillRect(x,roadTop+(h-roadTop)*.49,34,3);
  }
  // Checkered start-line stripe.
  for(let r=0;r<7;r++)for(let c=0;c<5;c++){
   g.fillStyle((r+c)%2?0xf5f5ed:0x10151c,1);
   g.fillRect(w*.105+c*5,roadTop+12+r*5,5,5);
  }
  // Christmas tree is visibly at the staging line, behind the cars.
  const tx=w*.075,ty=roadTop-5;
  if(this.treeSprite&&this.treeSprite.visible){}else{
  g.fillStyle(0x0e1620,1);g.fillRoundedRect(tx-8,ty-68,16,75,3);
  g.fillStyle(0x83919d,1);g.fillRect(tx-2,ty+7,4,23);
  for(let i=0;i<3;i++){
   g.fillStyle([0xff4c45,0xffc94e,0x48ed7b][i],this.elapsed>i*.38?1:.25);
   g.fillCircle(tx,ty-54+i*17,4);
   g.fillStyle(0xffffff,.22);g.fillCircle(tx-1,ty-55+i*17,1);
  }
  g.fillStyle(0x0e1620,1);g.fillRect(tx-14,ty-73,28,5);
  }
 }
}
function $(id){return document.getElementById(id)}
window.RaceScene=RaceScene;
})();