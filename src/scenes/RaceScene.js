window.RaceScene=class extends Phaser.Scene{
constructor(){super("Race");}
init(data){data=data||{};this.car=CARS[Math.max(0,Math.min(CARS.length-1,Number(data.carIndex)||0))];this.cash=Number(data.cash)||0;this.distance=0;this.rivalDistance=0;this.speed=0;this.rivalSpeed=0;this.raceTime=0;this.rpm=900;this.gear=1;this.elapsed=0;this.phase="countdown";this.count=0;this.raceLength=402;this.gas=false;this.clutch=false;this.nos=false;this.keys={};this.pointerMap={};this.audio=new RaceAudio();this.audio.muted=localStorage.getItem("pcr-muted")==="1";}
create(){
this.input.addPointer(3);this.drawTrack();this.drawCars();this.drawHud();this.bindKeys();this.events.on("update",()=>{});
this.scale.on("resize",()=>this.scene.restart({carIndex:CARS.indexOf(this.car),cash:this.cash}));
this.time.delayedCall(2500,()=>{if(this.phase==="countdown"){this.phase="go";this.lightGreen=true;}});
}
drawTrack(){
const w=this.scale.width,h=this.scale.height,p=h>w*1.1;this.W=w;this.H=h;this.p=p;this.bg=this.add.graphics().setDepth(0);
const sky=this.add.graphics().setDepth(0);sky.fillGradientStyle(0x2782c0,0x2782c0,0x9ac9e0,0x9ac9e0,1);sky.fillRect(0,0,w,h*.57);
for(let i=0;i<25;i++){const x=i*w/22;const bh=h*(.08+(i*17%9)/100);sky.fillStyle(0x172638,1);sky.fillRect(x,h*.38-bh,Math.max(10,w/30),bh);for(let yy=h*.4-bh;yy<h*.39;yy+=10){sky.fillStyle(0xffd66d,.55);sky.fillRect(x+4,yy,3,3);}}
sky.fillStyle(0x293947,1);sky.fillRect(0,h*.51,w,h*.08);for(let x=0;x<w;x+=w/10){sky.fillStyle(0x526575,1);sky.fillRect(x,h*.49,3,h*.08);}
const ground=this.add.graphics().setDepth(1);ground.fillStyle(0x242a2e,1);ground.fillRect(0,h*.56,w,h*.44);ground.fillStyle(0x333a3e,1);ground.fillRect(0,h*.58,w,h*.42);
this.roadY=h*(p?.43:.46);this.roadH=h*.42;ground.fillStyle(0x1a2026,1);ground.fillRect(0,this.roadY,w,this.roadH);
ground.lineStyle(2,0xd9e0df,.9);ground.lineBetween(0,this.roadY+this.roadH*.5,w,this.roadY+this.roadH*.5);ground.lineStyle(2,0xf2f2e8,1);ground.lineBetween(0,this.roadY+this.roadH*.04,w,this.roadY+this.roadH*.04);ground.lineBetween(0,this.roadY+this.roadH*.96,w,this.roadY+this.roadH*.96);
for(let x=0;x<w;x+=56){ground.fillStyle(0xe5e8e5,.55);ground.fillRect(x,this.roadY+this.roadH*.5-1,25,2);}
ground.fillStyle(0x9d3d38,1);ground.fillRect(w*.12,this.roadY+this.roadH*.08,7,this.roadH*.84);
this.tree=this.add.graphics().setDepth(4);this.drawTree();
this.scrollLayer=this.add.graphics().setDepth(2);
this.distanceText=this.add.text(w/2,8,"0m  ━━━━━━━━━━━━━━━━━━━  402m",{fontFamily:"monospace",fontSize:"9px",fontStyle:"bold",color:"#fff"}).setOrigin(.5,0).setDepth(55);
}
drawTree(){const w=this.W,h=this.H,x=w*.12,y=this.roadY+this.roadH*.1;this.tree.clear();this.tree.fillStyle(0x1a2229,1);this.tree.fillRect(x,y-h*.15,5,h*.23);this.tree.fillStyle(0x343c43,1);this.tree.fillRect(x-8,y-h*.15,20,8);for(let i=0;i<4;i++){this.tree.fillStyle(this.phase==="go"&&i===3?0x55ff65:0xffb02e,1);this.tree.fillCircle(x+2,y-h*.12+i*12,4);}}
makeCar(car,key){const can=document.createElement("canvas");can.width=320;can.height=112;drawPixelCar(can.getContext("2d"),car,2);if(this.textures.exists(key))this.textures.remove(key);this.textures.addCanvas(key,can);return key;}
drawCars(){
const w=this.W,h=this.H;const carW=Math.min(w*.48,320),carH=carW*.35;this.player=this.add.image(w*.28,this.roadY+this.roadH*.28,this.makeCar(this.car,"race-player")).setDisplaySize(carW,carH).setDepth(12);
const rival=CARS[(CARS.indexOf(this.car)+5)%CARS.length];this.rival=this.add.image(w*.28,this.roadY+this.roadH*.72,this.makeCar(rival,"race-rival")).setDisplaySize(carW,carH).setFlipX(true).setDepth(12);
this.smoke=this.add.graphics().setDepth(14);this.wheelFx=this.add.graphics().setDepth(13);this.flameFx=this.add.graphics().setDepth(15);
}
drawHud(){
const w=this.W,h=this.H,p=this.p;
this.hud=this.add.graphics().setDepth(50);this.hud.fillStyle(0x080d14,.85);this.hud.fillRoundedRect(8,8,75,28,4);this.hud.lineStyle(1,0x8ba8b8,1);this.hud.strokeRoundedRect(8,8,75,28,4);
this.add.text(45,22,"‹ GARAGE",{fontFamily:"monospace",fontSize:"9px",fontStyle:"bold",color:"#fff"}).setOrigin(.5).setDepth(55).setInteractive().on("pointerdown",()=>this.toGarage());
const r=Math.min(p?w*.155:Math.min(h*.19,105),105),cy=h-r-12,cx=w*.5;
this.dial=this.add.graphics().setDepth(52);this.dial.fillStyle(0x080c12,.96);this.dial.fillCircle(cx,cy,r);this.dial.lineStyle(4,0xb8c8ce,1);this.dial.strokeCircle(cx,cy,r-3);this.dial.lineStyle(3,0xb93d39,1);this.dial.beginPath();this.dial.arc(cx,cy,r-7,-Math.PI*.78,-Math.PI*.22,false);this.dial.strokePath();
this.add.text(cx,cy-r*.5,"RPM",{fontFamily:"monospace",fontSize:"9px",color:"#cbd6db"}).setOrigin(.5).setDepth(55);
this.gearText=this.add.text(cx,cy+3,"N",{fontFamily:"monospace",fontSize:"25px",fontStyle:"bold",color:"#f4f4ed"}).setOrigin(.5).setDepth(56);
this.rpmText=this.add.text(cx,cy+r*.52,"0000",{fontFamily:"monospace",fontSize:"10px",fontStyle:"bold",color:"#f4b94f"}).setOrigin(.5).setDepth(56);
this.needle=this.add.graphics().setDepth(57);this.mphText=this.add.text(cx,cy-r-18,"0 MPH",{fontFamily:"monospace",fontSize:"12px",fontStyle:"bold",color:"#fff"}).setOrigin(.5).setDepth(56);
this.shiftLight=this.add.circle(cx,cy-r-4,5,0x50e76c).setDepth(57);
this.mini=this.add.text(14,h*.74,"BOOST  0 PSI\nTIRE  COLD",{fontFamily:"monospace",fontSize:p?"8px":"10px",fontStyle:"bold",color:"#c9d9e2",lineSpacing:5}).setDepth(56);
this.raceStatus=this.add.text(w/2,h*.14,"",{fontFamily:"monospace",fontSize:p?"17px":"22px",fontStyle:"bold",color:"#fff",stroke:"#08111b",strokeThickness:4}).setOrigin(.5).setDepth(56);
const bottom=h-48;this.controls={};
const addBtn=(name,x,y,bw,bh,label,color)=>{const b=this.add.rectangle(x,y,bw,bh,color,.94).setStrokeStyle(2,0x9ab2c0).setInteractive();b.setDepth(60);const t=this.add.text(x,y,label,{fontFamily:"monospace",fontSize:p?"9px":"11px",fontStyle:"bold",color:"#fff",align:"center"}).setOrigin(.5).setDepth(61);this.controls[name]=b;b.on("pointerdown",pointer=>{this.pointerMap[pointer.id]=name;this.setControl(name,true);});return b;};
const bw=Math.max(48,Math.min(w*.15,84)),bh=p?48:54;
addBtn("CLUTCH",w*.09,bottom,bw,bh,"CLUTCH\nBRAKE",0x354552);
addBtn("DOWN",w*.25,bottom,bw*.72,bh,"SHIFT\n−",0x29475b);
addBtn("NOS",w*.75,bottom,bw*.78,bh,"N O S",0x135f85);
addBtn("UP",w*.87,bottom-bh*.72,bw*.72,bh,"SHIFT\n+",0x29475b);
addBtn("GAS",w*.9,bottom,bw,bh*1.25,"G A S",0x197b4b);
this.input.on("pointerup",pointer=>this.releasePointer(pointer));this.input.on("pointerupoutside",pointer=>this.releasePointer(pointer));this.input.on("pointercancel",pointer=>this.releasePointer(pointer));this.input.on("gameout",()=>this.clearControls());
}
setControl(name,on){if(name==="GAS")this.gas=on;if(name==="CLUTCH")this.clutch=on;if(name==="NOS")this.nos=on;if(name==="UP"&&on)this.shift(1);if(name==="DOWN"&&on)this.shift(-1);}
releasePointer(p){const name=this.pointerMap[p.id];if(name){this.setControl(name,false);delete this.pointerMap[p.id];}}
clearControls(){this.gas=false;this.clutch=false;this.nos=false;this.pointerMap={};}
bindKeys(){this.keys=this.input.keyboard.addKeys({gas:"SPACE",up:"UP",down:"DOWN",clutch:"SHIFT",nos:"N"});}
drawWheelSpin(time){
const w=Math.min(this.W*.48,320),h=w*.35;this.wheelFx.clear();this.flameFx.clear();
[this.player,this.rival].forEach((car)=>{[38,125].forEach((wx)=>{const x=car.x+(wx-80)/160*w,y=car.y+(39-28)/56*h,r=w*.038;this.wheelFx.lineStyle(1.5,0xf1d8a0,1);for(let k=0;k<6;k++){const a=time*.018*(this.speed>0?Math.min(3,this.speed/35):.12)+k*Math.PI/3;this.wheelFx.lineBetween(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2,x+Math.cos(a)*r*.83,y+Math.sin(a)*r*.83);}});});
if((this.gas||this.nos)&&this.phase==="go"){const x=this.player.x-w*.47,y=this.player.y+h*.15;this.flameFx.fillStyle(this.nos?0x45caff:0xffa23a,1);this.flameFx.fillTriangle(x,y,x-w*.13,y-3,x-w*.1,y+4);this.flameFx.fillStyle(0xffe28b,.9);this.flameFx.fillTriangle(x-2,y,x-w*.08,y-1,x-w*.06,y+2);}
}
shift(dir){if(dir>0)this.gear=Math.min(9,Math.max(1,this.gear+1));else this.gear=Math.max(0,this.gear-1);this.rpm=Math.max(1600,this.rpm-850);this.audio.pop();this.cameras.main.shake(65,.0015);}
update(time,delta){
const dt=Math.min(.05,delta/1000);if(this.phase==="countdown"){this.elapsed+=dt;const amber= Math.floor(this.elapsed/.62);this.raceStatus.setText(amber<3?["AMBER  3","AMBER  2","AMBER  1"][amber]:"");if(amber<3)this.drawTree();else{this.phase="go";this.raceStatus.setText("GO!");this.drawTree();this.time.delayedCall(550,()=>this.raceStatus.setText(""));}}
const gas=this.gas||this.keys.gas.isDown;const rpmMax=this.car.redline;
if(this.phase==="go"){
if(gas){if(this.gear===0||this.clutch){this.rpm=Math.min(rpmMax,this.rpm+dt*8500);}else{const cap=[0,55,88,122,155,188,220,250,280,310][this.gear];const traction=this.clutch?.75:1;const accel=(this.car.hp/this.car.weight)*190*traction;this.speed=Math.min(cap,this.speed+accel*dt);this.rpm=Math.min(rpmMax,this.rpm+dt*(this.speed<cap-5?3300:800));if(this.nos){this.speed=Math.min(cap+45,this.speed+dt*34);}}}else{this.speed=Math.max(0,this.speed-dt*2.8);this.rpm=Math.max(900,this.rpm-dt*2400);}
if(this.keys.up.isDown){this.shift(1);this.keys.up.isDown=false;}if(this.keys.down.isDown){this.shift(-1);this.keys.down.isDown=false;}
this.raceTime+=dt;this.rivalSpeed=Math.min(245,this.rivalSpeed+dt*52);this.distance+=this.speed/2.237*dt;this.rivalDistance+=this.rivalSpeed/2.237*dt;
if(this.distance>=this.raceLength){this.distance=this.raceLength;this.finish(true);}if(this.rivalDistance>=this.raceLength)this.rivalDistance=this.raceLength;
}
this.audio.rpm(this.rpm,rpmMax);
const progress=Math.min(1,this.distance/this.raceLength),rivalP=Math.min(1,this.rivalDistance/this.raceLength);
this.player.x=this.W*(.28+progress*.47);this.rival.x=this.W*(.28+rivalP*.47);
this.player.setAngle(Math.sin(time*.01)*Math.min(1,this.speed/150)*.4);this.rival.setAngle(0);this.drawWheelSpin(time);
this.needle.clear();const r=Math.min(this.p?this.W*.155:Math.min(this.H*.19,105),105),cx=this.W/2,cy=this.H-r-12,a=-Math.PI*.78+(this.rpm/rpmMax)*Math.PI*1.56;this.needle.lineStyle(3,0xf34e43,1);this.needle.lineBetween(cx,cy,cx+Math.cos(a)*r*.72,cy+Math.sin(a)*r*.72);
this.gearText.setText(this.gear===0?"N":String(this.gear));this.rpmText.setText(String(Math.round(this.rpm)).padStart(4,"0"));this.mphText.setText(Math.round(this.speed)+" MPH");this.shiftLight.setFillStyle(this.rpm>rpmMax*.88?0xff3939:this.rpm>rpmMax*.72?0xffd64b:0x51e66c);
this.mini.setText("BOOST  "+(this.nos?18:0)+" PSI\nTIRE  "+(this.clutch&&gas?"BURNING":"READY"));
this.distanceText.setText(Math.floor(this.distance)+"m  ━━━━━━━━━━━━━━━━━━━  "+this.raceLength+"m");
this.scrollLayer.clear();this.scrollLayer.fillStyle(0xffffff,.6);const offset=(time*this.speed*.035)%90;for(let x=-90;x<this.W+90;x+=90)this.scrollLayer.fillRect(x-offset,this.roadY+this.roadH*.48,40,2);
}
finish(won){if(this.phase==="results")return;this.phase="results";const et=this.raceTime.toFixed(2);const prize=won?1500:250;this.cash+=prize;localStorage.setItem("pcr-cash",this.cash);const old=Number(localStorage.getItem("pcr-best")||0);if(!old||Number(et)<old)localStorage.setItem("pcr-best",et);const top=Math.max(Number(localStorage.getItem("pcr-top")||0),Math.round(this.speed));localStorage.setItem("pcr-top",top);this.clearControls();
const w=this.W,h=this.H,cx=w/2,cy=h/2;this.resultLayer=this.add.container().setDepth(100);this.resultLayer.add(this.add.rectangle(cx,cy,w,h,0x03070d,.85));this.resultLayer.add(this.add.rectangle(cx,cy,Math.min(w-30,380),Math.min(h*.55,330),0x142b3e,1).setStrokeStyle(2,0x5bc9d4));this.resultLayer.add(this.add.text(cx,cy-100,won?"RACE WINNER!":"RACE FINISHED",{fontFamily:"monospace",fontSize:"22px",fontStyle:"bold",color:"#f7c05a"}).setOrigin(.5));this.resultLayer.add(this.add.text(cx,cy-20,"ET  "+et+" SEC\nTOP SPEED  "+Math.round(this.speed)+" MPH\nPRIZE  $"+prize+"\nCASH  $"+this.cash,{fontFamily:"monospace",fontSize:"13px",align:"center",lineSpacing:12,color:"#fff"}).setOrigin(.5));const b=this.add.rectangle(cx,cy+100,190,43,0x28647a).setStrokeStyle(2,0x72d3db).setInteractive();this.resultLayer.add(b);this.resultLayer.add(this.add.text(cx,cy+100,"BACK TO GARAGE",{fontFamily:"monospace",fontSize:"11px",fontStyle:"bold",color:"#fff"}).setOrigin(.5));b.on("pointerdown",()=>this.toGarage());}
toGarage(){this.audio.setMuted(true);this.scene.start("Garage");}
};