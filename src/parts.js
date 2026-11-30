(function () {
"use strict";
function part(id,name,category,slot,cost,mods,desc) {
  return {id:id,name:name,category:category,slot:slot,cost:cost,mods:mods,desc:desc};
}
window.PARTS = [
part("stock","Factory Engine","ENGINE","engine",0,{},"Factory long block"),
part("2jz","2JZ-GTE Twin-Turbo","ENGINE","engine",8500,{hp:115,psi:8,weight:65,redline:300},"Iron-block inline-six"),
part("rb26","RB26DETT","ENGINE","engine",9200,{hp:95,psi:7,weight:20,redline:500},"High-rev Japanese legend"),
part("lsx","LSX V8","ENGINE","engine",7800,{hp:145,weight:35,redline:-500},"Big-cube V8 torque"),
part("coyote","Coyote 5.0 V8","ENGINE","engine",9000,{hp:105,redline:500},"High-rev DOHC V8"),
part("f136","F136 Flat-Plane V8","ENGINE","engine",14500,{hp:120,redline:700,weight:-15},"Exotic high-rpm V8"),
part("rotary","4-Rotor Racing Rotary","ENGINE","engine",18000,{hp:190,redline:1800,weight:-80},"Four-rotor 9,500+ RPM scream"),
part("w16","W16 Quad-Turbo","ENGINE","engine",42000,{hp:430,psi:18,weight:220},"Four-bank hypercar power"),
part("na","Stock Naturally Aspirated","FORCED INDUCTION","induction",0,{},"Factory intake / exhaust pressure"),
part("single","Street Single Turbo","FORCED INDUCTION","induction",3800,{hp:65,psi:8},"Responsive street boost"),
part("twinscroll","Twin-Scroll Turbo","FORCED INDUCTION","induction",5200,{hp:85,psi:10,shift:.02},"Broad, early torque"),
part("twin","Twin-Turbo Kit","FORCED INDUCTION","induction",7800,{hp:130,psi:14},"Twin compressor setup"),
part("roots","Roots Supercharger","FORCED INDUCTION","induction",6200,{hp:105,psi:10,weight:24},"Instant low-rpm boost"),
part("centrifugal","Centrifugal Supercharger","FORCED INDUCTION","induction",6800,{hp:115,psi:12},"Progressive top-end power"),
part("billet","Billet Drag Twin-Turbos","FORCED INDUCTION","induction",15500,{hp:230,psi:22,shift:.04},"High-flow units with sharp BOV chirp"),
part("intake","Cold Air Intake","BOLT-ONS","intake",900,{hp:12},"Shielded cold-air feed"),
part("intercooler","Front-Mount Intercooler","BOLT-ONS","intercooler",1600,{hp:20,psi:1},"Visible front-mount core"),
part("exhaust","Titanium Exhaust","BOLT-ONS","exhaust",1400,{hp:18,redline:150,weight:-12},"Lightweight free-flow exhaust"),
part("hoodpipes","Hood-Exit Drag Pipes","BOLT-ONS","exhaust",2200,{hp:28,weight:-12},"Large overrun flames"),
part("nos50","50-Shot Nitrous","NITROUS","nos",1800,{nos:50},"Short 50 HP nitrous burst"),
part("nos100","100-Shot Nitrous","NITROUS","nos",3200,{nos:100},"Street / strip 100 HP shot"),
part("nos200","200-Shot Nitrous","NITROUS","nos",5600,{nos:200},"Competition 200 HP shot"),
part("nos300","300-Shot Purge Kit","NITROUS","nos",9000,{nos:300,purge:1},"Maximum shot and blue purge flame"),
part("street","Street Tires","TIRES & GRIP","tires",500,{grip:.04},"Daily road compound"),
part("semi","Semi-Slicks","TIRES & GRIP","tires",1500,{grip:.12},"Track-day traction"),
part("radial","Drag Radials","TIRES & GRIP","tires",2600,{grip:.20},"Drag launch grip"),
part("slick","Wrinkle-Wall Drag Slicks","TIRES & GRIP","tires",4200,{grip:.32,weight:8},"Maximum launch bite"),
part("clutch1","Stage 1 Racing Clutch","DRIVETRAIN","clutch",1100,{shift:.05},"Firmer engagement"),
part("clutch2","Stage 2 Racing Clutch","DRIVETRAIN","clutch",2200,{shift:.10},"Multi-plate clutch"),
part("clutch3","Stage 3 Racing Clutch","DRIVETRAIN","clutch",3900,{shift:.17},"Race clutch pack"),
part("dogbox","Sequential Dogbox","DRIVETRAIN","transmission",6500,{shift:.25},"Rapid sequential shifts"),
part("coil","Coilovers / Air Suspension","DRIVETRAIN","suspension",1800,{weight:-15,rideHeight:-1},"Lower stance and adjustable damping"),
part("carbon","Carbon-Fiber Weight Reduction","DRIVETRAIN","weight",5200,{weight:-130},"Lightweight panels and cabin"),
part("wing","GT Rear Wing","AERO & STYLE","wing",950,{wing:1},"Adjustable rear aero"),
part("splitter","Front Splitter","AERO & STYLE","splitter",650,{splitter:1},"Track front aero"),
part("rims6","TE37 6-Spoke Alloys","AERO & STYLE","rims",700,{rim:"six"},"Forged six-spoke wheels"),
part("bbs","BBS Mesh Alloys","AERO & STYLE","rims",850,{rim:"mesh"},"Classic cross-spoke mesh"),
part("beadlock","Deep-Dish Drag Beadlocks","AERO & STYLE","rims",1100,{rim:"drag"},"Wide drag wheel setup")
];
})();