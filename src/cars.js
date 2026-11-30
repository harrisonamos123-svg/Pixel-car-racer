(function(){
"use strict";
const rows=[
["miata","MAZDA MIATA NA","ASIA",180,2250,7200,"RWD","#df654b","roadster"],
["civic","HONDA CIVIC EG6","ASIA",220,2380,7800,"FWD","#e8e8e4","hatch"],
["s15","NISSAN SILVIA S15","ASIA",250,2860,7600,"RWD","#48a9c4","coupe"],
["rx7","MAZDA RX-7 FD","ASIA",255,2780,9000,"RWD","#d94d42","rotary"],
["evo","MITSUBISHI EVO IX","ASIA",286,3260,7600,"AWD","#6689ba","sedan"],
["sti","SUBARU WRX STI","ASIA",305,3350,7600,"AWD","#3978a8","sedan"],
["r34","NISSAN SKYLINE R34","ASIA",330,3430,7800,"AWD","#3998bb","coupe"],
["supra","TOYOTA GR SUPRA","ASIA",382,3400,7600,"RWD","#d9a13b","coupe"],
["r35","NISSAN GT-R NISMO","ASIA",600,3850,7200,"AWD","#c4c8cc","coupe"],
["golf","VOLKSWAGEN GOLF R","EUROPE",315,3350,7000,"AWD","#6285a8","hatch"],
["m4","BMW M4 COMPETITION","EUROPE",503,3700,7200,"RWD","#5d99c5","coupe"],
["gt3","PORSCHE 911 GT3 RS","EUROPE",518,3150,9000,"RWD","#d94e3e","gt3"],
["huracan","LAMBORGHINI HURACAN","EUROPE",630,3400,8500,"AWD","#d5bd48","wedge"],
["488","FERRARI 488 PISTA","EUROPE",710,3050,8000,"RWD","#d3483c","wedge"],
["720s","MCLAREN 720S","EUROPE",710,3150,8500,"RWD","#d68b43","wedge"],
["huayra","PAGANI HUAYRA","EUROPE",730,3200,8200,"RWD","#9aabb8","exotic"],
["918","PORSCHE 918 SPYDER","EUROPE",887,3700,9000,"AWD","#6b9b87","exotic"],
["chiron","BUGATTI CHIRON","EUROPE",1479,4400,7000,"AWD","#4e81a5","hyper"],
["jesko","KOENIGSEGG JESKO","EUROPE",1280,3100,8500,"RWD","#e3e4e6","hyper"],
["rimac","ELECTRIC HYPERCAR","EUROPE",1900,4300,18000,"AWD","#64b8c2","hyper"],
["focus","FORD FOCUS RS","NORTH AMERICA",350,3300,7000,"AWD","#418ac2","hatch"],
["z06","CHEVROLET CORVETTE Z06","NORTH AMERICA",670,3400,7000,"RWD","#d5d5d2","coupe"],
["viper","DODGE VIPER ACR","NORTH AMERICA",645,3400,6500,"RWD","#bb3939","coupe"],
["gt500","MUSTANG SHELBY GT500","NORTH AMERICA",760,4100,7500,"RWD","#4776a7","muscle"],
["hellcat","DODGE CHALLENGER HELLCAT","NORTH AMERICA",717,4300,6500,"RWD","#a64d4c","muscle"],
["fordgt","FORD GT TWIN TURBO","NORTH AMERICA",660,3200,7500,"RWD","#5c9bb5","exotic"],
["venom","HENNESSEY VENOM F5","NORTH AMERICA",1817,3000,8500,"RWD","#d8d9d5","hyper"],
["promod","PRO-MOD DRAGSTER","NORTH AMERICA",2500,2300,9000,"RWD","#c74d38","drag"]
];
window.CARS=rows.map((r,i)=>({id:r[0],name:r[1],continent:r[2],hp:r[3],weight:r[4],redline:r[5],drive:r[6],color:r[7],shape:r[8],price:i<3?0:Math.round(r[3]*42)}));
window.drawPixelCar=function(ctx,car,scale){
const W=160,H=56;ctx.clearRect(0,0,W,H);ctx.save();ctx.scale(scale||1,scale||1);
const col=car.color||"#399bb5";
function poly(points,fill){ctx.fillStyle=fill;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
// Ground shadow and low chassis silhouette
rect(15,43,132,4,"#080b10");poly([[8,38],[14,30],[33,27],[48,14],[91,12],[112,21],[137,25],[151,31],[156,38],[151,43],[13,43]],"#111923");
poly([[10,35],[17,29],[39,27],[52,16],[90,15],[109,23],[136,27],[151,32],[154,38],[147,41],[13,41]],col);
poly([[48,17],[55,11],[89,11],[108,23],[100,25],[42,25]],"#172a3b");
poly([[56,14],[61,12],[75,12],[73,23],[47,24]],"#8cc8d7");poly([[78,12],[88,13],[103,23],[77,23]],"#4f91a7");
rect(59,13,2,10,"#c8edf0");rect(76,12,2,12,"#172d40");rect(90,15,3,3,"#b6e5ed");
poly([[11,34],[22,31],[34,31],[31,34],[12,37]],"#f0a15a");
poly([[110,25],[136,28],[151,33],[152,36],[112,34]],"#203044");
rect(15,37,130,3,"#d5dce0");rect(17,40,125,2,"#667b8c");
rect(7,33,5,4,"#f8e8bd");rect(151,33,4,5,"#ff5b46");rect(148,36,6,2,"#a71920");
rect(34,29,14,2,"#26313c");rect(35,31,12,1,"#8fadb7");rect(116,29,14,2,"#1a2734");
if(car.shape==="wedge"||car.shape==="hyper"||car.shape==="exotic"){poly([[42,28],[54,16],[95,15],[110,25],[100,27],[48,28]],"#172635");}
if(car.shape==="gt3"||car.shape==="hyper"||car.shape==="drag"){rect(121,20,4,2,"#151d28");rect(125,18,3,7,"#161e28");rect(119,17,17,2,"#202a35");}
if(car.shape==="drag"){rect(136,20,4,20,"#202a35");rect(143,20,2,22,"#202a35");}
rect(52,25,51,1,"#e4edf0");rect(71,25,1,12,"#263846");rect(102,26,1,10,"#273847");
rect(13,38,140,1,"#090f17");
// wheel arches, tires and alloy detail
[38,125].forEach((x)=>{ctx.fillStyle="#07090d";ctx.beginPath();ctx.arc(x,39,12,0,Math.PI*2);ctx.fill();ctx.fillStyle="#242a31";ctx.beginPath();ctx.arc(x,39,9,0,Math.PI*2);ctx.fill();ctx.fillStyle="#aebac2";ctx.beginPath();ctx.arc(x,39,6.3,0,Math.PI*2);ctx.fill();ctx.fillStyle="#46535e";ctx.beginPath();ctx.arc(x,39,4.2,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#e0e4e5";ctx.lineWidth=1;for(let k=0;k<6;k++){let a=k*Math.PI/3;ctx.beginPath();ctx.moveTo(x+Math.cos(a)*1.5,39+Math.sin(a)*1.5);ctx.lineTo(x+Math.cos(a)*5.7,39+Math.sin(a)*5.7);ctx.stroke()}ctx.fillStyle="#d1a84c";ctx.beginPath();ctx.arc(x,39,1.5,0,7);ctx.fill();});
rect(4,39,10,2,"#d4d8d9");rect(147,40,8,2,"#101820");
ctx.restore();
};})();