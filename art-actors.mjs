import { makeStyle, hexToLinear } from './engine/pixelcore.js';
import { C, SIZE, hash } from './art.mjs';

const TOAST=0xce9152, CRUST=0x694038, JAM=0x9c324e, COCOA=0x573037;
const CREAM=0xffefd7, RED=0xd73e4e;
const STYLE = {
  hero:makeStyle({z:.351,shade:'round',occ:0}),
  front:makeStyle({z:.33,shade:'round',occ:0}),
  face:makeStyle({z:.315,shade:'flat',occ:0}),
  effect:makeStyle({z:.302,shade:'flat',occ:0}),
  glow:makeStyle({z:.30,shade:'round',occ:0,emis:112,noGI:true}),
  bright:makeStyle({z:.30,shade:'flat',occ:0,emis:70,noGI:true}),
  enemy:makeStyle({z:.384,shade:'round',occ:0}),
  enemyFace:makeStyle({z:.37,shade:'flat',occ:0}),
  shadow:makeStyle({z:.410,shade:'flat',occ:0,mat:{unlit:true}}),
  back:makeStyle({z:.584,shade:'bevel',occ:0}),
  air:makeStyle({z:.35,shade:'round',occ:0,emis:16,noGI:true}),
  foreAir:makeStyle({z:.289,shade:'flat',occ:0,emis:54,noGI:true}),
  tread:makeStyle({z:.414,shade:'bevel',occ:0}),
};
const AMBER=hexToLinear(0xffca82), PINK=hexToLinear(0xff8b85), MINT_LIGHT=hexToLinear(0x92f9ae);
const round=Math.round;
const phase = (t,f) => Math.floor(t*f);
const wave = (t,f) => Math.sin(Math.PI*2*t*f);
const visible = (x,cam,pad=26) => x>=cam.x-pad && x<=cam.x+SIZE+pad;
const mod = (n, d) => (n%d+d)%d;

function limbs(b, x0,y0,x1,y1,r0,r1,color,edge,step=.8){
  b.capsule(x0,y0,x1,y1,r0+step,r1+step,edge);
  b.capsule(x0,y0,x1,y1,r0,r1,color);
}

function peppermint(b,x,y,r,t,outer=JAM,white=CREAM,red=RED) {
  b.circle(x,y,r+.7,outer).circle(x,y,r,white);
  const t0=phase(t,10)*Math.PI/16;
  for(let i=0;i<5;i++) {
    const a=t0+i*Math.PI*2/5;
    b.tri(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a+.64)*r,y+Math.sin(a+.64)*r,red);
  }
  b.rect(x-1,y-1,2,2,white);
}

function heart(b,x,y,s,c) {
  b.circle(x-s,y-1,s,c).circle(x+s,y-1,s,c).tri(x-s*1.9,y,x+s*1.9,y,x,y+s*1.8,c);
}

function candyStaff(b,x,y,angle,flip) {
  const nx=Math.cos(angle), ny=Math.sin(angle), px=-ny*flip, py=nx*flip;
  const pt=(along,cross=0)=>[round(x+nx*along+px*cross),round(y+ny*along+py*cross)];
  const spine=[pt(-7),pt(12),pt(14,2),pt(13,4),pt(11,5)];
  for(let i=1;i<spine.length;i++) b.line(...spine[i-1],...spine[i],4,0x712f43);
  for(let i=1;i<spine.length;i++) b.line(...spine[i-1],...spine[i],2.65,CREAM);
  for(const at of [-5,0,5,10]) b.line(...pt(at,-1),...pt(at+1,1),1,0xc83c51);
  b.rect(...pt(12,4),2,2,0xd6515b);
}

function contact(b,x,y,w,alpha=1) {
  b.style(STYLE.shadow).ellipse(round(x),round(y)-.1,w,alpha===1?1.3:.77,0,alpha===1?0x4d333d:0x634751);
}

function slash(b,x,y,f,t) {
  const q=1-Math.min(t/.23,1), step=Math.floor(q*7);
  if(step===0||step>6)return;
  const radius=16+Math.min(step,4), head=-1.16+q*1.95, tail=head-(step<4?1.25:1.55), count=11;
  b.style(STYLE.bright);
  let ox, oy;
  for(let j=0;j<=count;j++){
    const at=j/count, a=tail+at*(head-tail);
    const rr=radius-4*(1-at)**2, xx=round(x+f*Math.cos(a)*rr), yy=round(y+Math.sin(a)*rr);
    if(j) {
      b.line(ox,oy,xx,yy,at<.36?1:3,at<.49?0xe86d6e:0xfcad97);
      if(at>=.31&&at<=.92)b.line(ox-f,oy-1,xx-f,yy-1,at>.55?2:1,0xfff5db);
    }
    ox=xx;oy=yy;
  }
  if(step>=2&&step<=5){
    b.rect(ox+f*3,oy-3,2,1,0xffcfad);
    b.rect(ox+f*5,oy+1,1,1,0xffedce);
    b.rect(ox+f*4,oy-5,1,1,0xfff2c8);
    b.rect(ox+f*7,oy-1,1,1,0xffd9a0);
  }
}

export function ginger(b,p,t,win=false) {
  const x=round(p.x+p.w/2), y=round(p.y+p.h), f=p.face||1;
  const hurt=p.hurt>0, swing=p.attack>0, throwing=p.throwing>0, air=!p.grounded&&!win;
  const pace=Math.abs(p.vx||0), running=pace>5 && !air && !win;
  const stride=running?Math.sin(t*Math.PI*5):0;
  const dx=Math.round(stride*3.5), bob=running?Math.round(Math.abs(Math.cos(t*Math.PI*5))*1.4):(pace<5?Math.round((Math.sin(t*Math.PI*3)+1)*.4):0);
  const stretch=air&&p.vy<-60?1:0, squash=air&&p.vy>150?1:0;
  const dip=hurt?1:0, jump=air?(p.vy<0?-1:1):0, hop=win&&phase(t,4)%4===0?2:0;
  const core=y-9+bob+dip-hop+squash, head=core-8-stretch, g1=air?f*3:dx*f, g2=-g1;
  if(p.grounded||win)contact(b,x,y,8);
  const flashing=hurt&&phase(t,25)%2;
  const cook=flashing?0xf7bd84:TOAST, dark=flashing?0xdd8b58:CRUST;
  const scarf=flashing?0xf08a72:RED, flick=round(wave(t,3)*((pace>10||air)?2:1));
  const armY=core+(throwing?-1:1);
  const reach=swing?11:throwing?12:7, hx=x+f*reach, hy=swing?armY-1:throwing?armY-3:armY+2;
  const swingAngle=-1.40+Math.max(0,1-Math.min(p.attack/.26,1))*2.17;
  b.style(STYLE.hero);
  b.tri(x-f*2,core-4,x-f*6,core-5,x-f*(9+(air?1:0)),core-3+flick,scarf);
  b.line(x-f*5,core-4,x-f*9,core-4+flick,2,RED);
  // Rigid cookie limbs pivot as whole pixel parts, with a separate icing cuff on each.
  limbs(b,x-f*3,core+3,x-f*4+g2,y-3-(air?3:0)-hop,2.5,2.3,0xa45c3c,dark,1);
  limbs(b,x+f*2,core+3,x+f*3+g1,y-3-(air?4:0)-hop,2.6,2.5,cook,dark,1);
  b.line(x-f*4+g2-1,y-3-(air?3:0)-hop,x-f*4+g2+1,y-3-(air?3:0)-hop,1,0xdab6a4);
  b.line(x+f*3+g1-1,y-3-(air?4:0)-hop,x+f*3+g1+2,y-3-(air?4:0)-hop,1,CREAM);
  limbs(b,x-f*4,core-1,x-f*(air?9:7),core+2+(air?jump:-dx*.25),2.9,2.0,0xa95d3b,dark);
  b.ellipse(x,core+1,5.9,6.1,0,dark).ellipse(x,core,5.3,5.8,0,cook);
  b.ellipse(x+f,head,7.3,6.8,0,dark).ellipse(x+f,head,6.6,6.2,0,cook);
  b.style(STYLE.front);
  candyStaff(b,hx,hy,swing?Math.atan2(Math.sin(swingAngle),f*Math.cos(swingAngle)):throwing?-1.25+f*.27:-Math.PI/2+f*.23,f);
  limbs(b,x+f*4,core-1,hx,hy,2.5,2.2,cook,dark);
  b.line(hx-f,hy-1,hx-f,hy+1,1,CREAM);
  b.style(STYLE.face);
  b.line(x+f-5,head-5,x+f-3,head-6,1,CREAM).line(x+f-3,head-6,x+f,head-6,1,CREAM)
    .line(x+f,head-6,x+f+2,head-5,1,CREAM).rect(x+f+2,head-4,2,1,CREAM);
  b.rect(x+f-2,head-1,1.6,2,COCOA).rect(x+f+2,head-1,1.6,2,COCOA);
  if(hurt) b.rect(x+f*3,head+2,2,2,0x51293a);
  else b.line(x+f-1,head+2,x+f,head+3,1,CREAM).line(x+f,head+3,x+f+2,head+2,1,CREAM);
  b.line(x-4,core-4,x+4,core-4,2,scarf).rect(x-1,core,2,2,0x9cc482).rect(x-1,core+3,2,2,0xd96559);
  if(swing)slash(b,x,core-1,f,p.attack);
  if(throwing)b.style(STYLE.bright).rect(hx+f*3,hy-3,2,2,0xffe391);
}

function shadowCookie(b,e,t) {
  const x=round(e.x+e.w/2), y=round(e.y+e.h), f=e.face||1, gait=phase(t,11)%4;
  const yy=y-5-(gait===2), tint=e.hurt>0&&phase(t,22)%2?0xb37b73:e.kind==='jelly'?0x6c414c:0x543b4b;
  const r=Math.max(5,e.w*.45);
  b.style(STYLE.enemy);
  b.ellipse(x,yy,r,5.1,0,0x392a32).ellipse(x,yy-1,r-.8,4.4,0,tint);
  b.tri(x-r+1,yy-2,x-r+1,yy-7,x-r+5,yy-4,tint);
  b.tri(x+r-5,yy-4,x+r-1,yy-7,x+r-1,yy-2,tint);
  b.rect(x-4,y-2+(gait===1),3,2,0x462c3c).rect(x+2,y-2+(gait===3),3,2,0x462c3c);
  b.style(STYLE.enemyFace);
  b.rect(x+f-3,yy-1,1.3,1.5,0xe9c48c).rect(x+f+2,yy-1,1.3,1.5,0xe9c48c);
  b.rect(x+f,yy+2,2,1,0xc38f81);
}

function nutcracker(b,e,t,boss=false) {
  const x=round(e.x+e.w/2), y=round(e.y+e.h), f=e.face||1;
  const d=boss?e.h/31:.87, ht=boss?e.h:26, u=(v=0)=>round(x+v*d), v=(a=0)=>round(y+a*d);
  const wind=e.phase==='windup', charge=e.phase==='charge', recover=e.phase==='recovery', defeated=e.phase==='defeated';
  const hurt=e.hurt>0&&phase(t,20)%2, walk=phase(t,charge?17:8)%4, stride=defeated?0:walk===0?2:walk===2?-2:0;
  const hop=wind?(phase(t,18)%2)*.7:recover?1.8:defeated?7:charge?1:0;
  const tilt=(defeated?3:recover?2:charge?2:0)*f, xx=a=>u(a+tilt), yy=a=>v(a+hop);
  const coat=hurt?0xf4a177:boss?0xc23848:0xa94f4f, cap=wind?0xb34455:boss?0x453650:0x3c5d65, face=0xe6a578;
  const gold=0xf8c577, dark=0x4e303e;
  const bar=(a,h,w,hh,c)=>b.rect(xx(a),yy(h),Math.max(1,round(w*d)),Math.max(1,round(hh*d)),c);
  b.style(STYLE.enemy);
  limbs(b,u(-3),v(-8),u(-5+stride),v(-2),2.9*d,2.4*d,0x5d4354,dark,.65*d);
  limbs(b,u(4),v(-8),u(4-stride),v(-2),2.9*d,2.4*d,0x514052,dark,.65*d);
  b.rect(u(-7+stride),v(-3),round(6*d),round(2*d),0x6e4d52);
  b.rect(u(2-stride),v(-3),round(6*d),round(2*d),0x6e4d52);
  b.ellipse(xx(0),yy(-11),6.8*d,5.9*d,0,dark).ellipse(xx(0),yy(-11),5.9*d,5.3*d,0,coat);
  const rx=charge?12:wind?11:9,hx=xx(f*rx),hy=yy(charge?-10:wind?-18:recover?-5:-7);
  limbs(b,xx(-f*4),yy(-15),xx(-f*8),yy(-8),2.5*d,2.1*d,coat,dark,.7*d);
  limbs(b,xx(f*4),yy(-15),hx,hy,2.5*d,2.1*d,coat,dark,.7*d);
  b.circle(hx,hy,1.65*d,face);
  b.ellipse(xx(0),yy(-19),6.3*d,5.0*d,0,0x78394b).ellipse(xx(0),yy(-19),5.6*d,4.4*d,0,face);
  b.tri(xx(-7),yy(-21),xx(-6),yy(-29),xx(7),yy(-29),cap)
    .tri(xx(-7),yy(-21),xx(7),yy(-29),xx(8),yy(-22),cap);
  bar(-7,-23,15,2,0x56374a);
  if(boss) {
    for(const j of [-8,-2,4]) b.tri(xx(j),yy(-28),xx(j+2),yy(-32),xx(j+5),yy(-28),gold);
    bar(-7,-28,15,2,gold);
    b.circle(xx(.5),yy(-27),1.45*d,0xd44c59);
  } else {
    b.circle(xx(f*3),yy(-28),1.9*d,0xc67b64);
    bar(-5,-28,2,4,0xc57b65);
  }
  b.style(STYLE.enemyFace);
  bar(-4,-21,2,1.2,COCOA); bar(2,-21,2,1.2,COCOA);
  bar(-4,-19,9,1.1,CREAM);
  bar(-3,-17.8,7,2.7,recover||defeated?COCOA:0x8e404b);
  bar(-3,-17.8,7,1.1,0xffe2c7);
  bar(-5,-14,10,1.5,gold);
  bar(-5,-11.5,10,1.5,gold);
  bar(-5,-9,10,1.5,gold);
  bar(-4,-7.5,8,2,cap);
  bar(-1,-7.5,2,1,gold);
  if(!defeated){
    b.style(wind?STYLE.glow:STYLE.front);
    const ax=round(hx+(charge?10:5)*f*d), ay=round(hy+(wind?-12:-4)*d);
    b.line(hx,hy,ax,ay,2.8*d,0x6b3246).line(hx,hy,ax,ay,1.6*d,gold);
    if(boss)peppermint(b,ax,ay,4.1*d,t*(wind?2:.45),0x8b344e,CREAM,coat);
    else b.circle(ax,ay,2.2*d,CREAM);
    if(wind && phase(t,13)%2) b.line(ax-2,ay-4,ax+2,ay-4,1,0xfff2c6);
  }
  if(boss&&recover){
    b.style(STYLE.bright);
    for(let i=0;i<3;i++) {
      const a=i*2.1+t*3, rx=round(x+Math.cos(a)*(ht*.29)), ry=round(y-ht-4+Math.sin(a)*3);
      if(i===1)b.rect(rx-1,ry,3,1,0xffdc84).rect(rx,ry-1,1,3,0xfff0ae);
      else b.rect(rx,ry,2,1,0xffce8c);
    }
  }
}

function drawEnemy(b,e,t) {
  if(e.hp<=0) return;
  contact(b,e.x+e.w/2,e.y+e.h,e.w*.48);
  if(e.kind==='soldier')nutcracker(b,e,t);
  else shadowCookie(b,e,t);
}

function drawPickups(b,frame) {
  const cam=frame.camera,t=frame.time;
  for(const a of frame.pickups){
    if(a.taken||!visible(a.x,cam,8))continue;
    const x=round(a.x), y=round(a.y+wave(t+a.x*.007,1.7)*1.5);
    b.style(STYLE.bright);
    if(a.kind==='heart'){
      heart(b,x,y,2,0xe45d69);
      b.rect(x-2,y-2,2,1,0xffbaaa);
    }else{
      peppermint(b,x,y,3.3,t*.75,0x9c5354,0xffeccc,0xe38475);
      if(phase(t+a.x,5)%9<2)b.rect(x+5,y-4,2,1,C.pale);
    }
  }
}

function drawBeltsAndSteam(r,frame) {
  const b=r.batch, cam=frame.camera, t=frame.time;
  b.style(STYLE.tread);
  for(const p of frame.platforms){
    if(p.kind!=='belt'||p.x+p.w<cam.x||p.x>cam.x+SIZE)continue;
    const step=((phase(t,24)*(p.dir||1))%8+8)%8;
    for(let j=step+2;j<p.w-2;j+=8){
      const edge=p.dir===-1?-1:1;
      b.line(p.x+j,p.y+2,p.x+j+edge,p.y+3,1.2,0xe7b395)
        .line(p.x+j+edge,p.y+3,p.x+j,p.y+4,1.15,0xe7b395);
    }
  }
  for(const a of frame.hazards){
    const x=round(a.x+a.w/2), foot=round(a.y+a.h);
    if(!visible(x,cam,15))continue;
    b.style(STYLE.back).rect(round(a.x)-1,foot-3,a.w+2,3,0x663e48);
    b.style(STYLE.tread).rect(round(a.x),foot-4,a.w,2,0x733e45);
    for(let j=2;j<a.w-1;j+=4)b.rect(a.x+j,foot-4,2,1,0xffbc80);
    if(a.active) {
      b.style(STYLE.air);
      for(let i=0;i<8;i++){
        const f=mod(i/8+t*1.75,1), yy=round(foot-f*a.h);
        const xx=x+round(wave(f+i*.11,1.06)*(1+f*6));
        const rad=1+f*4.8+hash(i,4)*1.5;
        r.fx.ellipse(xx,yy,rad,2+f*2,0xffdfc5,.42-f*.24);
        if(i%2===0)b.ellipse(xx-1,yy-1,rad*.51,1.15,0,(1-f)>.7?0xffe8d4:0xe8bebe);
      }
    }else if(a.warn){
      b.style(STYLE.bright);
      const warn=phase(t,10)%2;
      b.rect(x-5,foot-4,10,2,0xff8371);
      for(let j=-1;j<=1;j++){
        const xx=x+j*3,yy=foot-9+((warn+j+3)%2)*2;
        b.rect(xx,yy,2,2,0xffdfa2);
      }
      if(!warn)b.rect(x,foot-15,2,3,0xfff2c8);
    }
  }
}

function particles(r,frame) {
  const b=r.batch, cam=frame.camera;
  for(const p of frame.particles){
    if(!visible(p.x,cam,6))continue;
    const life=p.life/Math.max(.001,p.maxLife), x=round(p.x), y=round(p.y);
    const c=p.color || ({smoke:0xdab6bc,confetti:C.pale,mint:0xffad74,crumb:C.dough,spark:C.gold,snow:C.sugar}[p.kind]);
    b.style(p.kind==='spark'||p.kind==='mint'||p.kind==='confetti'?STYLE.bright:STYLE.effect);
    if(p.kind==='confetti'){
      const q=(phase(frame.time+x,13)%2);
      b.rect(x,y,2+q,2-q,c);
    }else if(p.kind==='smoke'){
      b.style(STYLE.air).ellipse(x,y,2.2+3*(1-life),1.5+life,0,c);
    }else{
      b.rect(x,y,life>.48?2:1,life>.78?2:1,c);
      if(p.kind==='spark'&&life>.5){
        b.rect(x-1,y,4,1,c).rect(x+1,y-1,1,3,CREAM);
        if(life>.74){b.rect(x-2,y-2,1,1,0xffe9b8).rect(x+3,y+2,1,1,0xffe9b8).rect(x+3,y-2,1,1,0xffe9b8).rect(x-2,y+2,1,1,0xffe9b8);}
      }
    }
  }
}

function shots(r,frame) {
  const b=r.batch, cam=frame.camera, t=frame.time;
  for(const s of frame.shots){
    if(!visible(s.x,cam,12))continue;
    const x=round(s.x),y=round(s.y),f=s.face||1, boss=s.kind==='boss';
    b.style(STYLE.bright).line(x-f*8,y,x-f*3,y,1.4,boss?0xf38979:0x91d991);
    b.style(STYLE.glow);
    if(boss)peppermint(b,x,y,4,t*1.7,JAM,CREAM,0xe05357);
    else b.ellipse(x,y,3.8,2.8,0,0x429d6f).ellipse(x,y-1,2.9,2.3,0,0x85e5a1).rect(x-2,y-1,2,1,0xe2ffbe);
    r.addLight({x,y,radius:boss?12:10,color:boss?PINK:MINT_LIGHT,intensity:.26,kind:'spark',gi:0,name:'flying candy'});
  }
}

function atmosphere(b,frame) {
  const t=frame.time, cam=frame.camera, length=22;
  for(let i=0;i<length;i++){
    const n=i%3, px=n===0?.30:n===1?.72:1.04;
    const step=phase(t,n===0?7:n===1?10:13);
    const ax=hash(i,12)*216-step*.14-cam.x*px+wave(step*.021+i*.047,.53)*4;
    const ay=hash(i,13)*195-step*.09;
    const x=round(cam.x+mod(ax,216)-18), y=round(mod(ay,195)-7);
    if(y<37)continue;
    const c=[0xeec98f,0xd8a08a,0xf3d9ac][i%3];
    b.style(n===2?STYLE.foreAir:STYLE.air).rect(x,y,n===0?1:2,n===2&&i%2?2:1,c);
    if(n===2&&i%5===2)b.rect(x-1,y+1,4,1,c).rect(x+1,y-1,1,4,c);
  }
}

function decor(b,frame,art) {
  const cam=frame.camera, t=frame.time;
  b.style(STYLE.bright);
  for(const m of art.twinkles){
    if(phase(t+m.seed*.11,6)%17>2)continue;
    const x=round(m.x+cam.x-Math.floor(cam.x*m.p)),y=m.y;
    if(!visible(x,cam,4))continue;
    b.rect(x-1,y,3,1,0xffd991).rect(x,y-1,1,3,0xffefbd);
  }
}

export function drawAction(r,frame,art) {
  const b=r.batch, cam=frame.camera,t=frame.time;
  for(const a of art.lamps)if(visible(a.x,cam,a.radius*.67))r.addLight(a);
  decor(b,frame,art);
  drawBeltsAndSteam(r,frame);
  drawPickups(b,frame);
  for(const e of frame.enemies)if(visible(e.x+e.w/2,cam,26))drawEnemy(b,e,t);
  if(frame.boss && frame.mode!=='win' && visible(frame.boss.x+frame.boss.w/2,cam,35)){
    const e=frame.boss;
    contact(b,e.x+e.w/2,e.y+e.h,e.w*.48);
    nutcracker(b,e,t,true);
    if(e.phase==='windup')r.addLight({x:e.x+e.w/2+(e.face||1)*16,y:e.y+14,radius:19,color:PINK,intensity:.38,kind:'spark',gi:0,name:'nutcracker windup'});
  }
  if(frame.player){
    const p=frame.player;
    ginger(b,p,t,frame.mode==='win');
    if(p.attack>0)r.addLight({x:p.x+p.w/2+(p.face||1)*13,y:p.y+6,radius:17,color:AMBER,intensity:.38,kind:'spark',gi:0,name:'frosting slash'});
  }
  shots(r,frame);
  particles(r,frame);
  atmosphere(b,frame);
}
