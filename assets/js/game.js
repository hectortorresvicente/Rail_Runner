/* Rail Runner: dibujo, interfaz, controles, audio y récord local. */
'use strict';
(() => {
  const root=document.getElementById('rr-game');
  if(!root) return;
  const $=id=>root.querySelector('#rr-'+id);
  const canvas=$('canvas'), ctx=canvas.getContext('2d');
  if(!ctx){$('description').textContent='Este navegador no permite dibujar el juego. Prueba con un navegador actualizado.';return;}
  const game=new RailRun();
  const ui={score:$('score'),coins:$('coins'),distance:$('distance'),best:$('best'),overlay:$('overlay'),tag:$('tag'),title:$('title'),description:$('description'),play:$('play'),pause:$('pause'),sound:$('sound'),results:$('results'),hint:$('hint'),live:$('live'),magnet:$('magnet'),toast:$('toast'),pace:$('pace')};
  let W=736,H=550,unit=55,best=0,last=0,displayTime=0,ambientDistance=0,active=false,soundOn=false,audio=null,previousMode='ready',toastUntil=0,milestone=0,fx=[],shake=0;
  try { best=Math.max(0,Number(localStorage.getItem('rail-runner-best-v1'))||0); } catch{}
  ui.best.textContent=String(best);
  const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const resize=()=>{
    const r=canvas.getBoundingClientRect(); W=Math.max(1,r.width);H=Math.max(1,r.height);unit=Math.min(W*.125,H*.105);
    const dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  if(typeof ResizeObserver==='function') new ResizeObserver(resize).observe(canvas); else window.addEventListener('resize',resize);
  resize();
  function tone(freq,duration=.08,type='sine',volume=.06) {
    if(!soundOn) return;
    try {
      if(!audio) { const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC(); }
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      const osc=audio.createOscillator(),gain=audio.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,audio.currentTime);
      gain.gain.setValueAtTime(volume,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
      osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration);
    }catch{}
  }
  function notice(text) { ui.toast.textContent=text;ui.toast.hidden=false;toastUntil=displayTime+2.2;ui.live.textContent=text; }
  function start() {
    active=true;game.reset();fx=[];shake=0;milestone=0;toastUntil=0;ui.toast.hidden=true;previousMode='';sync();
    ui.live.textContent='Carrera iniciada. Cambia de vía, salta barreras y desliza bajo los arcos.';tone(440,.13,'triangle');
  }
  function action(kind) {
    active=true;
    if(game.mode!=='running') return;
    if(kind==='left') game.move(-1);
    if(kind==='right') game.move(1);
    if(kind==='jump') {game.leap();tone(330,.12,'triangle',.04);}
    if(kind==='duck') {game.duck();tone(180,.1,'triangle',.035);}
  }
  function sync() {
    const mode=game.mode;
    ui.score.textContent=game.score.toLocaleString('es-ES');ui.coins.textContent=String(game.coins);
    ui.distance.textContent=Math.floor(game.distance)+' m';
    ui.magnet.hidden=game.magnet<=0;
    if(game.magnet>0) ui.magnet.querySelector('b').textContent=Math.ceil(game.magnet)+' s';
    ui.pause.disabled=mode==='ready'||mode==='over';
    ui.pause.textContent=mode==='paused'?'Seguir':'Pausa';
    ui.pause.setAttribute('aria-label',mode==='paused'?'Reanudar la carrera':'Pausar la carrera');
    ui.pace.textContent=mode==='running'?(game.speed>24?'A TODA VELOCIDAD':game.speed>19?'SUBIENDO EL RITMO':'BUEN COMIENZO'):'PUERTO CENTRAL';
    if(mode===previousMode) return;
    previousMode=mode;ui.overlay.hidden=mode==='running';ui.results.hidden=mode!=='over';
    if(mode==='paused') {
      ui.tag.textContent='UN RESPIRO ENTRE VÍAS';ui.title.textContent='Pausa';ui.description.textContent='Tu carrera te espera. Continúa cuando quieras.';
      ui.play.textContent='Continuar';ui.hint.textContent='P o Esc para continuar';ui.live.textContent='Juego en pausa.';
    } else if(mode==='over') {
      const record=game.score>best;
      if(record){best=game.score;ui.best.textContent=String(best);try{localStorage.setItem('rail-runner-best-v1',String(best));}catch{}}
      ui.tag.textContent=record?'NUEVO RÉCORD PERSONAL':'CADA CARRERA CUENTA';
      ui.title.textContent=record?'¡Te has superado!':'¡Casi lo tenías!';
      const cause=game.events.find(e=>e.type==='crash')?.cause;
      ui.description.textContent=cause==='train'?'Cambia de vía para esquivar los trenes.':cause==='arch'?'Desliza para pasar por debajo del arco.':'Salta las barreras o cambia de vía.';
      ui.results.innerHTML='<div><strong>'+game.score.toLocaleString('es-ES')+'</strong><span>puntos</span></div><div><strong>'+game.coins+'</strong><span>monedas</span></div><div><strong>'+Math.floor(game.distance)+'</strong><span>metros</span></div>';
      ui.play.textContent='Otra carrera';ui.hint.textContent='Espacio para volver a jugar';
      ui.live.textContent='Carrera terminada. '+game.score+' puntos, '+game.coins+' monedas y '+Math.floor(game.distance)+' metros.';
      shake=reduce?0:.35;tone(95,.35,'sawtooth',.045);
    }
  }
  ui.play.addEventListener('click',()=>{active=true;if(game.mode==='paused'){game.pause();sync();}else start();});
  ui.pause.addEventListener('click',()=>{active=true;game.pause();sync();});
  ui.sound.addEventListener('click',()=>{active=true;soundOn=!soundOn;ui.sound.textContent='Sonido: '+(soundOn?'sí':'no');ui.sound.setAttribute('aria-pressed',String(soundOn));if(soundOn)tone(650,.1);});
  root.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('pointerdown',e=>{e.preventDefault();action(button.dataset.action);}));
  document.addEventListener('pointerdown',e=>{active=root.contains(e.target);},{capture:true});
  window.addEventListener('keydown',e=>{
    if(!active||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',ArrowDown:'duck',KeyS:'duck'};
    if(map[e.code]&&game.mode==='running'){e.preventDefault();if(!e.repeat)action(map[e.code]);}
    else if((e.code==='KeyP'||e.code==='Escape')&&!e.repeat){e.preventDefault();game.pause();sync();}
    else if(e.code==='Space'&&e.target.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();if(game.mode==='running')action('jump');else if(game.mode==='paused'){game.pause();sync();}else start();}
  });
  const stage=root.querySelector('.rr-stage');let pointer=null;
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;active=true;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture?.(e.pointerId);});
  stage.addEventListener('pointerup',e=>{
    if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
    action(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy<0?'jump':'duck'));
  });
  stage.addEventListener('pointercancel',()=>pointer=null);
  const autoPause=()=>{if(game.mode==='running'){game.pause();sync();}};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});window.addEventListener('blur',autoPause);
  function P(x,y,z) { const s=unit*11/(Math.max(-8,z)+11);return{x:W*.5+x*s,y:H*.28+(H*.81-H*.28)*11/(Math.max(-8,z)+11)-y*s,s}; }
  function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();}
  function wp(points,color){poly(points.map(p=>P(p[0],p[1],p[2])),color);}
  function rect(x,y,w,h,color,r=0){ctx.fillStyle=color;if(r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}else ctx.fillRect(x,y,w,h);}
  function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);ctx.fill();}
  function line(a,b,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  function box(x,z,w,h,d,front,side,top,y=0) {
    const l=x-w/2,r=x+w/2,back=z+d;
    wp([[l,y+h,z],[r,y+h,z],[r,y+h,back],[l,y+h,back]],top);
    if(x<0)wp([[r,y,z],[r,y,back],[r,y+h,back],[r,y+h,z]],side);
    else wp([[l,y,z],[l,y,back],[l,y+h,back],[l,y+h,z]],side);
    wp([[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z]],front);
  }
  function city(d) {
    const sky=ctx.createLinearGradient(0,0,0,H*.68);sky.addColorStop(0,'#a8ddd9');sky.addColorStop(.55,'#e1ead5');sky.addColorStop(1,'#ffb77f');rect(0,0,W,H,sky);
    ellipse(W*.68,H*.22,H*.083,H*.083,'#fff2b0');
    ellipse(W*.68,H*.22,H*.115,H*.115,'#fff2b022');
    const horizon=H*.30;
    for(let i=0;i<26;i++){
      const bw=W*.029+(i%3)*W*.008,x=i*W/25-bw*.4,hh=H*(.035+(Math.sin(i*12.3)*.5+.5)*.11);
      rect(x,horizon-hh,bw,hh+H*.09,i%2?'#96b8ad':'#abc6b6');
      if(i%5===0){rect(x+bw*.36,horizon-hh-9,bw*.28,9,'#96b8ad');}
    }
    const sea=ctx.createLinearGradient(0,horizon,0,H*.55);sea.addColorStop(0,'#7dc1b8');sea.addColorStop(1,'#b3c9b0');rect(0,horizon,W,H*.28,sea);
    wp([[-90,0,-5],[-90,0,170],[90,0,170],[90,0,-5]],'#b9aa89');
    wp([[-3.65,0,-5],[-3.65,0,170],[3.65,0,170],[3.65,0,-5]],'#6b7872');
    wp([[-3.25,.01,-5],[-3.25,.01,170],[3.25,.01,170],[3.25,.01,-5]],'#79867a');
    for(let z=150;z>-6;z-=2.7){
      const zz=z-(d%2.7);
      for(const lane of [-1,0,1]) {
        const x=lane*2.2;
        wp([[x-.85,.015,zz],[x+.85,.015,zz],[x+.85,.015,zz+.23],[x-.85,.015,zz+.23]],'#53635c');
      }
    }
    for(const lane of [-1,0,1])for(const offset of [-.61,.61]){
      const x=lane*2.2+offset;
      wp([[x-.055,.035,-5],[x-.055,.035,170],[x+.055,.035,170],[x+.055,.035,-5]],'#d4dfca');
      line(P(x-.04,.04,-4),P(x-.04,.04,150),'#edf5dd',1);
    }
    for(const side of [-1,1]){
      wp([[side*3.65,0,-5],[side*3.65,0,160],[side*4,.12,160],[side*4,.12,-5]],'#d9c49b');
    }
    for(let i=14;i>=0;i--){
      const z=7+i*13-(d%13);
      for(const side of [-1,1]){
        const index=i+Math.floor(d/13),color=['#e7ba8a','#df9376','#f3d9a0','#88aaa1'][((index%4)+4)%4];
        const bx=side*(5.2+(index%3)*.38),bh=3+(index%4)*.9;
        box(bx,z,2.4,bh,7,color,side<0?'#b87965':'#cfa279','#f6dfb1');
        const edge=bx-side*1.21;
        for(let iz=0;iz<3;iz++)for(let iy=0;iy<Math.floor(bh/1.1);iy++) {
          const zz=z+1+iz*1.8,yy=.7+iy*1.1;
          wp([[edge,yy,zz],[edge,yy+.58,zz],[edge,yy+.58,zz+.8],[edge,yy,zz+.8]],'#3b7373');
          wp([[edge,yy,zz],[edge,yy+.1,zz],[edge,yy+.1,zz+.8],[edge,yy,zz+.8]],'#fff0bd');
        }
        if(index%2===0) {
          const tx=side*4.4,t=P(tx,2.2,z+8),b=P(tx,0,z+8);
          line(b,t,'#6f7558',Math.max(1,b.s*.12));
          ellipse(t.x,t.y,b.s*.68,b.s*.85,index%4===0?'#477d65':'#5f9474');
          ellipse(t.x+b.s*.3,t.y-b.s*.24,b.s*.47,b.s*.61,'#7ca37b');
        }
      }
    }
    for(let i=5;i>=0;i--){
      const z=18+i*28-(d%28);const x=-3.9;
      line(P(x,0,z),P(x,4.7,z),'#506c65',Math.max(1,P(x,0,z).s*.07));
      line(P(x,4.7,z),P(x+.75,4.7,z),'#506c65',Math.max(1,P(x,0,z).s*.065));
      const light=P(x+.75,4.6,z);ellipse(light.x,light.y,light.s*.18,light.s*.07,'#fff1c2');
    }
    const fog=ctx.createLinearGradient(0,H*.27,0,H*.46);fog.addColorStop(0,'#e5e9d8bb');fog.addColorStop(1,'#e5e9d800');rect(0,H*.27,W,H*.19,fog);
  }
  function train(e) {
    const x=e.lane*2.2,z=e.z,w=1.84,h=2.65,d=e.length||9;
    const palettes=[['#197e83','#11606a','#91c9bc'],['#dc7553','#a85543','#f2be8b'],['#e3b94f','#a18648','#f6dfa0']];
    const c=palettes[e.color||0];
    const shadow=P(x,0,z+2);ellipse(shadow.x,shadow.y,shadow.s*1.15,shadow.s*.25,'#253d3850');
    box(x,z,w,h,d,c[0],c[1],c[2]);
    for(let i=0;i<5;i++) {
      const zz=z+.8+i*1.58,edge=x+(x<0?w/2:-w/2);
      wp([[edge,1.36,zz],[edge,2.23,zz],[edge,2.23,zz+1.05],[edge,1.36,zz+1.05]],'#17454e');
      wp([[edge,1.97,zz],[edge,2.23,zz],[edge,2.23,zz+1.05],[edge,1.97,zz+1.05]],'#81bab4');
    }
    wp([[x-.78,1.45,z-.005],[x+.78,1.45,z-.005],[x+.67,2.26,z-.005],[x-.67,2.26,z-.005]],'#173f49');
    wp([[x-.59,1.89,z-.01],[x+.64,2.19,z-.01],[x+.64,2.23,z-.01],[x-.63,2.23,z-.01]],'#72b7b388');
    wp([[x-.9,.53,z-.02],[x+.9,.53,z-.02],[x+.9,.87,z-.02],[x-.9,.87,z-.02]],'#ffdd79');
    box(x,z-.03,1.45,.2,.04,'#264e51','#264e51','#264e51',.1);
    for(const side of [-1,1]){const p=P(x+side*.59,1.05,z-.035);ellipse(p.x,p.y,p.s*.105,p.s*.105,'#fff1c2');}
    const p=P(x,2.43,z-.04);
    if(p.s>8){ctx.fillStyle='#153f46';ctx.font='700 '+Math.max(7,p.s*.16)+'px system-ui';ctx.textAlign='center';ctx.fillText('PUERTO',p.x,p.y+p.s*.06);}
  }
  function obstacle(e) {
    const x=e.lane*2.2,z=e.z;
    if(e.type==='train'){train(e);return;}
    if(e.type==='barrier'){
      for(const side of [-1,1])box(x+side*.68,z,.14,.95,.26,'#d7c7a6','#a68f72','#f5e1b5');
      box(x,z-.08,1.82,.48,.24,'#ed794e','#b3513c','#ffc180',.55);
      for(let i=0;i<4;i++){const xx=x-.87+i*.48;wp([[xx,.56,z-.085],[xx+.25,.56,z-.085],[xx+.48,1.03,z-.085],[xx+.23,1.03,z-.085]],'#fff0c9');}
    }else if(e.type==='arch'){
      for(const side of [-1,1])box(x+side*.86,z,.16,2.3,.24,'#e0b546','#a98636','#f6d582');
      box(x,z-.04,1.95,.68,.3,'#e9b64e','#ad8033','#ffe3a3',1.45);
      for(let i=0;i<5;i++){const xx=x-.9+i*.4;wp([[xx,1.46,z-.045],[xx+.17,1.46,z-.045],[xx+.38,2.12,z-.045],[xx+.21,2.12,z-.045]],'#805b37');}
    }
  }
  function coin(e,t) {
    const p=P(e.lane*2.2,e.y||.75,e.z),r=p.s*.25;
    if(r<.45)return;
    const flip=.38+Math.abs(Math.cos(t*3.6+e.z*.09))*.62;
    ellipse(p.x,p.y,r*flip*1.3,r*1.3,'#ffe47a20');
    ellipse(p.x+1,p.y+1,r*flip,r,'#b77c19');
    ellipse(p.x,p.y,r*flip,r,'#ffdb59');
    ctx.strokeStyle='#edb632';ctx.lineWidth=Math.max(.6,r*.14);ctx.beginPath();ctx.ellipse(p.x,p.y,Math.max(.1,r*flip*.7),r*.73,0,0,Math.PI*2);ctx.stroke();
    if(r>4&&flip>.65){line({x:p.x,y:p.y-r*.45},{x:p.x,y:p.y+r*.45},'#fff4b1',Math.max(1,r*.14));}
  }
  function magnet(e,t){
    const p=P(e.lane*2.2,1.1+Math.sin(t*3)*.12,e.z),s=p.s;
    ellipse(p.x,p.y,s*.52,s*.52,'#51c7ca44');ctx.strokeStyle='#d9ffff';ctx.lineWidth=s*.17;ctx.lineCap='butt';
    ctx.beginPath();ctx.arc(p.x,p.y-s*.1,s*.25,0,Math.PI);ctx.stroke();
    rect(p.x-s*.335,p.y-s*.38,s*.17,s*.3,'#f37452');rect(p.x+s*.165,p.y-s*.38,s*.17,s*.3,'#f5fbdb');
  }
  function runner(t){
    const p=P(game.x*2.2,game.jump,0),ground=P(game.x*2.2,0,0),s=unit*.91;
    const running=game.mode==='running',phase=running?game.distance*1.3:0,bob=game.jump>0?0:Math.sin(phase*2)*s*.025;
    ellipse(ground.x,ground.y+s*.05,s*.43*(1-game.jump*.12),s*.115,'#1c373b44');
    ctx.save();ctx.translate(p.x,p.y+bob);
    const lean=(game.lane-game.x)*.18;ctx.rotate(lean);
    if(game.slide>0&&game.jump<.15){
      ctx.rotate(-.25);rect(-s*.34,-s*.62,s*.7,s*.36,'#ff7547',s*.14);
      line({x:-s*.13,y:-s*.26},{x:s*.59,y:-s*.16},'#244956',s*.21);
      line({x:s*.04,y:-s*.18},{x:s*.63,y:-s*.03},'#193f4a',s*.2);
      rect(s*.55,-s*.13,s*.27,s*.14,'#fff4d5',s*.035);
      ellipse(-s*.32,-s*.62,s*.2,s*.23,'#eeb78a');
      rect(-s*.56,-s*.84,s*.42,s*.14,'#1d535d',s*.05);
    } else {
      const swing=game.jump>0?.6:Math.sin(phase)*.36;
      ctx.lineCap='round';
      line({x:-s*.13,y:-s*.7},{x:-s*.17+swing*s*.2,y:-s*.15},'#244b57',s*.21);
      line({x:s*.13,y:-s*.7},{x:s*.17-swing*s*.2,y:-s*.12},'#193f4a',s*.22);
      rect(-s*.31+swing*s*.2,-s*.19,s*.31,s*.16,'#fff5da',s*.045);
      rect(s*.04-swing*s*.2,-s*.15,s*.32,s*.16,'#fff5da',s*.045);
      line({x:-s*.29,y:-s*1.21},{x:-s*.43,y:-s*(.87-swing*.35)},'#eeb78a',s*.16);
      line({x:s*.29,y:-s*1.21},{x:s*.42,y:-s*(.87+swing*.35)},'#eeb78a',s*.16);
      rect(-s*.31,-s*1.38,s*.62,s*.74,'#ff7547',s*.13);
      rect(-s*.26,-s*1.24,s*.52,s*.49,'#cf593c',s*.1);
      rect(-s*.19,-s*1.18,s*.38,s*.32,'#f29758',s*.07);
      line({x:-s*.22,y:-s*1.31},{x:-s*.22,y:-s*.78},'#f8ca87',s*.055);
      line({x:s*.22,y:-s*1.31},{x:s*.22,y:-s*.78},'#f8ca87',s*.055);
      ellipse(0,-s*1.66,s*.23,s*.28,'#edb68a');
      ellipse(-s*.21,-s*1.67,s*.055,s*.07,'#d99b76');ellipse(s*.21,-s*1.67,s*.055,s*.07,'#d99b76');
      rect(-s*.235,-s*1.92,s*.47,s*.19,'#19515b',s*.085);
      rect(-s*.25,-s*1.75,s*.5,s*.06,'#133b45',s*.02);
      rect(-s*.04,-s*1.87,s*.08,s*.1,'#d8cb9d',s*.02);
    }
    ctx.restore();
    if(game.magnet>0){
      const a=P(game.x*2.2,1,0);ctx.strokeStyle='#5be5deaa';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(a.x,a.y,unit*.7,unit*1.2,0,0,Math.PI*2);ctx.stroke();
    }
  }
  function frame(now) {
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;displayTime+=dt;
    if(game.mode==='running') {
      game.tick(dt);
      for(const e of game.events){
        if(e.type==='coin'){
          tone(740+(game.coins%5)*90,.045,'sine',.025);
          if(!reduce){const p=P(e.lane*2.2,e.y,e.z);for(let i=0;i<4;i++)fx.push({x:p.x,y:p.y,vx:(Math.random()-.5)*100,vy:-30-Math.random()*65,life:.45});}
        }
        if(e.type==='magnet'){notice('¡Imán! Las monedas vienen a ti');tone(1100,.22,'triangle');}
      }
      const m=Math.floor(game.coins/30);if(m>milestone){milestone=m;notice('¡'+(m*30)+' monedas! Sigue así');}
    } else if(game.mode==='ready'&&!reduce)ambientDistance+=dt*2.5;
    shake=Math.max(0,shake-dt);
    ctx.save();
    if(shake>0)ctx.translate(Math.sin(now*.07)*shake*14,Math.cos(now*.05)*shake*8);
    const d=game.mode==='ready'?ambientDistance:game.distance;
    city(d);
    const objects=game.mode==='ready'?[
      {type:'train',lane:-1,z:25,length:9,color:0},{type:'train',lane:1,z:51,length:9,color:1},
      ...Array.from({length:10},(_,i)=>({type:'coin',lane:0,z:8+i*3.5,y:.75}))
    ]:game.entities;
    const sorted=objects.filter(e=>e.z+(e.length||0)>-3&&e.z<170).slice().sort((a,b)=>b.z-a.z);
    const draw=e=>{if(e.type==='coin')coin(e,reduce?0:displayTime);else if(e.type==='magnet')magnet(e,displayTime);else obstacle(e);};
    for(const e of sorted)if(e.z>0)draw(e);
    runner(displayTime);
    for(const e of sorted)if(e.z<=0)draw(e);
    ctx.restore();
    for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=dt;if(f.life<=0){fx.splice(i,1);continue;}f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=180*dt;ctx.globalAlpha=f.life/.45;rect(f.x,f.y,4,4,'#ffda61');}ctx.globalAlpha=1;
    if(!ui.toast.hidden&&displayTime>toastUntil)ui.toast.hidden=true;
    sync();requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
