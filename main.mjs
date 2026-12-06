import {createGame,DT} from './game.mjs';
import {createPilot} from './demo.mjs';
import {SIZE} from './levels.mjs';
import {createSound} from './sound.mjs';

const params=new URLSearchParams(location.search);
const showcase=params.get('showcase')==='1';
const demo=showcase||params.get('demo')==='1';
const capture=params.get('capture')==='1';
const hud=params.get('nohud')!=='1';
const canvas=document.querySelector('#screen');
const status=document.querySelector('#status');
const error=document.querySelector('#error');
const audio=createSound(params.get('mute')==='1' || capture);
const game=createGame({demo,showcase,sound:audio.play});
const pilot=createPilot({pauses:!showcase});
const codes={
  ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyJ:'attack',KeyX:'attack',KeyK:'throw',KeyC:'throw',
  Enter:'start',KeyM:'mute',
};
const active=new Set(), pressed=new Set();
let paused=capture||params.get('paused')==='1', pointerStart=false, raf=0, lastTime=null, carry=0, lastStatus='';

function keyboard() {
  const flags={};
  for (const key of [...active,...pressed]) {
    flags[codes[key]]=true;
    if (key==='Space') flags.start=true;
  }
  if (pointerStart) flags.start=true;
  pressed.clear();
  pointerStart=false;
  return flags;
}

window.addEventListener('keydown',e=>{
  if (!codes[e.code] || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  audio.unlock();
  if (e.code==='KeyM' && !e.repeat) {
    status.textContent=audio.toggle()?'Sound off.':'Sound on.';
  } else if (!e.repeat) {
    active.add(e.code);
    pressed.add(e.code);
  }
}, {passive:false});
window.addEventListener('keyup',e=>active.delete(e.code));
window.addEventListener('blur',()=>{active.clear(); pressed.clear();});
canvas.addEventListener('pointerdown',()=>{
  canvas.focus({preventScroll:true});
  audio.unlock();
  if (game.state.mode!=='play') pointerStart=true;
});

function announce(frame) {
  const text=frame.mode==='title'?'Gingerbread Nights. Press Enter or Space to play.'
    :frame.mode==='win'?`Merry Christmas! ${frame.mints} peppermints. Press Enter or Space to play again.`
    :`${frame.areaName}. ${frame.player.hp} hearts. ${frame.mints} peppermints. ${frame.hint}`;
  if (text!==lastStatus) {
    lastStatus=text;
    status.textContent=text;
  }
}

try {
  const {createRenderer}=await import('./render.mjs');
  const renderer=createRenderer(canvas,{autoResize:!capture});
  function draw() {
    const frame=game.frame();
    renderer.draw(frame,{hud});
    if (!capture) announce(frame);
  }
  function tick(n=1) {
    for (let i=0;i<n;i++) {
      const keys=(!demo||!capture)?keyboard():null;
      const input=demo?pilot.input(game.state):keys;
      if (demo&&keys?.start&&game.state.mode!=='play') input.start=true;
      if (showcase&&input.start&&game.state.mode==='win') pilot.reset();
      game.step(input);
    }
  }
  function loop(t) {
    raf=0;
    if (paused) return;
    if (lastTime!==null) carry+=Math.min(.12,(t-lastTime)/1000);
    lastTime=t;
    const n=Math.floor((carry+1e-9)/DT);
    if (n>0) { tick(n); carry-=n*DT; draw(); }
    raf=requestAnimationFrame(loop);
  }
  function pause(value=true) {
    paused=!!value; carry=0; lastTime=null;
    if (paused && raf) { cancelAnimationFrame(raf); raf=0; }
    else if (!paused && !raf) raf=requestAnimationFrame(loop);
  }
  function shot(view='final',scale=1) {
    if (renderer.capture) return renderer.capture(view,scale);
    draw();
    if (scale===1) return canvas.toDataURL('image/png');
    const copy=document.createElement('canvas');
    copy.width=SIZE*scale; copy.height=SIZE*scale;
    const ctx=copy.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(canvas,0,0,copy.width,copy.height);
    return copy.toDataURL('image/png');
  }
  function boxes() {
    const f=game.frame();
    const out=[];
    const add=(name,actor)=>{
      if (!actor) return;
      const x=actor.x-f.camera.x;
      if (x+actor.w<0 || x>SIZE || actor.y>SIZE) return;
      out.push({name,x:Math.round(x),y:Math.round(actor.y),w:actor.w,h:actor.h});
    };
    add('gingerbread',f.player); add('nutcracker',f.boss);
    f.enemies.forEach((e,i)=>add(`${e.kind}-${i}`,e));
    return out;
  }
  function reset() { game.reset(); pilot.reset(); active.clear(); pressed.clear(); draw(); }
  draw();
  window.__gingerbread=Object.freeze({summary:game.summary,width:SIZE,height:SIZE,reset});
  window.__px=window.__pixelcore=Object.freeze({ready:true,pause,capture:shot,boxes,reset,
    step(n=1) { tick(Math.max(0,Math.trunc(n))); draw(); return game.summary(); },
    describe() { return game.summary(); },
  });
  if (!paused) pause(false);
} catch (cause) {
  error.hidden=false;
  canvas.hidden=true;
  error.textContent='Gingerbread Nights could not start. Check that your browser has WebGL2 enabled and reload the page.';
  console.error(cause);
}
