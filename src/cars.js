window.CARS=[
{id:"civic",name:"CIVIC TYPE-R",className:"STREET TUNER",hp:320,weight:2700,redline:8500,drive:"FWD",boost:"Turbo",psi:18,gears:[3.27,2.13,1.52,1.15,.92,.74],final:4.11,color:"#e64b42",accent:"#ffcf4a",shape:"hatch",grip:0.91},
{id:"supra",name:"JDM TWIN TURBO",className:"NIGHT RUNNER",hp:600,weight:3300,redline:8000,drive:"AWD",boost:"Twin Turbo",psi:24,gears:[3.13,2.05,1.48,1.16,.92,.74],final:3.13,color:"#e5a52f",accent:"#43d7ed",shape:"coupe",grip:1.02},
{id:"hellcat",name:"V8 MUSCLE",className:"TORQUE MONSTER",hp:760,weight:4200,redline:7000,drive:"RWD",boost:"Supercharger",psi:12,gears:[2.66,1.78,1.30,1, .78,.63],final:3.09,color:"#8c9aa9",accent:"#e94b4b",shape:"muscle",grip:.82,torque:1.45},
{id:"gt3",name:"911 GT3 RS",className:"TRACK WEAPON",hp:518,weight:3150,redline:9000,drive:"RWD",boost:"Naturally Aspirated",psi:0,gears:[3.75,2.38,1.72,1.34,1.11,.96,.84],final:4.19,color:"#f0eee6",accent:"#ff654c",shape:"porsche",grip:1.12,shiftFast:true},
{id:"huracan",name:"HURACÁN PERFORMANTE",className:"ITALIAN EXOTIC",hp:631,weight:3050,redline:8500,drive:"AWD",boost:"Naturally Aspirated",psi:0,gears:[3.08,2.05,1.59,1.24,1.03,.84,.69],final:3.27,color:"#b4e342",accent:"#202a38",shape:"wedge",grip:1.08},
{id:"pagani",name:"V12 HYPERCAR",className:"HAND-BUILT ART",hp:790,weight:2850,redline:8200,drive:"RWD",boost:"Twin Turbo",psi:18,gears:[3.13,2.05,1.48,1.16,.91,.75,.62],final:3.45,color:"#42a9c8",accent:"#e9d5a2",shape:"exotic",grip:1.0},
{id:"bugatti",name:"W16 QUAD TURBO",className:"ULTIMATE GT",hp:1479,weight:4350,redline:7200,drive:"AWD",boost:"Quad Turbo",psi:29,gears:[3.20,2.09,1.43,1.03,.81,.66,.53],final:2.85,color:"#2479b8",accent:"#d6e6f2",shape:"bugatti",grip:1.12},
{id:"jesko",name:"JESKO ABSOLUT",className:"MEGACAR",hp:1600,weight:2950,redline:8500,drive:"RWD",boost:"Twin Turbo",psi:25,gears:[3.00,2.10,1.60,1.28,1.05,.88,.75,.64,.54],final:2.73,color:"#eeeeec",accent:"#db3c42",shape:"megacar",grip:1.04}
];
window.carSprite=(scene,car,key)=>{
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