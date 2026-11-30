window.RaceScene = class extends Phaser.Scene {
  constructor() { super("Race"); }
  init(data) {
    data=data||{};
    this.carIndex=Math.max(0,Math.min(CARS.length-1,Number(data.carIndex)||0));
    this.cash=Number(data.cash)||5000;
    this.equipped=data.equipped||this.readLocal("prc-equipped",{});
    this.tuning=data.tuning||this.readLocal("prc-tuning",{});
    this.paints=data.paints||this.readLocal("prc-paints",{});
    this.baseCar=CARS[this.carIndex];
    this.car=Object.assign({},this.baseCar);
    this.car.color=this.paints[this.car.id]||this.car.color;
    this.car.visual={};
    this.mods=(this.equipped[this.car.id]||[]).map((id)=>PARTS.find((p)=>p.id===id)).filter(Boolean);
    this.mods.forEach((p)=>{
      Object.keys(p.mods).forEach((k)=>{
        if(["wing","splitter","rim","intercooler","hoodpipes","rideHeight"].includes(k))this.car.visual[k]=p.mods[k];
        if(typeof this.car[k]==="number"&&typeof p.mods[k]==="number")this.car[k]+=p.mods[k];
      });
      if(p.id==="intercooler")this.car.visual.intercooler=true;
      if(p.id==="hoodpipes")this.car.visual.hoodpipes=true;
    });
    this.car.hp=Math.max(40,this.car.hp);
    this.car.weight=Math.max(900,this.car.weight);
    this.car.redline=Math.max(2500,this.car.redline);
    this.tune=this.tuning[this.car.id]||{};
    if(Array.isArray(this.tune.gears)&&this.tune.gears.length===this.car.gears.length)this.car.gears=this.tune.gears.slice();
    this.car.final=typeof this.tune.final==="number"?this.tune.final:this.car.final;
    this.car.psi=typeof this.tune.psi==="number"?this.tune.psi:this.car.psi;
    this.launchRPM=Number(this.tune.launch)||3600;
    this.nosShot=this.mods.reduce((n,p)=>n+(p.mods.nos||0),0);
    this.nosFuel=this.nosShot>0?100:0;
    this.nosActive=0;
    this.shiftBonus=this.mods.reduce((n,p)=>n+(p.mods.shift||0),0);
    this.rpm=950;this.speed=0;this.gear=0;this.distance=0;this.rivalDistance=0;
    this.raceDistance=Number(data.distance)===804?804:402;this.raceMode=data.mode||"QUARTER";
    this.phase="staging";this.count=0;this.falseStart=false;this.finished=false;
    this.gas=false;this.clutch=false;this.boost=0;this.elapsed=0;this.shiftFlash=0;this.wheelAngle=0;
    this.tireTemp=20;this.tireState="COLD";this.lineLock=false;this._heldControls={};this._pointerControl={};
    this.audio=new RaceAudio();this.audio.setEngineFamily(this.car.shape);this.muted=localStorage.getItem("prc-muted")==="1";this.audio.setMuted(this.muted);
  }
  readLocal(key,fallback) {
    try {var raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw);}
    catch(e){return fallback;}
  }
  create() {
    this.drawTrack();
    try{this.input.addPointer(3);}catch(e){}
    this.createTextures();
    var initialKey="race-"+this.car.id+"-"+this.car.color+"-"+this.mods.map((p)=>p.id).join("-");
    carSprite(this,this.car,initialKey);
    this.player=this.add.image(0,0,initialKey).setDepth(12);
    this.rivalCar=Object.assign({},CARS[(this.carIndex+7)%CARS.length]);
    this.rivalCar.color=this.rivalCar.color||"#dce5ec";
    carSprite(this,this.rivalCar,"race-rival-"+this.rivalCar.id);
    this.rival=this.add.image(0,0,"race-rival-"+this.rivalCar.id).setDepth(10).setAlpha(.9);
    this.wheelG=this.add.graphics().setDepth(13);
    this.flameG=this.add.graphics().setDepth(14);
    this.treeG=this.add.graphics().setDepth(5);
    this.status=this.add.text(0,0,"SELECT 1ST GEAR • GAS ON GREEN",{fontFamily:"monospace",fontSize:"9px",fontStyle:"bold",color:"#73e5ef",align:"center"}).setOrigin(.5).setDepth(6);
    this.layoutTrack();
    this.createHud();
    this.createControls();
    this.keys=this.input.keyboard.addKeys({gas:"W",gas2:"UP",up:"RIGHT",down:"S",clutch:"SPACE"});
    this.input.keyboard.on("keydown-ENTER",()=>{if(this.finished)this.scene.start("Garage");});
    this.input.on("pointerdown",()=>this.audio.start());
    this.input.on("pointerup",p=>this.releaseControlPointer(p.id));
    this.input.on("pointerupoutside",p=>this.releaseControlPointer(p.id));
    this.input.on("gameout",()=>this.releaseAllControls());
    var canvas=this.game&&this.game.canvas;
    if(canvas&&canvas.addEventListener){this._pointerCancel=()=>this.releaseAllControls();canvas.addEventListener("pointercancel",this._pointerCancel);canvas.addEventListener("lostpointercapture",this._pointerCancel);}
    this.scale.on("resize",this.relayout,this);
    this.audio.stop();
    this.time.delayedCall(1600,()=>this.beginTree());
    this.events.once("shutdown",()=>{this.audio.stop();this.releaseAllControls();if(canvas&&this._pointerCancel){canvas.removeEventListener("pointercancel",this._pointerCancel);canvas.removeEventListener("lostpointercapture",this._pointerCancel);}});
  }
  createTextures() {
    if(!this.textures.exists("race-smoke")){
      var c=document.createElement("canvas");c.width=20;c.height=20;
      var ctx=c.getContext("2d"),grad=ctx.createRadialGradient(10,10,1,10,10,9);
      grad.addColorStop(0,"rgba(228,237,244,.68)");grad.addColorStop(1,"rgba(165,181,197,0)");
      ctx.fillStyle=grad;ctx.fillRect(0,0,20,20);this.textures.addCanvas("race-smoke",c);
    }
    if(!this.smokeEmitter){
      this.smokeEmitter=this.add.particles(0,0,"race-smoke",{frequency:-1,lifespan:650,speed:{min:18,max:55},angle:{min:215,max:285},scale:{start:.7,end:2.2},alpha:{start:.55,end:0},gravityY:-20});
      this.smokeEmitter.setDepth(15);
    }
  }
  drawTrack() {
    var w=this.scale.width,h=this.scale.height,roadTop=h*.34,g=this.bg;
    if(!g)g=this.bg=this.add.graphics().setDepth(0);
    g.clear();
    g.fillGradientStyle(0x0d1830,0x18243b,0x4c3544,0x111a28,1);g.fillRect(0,0,w,h);
    // Sunset/night horizon glow and distant city.
    g.fillStyle(0xeaa45c,.12);g.fillEllipse(w*.5,roadTop*.78,w*.88,roadTop*.75);
    for(var i=0;i<42;i++){
      var bw=12+(i*17)%31,bh=25+(i*29)%(h*.22),bx=(i*w/42)-4,by=roadTop-bh;
      g.fillStyle(i%3===0?0x182c44:0x101d31,1);g.fillRect(bx,by,bw,bh);
      for(var wy=by+5;wy<roadTop-3;wy+=8){
        for(var wx=bx+4;wx<bx+bw-3;wx+=7){
          if(((Math.floor(wx+wy+i))%4)!==0){g.fillStyle(i%3===0?0xf4c477:0x66b7d5,.34);g.fillRect(wx,wy,2,2);}
        }
      }
    }
    // Highway guardrails and posts.
    g.fillStyle(0x35485a,1);g.fillRect(0,roadTop-8,w,5);
    g.fillStyle(0x81909c,.8);g.fillRect(0,roadTop-3,w,2);
    for(var p=0;p<w;p+=Math.max(24,w/22)){
      g.fillStyle(0x748395,.85);g.fillRect(p,roadTop-13,3,19);
      g.fillStyle(0xf2c16b,.7);g.fillRect(p+4,roadTop-10,4,2);
    }
    // Drag strip asphalt.
    g.fillGradientStyle(0x252d39,0x1d2632,0x111823,0x0b111b,1);g.fillRect(0,roadTop,w,h-roadTop);
    g.fillStyle(0x687887,.75);g.fillRect(0,roadTop,w,2);
    g.fillStyle(0x394756,.8);g.fillRect(0,roadTop+5,w,1);
    g.fillStyle(0x0b111a,1);g.fillRect(0,h*.86,w,h*.14);
    for(var k=0;k<55;k++){
      var tx=(k*83)%Math.max(1,w),ty=roadTop+10+(k*47)%(Math.max(1,h-roadTop-20));
      g.fillStyle(k%2?0x82909e:0x596a79,.18);g.fillRect(tx,ty,2+(k%4),1);
    }
    // Water box / burnout pad before the staging beams.
    g.fillStyle(0x173c55,.82);g.fillRoundedRect(w*.045,roadTop+h*.17,w*.22,Math.max(12,h*.025),3);
    g.lineStyle(1,0x63b8d3,.65);g.strokeRect(w*.045,roadTop+h*.17,w*.22,Math.max(12,h*.025));
    for(var wb=0;wb<8;wb++){g.lineStyle(1,0x9ac8d8,.25);g.lineBetween(w*.05+wb*w*.027,roadTop+h*.17,w*.07+wb*w*.027,roadTop+h*.195);}
    // Lane boundaries / staging stripe.
    g.fillStyle(0xf5f0d9,.8);
    g.fillRect(0,h*.83,w,2);g.fillStyle(0xf3c35c,.38);g.fillRect(0,h*.535,w,2);
    for(var n=0;n<12;n++){g.fillStyle(0xf2d9a5,.8);g.fillRect(n*w/12,roadTop+h*.32,Math.max(12,w/38),2);}
    this.roadTop=roadTop;
    if(!this.cityParallax)this.cityParallax=this.add.graphics().setDepth(1);
    this.cityParallax.clear();
    for(var ci=0;ci<30;ci++){
      var px=(ci*w/30),py=roadTop-14-((ci*19)%Math.max(20,h*.17));
      this.cityParallax.fillStyle(ci%3===0?0x72d8e8:0xf2c16b,.18+.08*(ci%4));
      this.cityParallax.fillRect(px,py,3+(ci%3),1);
    }
    if(!this.roadParallax)this.roadParallax=this.add.graphics().setDepth(4);
    this.roadParallax.clear();
    for(var ri=0;ri<24;ri++){
      this.roadParallax.fillStyle(0xb3c3d0,.13);
      this.roadParallax.fillRect(ri*(w/24),roadTop+h*.23,12,1);
    }
    this.cityParallax.x=0;this.roadParallax.x=0;
  }
  layoutTrack() {
    var w=this.scale.width,h=this.scale.height,portrait=h>=w;
    this.isPortrait=portrait;
    var carWidth=portrait?Math.min(w*.74,330):Math.min(w*.34,310);
    var carHeight=carWidth*56/160;
    var playerY=portrait?h*.735:h*.69;
    var rivalY=portrait?h*.565:h*.49;
    var startX=portrait?w*.47:w*.42;
    this.player.setPosition(startX,playerY).setDisplaySize(carWidth,carHeight);
    this.rival.setPosition(startX-5,rivalY).setDisplaySize(carWidth*.88,carHeight*.88);
    this.status.setPosition(w*.72,this.roadTop+Math.max(12,h*.025));
    this.drawTree();
    if(!this.burnoutLabel)this.burnoutLabel=this.add.text(0,0,"WATER BOX / LINE LOCK",{fontFamily:"monospace",fontSize:"7px",fontStyle:"bold",color:"#7dcce0"}).setOrigin(.5).setDepth(6);
    this.burnoutLabel.setPosition(w*.155,this.roadTop+h*.182);
  }
  drawTree() {
    if(!this.treeG)return;
    var w=this.scale.width,h=this.scale.height,x=w*.13,y=this.roadTop+h*.2,g=this.treeG;
    g.clear();
    // Christmas tree sits to the outside of the lane, behind the staging line.
    g.fillStyle(0x101923,1);g.fillRoundedRect(x-9,y-4,18,73,4);
    g.fillStyle(0xb6c1cb,1);g.fillRect(x-1,y+68,2,24);
    g.fillStyle(0x3f5364,1);g.fillRect(x-17,y-9,34,4);
    for(var i=0;i<3;i++){
      g.fillStyle(this.count>i?0xffb22f:0x684b2d,1);g.fillCircle(x,y+8+i*16,5);
      g.lineStyle(1,0xffe1a2,.45);g.strokeCircle(x,y+8+i*16,5);
    }
    g.fillStyle(this.phase==="go"?0x45f28b:0x244c39,1);g.fillCircle(x,y+60,6);
    g.lineStyle(1,0x98ffd0,.4);g.strokeCircle(x,y+60,6);
  }
  hudRect(x,y,w,h,color,alpha) {
    var r=this.add.rectangle(x,y,w,h,color,alpha===undefined?.94:alpha).setStrokeStyle(1,0x40576d,.9);
    this.hudLayer.add(r);return r;
  }
  hudText(text,x,y,size,color,originX) {
    var t=this.add.text(x,y,String(text),{fontFamily:"monospace",fontSize:size+"px",fontStyle:"bold",color:color||"#ffffff",align:"center"});
    t.setOrigin(originX===undefined?.5:originX,.5);this.hudLayer.add(t);return t;
  }
  createHud() {
    if(this.hudLayer)this.hudLayer.destroy(true);
    this.hudLayer=this.add.container().setDepth(50);
    var w=this.scale.width,h=this.scale.height;
    this.hudRect(w/2,37,Math.min(w-12,520),68,0x081522,.94);
    var back=this.add.rectangle(37,16,64,23,0x29465c,.98).setStrokeStyle(1,0x83a9bf).setInteractive();
    var backText=this.add.text(37,16,"‹ GARAGE",{fontFamily:"monospace",fontSize:"8px",fontStyle:"bold",color:"#ffffff"}).setOrigin(.5);
    this.hudLayer.add([back,backText]);back.on("pointerdown",()=>{this.releaseAllControls();this.audio.stop();this.scene.start("Garage");});
    this.hudText((this.raceDistance===804?"1/2 MILE":"1/4 MILE")+" / "+this.raceDistance+"M",w/2,12,8,"#e9bd6b");
    var barX=w*.25,barY=27,barW=w*.68;
    this.hudRect(barX+barW/2,barY,barW,4,0x172638,1);
    this.progressFill=this.add.rectangle(barX,barY,1,2,0x55dce8,1).setOrigin(0,.5);this.hudLayer.add(this.progressFill);
    this.progressMarker=this.add.circle(barX,barY,4,0x5be7f0).setStrokeStyle(1,0xffffff);this.hudLayer.add(this.progressMarker);
    this.rivalMarker=this.add.circle(barX,barY,3,0xf3bd5b).setStrokeStyle(1,0xffffff);this.hudLayer.add(this.rivalMarker);
    this.hudText("0m",barX-4,barY+8,6,"#8fa8bf",0);this.hudText(this.raceDistance+"m",barX+barW+4,barY+8,6,"#8fa8bf",1);
    var left=w*.22,mid=w*.51,right=w*.79;
    this.hudText("RPM",left,43,6,"#89a3bb");this.rpmText=this.hudText("950",left,60,12,"#f4f7fb");
    this.gearText=this.hudText("N",mid,59,18,"#f4c15c");this.hudText("GEAR",mid,43,6,"#89a3bb");
    this.speedText=this.hudText("0 MPH",right,54,11,"#ffffff");this.boostText=this.hudText("0.0 PSI",right,67,6,"#63dce8");
    this.tachG=this.add.graphics();this.hudLayer.add(this.tachG);
    this.shiftLights=this.add.graphics();this.hudLayer.add(this.shiftLights);
    this.statusText=this.hudText("STAGING",w*.91,43,6,"#83e6ed");
    this.tireText=this.hudText("TIRES COLD",w*.52,this.roadTop+10,6,"#89a3bb");
    this.drawHud();
  }
  drawHud() {
    if(!this.hudLayer)return;
    var w=this.scale.width,h=this.scale.height,p=this.isPortrait;
    var pct=Math.max(0,Math.min(1,this.distance/this.raceDistance)),rivalPct=Math.max(0,Math.min(1,this.rivalDistance/this.raceDistance));
    var barX=w*.25,barW=w*.68,barY=27;
    this.progressFill.width=Math.max(1,barW*pct);
    this.progressMarker.x=barX+barW*pct;
    this.rivalMarker.x=barX+barW*rivalPct;
    this.progressMarker.y=barY-1;this.rivalMarker.y=barY+1;
    this.rpmText.setText(Math.round(this.rpm).toLocaleString());
    this.gearText.setText(this.gear===0?"N":String(this.gear));
    this.speedText.setText(Math.round(this.speed)+" MPH");
    this.boostText.setText(this.boost.toFixed(1)+" PSI  /  NOS "+Math.round(this.nosFuel)+"%");
    this.statusText.setText(this.phase==="go"?"RACE LIVE":this.phase==="countdown"?"READY":this.phase==="finished"?"RUN COMPLETE":"STAGING");
    if(this.tireText){this.tireText.setText("TIRES "+this.tireState);this.tireText.setColor(this.tireState==="OPTIMAL GRIP"?"#63f2a3":this.tireState==="OVERHEATED"?"#ff796b":"#89a3bb");}
    this.tachG.clear();
    var cx=w*.22,cy=60,r=10;
    this.tachG.lineStyle(5,0x263c50,1);this.tachG.beginPath();this.tachG.arc(cx,cy,r,Math.PI*1.08,Math.PI*1.92,false);this.tachG.strokePath();
    var value=Math.max(0,Math.min(1,this.rpm/this.car.redline));
    this.tachG.lineStyle(5,value>.9?0xff5c61:0x54dce9,1);this.tachG.beginPath();this.tachG.arc(cx,cy,r,Math.PI*1.08,Math.PI*1.08+Math.PI*.84*value,false);this.tachG.strokePath();
    this.shiftLights.clear();
    var lights=7,lightsW=w*.22,ly=70,lx=w*.11;
    for(var i=0;i<lights;i++){
      var threshold=(i+1)/lights,lit=value>=threshold;
      this.shiftLights.fillStyle(i>=lights-2?0xff5a57:(i>=lights-4?0xffbd4d:0x48e6a2),lit?1:.15);
      this.shiftLights.fillRoundedRect(lx+i*(lightsW/lights),ly,Math.max(4,lightsW/lights-3),4,2);
    }
    this.rpmText.setColor(value>.9?"#ff6970":"#f4f7fb");
  }
  createControls() {
    if(this.controlLayer)this.controlLayer.destroy(true);
    this.controlLayer=this.add.container().setDepth(60);
    var w=this.scale.width,h=this.scale.height,labels=["CLUTCH","SHIFT −","NOS","SHIFT +","GAS"];
    var margin=5,gap=4,buttonW=(w-margin*2-gap*4)/5,buttonH=this.isPortrait?58:52,y=h-buttonH/2-6;
    this.controls={};this.controlObjects={};
    var pressActions={CLUTCH:()=>{this.clutch=true;},NOS:()=>this.activateNOS(),GAS:()=>{this.gas=true;}};
    labels.forEach((name,i)=>{
      var x=margin+buttonW/2+i*(buttonW+gap);
      var bg=this.add.rectangle(x,y,buttonW,buttonH,i===2?0x174a6c:0x20394e,.98).setStrokeStyle(2,i===2?0x3ca4e5:0x63869d);
      var label=this.add.text(x,y,name,{fontFamily:"monospace",fontSize:Math.max(8,Math.min(11,buttonW*.17))+"px",fontStyle:"bold",color:"#f5f8fb",align:"center",wordWrap:{width:buttonW-4}}).setOrigin(.5);
      this.controlLayer.add([bg,label]);bg.setInteractive({useHandCursor:true});
      bg.on("pointerdown",pointer=>{
        this.audio.start();this._heldControls[name]=this._heldControls[name]||{};this._heldControls[name][pointer.id]=true;this._pointerControl[pointer.id]=name;
        if(pressActions[name])pressActions[name]();if(name==="SHIFT −")this.shift(-1);if(name==="SHIFT +")this.shift(1);
        bg.setFillStyle(i===2?0x2675a0:0x35617b);
      });
      bg.on("pointerup",pointer=>this.releaseControlPointer(pointer.id));
      bg.on("pointerupoutside",pointer=>this.releaseControlPointer(pointer.id));
      bg.on("pointerout",pointer=>{if(pointer&&pointer.isDown)bg.setFillStyle(0x35617b);else if(pointer)this.releaseControlPointer(pointer.id);});
      this.controls[name]=bg;this.controlObjects[name]=bg;
    });
    this.clutchButton=this.controls.CLUTCH;this.gasButton=this.controls.GAS;
  }
  releaseControlPointer(id) {
    var name=this._pointerControl[id];if(!name)return;delete this._pointerControl[id];
    if(this._heldControls[name])delete this._heldControls[name][id];
    var held=this._heldControls[name]&&Object.keys(this._heldControls[name]).length>0;
    if(name==="GAS")this.gas=!!held;if(name==="CLUTCH")this.clutch=!!held;
    var bg=this.controlObjects&&this.controlObjects[name];if(bg)bg.setFillStyle(name==="NOS"?0x174a6c:0x20394e);
  }
  releaseAllControls() {
    Object.keys(this._pointerControl||{}).forEach(id=>this.releaseControlPointer(id));
    this._heldControls={};this._pointerControl={};this.gas=false;this.clutch=false;
  }
  relayout() {
    if(!this.player)return;
    this.drawTrack();this.layoutTrack();this.createHud();this.createControls();
  }
  beginTree() {
    if(this.phase!=="staging"||this.finished)return;
    this.phase="countdown";this.count=0;this.status.setText("AMBER LIGHTS — GAS READY");
    this.treeEvent=this.time.addEvent({delay:720,repeat:3,callback:()=>{
      this.count++;this.drawTree();
      if(this.count>=4){
        this.phase="go";this.status.setText("GREEN — SEND IT!").setColor("#6ff2a4");
        this.status.setColor("#6ff2a4");
      }
    }});
  }
  shift(dir) {
    if(this.finished)return;
    if(dir>0){
      if(this.gear===0){this.gear=1;this.rpm=Math.max(this.rpm,Math.min(this.launchRPM,2600));return;}
      if(this.gear>=this.car.gears.length)return;
      this.gear++;this.rpm=Math.max(1200,this.rpm*(.72-this.shiftBonus));this.audio.pop();if(this.cameras&&this.cameras.main)this.cameras.main.shake(75,.0018);if(this.boost>3&&this.mods.some((p)=>p.slot==="induction"))this.audio.bov(this.mods.some((p)=>p.id==="billet")?1.7:1);this.shiftFlash=10;
    } else {
      if(this.gear<=1)return;
      if(this.rpm<this.car.redline*.88){this.gear--;this.rpm*=1.23;this.audio.pop();this.shiftFlash=8;}
    }
  }
  activateNOS() {
    if(this.finished||this.nosShot<=0||this.nosFuel<=1||this.nosActive>0)return;
    this.nosActive=1.65;this.audio.start();this.audio.chirp();if(this.cameras&&this.cameras.main)this.cameras.main.shake(120,.003);
  }
  update(time,delta) {
    var dt=Math.min(.05,delta/1000);
    var keyGas=!!(this.keys&&(this.keys.gas.isDown||this.keys.gas2.isDown));
    var keyClutch=!!(this.keys&&this.keys.clutch.isDown);
    var gas=this.gas||keyGas,clutch=this.clutch||keyClutch;
    if(this.keys){
      if(this.keys.up.isDown&&!this._up){this.shift(1);this._up=true;}if(!this.keys.up.isDown)this._up=false;
      if(this.keys.down.isDown&&!this._down){this.shift(-1);this._down=true;}if(!this.keys.down.isDown)this._down=false;
    }
    if(!this.finished){
      if(gas&&clutch&&this.phase!=="go")this.rpm=Math.min(this.launchRPM,this.rpm+dt*4200);
      if(this.phase==="countdown"&&gas&&clutch)this.rpm=Math.min(this.launchRPM,this.rpm+dt*3800);
      if(this.phase==="go"){
        this.elapsed+=dt;
        if(this.nosActive>0&&this.nosFuel>0){
          this.nosActive=Math.max(0,this.nosActive-dt);this.nosFuel=Math.max(0,this.nosFuel-dt*27);
        } else this.nosActive=0;
        if(gas&&!clutch&&this.gear>0){
          var ratio=(this.car.gears[this.gear-1]||1)*this.car.final;
          var targetRPM=Math.min(this.car.redline*1.06,1050+this.speed*ratio*14);
          this.rpm+=(targetRPM-this.rpm)*Math.min(1,dt*4.5);
          var power=this.car.hp*(this.nosActive>0?1+this.nosShot/Math.max(180,this.car.hp):1);
          var spin=this.speed<35&&this.car.drive==="RWD"?Math.max(0,(power/500-.72)*.30):0;
          var tireGrip=this.tireState==="OPTIMAL GRIP"?.14:this.tireState==="OVERHEATED"?-.20:-.10;
          var grip=Math.max(.42,this.car.grip+(this.mods.reduce((n,p)=>n+(p.mods.grip||0),0))+tireGrip-spin);
          var accel=(power/this.car.weight)*210*grip;
          var gearLimit=this.car.redline/Math.max(.1,ratio*14);
          this.speed=Math.min(335,Math.max(0,Math.min(gearLimit,this.speed+accel*dt-(this.speed/335)*.7*dt)));
          this.distance+=this.speed/2.23694*dt;
          if(spin>.04&&Math.random()<.22){this.emitSmoke();if(Math.random()<.08)this.audio.screech();}
        } else {
          this.rpm+=(900-this.rpm)*Math.min(1,dt*2.8);
          this.speed=Math.max(0,this.speed-dt*(gas?1.5:4.5));
          if(gas&&this.gear===0)this.rpm=Math.min(this.car.redline,this.rpm+dt*2200);
        }
        this.boost=Math.max(0,Math.min(this.car.psi,this.boost+dt*(gas?this.car.psi*.75:-this.car.psi*.6)));
        if(this.rpm>this.car.redline){this.rpm=this.car.redline*.94;}
        var rivalLaunch=Math.max(0,this.elapsed-.18),rivalRate=this.car.hp>800?Math.min(48,27+this.car.hp/55):Math.min(39,25+this.car.hp/65);
        this.rivalDistance=Math.min(this.raceDistance,rivalLaunch*rivalRate);
        this.audio.update(this.rpm,gas?1:.18,this.boost);
        if(this.nosActive>0&&Math.random()<.15)this.audio.backfire(true);
        if(this.distance>0){var progress=Math.min(1,this.distance/this.raceDistance);this.player.x=this.scale.width*(this.isPortrait?.47:.42)+progress*this.scale.width*.12;this.rival.x=this.scale.width*(this.isPortrait?.47:.42)+Math.min(1,this.rivalDistance/this.raceDistance)*this.scale.width*.10;}
        if(this.distance>=this.raceDistance)this.finish(false);
      } else if(this.phase==="staging"&&gas){
        this.rpm=Math.min(this.car.redline,this.rpm+dt*(clutch?4200:2600));
        if(clutch&&this.gear>0){this.tireTemp=Math.min(125,this.tireTemp+dt*30);if(Math.random()<.7)this.emitSmoke();}
      }
      if(this.tireTemp>95)this.tireState="OVERHEATED";
      else if(this.tireTemp>=70)this.tireState="OPTIMAL GRIP";
      else this.tireState="COLD";
    }
    if(this.cameras&&this.cameras.main&&this.phase==="go"){var zoom=1-Math.min(.055,this.speed/335*.055);this.cameras.main.setZoom(zoom);}
    if(this.cityParallax)this.cityParallax.x=-((this.elapsed*4+this.speed*.12)%18);
    if(this.roadParallax)this.roadParallax.x=-((this.distance*.42)%60);
    this.drawHud();this.drawWheels();
    this.flameG.clear();
    if(this.nosActive>0||(gas&&this.mods.some((p)=>p.id==="hoodpipes")&&this.rpm>5000)){
      this.flameG.fillStyle(this.nosActive>0?0x38aaff:0xff6c28,.85);
      var back=this.player.x-this.player.displayWidth*.5+8;
      var flameLength=this.nosActive>0?Math.min(36,18+this.nosShot*.045):27;
      this.flameG.fillTriangle(back,this.player.y+7,back-flameLength,this.player.y+2,back-flameLength,this.player.y+13);
    }
    if(this.shiftFlash>0)this.shiftFlash--;
  }
  emitSmoke() {
    if(!this.smokeEmitter)return;
    var x=this.player.x-this.player.displayWidth*.34,y=this.player.y+this.player.displayHeight*.22;
    this.smokeEmitter.emitParticleAt(x,y,1);
  }
  drawWheels() {
    var g=this.wheelG;if(!g||!this.player)return;
    g.clear();
    [this.player,this.rival].forEach((carObj,index)=>{
      var spec=index===0?this.car:this.rivalCar,ww=carObj.displayWidth,hh=carObj.displayHeight;
      var wheels=spec.wheels||{front:39,rear:121,y:40,radius:12};
      [wheels.front,wheels.rear].forEach(px=>{
        var x=carObj.x-ww/2+ww*px/160,y=carObj.y-hh/2+hh*wheels.y/56,radius=Math.max(4,hh*(wheels.radius||12)/56);
        g.fillStyle(0x101820,1);g.fillCircle(x,y,radius);g.lineStyle(1,0x90a2b0,.9);g.strokeCircle(x,y,radius*.68);
        g.lineStyle(1,0xd3dce3,.95);for(var s=0;s<6;s++){var a=this.wheelAngle+s*Math.PI/3;g.lineBetween(x,y,x+Math.cos(a)*radius*.62,y+Math.sin(a)*radius*.62);}
        g.fillStyle(0xe7edf1,1);g.fillCircle(x,y,2);
      });
    });
    this.wheelAngle+=(this.speed/360)*.26;
  }
  drawTree() {
    if(!this.treeG)return;
    var w=this.scale.width,x=w*.13,y=this.roadTop+this.scale.height*.2,g=this.treeG;
    g.clear();g.fillStyle(0x101923,1);g.fillRoundedRect(x-8,y-5,16,72,3);
    g.fillStyle(0x8594a2,1);g.fillRect(x-1,y+65,2,24);
    for(var i=0;i<3;i++){
      var lit=this.count>i;
      g.fillStyle(lit?0xffb532:0x5d4328,1);g.fillCircle(x,y+7+i*16,5);
      g.lineStyle(1,0xeed39a,.4);g.strokeCircle(x,y+7+i*16,5);
    }
    g.fillStyle(this.phase==="go"?0x48f18c:0x274c3b,1);g.fillCircle(x,y+57,6);
    g.lineStyle(1,0xc0ffd8,.6);g.strokeCircle(x,y+57,6);
  }
  finish(disqualified) {
    if(this.finished)return;
    this.finished=true;this.phase="finished";this.audio.stop();
    var prize=disqualified?0:Math.round(350+this.car.hp*.55+Math.max(0,100-this.elapsed)*18);
    if(!disqualified){var bestKey="prc-best-"+this.raceDistance,best=Number(localStorage.getItem(bestKey)||0);if(!best||this.elapsed<best){try{localStorage.setItem(bestKey,this.elapsed.toFixed(3));}catch(e){}}
      var topBest=Number(localStorage.getItem("prc-top-speed")||0);if(this.speed>topBest){try{localStorage.setItem("prc-top-speed",String(Math.round(this.speed)));}catch(e){}}}
    if(!disqualified){var bestKey="prc-best-"+this.raceDistance,best=Number(localStorage.getItem(bestKey)||0);if(!best||this.elapsed<best){try{localStorage.setItem(bestKey,this.elapsed.toFixed(3));}catch(e){}}}
    this.cash+=prize;
    try{localStorage.setItem("prc-cash",String(this.cash));}catch(e){}
    this.showResults(disqualified,prize);
  }
  showResults(disqualified,prize) {
    if(this.resultLayer)this.resultLayer.destroy(true);
    this.resultLayer=this.add.container().setDepth(100);
    var w=this.scale.width,h=this.scale.height,p=this.isPortrait;
    var panelW=Math.min(w-28,440),panelH=Math.min(h*.68,360),cx=w/2,cy=h*.48;
    var shade=this.add.rectangle(cx,cy,w,h,0x03070d,.78);
    var panel=this.add.rectangle(cx,cy,panelW,panelH,0x132438,.99).setStrokeStyle(2,0x56d4df);
    var title=this.add.text(cx,cy-panelH*.34,disqualified?"FALSE START":"RUN COMPLETE",{fontFamily:"monospace",fontSize:p?"19px":"24px",fontStyle:"bold",color:disqualified?"#ff6570":"#f4c15c"}).setOrigin(.5);
    var data=this.raceDistance+"M  ELAPSED   "+(disqualified?"DQ":this.elapsed.toFixed(2)+"s")+
      "\nTRAP SPEED       "+Math.round(this.speed)+" MPH"+
      "\nPRIZE MONEY     $"+prize.toLocaleString()+
      "\nCASH BALANCE   $"+this.cash.toLocaleString();
    var best=Number(localStorage.getItem("prc-best-"+this.raceDistance)||0);
    data+="\nPERSONAL BEST   "+(best?best.toFixed(2)+"s":"--");
    var stats=this.add.text(cx,cy,data,{fontFamily:"monospace",fontSize:p?"11px":"14px",color:"#eaf3fc",align:"center",lineSpacing:12}).setOrigin(.5);
    this.resultLayer.add([shade,panel,title,stats]);
    var btnY=cy+panelH*.32,bw=Math.min(132,(panelW-24)/2);
    this.addResultButton(cx-bw*.55,btnY,bw,"RACE AGAIN",()=>{
      this.scene.restart({carIndex:this.carIndex,cash:this.cash,equipped:this.equipped,tuning:this.tuning,paints:this.paints});
    });
    this.addResultButton(cx+bw*.55,btnY,bw,"GARAGE",()=>this.scene.start("Garage"));
  }
  addResultButton(x,y,w,label,callback) {
    var rect=this.add.rectangle(x,y,w,36,0x28536b).setStrokeStyle(1,0x6bd8e5).setInteractive();
    var text=this.add.text(x,y,label,{fontFamily:"monospace",fontSize:"10px",fontStyle:"bold",color:"#ffffff"}).setOrigin(.5);
    this.resultLayer.add([rect,text]);rect.on("pointerdown",callback);
  }
};