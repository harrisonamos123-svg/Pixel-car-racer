(function(){
"use strict";
const files={
 "art-track":"assets/backgrounds/drag-strip.png",
 "art-garage":"assets/backgrounds/garage-bay.png",
 "art-dashboard":"assets/backgrounds/dashboard-shell.png",
 "art-car-asia":"assets/cars/asia-turquoise-coupe.png",
 "art-car-europe":"assets/cars/europe-silver-coupe.png",
 "art-car-na":"assets/cars/north-america-muscle.png",
 "art-wheel":"assets/wheels/multi-spoke-alloy.png",
 "art-leds":"assets/effects/shift-leds.png",
 "art-tree":"assets/effects/christmas-tree.png",
 "art-needle":"assets/effects/gauge-needle.png",
 "art-flame":"assets/effects/exhaust-flame.png"
};
function preload(scene){
 Object.entries(files).forEach(([key,url])=>{if(!scene.textures.exists(key))scene.load.image(key,url)});
}
function carKey(continent){
 return continent==="EUROPE"?"art-car-europe":continent==="NORTH AMERICA"?"art-car-na":"art-car-asia";
}
window.ArtAssets={files,preload,carKey};
})();