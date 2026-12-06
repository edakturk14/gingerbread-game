import { font, FONT_UI, FONT_BOLD, FONT_TINY } from './engine/pixelcore.js';
import { SIZE, hash } from './art.mjs';

const INK=0x2c1a2e, GOLD=0xf5c479;
const PAPER=0xfff2e8, RED=0xea8686, GREEN=0x78b08a, SHADOW=0x3e2632;
const GREETING='MERRY CHRISTMAS!';
const MINT_ICON_WIDTH=6;

function label(ui,s,x,y,{f=FONT_TINY,c=PAPER,a=1,align='left',mw=0,out=null}={}) {
  font.draw(ui,s,x,y,{font:f,color:c,alpha:a,shadow:SHADOW,outline:out,align,maxWidth:mw||undefined});
}

function mint(ui,x,y,color=RED){
  ui.rect(x+1,y,4,1,PAPER).rect(x,y+1,6,4,PAPER).rect(x+1,y+5,4,1,PAPER)
    .rect(x+2,y+1,2,1,color).rect(x+4,y+2,1,2,color)
    .rect(x+2,y+4,2,1,color).rect(x+1,y+2,1,2,color);
}

function life(ui,x,y,full) {
  const c=full?RED:0x64414a;
  ui.rect(x,y+1,5,2,c).rect(x+1,y+3,3,1,c).rect(x+2,y+4,1,1,c)
    .rect(x,y,2,1,c).rect(x+3,y,2,1,c);
  if(full)ui.rect(x+1,y+1,1,1,0xf7aaa0);
}

function title(ui,alpha) {
  label(ui,'GINGERBREAD NIGHTS',90,5,{f:FONT_UI,c:PAPER,a:alpha,align:'center'});
  label(ui,'ENTER PLAY  A/D MOVE  SPACE JUMP  J HIT K TOSS',90,164,
    {c:PAPER,a:alpha,align:'center',out:INK});
}

function hud(ui,frame,opening) {
  const p=frame.player, remaining=Math.max(0,p?.maxHp||0);
  ui.rect(0,0,SIZE,12,0x69313e);
  for(let j=0;j<remaining;j++)life(ui,5+j*7,5,j<(p?.hp||0));
  const count=String(frame.mints??0), right=SIZE-10;
  mint(ui,right-font.measure(count,FONT_TINY)-MINT_ICON_WIDTH-3,4);
  label(ui,count,right,5,{c:PAPER,align:'right'});
  if(frame.boss && (frame.arena??visibleBoss(frame.boss,frame.camera)) && frame.boss.hp>0) {
    label(ui,'THE NUTCRACKER',90,157,{c:0xfff2d4,align:'center',out:0x5b3040});
    ui.rect(52,165,76,4,0x5b3040);
    ui.rect(53,166,74,2,0x844553);
    ui.rect(53,166,Math.max(0,74*(frame.boss.hp/Math.max(1,frame.boss.maxHp))),2,frame.boss.phase==='recovery'?GOLD:0xe66b70);
  }
  if(frame.hint&&!frame.demo&&!frame.showcase&&opening===0) {
    const msg=frame.hint.toUpperCase();
    const y=frame.arena?172:164;
    label(ui,msg,90,y,{c:PAPER,align:'center',mw:164,out:INK});
  }
}

const visibleBoss=(b,c)=>b.x+b.w>c.x && b.x<c.x+SIZE;

function greeting(ui,y,alpha) {
  const stretch=1.43;
  const center=Math.round((SIZE-font.measure(GREETING,FONT_BOLD)*stretch)/2);
  const pass=(dx,dy,c,a)=>font.draw({
    bitmap(bits,w,h,x,yy) {
      for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
        if(!bits[j*w+i])continue;
        const u=Math.round((x+i)*stretch), end=Math.round((x+i+1)*stretch);
        ui.rect(center+u+dx,y+yy*2+j*2+dy,end-u,2,c,a);
      }
    },
  },GREETING,0,0,{font:FONT_BOLD,color:c});
  pass(1,1,0x492d36,alpha*.78);
  pass(0,0,0xfff4dd,alpha);
}

function win(ui,frame) {
  const t=frame.age??frame.time;
  for(let j=0;j<20;j++){
    const x=Math.round(hash(j,54)*181), y=Math.round((hash(j,60)*188+t*(12+13*hash(j,71)))%188-4);
    const a=j%4===0?.82:.56;
    ui.rect(x,y,j%4===1?3:2,j%3===0?2:1,[GOLD,RED,GREEN,PAPER,0xf3a883][j%5],a);
  }
  const reveal=Math.min(1,t*4.3+.13), y=69+Math.round((1-reveal)*5);
  greeting(ui,y,reveal);
  if(!frame.showcase) {
    label(ui,`${frame.mints||0}/${frame.totalMints||0} PEPPERMINTS`,90,158,{c:PAPER,align:'center',out:INK});
    label(ui,'ENTER / SPACE TO REPLAY',90,167,{c:PAPER,align:'center',out:INK});
  }
}

export function drawUi(ui,frame) {
  if(frame.mode==='win')win(ui,frame);
  else {
    const intro=frame.mode==='title'?1:(!frame.showcase&&frame.area===0&&frame.age<.32?1-frame.age/.32:0);
    hud(ui,frame,intro);
    if(intro>0)title(ui,intro);
  }
}

export function drawScreenEffects(ui,frame) {
  const flash=Math.max(frame.victoryFlash||0,frame.transitionFlash||0);
  if(flash>0)ui.rect(0,0,SIZE,SIZE,0xffe2c4,Math.min(.68,flash*.66));
  if(frame.openingFade>0)ui.rect(0,0,SIZE,SIZE,0x100c17,Math.min(1,frame.openingFade));
}
