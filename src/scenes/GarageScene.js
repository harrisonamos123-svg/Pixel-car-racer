window.GarageScene = class extends Phaser.Scene {
  constructor() { super("Garage"); }
  create() {
    this.idx=0;this.cash=5000;this.sandbox=false;this.page="dealer";this.continent="ASIA";
    this.category="ENGINE";this.owned=[];this.equipped={};this.tuning={};this.paints={};
    this.readSave();
    this.idx=Math.max(0,Math.min(CARS.length-1,this.idx));
    this.scale.on("resize",this.handleResize,this);
    this.draw();
  }
  readJSON(key,fallback) {
    try { var value=localStorage.getItem(key);return value===null?fallback:JSON.parse(value); }
    catch (e) { return fallback; }
  }
  readSave() {
    this.idx=Number(localStorage.getItem("prc-car")||0);
    this.cash=Number(localStorage.getItem("prc-cash")||5000);
    this.sandbox=localStorage.getItem("prc-sandbox")==="1";
    this.owned=this.readJSON("prc-owned",CAR_STARTERS.slice());
    this.equipped=this.readJSON("prc-equipped",{});
    this.tuning=this.readJSON("prc-tuning",{});
    this.paints=this.readJSON("prc-paints",{});
    if (!Array.isArray(this.owned)) this.owned=CAR_STARTERS.slice();
    this.owned=Array.from(new Set(this.owned.concat(CAR_STARTERS)));
    if (!this.equipped||typeof this.equipped!=="object") this.equipped={};
    if (!this.tuning||typeof this.tuning!=="object") this.tuning={};
    if (!this.paints||typeof this.paints!=="object") this.paints={};
  }
  save() {
    try {
      localStorage.setItem("prc-cash",String(this.cash));
      localStorage.setItem("prc-car",String(this.idx));
      localStorage.setItem("prc-owned",JSON.stringify(this.owned));
      localStorage.setItem("prc-equipped",JSON.stringify(this.equipped));
      localStorage.setItem("prc-tuning",JSON.stringify(this.tuning));
      localStorage.setItem("prc-paints",JSON.stringify(this.paints));
      localStorage.setItem("prc-sandbox",this.sandbox?"1":"0");
    } catch (e) { this.toast("SAVE FAILED — STORAGE UNAVAILABLE"); }
  }
  handleResize() { this.draw(); }
  current() {
    var base=CARS[this.idx]||CARS[0];
    var car=Object.assign({},base);
    car.color=this.paints[car.id]||car.color;
    car.visual={};
    (this.equipped[car.id]||[]).forEach((id)=>{
      var p=PARTS.find((part)=>part.id===id);if(!p)return;
      Object.keys(p.mods).forEach((k)=>{if(["wing","splitter","rim","intercooler","rideHeight","hoodpipes"].includes(k))car.visual[k]=p.mods[k];});
      if(id==="intercooler")car.visual.intercooler=true;
      if(id==="hoodpipes")car.visual.hoodpipes=true;
    });
    return car;
  }
  ownedCar(car) { return this.sandbox||this.owned.includes(car.id); }
  equippedIds(car) { return this.equipped[car.id]||[]; }
  stats(car) {
    var s={hp:car.hp,weight:car.weight,psi:car.psi||0,grip:car.grip,redline:car.redline,shift:0,nos:0};
    this.equippedIds(car).forEach((id)=>{
      var p=PARTS.find((part)=>part.id===id);if(!p)return;
      Object.keys(p.mods).forEach((k)=>{if(typeof s[k]==="number"&&typeof p.mods[k]==="number")s[k]+=p.mods[k];});
    });
    s.weight=Math.max(900,s.weight);s.hp=Math.max(40,s.hp);s.redline=Math.max(2500,s.redline);
    return s;
  }
  draw() {
    this.children.removeAll(true);
    var w=this.scale.width,h=this.scale.height,portrait=h>=w;
    this.paintGarage();
    this.header(w,h,portrait);
    if (this.page==="dealer") this.drawDealer(w,h,portrait);
    else if (this.page==="parts") this.drawParts(w,h,portrait,false);
    else if (this.page==="style") this.drawParts(w,h,portrait,true);
    else this.drawDyno(w,h,portrait);
    this.footer(w,h);
  }
  paintGarage() {
    var w=this.scale.width,h=this.scale.height,g=this.add.graphics();
    g.fillGradientStyle(0x17263a,0x101d2c,0x283443,0x1a2633,1);g.fillRect(0,0,w,h);
    g.fillStyle(0x253447,1);g.fillRect(0,0,w,h*.64);
    // Brick wall.
    var brickH=Math.max(10,h*.028),brickW=Math.max(28,w*.055);
    g.lineStyle(1,0x34485d,.55);
    for(var y=12;y<h*.61;y+=brickH){
      g.lineBetween(0,y,w,y);
      var offset=(Math.floor(y/brickH)%2)*brickW*.5;
      for(var x=offset;x<w;x+=brickW)g.lineBetween(x,y,x,y+brickH);
    }
    // Shop lights and steel beams.
    g.fillStyle(0x0d1722,1);g.fillRect(0,h*.08,w,5);
    for(var i=0;i<3;i++){
      var lx=w*(.18+i*.32);
      g.fillStyle(0x101a25,1);g.fillRoundedRect(lx-36,10,72,8,3);
      g.fillStyle(0xffe6a0,.8);g.fillRoundedRect(lx-29,15,58,3,1);
      g.fillStyle(0xffd47d,.08);g.fillCircle(lx,h*.23,Math.min(75,w*.12));
    }
    // Tool chest and stacked wheels.
    g.fillStyle(0x101a25,1);g.fillRoundedRect(8,h*.43,Math.max(48,w*.12),h*.16,4);
    g.fillStyle(0x9b3e37,1);g.fillRect(12,h*.45,Math.max(40,w*.105),h*.035);
    for(var d=0;d<3;d++){g.fillStyle(0x526579,1);g.fillRect(15,h*(.49+d*.035),Math.max(35,w*.095),2);g.fillStyle(0xc2ced8,1);g.fillRect(20,h*(.5+d*.035),5,2);}
    for(var t=0;t<3;t++){
      var tx=w-22-t*22,ty=h*.57;
      g.lineStyle(5,0x090f17,1);g.strokeCircle(tx,ty,Math.max(8,Math.min(18,w*.025)));
      g.lineStyle(2,0x556779,1);g.strokeCircle(tx,ty,Math.max(5,Math.min(13,w*.019)));
    }
    // Floor, painted service bay lines.
    g.fillGradientStyle(0x17212d,0x1d2937,0x080e16,0x0e1620,1);g.fillRect(0,h*.64,w,h*.36);
    g.lineStyle(2,0x526071,.65);g.lineBetween(0,h*.68,w,h*.68);
    g.lineStyle(2,0xe2ae50,.32);g.lineBetween(w*.08,h*.92,w*.92,h*.92);
    for(var s=0;s<Math.floor(w/26);s++){
      var sx=s*26;g.fillStyle(0x718092,.13);g.fillRect(sx,h*.76+(s%3)*5,12,1);
    }
    // Hydraulic lift posts in the rear corners.
    g.fillStyle(0x7a8791,.45);g.fillRect(w*.035,h*.24,5,h*.39);g.fillRect(w*.94,h*.24,5,h*.39);
    g.fillStyle(0xc18a37,.8);g.fillRect(w*.035,h*.45,5,4);g.fillRect(w*.94,h*.45,5,4);
  }
  label(value,x,y,size,color,originX,originY,style) {
    var obj=this.add.text(x,y,String(value),Object.assign({fontFamily:"monospace",fontSize:size+"px",color:color||"#eef5fb",fontStyle:"bold",align:"center"},style||{}));
    obj.setOrigin(originX===undefined?.5:originX,originY===undefined?.5:originY);return obj;
  }
  button(x,y,width,height,text,callback,fill,fontSize) {
    var rect=this.add.rectangle(x,y,width,height,fill===undefined?0x233b50:fill,.98)
      .setStrokeStyle(1,0x69839a,.85).setInteractive({useHandCursor:true});
    this.add.text(x,y,String(text),{fontFamily:"monospace",fontSize:(fontSize||10)+"px",fontStyle:"bold",color:"#f4f8fb",align:"center",wordWrap:{width:Math.max(30,width-8)}}).setOrigin(.5);
    rect.on("pointerdown",callback);
    rect.on("pointerover",()=>rect.setStrokeStyle(2,0xf4c15c,1));
    rect.on("pointerout",()=>rect.setStrokeStyle(1,0x69839a,.85));
    return rect;
  }
  header(w,h,portrait) {
    var titleSize=portrait?12:16;
    this.label("NEON//QUARTER",12,21,titleSize,"#f3bd55",0,.5);
    this.label("$"+Math.round(this.cash).toLocaleString(),w*.58,21,portrait?10:12,"#f6d17a",.5,.5);
    this.button(w-58,21,108,27,this.sandbox?"UNLOCK ALL: ON":"UNLOCK ALL: OFF",()=>{
      this.sandbox=!this.sandbox;
      this.save();this.draw();
    },this.sandbox?0x28634e:0x5a4327,portrait?8:9);
    var tabs=[["dealer","DEALER"],["parts","PARTS"],["style","STYLE"],["dyno","DYNO"]];
    var gap=4,margin=10,bw=(w-margin*2-gap*3)/4,tabY=56;
    tabs.forEach((tab,i)=>{
      this.button(margin+bw/2+i*(bw+gap),tabY,bw,29,tab[1],()=>{
        this.page=tab[0];if(tab[0]==="parts")this.category="ENGINE";
        if(tab[0]==="style")this.category="AERO & STYLE";
        this.draw();
      },this.page===tab[0]?0x23637a:0x1b3045,portrait?9:10);
    });
  }
  drawDealer(w,h,portrait) {
    var continents=["ASIA","EUROPE","NORTH AMERICA"];
    var regionY=portrait?91:91,margin=12,gap=5,bw=(w-margin*2-gap*2)/3;
    continents.forEach((name,i)=>{
      this.button(margin+bw/2+i*(bw+gap),regionY,bw,27,name,()=>{
        this.continent=name;this.dealerPage=0;
        var list=CARS.filter((c)=>c.continent===name);
        if(!list.some((c)=>c.id===CARS[this.idx].id))this.idx=CARS.indexOf(list[0]);
        this.draw();
      },this.continent===name?0x316b7c:0x213448,portrait?9:10);
    });
    var current=this.current(),stats=this.stats(current);
    var list=CARS.filter((c)=>c.continent===this.continent);
    if(portrait){
      var imageY=Math.max(158,h*.22),spriteKey="show-"+current.id+"-"+current.color+"-"+this.equippedIds(current).join("-");
      carSprite(this,current,spriteKey);
      this.add.ellipse(w/2,imageY+35,w*.69,13,0x000000,.45);
      var dealerSpriteWidth=Math.min(w*.86,460);
      this.add.image(w/2,imageY,spriteKey).setDisplaySize(dealerSpriteWidth,dealerSpriteWidth*56/160);
      this.label(current.name,w/2,imageY+65,Math.min(13,Math.max(9,w/30)),"#ffffff",.5,.5);
      this.label(current.hp+" HP   "+current.weight+" LB   "+current.drive+"   "+current.redline.toLocaleString()+" RPM",w/2,imageY+85,9,"#70dbe8");
      this.label("SHOWROOM  /  "+this.continent,w/2,imageY+108,8,"#f4c15c");
      var top=imageY+127,bottom=h-75,available=Math.max(70,bottom-top);
      var rowH=Math.max(24,Math.min(37,available/list.length));
      var visible=Math.min(list.length,Math.floor(available/rowH));
      for(var i=0;i<visible;i++){
        var car=list[i],cy=top+rowH*(i+.5),selected=car.id===current.id,owned=this.ownedCar(car);
        var prefix=owned?"OWNED":"$"+car.price.toLocaleString();
        this.button(w/2,cy,w-22,rowH-3,car.name.slice(0,25)+"   "+car.hp+" HP   "+prefix,()=>{
          var index=CARS.indexOf(car);
          if(!this.ownedCar(car)){
            if(this.cash<car.price){this.toast("NOT ENOUGH CASH — WIN A RACE FIRST");return;}
            this.cash-=car.price;this.owned.push(car.id);
          }
          this.idx=index;this.save();this.draw();
        },selected?0x285d70:(owned?0x1a3547:0x4b3827),8);
      }
    } else {
      var stageX=w*.27,stageY=Math.max(160,h*.45);
      var spriteKey2="show-"+current.id+"-"+current.color+"-"+this.equippedIds(current).join("-");
      carSprite(this,current,spriteKey2);
      this.add.ellipse(stageX,stageY+42,w*.36,13,0x000000,.5);
      this.add.image(stageX,stageY,spriteKey2).setDisplaySize(Math.min(w*.39,520),Math.min(h*.43,190));
      this.label(current.name,stageX,stageY+73,Math.min(14,w/75),"#ffffff");
      this.label(current.hp+" HP   "+current.weight+" LB",stageX,stageY+94,10,"#70dbe8");
      this.label(current.drive+"   "+current.redline.toLocaleString()+" RPM   "+current.gears.length+" GEARS",stageX,stageY+111,9,"#f4c15c");
      this.label(this.continent+"  /  SHOWROOM",stageX,stageY+132,8,"#a8c2d5");
      var qBest=Number(localStorage.getItem("prc-best-402")||0),hBest=Number(localStorage.getItem("prc-best-804")||0),topBest=Number(localStorage.getItem("prc-top-speed")||0);
      this.label("PB  1/4 "+(qBest?qBest.toFixed(2)+"s":"--")+"  1/2 "+(hBest?hBest.toFixed(2)+"s":"--")+"  TOP "+(topBest||0)+" MPH",stageX,stageY+151,7,"#7ddce8");
      var top=112,rightX=w*.57,rightW=w*.42,available=Math.max(50,h-190);
      var perPage=Math.max(1,Math.floor(available/28)),rowH=available/perPage;
      var pageCount=Math.ceil(list.length/perPage);
      if(this.dealerPage===undefined)this.dealerPage=0;
      this.dealerPage=Math.min(this.dealerPage,pageCount-1);
      var first=this.dealerPage*perPage;
      list.slice(first,first+perPage).forEach((car,i)=>{
        var yy=top+rowH*(i+.5),selected=car.id===current.id,owned=this.ownedCar(car);
        this.button(rightX+rightW/2,yy,rightW,rowH-2,car.name.slice(0,23)+"  "+car.hp+"HP  "+(owned?"OWNED":"$"+Math.round(car.price/1000)+"K"),()=>{
          if(!this.ownedCar(car)){
            if(this.cash<car.price){this.toast("NOT ENOUGH CASH");return;}
            this.cash-=car.price;this.owned.push(car.id);
          }
          this.idx=CARS.indexOf(car);this.save();this.draw();
        },selected?0x285d70:(owned?0x1a3547:0x4b3827),8);
      });
      if(pageCount>1){
        this.button(rightX+rightW*.24,h-64,42,21,"◀",()=>{this.dealerPage=Math.max(0,this.dealerPage-1);this.draw();},0x213b50,9);
        this.label("PAGE "+(this.dealerPage+1)+" / "+pageCount,rightX+rightW*.5,h-64,7,"#a8bfd2");
        this.button(rightX+rightW*.76,h-64,42,21,"▶",()=>{this.dealerPage=Math.min(pageCount-1,this.dealerPage+1);this.draw();},0x213b50,9);
      }
    }
    var active=this.ownedCar(current);
    this.button(w/2,h-35,Math.min(230,w-24),34,active?"TAKE THIS CAR TO THE STRIP  ▶":"BUY THIS CAR  /  $"+current.price.toLocaleString(),()=>{
      if(!this.ownedCar(current)){
        if(this.cash<current.price){this.toast("NOT ENOUGH CASH");return;}
        this.cash-=current.price;this.owned.push(current.id);this.save();this.draw();return;
      }
      this.save();
      this.showRaceModes();
    },active?0x28654f:0x805525,10);
  }
  showRaceModes() {
    if(this.modeLayer)this.modeLayer.destroy(true);
    var w=this.scale.width,h=this.scale.height,cx=w/2,cy=h/2;
    this.modeLayer=this.add.container().setDepth(150);
    var shade=this.add.rectangle(cx,cy,w,h,0x03070d,.86);
    var panelW=Math.min(w-24,430),panelH=Math.min(h-36,300);
    var panel=this.add.rectangle(cx,cy,panelW,panelH,0x122338,.99).setStrokeStyle(2,0x53d5e3);
    var title=this.add.text(cx,cy-panelH*.34,"SELECT DRAG DISTANCE",{fontFamily:"monospace",fontSize:"15px",fontStyle:"bold",color:"#f4c15c"}).setOrigin(.5);
    var sub=this.add.text(cx,cy-panelH*.21,"CHOOSE YOUR QUICK-RACE FORMAT",{fontFamily:"monospace",fontSize:"8px",color:"#9fb7c9"}).setOrigin(.5);
    this.modeLayer.add([shade,panel,title,sub]);
    var options=[{label:"1/4 MILE  •  402 METRES",distance:402,mode:"QUARTER"},{label:"1/2 MILE  •  804 METRES",distance:804,mode:"HALF"}];
    options.forEach((option,i)=>{
      var y=cy-8+i*58;
      var rect=this.add.rectangle(cx,y,Math.min(panelW-38,310),43,0x25465e).setStrokeStyle(1,0x6bcbd9).setInteractive();
      var text=this.add.text(cx,y,option.label,{fontFamily:"monospace",fontSize:"10px",fontStyle:"bold",color:"#ffffff"}).setOrigin(.5);
      this.modeLayer.add([rect,text]);
      rect.on("pointerdown",()=>{
        this.modeLayer.destroy(true);this.scene.start("Race",{carIndex:this.idx,cash:this.cash,equipped:this.equipped,tuning:this.tuning,paints:this.paints,distance:option.distance,mode:option.mode});
      });
    });
    var cancel=this.add.rectangle(cx,cy+panelH*.36,110,28,0x303d4a).setInteractive();
    var cancelText=this.add.text(cx,cy+panelH*.36,"CANCEL",{fontFamily:"monospace",fontSize:"9px",fontStyle:"bold",color:"#ffffff"}).setOrigin(.5);
    this.modeLayer.add([cancel,cancelText]);cancel.on("pointerdown",()=>this.modeLayer.destroy(true));
  }
  drawParts(w,h,portrait,styleOnly) {
    var car=this.current(),stats=this.stats(car),ids=this.equippedIds(car);
    var categories=styleOnly?["AERO & STYLE"]:["ENGINE","FORCED INDUCTION","BOLT-ONS","NITROUS","TIRES & GRIP","DRIVETRAIN","AERO & STYLE"];
    var categoryLabels={"ENGINE":"ENGINE","FORCED INDUCTION":"TURBO","BOLT-ONS":"BOLT-ONS","NITROUS":"NOS","TIRES & GRIP":"TIRES","DRIVETRAIN":"DRIVE","AERO & STYLE":"AERO"};
    var carY=portrait?111:160,key="shop-"+car.id+"-"+car.color+"-"+ids.join("-");
    carSprite(this,car,key);
    if(portrait){
      var shopSpriteWidth=Math.min(w*.58,280);
      this.add.image(w/2,carY,key).setDisplaySize(shopSpriteWidth,shopSpriteWidth*56/160);
      this.label(car.name,w/2,carY+49,Math.min(12,w/31),"#ffffff");
      this.label(Math.round(stats.hp)+" HP  /  "+Math.round(stats.weight)+" LB  /  "+stats.psi+" PSI",w/2,carY+67,9,"#67dce8");
    } else {
      var shopStageWidth=Math.min(w*.37,420);
      this.add.image(w*.22,carY,key).setDisplaySize(shopStageWidth,shopStageWidth*56/160);
      this.label(car.name,w*.22,carY+66,11,"#ffffff");
      this.label(Math.round(stats.hp)+" HP   "+Math.round(stats.weight)+" LB   "+stats.psi+" PSI",w*.22,carY+83,9,"#67dce8");
    }
    var catsY=portrait?210:89,cols=portrait?4:7,gap=4,margin=10,cw=(w-2*margin-gap*(cols-1))/cols;
    categories.forEach((cat,i)=>{
      var row=Math.floor(i/cols),col=i%cols;
      this.button(margin+cw/2+col*(cw+gap),catsY+row*29,cw,25,categoryLabels[cat],()=>{
        this.category=cat;this.partPage=0;this.draw();
      },this.category===cat?0x316b7c:0x20364b,8);
    });
    var rows=PARTS.filter((p)=>p.category===this.category);
    var listTop=portrait?catsY+Math.ceil(categories.length/cols)*29+12:112;
    var listLeft=portrait?10:w*.51,listWidth=portrait?w-20:w*.47;
    var bottom=h-80,available=Math.max(50,bottom-listTop),rowH=portrait?Math.max(31,Math.min(47,available/Math.max(1,rows.length))):Math.max(29,Math.min(40,available/Math.min(5,Math.max(1,rows.length))));
    if(!portrait) {listLeft=w*.52;listWidth=w*.46;}
    var visible=Math.min(rows.length,Math.floor(available/rowH));
    if(!portrait){var pageCount=Math.ceil(rows.length/visible);if(this.partPage===undefined)this.partPage=0;this.partPage=Math.min(this.partPage,pageCount-1);}
    var first=portrait?0:(this.partPage||0)*visible;
    rows.slice(first,first+visible).forEach((p,i)=>{
      var cy=listTop+rowH*(i+.5),installed=ids.includes(p.id),canBuy=this.cash>=p.cost;
      var details=Object.keys(p.mods).map((k)=>{
        var v=p.mods[k];return k.toUpperCase()+" "+(typeof v==="number"?(v>0?"+":"")+v:v);
      }).join("  ");
      this.button(listLeft+listWidth*.5,cy,listWidth,rowH-3,p.name.slice(0,26)+"   "+(installed?"INSTALLED":p.cost===0?"FREE":"$"+p.cost.toLocaleString()),()=>{
        this.installPart(car,p);
      },installed?0x285f4b:(canBuy?0x243f53:0x493525),8);
      if(rowH>36)this.label((details||p.desc).slice(0,50),listLeft+listWidth/2,cy+rowH*.25,7,"#9bb1c5");
    });
    if(!portrait&&Math.ceil(rows.length/visible)>1){
      var pages=Math.ceil(rows.length/visible);
      this.button(w*.57,h-64,42,21,"◀",()=>{this.partPage=Math.max(0,(this.partPage||0)-1);this.draw();},0x213b50,9);
      this.label("PAGE "+((this.partPage||0)+1)+" / "+pages,w*.72,h-64,7,"#a8bfd2");
      this.button(w*.88,h-64,42,21,"▶",()=>{this.partPage=Math.min(pages-1,(this.partPage||0)+1);this.draw();},0x213b50,9);
    }
    if(styleOnly){
      var colors=["#e64b42","#f1eee2","#397acb","#b4e342","#20252f","#b4479b","#42a9c8","#f3b52f","#ffffff","#6d7d8b"];
      var colorY=h-68,sw= Math.min(26,(w-36)/colors.length);
      this.label("PAINT",20,colorY,8,"#f4c15c",0,.5);
      colors.forEach((color,i)=>{
        var box=this.add.rectangle(61+i*(sw+4),colorY,sw,22,Phaser.Display.Color.HexStringToColor(color).color).setStrokeStyle(1,0xdce8f0).setInteractive();
        box.on("pointerdown",()=>{
          this.paints[car.id]=color;this.save();this.draw();
        });
      });
    }
    this.button(w/2,h-35,Math.min(200,w-24),34,"RACE  ▶",()=>{
      if(!this.ownedCar(car)){this.toast("BUY THIS CAR IN THE DEALERSHIP FIRST");return;}
      this.save();this.scene.start("Race",{carIndex:this.idx,cash:this.cash,equipped:this.equipped,tuning:this.tuning,paints:this.paints});
    },0x28654f,10);
  }
  installPart(car,p) {
    if(this.equippedIds(car).includes(p.id))return;
    if(this.cash<p.cost){this.toast("NOT ENOUGH CASH — RACE FOR MORE");return;}
    var ids=this.equippedIds(car).slice();
    if(p.slot)ids=ids.filter((id)=>{
      var old=PARTS.find((part)=>part.id===id);return !old||old.slot!==p.slot;
    });
    if(p.cost>0)this.cash-=p.cost;
    ids.push(p.id);
    this.equipped[car.id]=ids;
    this.save();this.toast(p.name+" INSTALLED");this.draw();
  }
  drawDyno(w,h,portrait) {
    var car=this.current(),base=this.stats(car);
    var tune=this.tuning[car.id]||{gears:car.gears.slice(),final:car.final,launch:3600,psi:base.psi};
    if(!Array.isArray(tune.gears)||tune.gears.length!==car.gears.length)tune.gears=car.gears.slice();
    if(typeof tune.final!=="number")tune.final=car.final;
    if(typeof tune.launch!=="number")tune.launch=3600;
    if(typeof tune.psi!=="number")tune.psi=base.psi;
    this.tuning[car.id]=tune;
    this.label("LIVE DYNO  /  "+car.name,w/2,85,portrait?10:12,"#f4c15c");
    if(portrait) {
      var gx=w*.08,gy=112,gw=w*.84,gh=120;
      this.dynoGraph(gx,gy,gw,gh,base,tune);
      this.label("EST. "+Math.round(base.hp+(tune.psi-base.psi)*12)+" WHP  /  "+Math.round(base.hp*5252/6200)+" LB-FT",w/2,gy+gh+12,8,"#70dbe8");
      var cy=gy+gh+42;
      this.label("FINAL DRIVE  "+tune.final.toFixed(2),w*.25,cy,9,"#ffffff");
      this.button(w*.12,cy+24,54,25,"−",()=>{tune.final=Math.max(2,+(tune.final-.05).toFixed(2));this.save();this.draw();},0x213b50,12);
      this.button(w*.36,cy+24,54,25,"+",()=>{tune.final=Math.min(6,+(tune.final+.05).toFixed(2));this.save();this.draw();},0x213b50,12);
      this.label("LAUNCH  "+tune.launch+" RPM",w*.75,cy,9,"#ffffff");
      this.button(w*.62,cy+24,54,25,"−",()=>{tune.launch=Math.max(1500,tune.launch-100);this.save();this.draw();},0x213b50,12);
      this.button(w*.86,cy+24,54,25,"+",()=>{tune.launch=Math.min(base.redline,tune.launch+100);this.save();this.draw();},0x213b50,12);
      var py=cy+58;
      this.label("BOOST TARGET  "+tune.psi.toFixed(1)+" PSI",w*.5,py,9,"#70dbe8");
      this.button(w*.32,py+23,58,24,"PSI −",()=>{tune.psi=Math.max(0,+(tune.psi-1).toFixed(1));this.save();this.draw();},0x213b50,9);
      this.button(w*.68,py+23,58,24,"PSI +",()=>{tune.psi=Math.min(55,+(tune.psi+1).toFixed(1));this.save();this.draw();},0x213b50,9);
      var gearTop=py+53,bottom=h-79,available=Math.max(45,bottom-gearTop);
      var rowH=Math.max(20,Math.min(29,available/car.gears.length));
      car.gears.forEach((v,i)=>{
        var yy=gearTop+rowH*(i+.5);
        this.label("GEAR "+(i+1)+"   "+tune.gears[i].toFixed(2),w*.5,yy,8,"#dbe7f1");
        this.button(w*.76,yy,30,rowH-2,"−",()=>{tune.gears[i]=Math.max(.45,+(tune.gears[i]-.05).toFixed(2));this.save();this.draw();},0x213b50,10);
        this.button(w*.9,yy,30,rowH-2,"+",()=>{tune.gears[i]=Math.min(5,+(tune.gears[i]+.05).toFixed(2));this.save();this.draw();},0x213b50,10);
      });
    } else {
      var gx2=w*.045,gy2=105,gw2=w*.39,gh2=h*.42;
      this.dynoGraph(gx2,gy2,gw2,gh2,base,tune);
      this.label("EST. "+Math.round(base.hp+(tune.psi-base.psi)*12)+" WHP",gx2+gw2/2,gy2+gh2+12,8,"#70dbe8");
      // Compact, two-column tune controls leave a separate area for ratio rows.
      this.label("FINAL "+tune.final.toFixed(2),w*.56,111,9,"#ffffff");
      this.button(w*.49,137,40,24,"−",()=>{tune.final=Math.max(2,+(tune.final-.05).toFixed(2));this.save();this.draw();},0x213b50,11);
      this.button(w*.62,137,40,24,"+",()=>{tune.final=Math.min(6,+(tune.final+.05).toFixed(2));this.save();this.draw();},0x213b50,11);
      this.label("LAUNCH "+tune.launch,w*.83,111,9,"#ffffff");
      this.button(w*.76,137,40,24,"−",()=>{tune.launch=Math.max(1500,tune.launch-100);this.save();this.draw();},0x213b50,11);
      this.button(w*.90,137,40,24,"+",()=>{tune.launch=Math.min(base.redline,tune.launch+100);this.save();this.draw();},0x213b50,11);
      this.label("BOOST "+tune.psi.toFixed(1)+" PSI",w*.70,178,9,"#70dbe8");
      this.button(w*.62,202,46,23,"PSI −",()=>{tune.psi=Math.max(0,+(tune.psi-1).toFixed(1));this.save();this.draw();},0x213b50,8);
      this.button(w*.78,202,46,23,"PSI +",()=>{tune.psi=Math.min(55,+(tune.psi+1).toFixed(1));this.save();this.draw();},0x213b50,8);
      var perPage=4,pageCount=Math.ceil(car.gears.length/perPage);
      if(this.gearPage===undefined)this.gearPage=0;
      this.gearPage=Math.min(this.gearPage,pageCount-1);
      var begin=this.gearPage*perPage,finish=Math.min(car.gears.length,begin+perPage);
      this.label("GEAR RATIOS  "+(this.gearPage+1)+"/"+pageCount,w*.72,230,8,"#f4c15c");
      for(let j=begin;j<finish;j++){
        var pos=j-begin,col=pos%2,row=Math.floor(pos/2),cx=w*(col===0?.57:.82),yy=255+row*34;
        this.label("G"+(j+1)+"  "+tune.gears[j].toFixed(2),cx,yy,8,"#e6eef5");
        this.button(cx-48,yy+10,26,18,"−",()=>{tune.gears[j]=Math.max(.45,+(tune.gears[j]-.05).toFixed(2));this.save();this.draw();},0x213b50,9);
        this.button(cx+48,yy+10,26,18,"+",()=>{tune.gears[j]=Math.min(5,+(tune.gears[j]+.05).toFixed(2));this.save();this.draw();},0x213b50,9);
      }
      if(pageCount>1){
        this.button(w*.49,230,30,20,"◀",()=>{this.gearPage=Math.max(0,this.gearPage-1);this.draw();},0x213b50,8);
        this.button(w*.94,230,30,20,"▶",()=>{this.gearPage=Math.min(pageCount-1,this.gearPage+1);this.draw();},0x213b50,8);
      }
    }
    this.button(w/2,h-35,Math.min(190,w-24),34,"SAVE TUNE  /  TEST DYNO",()=>{
      this.tuning[car.id]=tune;this.save();this.toast("DYNO RUN COMPLETE — TUNE SAVED");
    },0x28654f,9);
  }
  dynoGraph(x,y,w,h,stats,tune) {
    var g=this.add.graphics();
    g.fillStyle(0x081321,.94);g.fillRoundedRect(x,y,w,h,5);g.lineStyle(1,0x314a61,.8);g.strokeRoundedRect(x,y,w,h,5);
    for(var i=1;i<5;i++){g.lineStyle(1,0x293b4e,.8);g.lineBetween(x+8,y+i*h/5,x+w-8,y+i*h/5);}
    for(var j=1;j<7;j++)g.lineBetween(x+j*w/7,y+6,x+j*w/7,y+h-7);
    var points=[];
    for(var n=0;n<=42;n++){
      var ratio=n/42,shape=Math.sin(ratio*Math.PI*.85)*(.83+.17*ratio);
      points.push({x:x+8+ratio*(w-16),y:y+h-8-shape*(h-20)});
    }
    g.lineStyle(2,0x55dce8,1);g.beginPath();points.forEach((p,i)=>{if(i===0)g.moveTo(p.x,p.y);else g.lineTo(p.x,p.y);});g.strokePath();
    g.lineStyle(2,0xf3b64c,1);g.beginPath();
    points.forEach((p,i)=>{var py=y+h-8-(Math.pow(Math.sin((i/42)*Math.PI*.92),.72))*(h-31);if(i===0)g.moveTo(p.x,py);else g.lineTo(p.x,py);});
    g.strokePath();
    this.label("HP",x+15,y+12,7,"#55dce8",0,.5);this.label("TORQUE",x+w-12,y+12,7,"#f3b64c",1,.5);
  }
  footer(w,h) {
    this.label("TOUCH TO SELECT  •  PROGRESS AUTO-SAVES  •  WIN RACES TO EARN CASH",w/2,h-7,7,"#8ba1b5",.5,.5);
  }
  toast(message) {
    var w=this.scale.width,h=this.scale.height;
    var box=this.add.rectangle(w/2,h*.48,Math.min(w-28,300),48,0x111c2b,.98).setStrokeStyle(1,0xf2c05e).setDepth(100);
    var text=this.add.text(w/2,h*.48,message,{fontFamily:"monospace",fontSize:"10px",fontStyle:"bold",color:"#f6d17a",align:"center",wordWrap:{width:w-50}}).setOrigin(.5).setDepth(101);
    this.time.delayedCall(1300,()=>{box.destroy();text.destroy();});
  }
};