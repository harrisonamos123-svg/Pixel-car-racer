const roster=[
["miata","MAZDA MIATA NA","D",180,2250,7200,"RWD",5,0,"#e65b45","roadster",.94],
["eg6","HONDA CIVIC EG6","D",220,2380,7800,"FWD",5,0,"#f1eee2","hatch",.92],
["wrx","SUBARU WRX STI","D",310,3300,7600,"AWD",6,18,"#397acb","sedan",1.02],
["golf","VOLKSWAGEN GOLF R","D",300,3250,7000,"AWD",7,18,"#4caa91","hatch",1.03],
["focus","FORD FOCUS RS","D",350,3450,6800,"AWD",6,20,"#397bc9","hatch",1.0],
["s15","NISSAN SILVIA S15","C",350,2750,7500,"RWD",6,14,"#d6dbe1","coupe",.98],
["rx7","MAZDA RX-7 FD","C",420,2800,9000,"RWD",5,16,"#d84c43","exotic",.97],
["evo9","MITSUBISHI EVO IX","C",390,3200,7800,"AWD",6,20,"#d7d9dc","sedan",1.04],
["r34","NISSAN SKYLINE R34 GT-R","C",480,3450,8000,"AWD",6,20,"#4287c6","coupe",1.06],
["m4","BMW M4 COMPETITION","C",503,3800,7200,"RWD",8,18,"#b8c4d0","coupe",1.02],
["grsupra","TOYOTA GR SUPRA","C",500,3390,7000,"RWD",8,18,"#e8a33a","coupe",1.04],
["gt3","PORSCHE 911 GT3 RS","B",518,3150,9000,"RWD",7,0,"#f0eee6","porsche",1.12],
["viper","DODGE VIPER ACR V10","B",645,3400,6500,"RWD",6,0,"#cf303c","muscle",1.08],
["z06","CHEVROLET CORVETTE Z06","B",670,3450,6600,"RWD",8,0,"#e4e7e8","exotic",1.1],
["gt500","FORD SHELBY GT500","B",760,4180,7500,"RWD",7,12,"#3975bc","muscle",.99],
["hellcat","DODGE CHALLENGER SRT HELLCAT","B",717,4450,6200,"RWD",8,11,"#8c9aa9","muscle",.91],
["huracan","LAMBORGHINI HURACÁN PERFORMANTE","B",631,3050,8500,"AWD",7,0,"#b4e342","wedge",1.08],
["488","FERRARI 488 PISTA","A",710,3050,8000,"RWD",7,22,"#d73536","exotic",1.1],
["720s","MCLAREN 720S","A",710,3100,8500,"RWD",7,18,"#ef8736","wedge",1.1],
["huayra","PAGANI HUAYRA ROADSTER V12","A",764,2820,8200,"RWD",7,18,"#42a9c8","exotic",1.08],
["fordgt","FORD GT TWIN-TURBO","A",800,3380,7000,"RWD",7,20,"#2875b8","exotic",1.07],
["918","PORSCHE 918 SPYDER HYBRID","A",887,3690,9150,"AWD",7,0,"#b5c8c0","wedge",1.15],
["chiron","BUGATTI CHIRON W16","X",1479,4350,6700,"AWD",7,29,"#2479b8","bugatti",1.15],
["jesko","KOENIGSEGG JESKO ABSOLUT","X",1600,2950,8500,"RWD",9,25,"#eeeeec","megacar",1.08],
["venom","HENNESSEY VENOM F5","X",1817,2998,8500,"RWD",7,24,"#e9d8a8","megacar",1.05],
["rimac","RIMAC ELECTRIC HYPERCAR","X",1914,4750,18000,"AWD",2,0,"#65b9d4","wedge",1.2],
["promod","PRO-MOD DRAGSTER","X",2500,2450,8500,"RWD",3,35,"#ed493b","dragster",.9]
];
window.CARS=roster.map((r,i)=>({id:r[0],name:r[1],className:"CLASS "+r[2],tier:r[2],hp:r[3],weight:r[4],redline:r[5],drive:r[6],gears:(r[7]===2?[2.20,1]:r[7]===3?[2.10,1.35,1]:r[7]===5?[3.10,2.10,1.55,1.18,.90]:r[7]===6?[3.20,2.15,1.55,1.20,.95,.78]:r[7]===7?[3.10,2.15,1.60,1.25,1.02,.84,.70]:r[7]===8?[3.00,2.10,1.60,1.28,1.05,.88,.75,.64]:[3.00,2.20,1.70,1.35,1.12,.96,.84,.73,.63]).slice(0,r[7]),final:3.4,boost:r[8]?"Turbo":"Naturally Aspirated",psi:r[8],color:r[9],accent:"#f4c15c",shape:r[10],grip:r[11],price:i<5?0:([6500,9000,11000,13000,14500,16500,18500,21000,23500,26000,29000,33000,37000,42000,46000,52000,65000,72000,80000,88000,95000,120000][Math.min(i-5,21)])})); 
window.carSprite=(scene,car,key)=>{\n if(scene.textures.exists(key))return key;
 const c=document.createElement("canvas");c.width=256;c.height=112;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 const px=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const body=x.createLinearGradient(0,34,0,83);body.addColorStop(0,lighten(car.color,35));body.addColorStop(.45,car.color);body.addColorStop(1,darken(car.color,65));
 // pixel silhouette varies by archetype
 let roof=car.shape==="hatch"?35:car.shape==="wedge"?43:car.shape==="muscle"?34:car.shape==="megacar"?38:37;
 px(18,64,220,9,"#111722");px(25,55,205,17,body);
 if(car.shape==="wedge"||car.shape==="exotic"||car.shape==="megacar"){px(54,45,130,18,body);px(72,39,92,8,lighten(car.color,18));px(35,54,22,8,body);px(184,49,35,9,body)}
 else {px(57,roof,112,27,body);px(75,roof-7,78,9,lighten(car.color,20));}
 // windows
 px(68,roof+4,46,17,"#142b43");px(119,roof+4,42,17,"#0c1b2d");px(72,roof+6,37,3,"#66869b");px(123,roof+6,34,3,"#47677e");
 px(112,roof+3,4,20,darken(car.color,45));px(28,65,190,2,lighten(car.color,50));px(83,79,92,2,car.accent);
 // spoiler, splitter, lamps
 if(["coupe","muscle","bugatti","megacar"].includes(car.shape)){px(206,38,5,21,"#222b38");px(195,35,26,4,car.accent);px(190,37,34,3,"#101722")}
 px(20,62,8,5,"#ffefb0");px(226,62,9,5,"#ff334e");px(9,78,240,3,"#0b111b");px(15,83,228,3,"#273142");
 // wheels and multi-spoke detail
 for(const wx of [62,190]){px(wx-18,72,36,26,"#080b10");x.fillStyle="#182332";x.fillRect(wx-14,75,28,20);x.fillStyle="#8595a3";x.fillRect(wx-10,77,20,16);x.fillStyle="#263747";x.fillRect(wx-6,80,12,10);px(wx-2,82,4,6,"#d8e1e8");for(let a=0;a<8;a++){let ang=a*Math.PI/4;x.strokeStyle="#c1ccd4";x.lineWidth=2;x.beginPath();x.moveTo(wx,85);x.lineTo(wx+Math.cos(ang)*10,85+Math.sin(ang)*7);x.stroke()}px(wx+10,78,3,8,"#e95a48")}
 // body seams and reflections
 px(31,72,178,1,"#ffffff55");px(146,55,2,14,darken(car.color,55));px(43,57,2,11,lighten(car.color,45));px(100,48,30,2,"#ffffff66");
 // exhaust
 px(8,79,11,4,"#8e9aa6");px(4,79,5,4,"#d4e2ea");
 scene.textures.addCanvas(key,c);return key;
};
function lighten(hex,n){return shade(hex,n)}function darken(hex,n){return shade(hex,-n)}function shade(hex,n){let h=hex.replace("#","");let r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return "#"+[r,g,b].map(v=>Math.max(0,Math.min(255,v+n)).toString(16).padStart(2,"0")).join("")}