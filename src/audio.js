window.RaceAudio = class RaceAudio {
  constructor() {
    this.ctx=null;this.master=null;this.engineOsc=null;this.subOsc=null;
    this.filter=null;this.engineGain=null;this.subGain=null;this.enabled=false;
    this.lastScreech=0;this.lastBov=0;this.engineFamily="inline";this.muted=false;
  }
  start() {
    if (this.enabled) { if (this.ctx && this.ctx.state==="suspended") this.ctx.resume(); return; }
    var AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      this.ctx=new AudioContextClass();
      this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:.62;this.master.connect(this.ctx.destination);
      this.filter=this.ctx.createBiquadFilter();this.filter.type="lowpass";this.filter.frequency.value=480;this.filter.Q.value=1.4;
      this.engineGain=this.ctx.createGain();this.engineGain.gain.value=.0001;
      this.engineOsc=this.ctx.createOscillator();this.engineOsc.type="sawtooth";
      this.engineOsc.connect(this.filter);this.filter.connect(this.engineGain);this.engineGain.connect(this.master);
      this.subOsc=this.ctx.createOscillator();this.subOsc.type="triangle";
      this.subGain=this.ctx.createGain();this.subGain.gain.value=.0001;
      this.subOsc.connect(this.subGain);this.subGain.connect(this.master);
      this.engineOsc.start();this.subOsc.start();this.enabled=true;
      this.ctx.resume();
    } catch (e) { this.enabled=false; }
  }
  setMuted(muted) {this.muted=!!muted;if(this.master&&this.ctx)this.master.gain.setTargetAtTime(this.muted?0:.62,this.ctx.currentTime,.03);}
  setEngineFamily(shape) {
    this.engineFamily=shape==="rotary"?"rotary":(["muscle","viper","dragster"].includes(shape)?"v8":(["wedge","porsche","huayra","bugatti","jesko","exotic","ev"].includes(shape)?"exotic":"inline"));
    if(this.engineOsc)this.engineOsc.type=this.engineFamily==="v8"?"triangle":this.engineFamily==="rotary"?"square":"sawtooth";
    if(this.subOsc)this.subOsc.type=this.engineFamily==="v8"?"sine":"triangle";
  }
  update(rpm,load,boost) {
    if (!this.enabled || !this.ctx) return;
    var t=this.ctx.currentTime,ratio=Math.max(0,Math.min(1,(rpm-900)/10500));
    var base=this.engineFamily==="v8"?18:this.engineFamily==="rotary"?42:this.engineFamily==="exotic"?34:28;
    var mult=this.engineFamily==="v8"?1.22:this.engineFamily==="rotary"?2.35:this.engineFamily==="exotic"?1.95:1.75;
    this.engineOsc.frequency.setTargetAtTime(base+rpm/60*mult,t,.035);
    this.subOsc.frequency.setTargetAtTime((this.engineFamily==="v8"?24:38)+rpm/60*(this.engineFamily==="rotary"?1.15:.85),t,.06);
    this.filter.frequency.setTargetAtTime((this.engineFamily==="v8"?190:260)+rpm*.19+(boost||0)*13,t,.05);
    this.engineGain.gain.setTargetAtTime(.025+ratio*.085+(load||0)*.035,t,.07);
    this.subGain.gain.setTargetAtTime((this.engineFamily==="v8"?.025:.008)+ratio*.025,t,.08);
  }
  oneShot(type,start,end,duration,volume,wave) {
    if (!this.enabled || !this.ctx) return;
    var t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=wave||"square";o.frequency.setValueAtTime(start,t);
    if (end>0) o.frequency.exponentialRampToValueAtTime(end,t+duration);
    g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g).connect(this.master);o.start(t);o.stop(t+duration+.01);
  }
  pop() { this.oneShot("pop",190,48,.16,.075,"square");this.oneShot("pop",90,35,.11,.035,"sawtooth"); }
  chirp() { this.oneShot("bov",1350,430,.2,.055,"sine"); }
  bov(intensity) {
    var now=Date.now();if(now-this.lastBov<260)return;this.lastBov=now;
    var level=Math.max(.5,Math.min(2,Number(intensity)||1));
    this.oneShot("bov",1850,360,.22,.07*level,"triangle");
    this.oneShot("flutter",520,180,.13,.025*level,"square");
  }
  backfire(big) {
    this.oneShot("flame",big?260:180,40,big?.24:.13,big?.09:.045,"sawtooth");
  }
  screech() {
    var now=Date.now();if(now-this.lastScreech<650)return;this.lastScreech=now;
    this.oneShot("tire",1250,380,.28,.026,"sawtooth");
  }
  stop() {
    if (this.enabled && this.ctx && this.engineGain) this.engineGain.gain.setTargetAtTime(.0001,this.ctx.currentTime,.08);
    if (this.subGain && this.ctx) this.subGain.gain.setTargetAtTime(.0001,this.ctx.currentTime,.08);
  }
};