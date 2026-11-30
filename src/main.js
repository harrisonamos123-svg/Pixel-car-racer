(function () {
"use strict";
if (!window.Phaser) throw new Error("Phaser is not available when main.js started.");
if (!window.GarageScene || !window.RaceScene || !window.CARS || !window.PARTS) {
  throw new Error("One or more game systems did not load before startup.");
}
var config = {
  type: Phaser.AUTO,
  parent: "game",
  width: 1280,
  height: 720,
  backgroundColor: "#080d18",
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    expandParent: false
  },
  render: { pixelArt: true, antialias: false, roundPixels: true },
  input: { activePointers: 5, smoothFactor: 0 },
  scene: [GarageScene, RaceScene]
};
try {
  window.game = new Phaser.Game(config);
} catch (error) {
  var panel=document.getElementById("game-error");
  var detail=document.getElementById("game-error-detail");
  if(panel&&detail){detail.textContent="Game creation failed: "+(error.message||error);panel.style.display="grid";}
  throw error;
}
})();