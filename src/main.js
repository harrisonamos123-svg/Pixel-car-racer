(()=>{"use strict";const $=id=>document.getElementById(id);window.InputState={gas:false,clutch:false,nos:false};window.audio=new AudioEngine();window.currentCar=0;window.cash=+(localStorage.pixelCash||25000);window.owned=JSON.parse(localStorage.pixelOwned||"[0]");window.sandbox=localStorage.pixelSandbox==="true";window.inventory=JSON.parse(localStorage.pixelParts||"[]");window.raceDistance=402;window.currentStats=()=>{const c=CARS[currentCar],s={hp:c.hp,weight:c.weight,redline:c.redline,grip:1,nos:0};inventory.forEach(i=>{const p=PARTS[i];if(p){s.hp+=p.hp||0;s.weight+=p.weight||0;s.grip*=p.grip||1;if(p.cat==="NOS")s.nos=Math.max(s.nos,p.hp)}});return s};window.toast=m=>{const e=$("toast");e.textContent=m;e.style.display="block";clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>e.style.display="none",1600)};window.drawTach=(rpm,red)=>{
 const canvas=$("tachCanvas"),x=canvas.getContext("2d"),w=canvas.width,h=canvas.height,cx=w/2,cy=h/2;
 x.clearRect(0,0,w,h);
 x.fillStyle="#090d12";x.beginPath();x.arc(cx,cy,70,0,Math.PI*2);x.fill();
 x.strokeStyle="#bac3c8";x.lineWidth=3;x.beginPath();x.arc(cx,cy,68,0,Math.PI*2);x.stroke();
 x.strokeStyle="#414b52";x.lineWidth=2;x.beginPath();x.arc(cx,cy,64,0,Math.PI*2);x.stroke();
 x.fillStyle="#090d13";x.beginPath();x.arc(cx,cy,61,0,Math.PI*2);x.fill();
 const begin=135*Math.PI/180,sweep=270*Math.PI/180;
 x.lineWidth=7;x.lineCap="butt";x.strokeStyle="#b9c1c5";x.beginPath();x.arc(cx,cy,56,begin,begin+sweep);x.stroke();
 x.strokeStyle="#e1b65d";x.beginPath();x.arc(cx,cy,56,begin+sweep*.72,begin+sweep*.84);x.stroke();
 x.strokeStyle="#ed444b";x.beginPath();x.arc(cx,cy,56,begin+sweep*.84,begin+sweep);x.stroke();
 for(let i=0;i<=12;i++){
  const a=begin+sweep*i/12,outer=54,inner=i%3===0?41:46;
  x.strokeStyle=i>=10?"#ff5b62":i>=8?"#f0be55":"#edf1f2";
  x.lineWidth=i%3===0?2.6:1.4;x.beginPath();
  x.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);
  x.lineTo(cx+Math.cos(a)*outer,cy+Math.sin(a)*outer);x.stroke();
  if(i%2===0){
   x.fillStyle="#e0e7e9";x.font="10px monospace";x.textAlign="center";x.textBaseline="middle";
   const tx=cx+Math.cos(a)*34,ty=cy+Math.sin(a)*34;
   x.fillText(String(i),tx,ty);
  }
 }
 const ratio=Math.max(0,Math.min(1,rpm/Math.max(1,red))),angle=begin+sweep*ratio;
 x.save();x.shadowColor="#ff2639";x.shadowBlur=7;x.strokeStyle="#ff3345";x.lineWidth=3;
 x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(angle)*47,cy+Math.sin(angle)*47);x.stroke();x.restore();
 x.fillStyle="#dce5ea";x.beginPath();x.arc(cx,cy,5,0,Math.PI*2);x.fill();
 x.fillStyle="#f5b94f";x.beginPath();x.arc(cx,cy,2.2,0,Math.PI*2);x.fill();
};
window.drawSpeedo=(mph)=>{
 const canvas=$("speedCanvas");if(!canvas)return;
 const x=canvas.getContext("2d"),w=canvas.width,h=canvas.height,cx=w/2,cy=h/2;
 x.clearRect(0,0,w,h);
 x.fillStyle="#090d13";x.beginPath();x.arc(cx,cy,70,0,Math.PI*2);x.fill();
 x.strokeStyle="#bac3c8";x.lineWidth=3;x.beginPath();x.arc(cx,cy,68,0,Math.PI*2);x.stroke();
 x.strokeStyle="#414b52";x.lineWidth=2;x.beginPath();x.arc(cx,cy,64,0,Math.PI*2);x.stroke();
 x.fillStyle="#070b11";x.beginPath();x.arc(cx,cy,61,0,Math.PI*2);x.fill();
 const start=135*Math.PI/180,sweep=270*Math.PI/180;
 x.strokeStyle="#d8e0e5";x.lineWidth=6;x.beginPath();x.arc(cx,cy,56,start,start+sweep);x.stroke();
 for(let i=0;i<=10;i++){
  const a=start+sweep*i/10,inner=i%2===0?41:46;
  x.strokeStyle="#edf2f5";x.lineWidth=i%2===0?2.5:1.3;
  x.beginPath();x.moveTo(cx+Math.cos(a)*inner,cy+Math.sin(a)*inner);x.lineTo(cx+Math.cos(a)*54,cy+Math.sin(a)*54);x.stroke();
  if(i%2===0){x.fillStyle="#e4ebee";x.font="9px monospace";x.textAlign="center";x.textBaseline="middle";x.fillText(String(i*20),cx+Math.cos(a)*33,cy+Math.sin(a)*33)}
 }
 const angle=start+sweep*Math.max(0,Math.min(1,mph/200));
 x.save();x.shadowColor="#ff3d49";x.shadowBlur=7;x.strokeStyle="#ff4852";x.lineWidth=3;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(angle)*47,cy+Math.sin(angle)*47);x.stroke();x.restore();
 x.fillStyle="#dce5ea";x.beginPath();x.arc(cx,cy,5,0,Math.PI*2);x.fill();
 x.fillStyle="#f5b94f";x.beginPath();x.arc(cx,cy,2,0,Math.PI*2);x.fill();
};
const gameConfig={type:Phaser.AUTO,parent:"stage",backgroundColor:"#101b2b",pixelArt:true,antialias:false,scale:{mode:Phaser.Scale.RESIZE,width:960,height:540},scene:[GarageScene,RaceScene],render:{pixelArt:true,roundPixels:true},fps:{target:60}};window.game=new Phaser.Game(gameConfig);
window.showGarage=()=>{const u=$("screenUI");$("backBtn").style.visibility="hidden";$("progressWrap").style.visibility="hidden";$("raceDash").classList.add("hidden");u.innerHTML='<div class="panel garage-panel"><div class="hero"><div><h1>PIXEL STREET GARAGE</h1><span class="hint">BUILD v4.0 • 16-BIT DRAG RACING</span></div><b class="money">$'+cash.toLocaleString()+'</b></div><p><label><input id="sandbox" type="checkbox" '+(sandbox?"checked":"")+'> Unlock All Cars (Sandbox)</label></p><div class="tabs">'+["DEALERSHIP","PARTS SHOP","PAINT & RIMS","DYNO & TUNE","RACE"].map(t=>'<button data-tab="'+t+'">'+t+'</button>').join("")+'</div><div id="garageContent"></div></div>';render("DEALERSHIP","ASIA");$("sandbox").onchange=e=>{sandbox=e.target.checked;localStorage.pixelSandbox=sandbox;render("DEALERSHIP","ASIA")}};function render(tab,continent){const o=$("garageContent");document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("selected",b.dataset.tab===tab));if(tab==="DEALERSHIP"){o.innerHTML='<div class="tabs">'+["ASIA","EUROPE","NORTH AMERICA"].map(c=>'<button data-cont="'+c+'">'+c+'</button>').join("")+'</div><div class="carGrid">'+CARS.filter(c=>c.continent===continent).map(c=>'<div class="item"><img class="carThumb" src="'+SpriteRenderer.make(c).toDataURL()+'" alt=""><strong>'+c.name+'</strong><small>'+c.hp+' HP • '+c.weight+' kg • '+c.drive+' • $'+c.price+'</small><button data-car="'+c.id+'">SELECT / BUY</button></div>').join("")+'</div>';o.querySelectorAll("[data-cont]").forEach(b=>b.onclick=()=>render(tab,b.dataset.cont));o.querySelectorAll("[data-car]").forEach(b=>b.onclick=()=>{const id=+b.dataset.car,c=CARS[id];if(!sandbox&&!owned.includes(id)){if(cash<c.price)return toast("Not enough cash");cash-=c.price;owned.push(id);localStorage.pixelOwned=JSON.stringify(owned);localStorage.pixelCash=cash}currentCar=id;window.refreshGarageCar?.();toast(c.name+" selected");render(tab,continent)})}else if(tab==="PARTS SHOP"||tab==="PAINT & RIMS"){const list=PARTS.filter(p=>tab==="PAINT & RIMS"?p.cat==="VISUAL":p.cat!=="VISUAL");o.innerHTML='<div class="partGrid">'+list.map(p=>'<div class="item"><strong>'+p.name+'</strong><small>'+p.cat+' • +'+(p.hp||0)+' HP • $'+p.price+'</small><button data-part="'+PARTS.indexOf(p)+'">INSTALL</button></div>').join("")+'</div>';o.querySelectorAll("[data-part]").forEach(b=>b.onclick=()=>{const i=+b.dataset.part,p=PARTS[i];if(inventory.includes(i))return toast("Already installed");if(cash<p.price)return toast("Not enough cash");cash-=p.price;inventory.push(i);localStorage.pixelParts=JSON.stringify(inventory);localStorage.pixelCash=cash;toast(p.name+" installed")})}else if(tab==="DYNO & TUNE"){o.innerHTML='<h2>DYNO & TUNE</h2><p>Estimated output: '+currentStats().hp+' HP</p><label>Final Drive <input type="range" min="2" max="5" step=".05" value="3.6"></label><p>Launch RPM <input type="range" min="2000" max="8500" value="4500"></p><canvas id="dyno" width="520" height="140" style="width:100%;background:#080e17"></canvas><button id="dynoRun">RUN DYNO</button>';$("dynoRun").onclick=()=>{const c=$("dyno").getContext("2d");c.strokeStyle="#42d8ee";c.lineWidth=3;c.beginPath();for(let i=0;i<520;i++){const y=125-Math.sin(i/520*Math.PI)*95;i?c.lineTo(i,y):c.moveTo(i,y)}c.stroke()}}else{o.innerHTML='<h2>RACE EVENTS</h2><button id="qtr">1/4 MILE</button> <button id="half">1/2 MILE</button> <button id="cup">8-CAR TOURNAMENT</button><p class="hint">Burnout: hold CLUTCH + GAS to warm tires.</p>';$("qtr").onclick=()=>start(402,500);$("half").onclick=()=>start(804,1000);$("cup").onclick=()=>{localStorage.pixelTournament=JSON.stringify({round:1});start(402,2500)}}}
function start(distance,bet=0){window.raceDistance=distance;window.bet=bet;const a=SpriteRenderer.make(CARS[currentCar],true),b=SpriteRenderer.make(CARS[(currentCar+4)%CARS.length],true);["race-car","rival-car"].forEach(k=>{if(game.textures.exists(k))game.textures.remove(k)});game.textures.addCanvas("race-car",a);game.textures.addCanvas("rival-car",b);game.scene.start("RaceScene")}window.showRace=()=>{$("screenUI").innerHTML="";$("backBtn").style.visibility="visible";$("progressWrap").style.visibility="visible";$("raceDash").classList.remove("hidden");$("backBtn").onclick=()=>{Object.keys(InputState).forEach(k=>InputState[k]=false);game.scene.start("GarageScene")}};window.finishRace=(speed,elapsed,distance)=>{Object.keys(InputState).forEach(k=>InputState[k]=false);cash+=(window.bet||0)*2;localStorage.pixelCash=cash;$("raceDash").classList.add("hidden");$("screenUI").innerHTML='<div class="panel"><h1>RACE COMPLETE</h1><h2>FINISH</h2><p>'+Math.floor(distance)+'m • '+speed.toFixed(0)+' MPH • '+elapsed.toFixed(2)+' sec</p><button id="returnGarage">BACK TO GARAGE</button></div>';$("returnGarage").onclick=()=>game.scene.start("GarageScene")};
document.querySelectorAll("[data-control]").forEach(b=>{const k=b.dataset.control,down=e=>{e.preventDefault();InputState[k]=true;b.classList.add("active");audio.start()},up=e=>{e.preventDefault();InputState[k]=false;b.classList.remove("active")};["pointerdown","touchstart"].forEach(n=>b.addEventListener(n,down,{passive:false}));["pointerup","pointerout","pointerleave","pointercancel","lostpointercapture","touchend","touchcancel"].forEach(n=>b.addEventListener(n,up,{passive:false}))});$("upBtn").onclick=()=>window.raceScene?.shiftUp();$("downBtn").onclick=()=>window.raceScene?.shiftDown();$("muteBtn").onclick=()=>{audio.setMuted(!audio.muted);$("muteBtn").textContent=audio.muted?"×":"♪"};$("screenUI").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)render(b.dataset.tab,"ASIA")});})();