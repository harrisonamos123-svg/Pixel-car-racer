(function(){
class RaceScene extends Phaser.Scene{
constructor(){super("RaceScene")}
create(){
this.distance=0;this.speed=0;this.rpm=900;this.gear=0;this.elapsed=0;this.finished=false;this.target=window.raceDistance||402;this.scroll=0;this.rivalSpeed=0;this.rivalDistance=0;
this.graphics=this.add.graphics().setDepth(1);this.player=this.add.image(0,0,"race-car").setDepth(8);this.rival=this.add.image(0,0,"rival-car").setDepth(7).setAlpha(.96);this.smoke=this.add.graphics().setDepth(9);this.scale.on("resize",()=>this.layout());this.layout();window.raceScene=this;window.showRace();
this.input.keyboard.on("keydown-SPACE",()=>this.shiftUp());this.input.keyboard.on("keydown-ARROWDOWN",()=>this.shiftDown());this.input.keyboard.on("keydown-ARROWUP",()=>window.InputState.gas=true);this.input.keyboard.on("keyup-ARROWUP",()=>window.InputState.gas=false);
}
layout(){const w=this.scale.width,h=this.scale.height;this.player.setPosition(w*.34,h*.69).setDisplaySize(Math.min(250,w*.29),Math.min(91,h*.17));this.rival.setPosition(w*.68,h*.59).setDisplaySize(Math.min(220,w*.26),Math.min(80,h*.15))}
shiftUp(){if(this.gear<9){this.gear=Math.max(1,this.gear+1);this.rpm=Math.max(1800,this.rpm*.68);window.audio.pop()}}
shiftDown(){if(this.gear>1){this.gear--;this.rpm=Math.min(8500,this.rpm*1.28);window.audio.pop()}else this.gear=0}
update(time,delta){
if(this.finished)return;const dt=Math.min(delta/1000,.05),c=window.InputState,s=window.currentStats(),ratios=[0,3.2,2.25,1.65,1.28,1.02,.84,.72,.62,.54],ratio=ratios[this.gear]||0;this.elapsed+=dt;
if(c.gas){if(this.gear===0||c.clutch)this.rpm=Math.min(s.redline,this.rpm+6800*dt);else{const force=s.hp*ratio*.0035*s.grip;this.speed+=Math.max(0,force-this.speed*.24)*dt*22;this.rpm=Math.min(s.redline,Math.max(1800,this.rpm+(s.redline-this.rpm)*dt*1.8));if(c.nos&&s.nos)this.speed+=s.nos*.0007*dt}}else{this.speed=Math.max(0,this.speed-12*dt);this.rpm+=(900-this.rpm)*dt*2.5}
this.speed=Math.min(c.nos&&c.gas?290:270,this.speed);if(this.gear>0&&!c.clutch&&c.gas)this.distance+=this.speed*.44704*dt;this.rivalSpeed=Math.min(215,this.rivalSpeed+72*dt);this.rivalDistance+=this.rivalSpeed*.44704*dt;this.scroll+=Math.max(25,this.speed)*dt;this.drawTrack();this.player.x=this.scale.width*.34+Math.sin(this.elapsed*19)*Math.min(1,this.speed/90)*1.2;this.rival.x=this.scale.width*.68;
this.smoke.clear();if(c.gas&&this.gear===0)for(let i=0;i<5;i++){this.smoke.fillStyle(0xcbd5df,.16+i*.025);this.smoke.fillCircle(this.player.x-65-i*12,this.player.y+16+Math.sin(this.elapsed*7+i)*5,4+i)}
window.audio.rpm(this.rpm);$("distance").textContent=Math.floor(this.distance)+"m";$("targetDistance").textContent=this.target+"m";$("progressFill").style.width=Math.min(100,this.distance/this.target*100)+"%";$("mphRead").textContent=Math.floor(this.speed)+" MPH";$("gearRead").textContent=this.gear||"N";$("boostRead").innerHTML="BOOST "+(c.nos?18:0)+" PSI<br>TEMP "+(this.speed>60?"WARM":"COLD");$("shiftLight").classList.toggle("red",this.rpm>s.redline*.9);window.drawTach(this.rpm,s.redline);if(this.distance>=this.target){this.finished=true;window.finishRace(this.speed,this.elapsed,this.distance)}
}
drawTrack(){
const g=this.graphics,w=this.scale.width,h=this.scale.height,top=h*.43,rt=top+h*.045;g.clear();
g.fillGradientStyle(0x182b50,0x182b50,0xed895b,0x8d4050,1);g.fillRect(0,0,w,h);g.fillStyle(0xf6b76b,.7);g.fillCircle(w*.78,h*.27,Math.max(24,h*.075));
for(let i=0;i<30;i++){const x=i*w/29,seed=i*37%83,bh=h*(.10+seed/500),bw=w/31+2;g.fillStyle(i%3===0?0x202d48:0x26334d,1);g.fillRect(x,top-bh,bw,bh);for(let y=top-bh+7;y<top-5;y+=11)for(let xx=x+5;xx<x+bw-3;xx+=9){g.fillStyle((i+Math.floor(y))%4===0?0xffd48a:0x8c9bb2,.45);g.fillRect(xx,y,3,4)}}
g.fillStyle(0x172337,1);g.fillRect(0,top,w,h*.12);g.fillStyle(0x39465a,1);g.fillRect(0,top+8,w,h*.075);
for(let r=0;r<4;r++)for(let i=0;i<Math.ceil(w/12);i++){const x=i*12-this.scroll*1.1%12;g.fillStyle([0xd3a16c,0x62b7c6,0xb65f62,0xd8dce3][(i+r)%4],.8);g.fillRect(x,top+12+r*7,6,3)}
for(let i=0;i<7;i++){const x=(i*w/6-this.scroll*.18%(w/6)+w/6)%(w+w/6)-w/12;g.fillStyle(0x263548,1);g.fillRect(x,top-h*.22,4,h*.23);g.fillStyle(0xc9d9e8,1);g.fillRect(x-12,top-h*.22,28,4);g.fillStyle(0xfff1c2,.9);g.fillRect(x-10,top-h*.225,24,3);g.fillStyle(0xffe9ad,.12);g.fillCircle(x+2,top-h*.19,18)}
g.fillStyle(0xc7b5a1,1);g.fillRect(0,rt,w,h-rt);g.fillStyle(0x252a32,1);g.fillRect(0,rt+5,w,h-rt-5);g.fillStyle(0x4b5057,.35);g.fillRect(0,rt+7,w,h-rt-7);
for(let i=0;i<190;i++){const x=(i*47-this.scroll*2.5%(w+20)+w+20)%(w+20),y=rt+13+i*29%(h-rt-18);g.fillStyle(i%2?0x87909a:0x090d14,i%3===0?.26:.14);g.fillRect(x,y,i%5===0?3:1,1)}
g.fillStyle(0xf0eee4,1);g.fillRect(0,rt+8,w,2);g.fillRect(0,h-8,w,3);g.fillStyle(0xf0eee4,.9);g.fillRect(w*.5-2,rt+9,3,h-rt-19);
for(let i=0;i<18;i++){const x=(i*82-this.scroll*3%(w+82)+w+82)%(w+82);g.fillStyle(0xe5e5db,.8);g.fillRect(x,rt+(h-rt)*.48,35,3)}
g.fillStyle(0xf4f2e9,1);g.fillRect(w*.105,rt+10,5,h-rt-20);for(let r=0;r<6;r++)for(let c=0;c<4;c++){g.fillStyle((r+c)%2?0xf5f5ed:0x171b22,1);g.fillRect(w*.105+c*5,rt+12+r*5,5,5)}
const tx=w*.075,ty=rt-4;g.fillStyle(0x101722,1);g.fillRoundedRect(tx-7,ty-65,14,72,4);g.fillStyle(0x8794a3,1);g.fillRect(tx-2,ty+7,4,19);for(let i=0;i<3;i++){g.fillStyle([0xff4b45,0xffc84b,0x48ed78][i],this.elapsed>i*.38?1:.24);g.fillCircle(tx,ty-52+i*16,4)}g.fillStyle(0x101722,1);g.fillRect(tx-13,ty-70,26,5);
}
}
function $(id){return document.getElementById(id)}window.RaceScene=RaceScene;
})();