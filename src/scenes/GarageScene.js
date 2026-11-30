window.GarageScene=class extends Phaser.Scene{
constructor(){super("Garage");}
create(){
const boot=document.getElementById("boot");if(boot)boot.remove();
this.idx=Number(localStorage.getItem("pcr-car")||0)%CARS.length;this.cash=Number(localStorage.getItem("pcr-cash")||12000);this.sandbox=localStorage.getItem("pcr-sandbox")==="1";this.soundOff=localStorage.getItem("pcr-muted")==="1";this.draw();
this.scale.on("resize",()=>this.draw());
}
draw(){
this.children.removeAll(true);const w=this.scale.width,h=this.scale.height,p=h>w*1.12,cx=w/2,car=CARS[this.idx];
const bg=this.add.graphics();bg.fillGradientStyle(0x14283c,0x14283c,0x080d15,0x080d15,1);bg.fillRect(0,0,w,h);
bg.fillStyle(0x202a32,1);bg.fillRect(0,h*.63,w,h*.37);for(let x=0;x<w;x+=34){bg.fillStyle(0x34404a,.7);bg.fillRect(x,h*.64,17,3);}
for(let i=0;i<18;i++){let x=i*w/18;bg.fillStyle(0x101923,1);bg.fillRect(x,h*.18,Math.max(16,w/22),h*.4);bg.fillStyle(0x273c4a,1);for(let yy=h*.22;yy<h*.55;yy+=17)bg.fillRect(x+5,yy,4,5);}
this.add.text(16,14,"PIXEL STREET",{fontFamily:"monospace",fontSize:p?"17px":"24px",fontStyle:"bold",color:"#f6f1df"}).setDepth(2);
this.add.text(18,p?43:49,"GARAGE  /  "+(this.sandbox?"SANDBOX":"CAREER"),{fontFamily:"monospace",fontSize:"9px",color:"#71c9d8"}).setDepth(2);
this.add.text(w-16,17,"$ "+this.cash.toLocaleString(),{fontFamily:"monospace",fontSize:"13px",fontStyle:"bold",color:"#f4c05c"}).setOrigin(1,0);
this.add.text(w-16,37,this.soundOff?"SOUND OFF":"SOUND ON",{fontFamily:"monospace",fontSize:"8px",color:"#a9c3d5"}).setOrigin(1,0).setInteractive().on("pointerdown",()=>{this.soundOff=!this.soundOff;localStorage.setItem("pcr-muted",this.soundOff?"1":"0");this.draw();});
const y=p?h*.39:h*.42;const can=document.createElement("canvas");can.width=320;can.height=112;drawPixelCar(can.getContext("2d"),car,2);const key="garage-car-"+car.id;if(this.textures.exists(key))this.textures.remove(key);this.textures.addCanvas(key,can);this.add.image(cx,y,key).setDisplaySize(Math.min(w*.83,520),Math.min(h*.27,185));
this.add.text(cx,y+h*.15,car.name,{fontFamily:"monospace",fontSize:p?"12px":"16px",fontStyle:"bold",color:"#f2f5f7"}).setOrigin(.5);
this.add.text(cx,y+h*.19,car.hp+" HP   /   "+car.weight+" LB   /   "+car.drive+"   /   "+car.redline+" RPM",{fontFamily:"monospace",fontSize:p?"8px":"10px",color:"#a8c4d4"}).setOrigin(.5);
this.add.text(cx,h*.72,"BEST  1/4 MILE  "+(localStorage.getItem("pcr-best")||"--")+"     TOP SPEED  "+(localStorage.getItem("pcr-top")||"0")+" MPH",{fontFamily:"monospace",fontSize:p?"7px":"9px",color:"#77d2dc"}).setOrigin(.5);
const bw=Math.min(w*.42,205),bh=p?43:48,by=h*.79;
const button=(x,yy,label,fn,color=0x233e53)=>{const r=this.add.rectangle(x,yy,bw,bh,color,1).setStrokeStyle(2,0x4aaec0).setInteractive({useHandCursor:true});this.add.text(x,yy,label,{fontFamily:"monospace",fontSize:p?"10px":"12px",fontStyle:"bold",color:"#fff"}).setOrigin(.5);r.on("pointerdown",fn);};
button(cx-bw*.55,by,"‹  PREVIOUS",()=>{this.idx=(this.idx+CARS.length-1)%CARS.length;this.draw();});
button(cx+bw*.55,by,"NEXT  ›",()=>{this.idx=(this.idx+1)%CARS.length;this.draw();});
const actionsY=by+bh*.72+15,small=Math.min(w*.29,142);
const action=(x,yy,label,fn)=>{const r=this.add.rectangle(x,yy,small,p?38:42,0x273b50).setStrokeStyle(1,0xf0ae4c).setInteractive();this.add.text(x,yy,label,{fontFamily:"monospace",fontSize:"9px",fontStyle:"bold",color:"#fff"}).setOrigin(.5);r.on("pointerdown",fn);};
action(cx-small-7,actionsY,"DEALERSHIP",()=>this.showDealer());
action(cx,actionsY,"PARTS SHOP",()=>this.showParts());
action(cx+small+7,actionsY,"RACE  ▶",()=>{localStorage.setItem("pcr-car",this.idx);localStorage.setItem("pcr-cash",this.cash);this.scene.start("Race",{carIndex:this.idx,cash:this.cash});});
this.add.text(16,h-18,"TOUCH CONTROLS  •  LOCAL SAVE",{fontFamily:"monospace",fontSize:"7px",color:"#71899b"});
}
showDealer(){
const car=CARS[this.idx];const cost=car.price;const buy=()=>{if(this.sandbox||this.cash>=cost){this.cash-=this.sandbox?0:cost;localStorage.setItem("pcr-cash",this.cash);localStorage.setItem("pcr-unlocked-"+car.id,"1");this.draw();}else this.notice("NOT ENOUGH CASH");};
this.panel("DEALERSHIP",car.name+"\n"+car.continent+"  •  "+car.hp+" HP  •  "+car.drive+"\nPRICE  $"+cost.toLocaleString(),[
["BUY / SELECT",buy],["SANDBOX "+(this.sandbox?"ON":"OFF"),()=>{this.sandbox=!this.sandbox;localStorage.setItem("pcr-sandbox",this.sandbox?"1":"0");this.draw();}],["CLOSE",()=>this.draw()]
]);
}
showParts(){
const p=PARTS[(this.partIndex||0)%PARTS.length];
this.panel("PARTS STORE",p.name+"\n"+p.category+"  •  $"+p.price+"\n+"+(p.hp||0)+" HP   "+(p.boost||0)+" PSI   "+(p.weight||0)+" LB",[
["BUY PART",()=>{if(this.cash>=p.price){this.cash-=p.price;localStorage.setItem("pcr-cash",this.cash);localStorage.setItem("pcr-part-"+p.id,"1");this.partIndex=(this.partIndex||0)+1;this.showParts();}else this.notice("NOT ENOUGH CASH");}],
["NEXT PART",()=>{this.partIndex=((this.partIndex||0)+1)%PARTS.length;this.showParts();}],["CLOSE",()=>this.draw()]
]);
}
panel(title,body,actions){
this.modal=this.add.container(0,0).setDepth(30);const w=this.scale.width,h=this.scale.height,p=h>w*1.12,cx=w/2,cy=h/2,pw=Math.min(w-28,390),ph=p?260:230;
this.modal.add(this.add.rectangle(cx,cy,w,h,0x03070d,.83));this.modal.add(this.add.rectangle(cx,cy,pw,ph,0x13283a,1).setStrokeStyle(2,0x50c5d1));
this.modal.add(this.add.text(cx,cy-ph*.34,title,{fontFamily:"monospace",fontSize:"16px",fontStyle:"bold",color:"#f4bc58"}).setOrigin(.5));
this.modal.add(this.add.text(cx,cy-20,body,{fontFamily:"monospace",fontSize:"10px",align:"center",lineSpacing:9,color:"#eaf4fa"}).setOrigin(.5));
actions.forEach((a,i)=>{const x=cx+(i-(actions.length-1)/2)*Math.min(112,pw/actions.length),r=this.add.rectangle(x,cy+ph*.32,Math.min(104,pw/actions.length-8),36,0x2b5067).setStrokeStyle(1,0x62cbd2).setInteractive();this.modal.add(r);this.modal.add(this.add.text(x,cy+ph*.32,a[0],{fontFamily:"monospace",fontSize:"8px",color:"#fff"}).setOrigin(.5));r.on("pointerdown",()=>{this.modal.destroy(true);a[1]();});});
}
notice(t){this.add.text(this.scale.width/2,this.scale.height*.92,t,{fontFamily:"monospace",fontSize:"12px",color:"#ffcc66"}).setOrigin(.5);}
};