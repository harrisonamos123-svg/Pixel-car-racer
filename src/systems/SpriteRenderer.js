(function(){
"use strict";
function make(car,bodyOnly=false){
 const canvas=document.createElement("canvas");canvas.width=320;canvas.height=112;
 const art=document.createElement("canvas");art.width=320;art.height=112;
 const ctx=art.getContext("2d");ctx.imageSmoothingEnabled=false;
 const body=car.color||"#258fb2";
 const shade=(hex,factor)=>{const n=parseInt(hex.replace("#",""),16),r=Math.min(255,Math.max(0,((n>>16)&255)*factor)),g=Math.min(255,Math.max(0,((n>>8)&255)*factor)),b=Math.min(255,Math.max(0,(n&255)*factor));return "rgb("+Math.round(r)+","+Math.round(g)+","+Math.round(b)+")"};
 const dark=shade(body,.48),light=shade(body,1.28),bright=shade(body,1.58);
 const poly=(pts,fill,stroke="#080d14",width=2)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin="miter";ctx.stroke()}};
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const line=(pts,c,width=1)=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.strokeStyle=c;ctx.lineWidth=width;ctx.lineJoin="miter";ctx.stroke()};
 const name=(car.name||"").toLowerCase(),muscle=/mustang|challenger|viper|corvette|hellcat|venom|dragster|pro-mod/.test(name),exotic=/ferrari|mclaren|pagani|bugatti|koenigsegg|rimac|huracan|918/.test(name),hatch=/civic|golf|focus/.test(name);
 const front=78,rear=247;
 // Grounding shadow and wheels are drawn first so the fenders overlap their upper edges.
 ctx.fillStyle="#05080dbb";ctx.beginPath();ctx.ellipse(160,94,149,8,0,0,Math.PI*2);ctx.fill();
 function wheel(cx){
  ctx.fillStyle="#05070b";ctx.beginPath();ctx.arc(cx,83,22,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#1a222b";ctx.beginPath();ctx.arc(cx,83,19,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#65717c";ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,83,17,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle="#b9852d";ctx.beginPath();ctx.arc(cx,83,13,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#e2b64e";ctx.beginPath();ctx.arc(cx,83,10,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f4d77a";ctx.beginPath();ctx.arc(cx,83,5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#f2d37a";
  for(let i=0;i<10;i++){const a=i*Math.PI/5;ctx.save();ctx.translate(cx,83);ctx.rotate(a);ctx.fillRect(4,-1,8,2);ctx.restore()}
  ctx.fillStyle="#a82d25";ctx.fillRect(cx+9,76,3,12);
  ctx.fillStyle="#d4dbe0";ctx.beginPath();ctx.arc(cx,83,2,0,Math.PI*2);ctx.fill();
 }
 if(!bodyOnly){wheel(front);wheel(rear)}
 // Pixel-stepped body silhouette with recessed wheel arches.
 const roofY=muscle?20:exotic?28:24;
 const shell=[[8,76],[14,67],[27,62],[48,58],[65,43],[84,roofY],[137,roofY-2],[164,roofY+2],[188,39],[208,53],[234,59],[281,61],[302,68],[311,77],[309,87],[276,88],[269,79],[264,72],[256,68],[246,68],[237,72],[231,82],[224,88],[101,88],[94,80],[89,72],[81,68],[72,69],[64,74],[58,88],[15,88]];
 // Fill using a metallic stepped gradient clipped to silhouette.
 ctx.save();ctx.beginPath();ctx.moveTo(shell[0][0],shell[0][1]);shell.slice(1).forEach(p=>ctx.lineTo(p[0],p[1]));ctx.closePath();ctx.clip();
 const grad=ctx.createLinearGradient(0,roofY,0,90);grad.addColorStop(0,bright);grad.addColorStop(.16,light);grad.addColorStop(.42,body);grad.addColorStop(.78,dark);grad.addColorStop(1,"#101820");rect(0,roofY-4,320,70,grad);
 rect(0,roofY+3,320,5,bright);rect(0,roofY+10,320,4,light);rect(0,63,320,7,dark);rect(0,77,320,8,"#101821");
 if(car.id===0){const orange=ctx.createLinearGradient(0,70,0,88);orange.addColorStop(0,"#ffc15a");orange.addColorStop(.38,"#e88a28");orange.addColorStop(1,"#8c3b16");rect(0,70,320,17,orange);rect(18,70,270,2,"#ffe19a");rect(20,84,264,2,"#6e2d17");}
 if(/gt|r34|supra|silvia|rx-7|skyline/.test(name)){rect(111,roofY+2,90,3,"#e7f3f4");rect(111,roofY+6,90,2,light)}
 if(muscle){rect(105,roofY-2,18,59,"#e8e9e7");rect(131,roofY-2,12,59,"#e8e9e7")}
 // Pixel reflections and panel highlights
 rect(28,59,18,2,bright);rect(52,54,26,2,light);rect(96,roofY+33,104,2,bright);
 rect(18,71,38,3,light);rect(273,67,25,3,bright);rect(102,81,120,2,dark);
 ctx.restore();
 poly(shell,"rgba(0,0,0,0)","#090e14",1.25);
 // Fender lips and lower side skirt create the wheel-to-body connection.
 line([[54,76],[61,68],[70,64],[82,64],[91,68],[98,77]],light,2);
 line([[228,77],[235,68],[245,64],[257,64],[266,69],[273,77]],light,2);
 line([[100,88],[220,88],[226,84],[96,84]],"#080d14",2);
 // Windows: dark tint, bright frame and diagonal pixel reflections.
 const glass1=[[77,54],[91,30],[135,29],[135,55]],glass2=[[141,29],[161,31],[187,53],[141,55]];
 poly(glass1,"#102638","#0a111a",2);poly(glass2,"#142e41","#0a111a",2);
 line([[84,51],[97,34],[102,34],[91,51]],"#9bd9ef",2);
 line([[148,33],[157,34],[176,50],[168,48]],"#8dc8df",2);
 line([[109,33],[126,32],[128,34]],"#d1edf5",1);
 rect(137,29,3,27,"#080f18");rect(77,53,111,2,"#aabac5");
 // Roof, hood and deck glints.
 line([[89,27],[111,22],[151,22],[166,26]],"#d9e4e8",2);
 line([[203,54],[225,58],[263,60]],light,2);
 rect(22,62,18,2,bright);rect(293,65,8,2,light);
 // Door seams, handles, mirror and side skirt.
 line([[135,57],[134,79]],"#111923",1);line([[201,57],[204,78]],"#111923",1);
 rect(157,62,13,2,"#d4e2e8");rect(121,61,9,2,dark);ctx.fillStyle="#f3f0e4";ctx.beginPath();ctx.arc(174,68,10,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#aab6b9";ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle="#d6dbd9";ctx.beginPath();ctx.arc(174,68,6,0,Math.PI*2);ctx.fill();
 rect(76,54,7,5,"#1c2834");rect(73,53,5,3,bright);
 line([[16,87],[55,87],[61,82]],"#8293a0",2);line([[270,82],[303,83]],"#8293a0",2);
 // Front/rear aero details, lighting and grille/intercooler.
 rect(8,72,8,7,"#dff6ff");rect(9,73,5,2,"#ffffff");
 rect(300,70,9,8,"#a71722");rect(301,71,7,3,"#ff5660");
 rect(4,82,18,5,"#101820");rect(294,83,18,5,"#101820");
 rect(14,78,22,4,"#202a34");for(let i=0;i<5;i++)rect(17+i*4,79,2,3,"#8b9aa4");
 rect(304,85,8,3,"#090d14");rect(0,84,6,3,"#b3c2cc");
 // Carbon front splitter, exhaust and rear diffuser.
 rect(10,88,35,3,"#080c11");rect(12,91,29,1,"#59636b");
 rect(279,88,31,4,"#0b1118");rect(290,92,6,2,"#697783");
 // Rear wing and supports, stylized by chassis class.
 if(!hatch){
  rect(277,48,4,15,"#121923");rect(290,49,3,14,"#121923");
  poly([[268,47],[280,43],[307,44],[311,48],[274,51]],"#101820","#05090e",2);
  line([[272,44],[306,44]],"#8797a4",1);
 }
 if(exotic){rect(193,49,42,3,"#111c27");rect(194,53,33,2,"#74bdce")}
 if(muscle){rect(199,53,36,4,"#0b1118");rect(205,55,4,2,"#8294a2");rect(214,55,4,2,"#8294a2")}
 // Final outline accents and crisp pixel highlights.
 line([[18,65],[41,60],[56,57]],"#0a1118",2);
 line([[213,59],[246,61],[282,63]],"#0a1118",1);
 rect(18,68,10,2,"#edf6f7");rect(286,69,7,2,"#ff7b82");
 rect(110,57,1,22,"#0b1118");rect(209,59,1,18,"#0b1118");
 const out=canvas.getContext("2d");out.imageSmoothingEnabled=false;out.drawImage(art,0,0,320,112);
 return canvas;
}
function makeWheel(){const c=document.createElement("canvas");c.width=c.height=48;const x=c.getContext("2d");x.imageSmoothingEnabled=false;x.translate(24,24);x.fillStyle="#05070b";x.beginPath();x.arc(0,0,22,0,Math.PI*2);x.fill();x.fillStyle="#1a222b";x.beginPath();x.arc(0,0,19,0,Math.PI*2);x.fill();x.strokeStyle="#9aa7b0";x.lineWidth=1.5;x.beginPath();x.arc(0,0,17,0,Math.PI*2);x.stroke();x.fillStyle="#b9852d";x.beginPath();x.arc(0,0,13,0,Math.PI*2);x.fill();for(let i=0;i<10;i++){const a=i*Math.PI/5;x.save();x.rotate(a);x.fillStyle="#f2d37a";x.fillRect(3,-1,10,2);x.restore()}x.fillStyle="#e2b64e";x.beginPath();x.arc(0,0,5,0,Math.PI*2);x.fill();x.fillStyle="#d4dbe0";x.beginPath();x.arc(0,0,2,0,Math.PI*2);x.fill();return c;}
window.SpriteRenderer={make:make,makeWheel:makeWheel};
})();