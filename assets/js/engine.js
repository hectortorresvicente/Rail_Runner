/* Rail Runner: motor independiente del DOM. */
'use strict';
class RailRun {
  constructor(random = Math.random) { this.random = random; this.reset(); this.mode = 'ready'; }
  reset() {
    this.mode='running'; this.distance=0; this.speed=15; this.coins=0; this.time=0;
    this.lane=0; this.x=0; this.jump=0; this.vy=0; this.slide=0; this.magnet=0;
    this.entities=[]; this.events=[]; this.nextRow=55; this.row=0;
    for(let i=0;i<8;i++) this.entities.push({type:'coin',lane:0,z:13+i*3.1,y:.7});
  }
  get score() { return Math.floor(this.distance*3)+this.coins*25; }
  move(dir) { if(this.mode==='running') this.lane=Math.max(-1,Math.min(1,this.lane+dir)); }
  leap() { if(this.mode==='running' && this.jump<=.015) { this.vy=8.5; this.slide=0; this.events.push({type:'jump'}); } }
  duck() { if(this.mode==='running') { if(this.jump>.02) this.vy=-12; this.slide=.85; } }
  pause() { if(this.mode==='running') this.mode='paused'; else if(this.mode==='paused') this.mode='running'; }
  spawn() {
    const safe=Math.floor(this.random()*3)-1;
    const available=[-1,0,1].filter(l=>l!==safe);
    const count=this.row>3 && this.random()<.48?2:1;
    for(let i=0;i<count;i++) {
      const type=this.row<2?'barrier':this.random()<.42?'train':this.random()<.55?'barrier':'arch';
      this.entities.push({type,lane:available[i],z:this.nextRow,length:type==='train'?9:0,color:this.row%3});
    }
    for(let i=0;i<7;i++) this.entities.push({type:'coin',lane:safe,z:this.nextRow+i*2.4,y:.75});
    if(this.row%7===5) this.entities.push({type:'magnet',lane:safe,z:this.nextRow+4,y:1});
    this.nextRow+=32+this.random()*8; this.row++;
  }
  tick(dt) {
    this.events=[];
    if(this.mode!=='running') return;
    dt=Math.max(0,Math.min(dt,.05)); this.time+=dt;
    this.speed=Math.min(31,15+this.distance*.006);
    const step=this.speed*dt; this.distance+=step; this.nextRow-=step;
    this.x+=(this.lane-this.x)*Math.min(1,dt*17);
    this.slide=Math.max(0,this.slide-dt); this.magnet=Math.max(0,this.magnet-dt);
    if(this.vy!==0 || this.jump>0) {
      this.jump+=this.vy*dt; this.vy-=22*dt;
      if(this.jump<=0) { this.jump=0; this.vy=0; }
    }
    for(const e of this.entities) e.z-=step;
    while(this.nextRow<140) this.spawn();
    for(const e of this.entities) {
      if(e.collected) continue;
      const same=Math.abs(e.lane-this.x)<.38;
      if(e.type==='coin') {
        const reach=this.magnet>0 && e.z<11 && e.z>-.8;
        if((reach || (same && Math.abs(e.z)<1.1 && Math.abs(this.jump+.75-e.y)<1.7))) {
          e.collected=true; this.coins++; this.events.push({type:'coin',lane:e.lane,y:e.y,z:e.z});
        }
      } else if(e.type==='magnet') {
        if(same && Math.abs(e.z)<1.2) { e.collected=true; this.magnet=9; this.events.push({type:'magnet'}); }
      } else if(same && e.z<.85 && e.z+(e.length||0)>-.75) {
        const hit=e.type==='train' || (e.type==='barrier' && this.jump<1.05) || (e.type==='arch' && !(this.slide>0 && this.jump<.15));
        if(hit) { this.mode='over'; this.events.push({type:'crash',cause:e.type}); break; }
      }
    }
    this.entities=this.entities.filter(e=>!e.collected && e.z+(e.length||0)>-8);
  }
}
