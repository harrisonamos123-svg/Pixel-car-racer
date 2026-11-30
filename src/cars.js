(function () {
"use strict";
var rows = [
["miata","MAZDA MIATA NA","ASIA",180,2250,7200,"RWD",5,0,"#df5949","roadster",0],
["eg6","HONDA CIVIC EG6 HATCH","ASIA",220,2380,7800,"FWD",5,0,"#e9e8df","hatch",0],
["s15","NISSAN SILVIA S15","ASIA",350,2750,7500,"RWD",6,14,"#d8dfe7","coupe",8500],
["rx7","MAZDA RX-7 FD ROTARY","ASIA",420,2800,9000,"RWD",5,16,"#d9483f","rx7",14000],
["evo9","MITSUBISHI LANCER EVO IX","ASIA",390,3200,7800,"AWD",6,20,"#cbd1d9","sedan",15000],
["wrx","SUBARU WRX STI","ASIA",310,3300,7600,"AWD",6,18,"#397acb","sedan",0],
["r34","NISSAN SKYLINE R34 GT-R","ASIA",480,3450,8000,"AWD",6,20,"#3d83c5","coupe",22500],
["grsupra","TOYOTA GR SUPRA","ASIA",500,3390,7000,"RWD",8,18,"#e9a43a","coupe",30000],
["r35","NISSAN GT-R R35 NISMO","ASIA",600,3850,7200,"AWD",6,22,"#eeeeec","gt",48000],
["golf","VOLKSWAGEN GOLF R","EUROPE",315,3350,7000,"AWD",7,20,"#4caa91","hatch",0],
["m4","BMW M4 COMPETITION","EUROPE",503,3800,7200,"RWD",8,18,"#aab8c8","coupe",34000],
["gt3","PORSCHE 911 GT3 RS","EUROPE",518,3150,9000,"RWD",7,0,"#f0eee6","porsche",68000],
["huracan","LAMBORGHINI HURACÁN PERFORMANTE V10","EUROPE",631,3050,8500,"AWD",7,0,"#b4e342","wedge",92000],
["488","FERRARI 488 PISTA","EUROPE",710,3050,8000,"RWD",7,22,"#d73536","exotic",110000],
["720s","MCLAREN 720S","EUROPE",710,3100,8500,"RWD",7,18,"#ef8736","wedge",120000],
["huayra","PAGANI HUAYRA ROADSTER V12","EUROPE",764,2820,8200,"RWD",7,18,"#42a9c8","huayra",180000],
["918","PORSCHE 918 SPYDER HYBRID AWD","EUROPE",887,3690,9150,"AWD",7,0,"#b5c8c0","wedge",210000],
["chiron","BUGATTI CHIRON W16 QUAD-TURBO","EUROPE",1479,4350,6700,"AWD",7,29,"#2479b8","bugatti",480000],
["jesko","KOENIGSEGG JESKO ABSOLUT","EUROPE",1600,2950,8500,"RWD",9,25,"#eeeeec","jesko",650000],
["rimac","RIMAC-STYLE ELECTRIC HYPERCAR","EUROPE",1914,4750,18000,"AWD",2,0,"#65b9d4","ev",720000],
["focus","FORD FOCUS RS","NORTH AMERICA",350,3450,6800,"AWD",6,20,"#397bc9","hatch",0],
["z06","CHEVROLET CORVETTE Z06","NORTH AMERICA",670,3450,6600,"RWD",8,0,"#e4e7e8","exotic",52000],
["viper","DODGE VIPER ACR V10","NORTH AMERICA",645,3400,6500,"RWD",6,0,"#cf303c","viper",64000],
["gt500","FORD MUSTANG SHELBY GT500","NORTH AMERICA",760,4180,7500,"RWD",7,12,"#3975bc","muscle",59000],
["hellcat","DODGE CHALLENGER SRT HELLCAT","NORTH AMERICA",717,4450,6200,"RWD",8,11,"#8c9aa9","muscle",56000],
["fordgt","FORD GT TWIN-TURBO","NORTH AMERICA",800,3380,7000,"RWD",7,20,"#2875b8","fordgt",180000],
["venom","HENNESSEY VENOM F5","NORTH AMERICA",1817,2998,8500,"RWD",7,24,"#e9d8a8","jesko",850000],
["promod","PRO-MOD DRAGSTER","NORTH AMERICA",2500,2450,8500,"RWD",3,35,"#ed493b","dragster",250000]
];
function gears(count) {
  var values = count === 2 ? [2.05,1] : count === 3 ? [2.1,1.35,1] :
    [3.05,2.15,1.62,1.28,1.05,.88,.75,.65,.58];
  return values.slice(0,count);
}
window.CARS = rows.map(function (r, index) {
  var shape=r[10],wheels=shape==="dragster"?{front:30,rear:126,y:40,radius:12}:{front:39,rear:121,y:40,radius:12};
  return {id:r[0],name:r[1],continent:r[2],hp:r[3],weight:r[4],redline:r[5],drive:r[6],
    gears:gears(r[7]),final:3.42,psi:r[8],color:r[9],shape:shape,price:r[11],wheels:wheels,
    grip:r[6]==="AWD"?.94:r[6]==="FWD"?.84:.87,accent:"#f4c15c",stockBoost:r[8]};
});
window.CAR_STARTERS = ["miata","eg6","wrx","golf","focus"];

function hexParts(hex) {
  var s = String(hex || "#ffffff").replace("#","");
  if (s.length === 3) s = s.split("").map(function (x) { return x+x; }).join("");
  var n = parseInt(s,16);
  if (!Number.isFinite(n)) n = 0xffffff;
  return [(n>>16)&255,(n>>8)&255,n&255];
}
function colorShift(hex, delta) {
  return "#"+hexParts(hex).map(function (v) {
    return Math.max(0,Math.min(255,v+delta)).toString(16).padStart(2,"0");
  }).join("");
}
function path(ctx, points, fill, stroke) {
  ctx.beginPath();
  points.forEach(function (p,i) { if (i===0) ctx.moveTo(p[0],p[1]); else ctx.lineTo(p[0],p[1]); });
  ctx.closePath();
  if (fill) { ctx.fillStyle=fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=1; ctx.stroke(); }
}
function wheel(ctx,cx,cy,rimStyle) {
  ctx.fillStyle="#070b11";ctx.beginPath();ctx.arc(cx,cy,12,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#53616d";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="#202c38";ctx.beginPath();ctx.arc(cx,cy,9.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#8e9ba6";ctx.beginPath();ctx.arc(cx,cy,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#374957";ctx.beginPath();ctx.arc(cx,cy,5.4,0,Math.PI*2);ctx.fill();
  if (rimStyle==="mesh") {
    for (var a=0;a<12;a++) { var t=a*Math.PI/6;ctx.strokeStyle="#d5dce1";ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(t)*6,cy+Math.sin(t)*6);ctx.stroke(); }
  } else if (rimStyle==="drag") {
    ctx.strokeStyle="#d5dce1";ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,5.8,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#101820";ctx.beginPath();ctx.arc(cx,cy,3.1,0,Math.PI*2);ctx.fill();
  } else {
    for (var i=0;i<6;i++) { var a2=i*Math.PI/3;ctx.strokeStyle="#e0e7ec";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a2)*6.2,cy+Math.sin(a2)*6.2);ctx.stroke(); }
  }
  ctx.fillStyle="#ff5c50";ctx.fillRect(cx+5,cy-2,2,4);
  ctx.fillStyle="#e2e9ed";ctx.fillRect(cx-1,cy-1,2,2);
}
window.carSprite = function (scene, car, key) {
  if (scene.textures.exists(key)) return key;
  var canvas=document.createElement("canvas");
  canvas.width=160;canvas.height=56;
  var ctx=canvas.getContext("2d");
  ctx.imageSmoothingEnabled=false;
  var body=car.color||"#d84c43";
  var high=colorShift(body,45),shadow=colorShift(body,-58),deep=colorShift(body,-88);
  var ws=car.wheels||{front:39,rear:121,y:40};
  wheel(ctx,ws.front,ws.y,car.visual&&car.visual.rim);
  wheel(ctx,ws.rear,ws.y,car.visual&&car.visual.rim);
  var bodyGradient=ctx.createLinearGradient(0,12,0,43);
  bodyGradient.addColorStop(0,high);bodyGradient.addColorStop(.3,body);bodyGradient.addColorStop(.78,shadow);bodyGradient.addColorStop(1,deep);
  var roofY=car.shape==="hatch"?8:car.shape==="muscle"?12:car.shape==="dragster"?4:car.shape==="wedge"||car.shape==="jesko"||car.shape==="ev"?11:car.shape==="roadster"?17:10;
  var roofPts;
  if (car.shape==="bugatti") roofPts=[[38,26],[49,16],[65,roofY],[104,roofY+1],[122,21],[133,26]];
  else if (car.shape==="huayra") roofPts=[[43,27],[54,18],[72,8],[100,12],[117,23],[125,27]];
  else if (car.shape==="porsche") roofPts=[[38,26],[51,16],[69,10],[91,9],[111,15],[127,26]];
  else if (car.shape==="roadster") roofPts=[[46,27],[59,19],[81,15],[100,17],[114,27]];
  else if (car.shape==="dragster") roofPts=[[49,26],[63,22],[79,19],[108,21],[122,27]];
  else if (car.shape==="muscle"||car.shape==="viper") roofPts=[[34,27],[48,20],[66,roofY],[104,roofY],[121,21],[134,27]];
  else if (car.shape==="hatch") roofPts=[[34,27],[42,15],[57,roofY],[105,roofY],[119,17],[131,27]];
  else roofPts=[[37,27],[51,17],[67,roofY],[103,roofY+1],[119,20],[132,27]];
  var basePts=[[7,34],[12,29],[29,27]].concat(roofPts).concat([[144,29],[153,33],[151,40],[9,42]]);
  path(ctx,basePts,bodyGradient,"#111923");
  // Lower carbon sill and front/rear aero.
  path(ctx,[[12,39],[148,39],[153,42],[145,44],[16,44]],"#101820");
  if (car.visual&&car.visual.splitter) path(ctx,[[5,40],[28,40],[25,43],[4,43]],"#090e15");
  if (car.visual&&car.visual.intercooler) {ctx.fillStyle="#9bb0be";ctx.fillRect(137,34,11,5);for(var k=0;k<5;k++){ctx.fillStyle="#243644";ctx.fillRect(138+k*2,34,1,5);}}
  // Glazed cabin with angular reflections.
  var glass=car.shape==="roadster"?[[59,25],[72,18],[98,19],[111,27]]:[[54,25],[66,roofY+3],[101,roofY+3],[116,25]];
  path(ctx,glass,"#10283d","#7894a7");
  path(ctx,[[69,roofY+4],[74,roofY+2],[93,roofY+2],[88,roofY+5]],"#9fc3d7");
  path(ctx,[[103,roofY+4],[108,roofY+7],[113,24],[108,23]],"#547b93");
  ctx.fillStyle="rgba(230,248,255,.75)";ctx.fillRect(73,roofY+2,2,1);ctx.fillRect(78,roofY+1,15,1);
  ctx.fillStyle=shadow;ctx.fillRect(96,26,2,11);ctx.fillRect(55,27,2,9);
  // Door line, handle, vent and sculpted side highlight.
  ctx.strokeStyle=deep;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(91,27);ctx.lineTo(90,38);ctx.stroke();
  ctx.fillStyle="#d6e0e7";ctx.fillRect(83,29,5,1);
  ctx.fillStyle=high;ctx.fillRect(25,31,28,1);ctx.fillRect(96,31,31,1);
  ctx.fillStyle="#121a25";ctx.fillRect(105,33,7,2);ctx.fillRect(112,33,3,2);ctx.fillRect(23,34,8,2);
  ctx.fillStyle="#fff4c3";ctx.fillRect(8,32,7,3);ctx.fillRect(9,32,4,1);
  ctx.fillStyle="#ff394d";ctx.fillRect(148,32,5,4);ctx.fillRect(150,32,2,1);
  ctx.fillStyle="#283b49";ctx.fillRect(12,37,17,1);ctx.fillRect(132,37,15,1);
  // Unique signatures by silhouette.
  if (car.shape==="bugatti") {
    ctx.fillStyle="#101820";ctx.fillRect(150,33,5,6);ctx.strokeStyle="#d7e4ec";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(149,36,2,4,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#0c1520";ctx.fillRect(50,24,6,2);
    ctx.strokeStyle="#b8d0df";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(117,22);ctx.bezierCurveTo(132,18,140,23,138,29);ctx.bezierCurveTo(136,36,124,36,117,31);ctx.stroke();
  }
  if (car.shape==="porsche") {ctx.fillStyle="#131b24";ctx.fillRect(113,8,3,14);ctx.fillRect(110,7,15,2);ctx.fillRect(120,7,7,2);}
  if (car.shape==="huayra") {ctx.fillStyle="#202c36";ctx.fillRect(149,34,4,2);ctx.fillRect(149,37,4,2);ctx.fillRect(144,34,3,2);ctx.fillRect(144,37,3,2);}
  if (car.shape==="jesko"||car.shape==="fordgt") {ctx.fillStyle="#111923";ctx.fillRect(115,7,3,19);ctx.fillRect(112,6,30,3);ctx.fillRect(131,8,3,7);}
  if (car.visual&&car.visual.wing) {ctx.fillStyle="#101722";ctx.fillRect(119,8,3,17);ctx.fillRect(115,7,28,3);ctx.fillRect(139,8,4,4);}
  // Hood accents, mirrors, lights and exhaust.
  ctx.fillStyle="rgba(255,255,255,.45)";ctx.fillRect(18,29,20,1);ctx.fillRect(120,28,17,1);
  ctx.fillStyle="#111820";ctx.fillRect(140,40,10,2);ctx.fillStyle="#acbbc5";ctx.fillRect(146,41,5,2);
  if (car.visual&&car.visual.hoodpipes) {ctx.fillStyle="#b9c8d1";ctx.fillRect(44,22,3,7);ctx.fillRect(51,22,3,7);}
  if (car.visual&&car.visual.rideHeight) {ctx.fillStyle="#080d14";ctx.fillRect(25,42,111,2);ctx.fillStyle="#526579";ctx.fillRect(55,43,62,1);}
  if (car.visual&&car.visual.rim==="drag") {ctx.fillStyle="#b9c5ce";ctx.fillRect(30,37,18,2);ctx.fillRect(112,37,18,2);}
  // Fine pixel shading and road-facing shadow.
  ctx.fillStyle="rgba(255,255,255,.22)";ctx.fillRect(18,28,121,1);ctx.fillRect(57,17,35,1);
  ctx.fillStyle="#080d14";ctx.fillRect(13,45,136,2);
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key,canvas);
  return key;
};
})();