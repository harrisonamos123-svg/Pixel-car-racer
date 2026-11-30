(function(){
"use strict";
if(!window.Phaser)throw new Error("Phaser CDN did not load.");
const config={type:Phaser.AUTO,parent:"game",backgroundColor:"#080d18",pixelArt:true,antialias:false,roundPixels:true,scale:{mode:Phaser.Scale.RESIZE,width:960,height:540,autoCenter:Phaser.Scale.CENTER_BOTH},input:{activePointers:5},render:{pixelArt:true,antialias:false,roundPixels:true},fps:{target:60,forceSetTimeOut:false},scene:[GarageScene,RaceScene]};
window.game=new Phaser.Game(config);
window.game.events.once("ready",()=>{const b=document.getElementById("boot");if(b)b.remove();});
})();