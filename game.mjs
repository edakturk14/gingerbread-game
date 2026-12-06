import {FLOOR, HINTS, SIZE, makeLevels} from './levels.mjs';

export const DT = 1/60;
const GRAVITY = 365, RUN = 82, JUMP = 163;
const HERO_W = 15, HERO_H = 23, HEARTS = 4;
const BOSS = {w:29,h:37,hp:11,idle:.93,windup:.78,charge:.63,toss:.70,recovery:1.36,guard:.48,defeat:1.12};
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const towards = (v,to,by) => v < to ? Math.min(to,v+by) : Math.max(to,v-by);
const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const center = a => a.x+a.w/2;
const point = (x,y,w,h=w) => ({x:x-w/2,y:y-h/2,w,h});
const arenaCamera = level => clamp((level.arenaCenterX??level.arena+SIZE/2)-SIZE/2,0,level.width-SIZE);
const FOES = {
  mint:{w:14,h:12,hp:1,speed:23,range:24},
  jelly:{w:16,h:15,hp:2,speed:20,range:27},
  soldier:{w:17,h:20,hp:3,speed:29,range:33},
};
const COLORS = {
  crumb:[0xbd7442,0xe5aa66,0xffdf92],
  spark:[0xffefc4,0xffd16e,0xf88c74],
  mint:[0xffece2,0xfa5962,0x84d9a0],
  confetti:[0xffda78,0xf66573,0x62cd91,0xfdecda,0x9adbf0],
  smoke:[0xdca699,0xf2bb97,0xffdfbc],
};

export function createGame({demo=false, showcase=false, shortRoute=demo, sound=()=>{}}={}) {
  const levels = makeLevels(shortRoute,showcase);
  const totalMints = levels.reduce((n,a)=>n+a.pickups.filter(p=>p.kind==='peppermint').length,0);
  const taken = new Set();
  const game = {demo, showcase, mode:'title', area:0, tick:0, age:0, level:null, player:null, camera:{x:0,y:0},
    hazards:[], enemies:[], pickups:[], particles:[], shots:[], boss:null, mints:0, stats:null,
    stop:0, quake:0, respawnTimer:0, finishTimer:0, seed:42, arena:false, hint:'', checkpointX:16,
    checkpointToast:0, victoryFlash:0, last:{}};

  function reset() {
    game.tick = 0;
    game.seed = 314159;
    game.mode = showcase?'play':'title';
    game.mints = 0;
    taken.clear();
    game.stats = {start:showcase?0:null, areas:[], arena:null, bossDefeat:null, win:null, jumps:0, swings:0, throws:0, defeated:0,
      hurts:0, deaths:0, steamHits:0, beltTicks:0, bossHits:0, bossCharges:0, shotsHit:0, staffHit:0, pickups:0};
    enter(0);
    game.last = {};
  }

  function enter(i, spawn=levels[i].spawn??16) {
    const level = levels[i];
    const spec=level.boss??BOSS;
    Object.assign(game, {area:i, level, age:0, stop:0, quake:0, respawnTimer:0, finishTimer:0, arena:false,
      camera:{x:clamp(spawn-70,0,level.width-SIZE),y:0}, particles:[], shots:[],
      checkpointX:spawn, checkpointToast:0, victoryFlash:0, hint:'',
      boss:i===2 ? {x:level.bossX,y:FLOOR-spec.h,w:spec.w,h:spec.h,face:-1,kind:'nutcracker',hp:spec.hp,maxHp:spec.hp,hurt:0,
        phase:'idle',phaseTime:0,round:0,pattern:'charge'} : null,
      player:{x:spawn,y:FLOOR-HERO_H,w:HERO_W,h:HERO_H,face:1,vx:showcase?RUN:0,vy:0,grounded:true,attack:0,throwing:0,hurt:0,
        hp:HEARTS,maxHp:HEARTS,guard:0,coyote:0,jumpBuffer:0,meleeCD:0,throwCD:0,hitSet:new Set()},
      enemies:level.enemies.map(f=>{
        const p = FOES[f.kind], floor = level.platforms.find(b=>b.y===FLOOR && f.x>=b.x && f.x<b.x+b.w);
        const lo = Math.max(floor?.x ?? 0,f.x-p.range);
        const hi = Math.min((floor ? floor.x+floor.w : level.width)-p.w,f.x+p.range);
        return {...f,...p,x:clamp(f.x,lo,Math.max(lo,hi)),y:FLOOR-p.h,lo,hi:Math.max(lo,hi),
          maxHp:p.hp,hurt:0,face:-1,phase:'idle',phaseTime:0};
      }),
      pickups:level.pickups.map(p=>({...p,taken:p.kind==='peppermint'&&taken.has(p.id)})),
      hazards:level.hazards.map(h=>({...h,active:false,warn:false})),
    });
    if (game.mode === 'play' && !game.stats.areas.some(a=>a.area===i)) {
      game.stats.areas.push({area:i,tick:game.tick});
      if (i) sound('area');
    }
  }

  function roll() {
    game.seed = (Math.imul(game.seed,1664525)+1013904223)>>>0;
    return game.seed/4294967296;
  }

  function burst(kind,x,y,count) {
    const colors = COLORS[kind];
    for (let i=0;i<count;i++) {
      const maxLife = kind==='confetti' ? 1.55+roll()*1.15 : .19+roll()*.48;
      game.particles.push({kind,x:x+(roll()-.5)*4,y,vx:(roll()-.5)*(kind==='confetti'?100:105),
        vy:-12-roll()*(kind==='confetti'?67:89),life:maxLife,maxLife,
        color:colors[Math.floor(roll()*colors.length)]});
    }
  }

  function updateEffects() {
    for (const p of game.particles) {
      p.life-=DT;
      p.x+=p.vx*DT; p.y+=p.vy*DT;
      p.vy+=(p.kind==='confetti'?54:p.kind==='smoke'?15:153)*DT;
    }
    game.particles = game.particles.filter(p=>p.life>0);
    game.quake = Math.max(0,game.quake-DT);
    game.victoryFlash=Math.max(0,game.victoryFlash-DT*3.5);
  }

  function jump(p) {
    p.vy=-JUMP;
    p.grounded=false; p.coyote=0; p.jumpBuffer=0;
    game.stats.jumps++;
    burst('crumb',center(p),p.y+p.h,4);
    sound('jump');
  }

  function updatePlayer(input) {
    const p = game.player, level = game.level;
    for (const key of ['attack','throwing','hurt','guard','coyote','jumpBuffer','meleeCD','throwCD']) {
      p[key] = Math.max(0,p[key]-DT);
    }
    if (input.jump && !game.last.jump) p.jumpBuffer=.14;
    if (p.grounded) p.coyote=.115;
    const steer = (input.right?1:0)-(input.left?1:0);
    if (steer) p.face = steer;
    p.vx=towards(p.vx,steer*RUN,(p.grounded?630:520)*DT);
    const belt=p.grounded && level.platforms.find(b=>b.kind==='belt'&&center(p)>=b.x&&center(p)<b.x+b.w&&Math.abs(p.y+p.h-b.y)<.7);
    if (belt) game.stats.beltTicks++;
    if (p.jumpBuffer && p.coyote) jump(p);
    if (!input.jump && game.last.jump && p.vy < -70) p.vy = -70;
    if (input.attack && p.meleeCD<=0) {
      p.attack=.23; p.meleeCD=.36; p.hitSet.clear(); game.stats.swings++;
      sound('slash');
    }
    if (input.throw && p.throwCD<=0) {
      p.throwing=.24; p.throwCD=.57; game.stats.throws++;
      const x=center(p)+p.face*7;
      game.shots.push({x,y:p.y+10,kind:'gumdrop',face:p.face,vx:p.face*173,vy:-27,life:.76});
      burst('spark',x,p.y+9,3);
      sound('throw');
    }
    const gateLocked=game.enemies.some(f=>f.guard&&f.hp>0);
    const minX=game.arena ? Math.max(level.arena-6,arenaCamera(level)+2) : 0;
    const maxX=game.arena ? arenaCamera(level)+SIZE-p.w-3 : level.width-p.w-(gateLocked?17:0);
    p.x=clamp(p.x+(p.vx+(belt?belt.dir*29:0))*DT,minX,maxX);
    const oldBottom=p.y+p.h;
    p.vy+=GRAVITY*DT;
    p.y+=p.vy*DT;
    p.grounded=false;
    if (p.vy>=0) {
      let floor;
      for (const b of level.platforms) {
        if (p.x+p.w-3<=b.x || p.x+3>=b.x+b.w || oldBottom>b.y+.35 || p.y+p.h<b.y) continue;
        if (!floor || b.y<floor.y) floor=b;
      }
      if (floor) {
        if (p.vy>75) burst('crumb',center(p),floor.y,4);
        p.y=floor.y-p.h;
        p.vy=0; p.grounded=true;
      }
    }
    if (p.y>SIZE+35) loseLife(true);
  }

  function loseLife(fall) {
    const p=game.player;
    if (game.respawnTimer>0 || game.finishTimer>0) return;
    game.stats.deaths++;
    game.respawnTimer=fall?.70:.85;
    if (fall) {
      p.hp=0;
      sound('fall');
    }
    game.quake=.32;
    game.hint='BACK TO THE CHECKPOINT';
    burst('crumb',center(p),clamp(p.y+12,25,FLOOR),12);
  }

  function hurtPlayer(sourceX,kind) {
    const p=game.player;
    if (p.guard>0 || game.respawnTimer>0 || game.finishTimer>0) return false;
    game.stats.hurts++;
    if (kind==='steam') game.stats.steamHits++;
    p.hp--;
    p.guard=1.22; p.hurt=.34;
    p.vx=center(p)>=sourceX?112:-112;
    p.vy=-92;
    p.grounded=false;
    game.quake=.22; game.stop=.073;
    burst('crumb',center(p),p.y+10,9);
    sound('hurt');
    if (!p.hp) loseLife(false);
    return true;
  }

  function hitTarget(f,damage,kind) {
    if (f.hp<=0) return false;
    const boss=f===game.boss;
    if (boss && (f.phase!=='recovery'||f.hurt>0)) {
      burst('spark',center(f),f.y+f.h*.55,3);
      return false;
    }
    if (!boss && f.hurt>0) return false;
    if (boss) game.stats.bossHits++;
    if (kind==='gumdrop') game.stats.shotsHit++;
    else game.stats.staffHit++;
    f.hp=Math.max(0,f.hp-damage);
    f.hurt=boss?(game.level.boss??BOSS).guard:.15;
    const n=f.hp>0 ? (boss?9:5) : (boss?30:14);
    burst(boss?'spark':'crumb',center(f),f.y+f.h*.5,n);
    sound(f.hp>0?'hit':'pop');
    game.stop=kind==='staff'?(boss?.080:.060):.03;
    game.quake=boss?.22:kind==='staff'?.135:.10;
    if (!f.hp && boss) {
      f.phase='defeated'; f.phaseTime=0;
      game.finishTimer=(game.level.boss??BOSS).defeat;
      game.stats.bossDefeat=game.tick;
      game.victoryFlash=.94;
      game.shots = game.shots.filter(p=>p.kind!=='boss');
      sound('clear');
    } else if (!f.hp) {
      game.stats.defeated++;
      if (f.guard) burst('mint',center(f),f.y-3,7);
    }
    return true;
  }

  function updateEnemies(preview=false) {
    const p=game.player;
    for (const f of game.enemies) {
      if (f.hp<=0 || Math.abs(f.x-p.x)>224) continue;
      f.hurt=Math.max(0,f.hurt-DT);
      f.phaseTime+=DT;
      if (f.hurt) continue;
      const curious=!preview&&Math.abs(center(p)-center(f))<46;
      if (curious) f.face=Math.sign(center(p)-center(f)) || f.face;
      f.x+=f.face*f.speed*(curious?1.28:1)*DT;
      if (f.x<=f.lo || f.x>=f.hi) {
        f.x=clamp(f.x,f.lo,f.hi);
        f.face=f.x<=f.lo?1:-1;
      }
      f.phase=curious?'alert':'patrol';
    }
  }

  function updateBoss() {
    const b=game.boss, p=game.player;
    if (!b || !b.hp) return;
    const spec=game.level.boss??BOSS;
    if (!game.arena && p.x>=game.level.arena) {
      game.arena=true;
      game.stats.arena=game.tick;
      game.camera.x=Math.min(arenaCamera(game.level),p.x-3);
      game.hint='JUMP THE CHARGE';
      sound('boss');
    }
    if (!game.arena) return;
    b.hurt=Math.max(0,b.hurt-DT);
    b.phaseTime+=DT;
    const left=spec.minX??game.level.arena+5, right=spec.maxX??arenaCamera(game.level)+SIZE-b.w-4;
    const aim=()=>{if (Math.abs(center(p)-center(b))>7) b.face=Math.sign(center(p)-center(b));};
    const set=phase=>{b.phase=phase;b.phaseTime=0;};
    if (b.phase==='idle') {
      aim();
      if (Math.abs(center(p)-center(b))>60) b.x=clamp(b.x+b.face*39*DT,left,right);
      if (b.phaseTime>spec.idle) {
        b.pattern=b.round%3===1?'toss':'charge';
        set('windup'); sound('warn');
      }
    } else if (b.phase==='windup') {
      if (b.phaseTime<.30) aim();
      if (b.phaseTime>spec.windup) {
        set('charge');
        if (b.pattern==='toss') {
          for (const [i,v] of [[0,-18],[1,-78]]) game.shots.push({x:center(b)+b.face*(17+i*4),y:FLOOR-20,kind:'boss',
            face:b.face,vx:b.face*(112-i*32),vy:v,life:1.62});
          sound('throw');
        } else {
          game.stats.bossCharges++;
          game.quake=.15; burst('crumb',center(b),FLOOR-1,10);
          sound('stomp');
        }
      }
    } else if (b.phase==='charge') {
      if (b.pattern==='charge') b.x=clamp(b.x+b.face*154*DT,left,right);
      if (b.phaseTime>(b.pattern==='charge'?spec.charge:spec.toss)) {
        b.round++; set('recovery');
        burst('spark',center(b),b.y+5,9);
      }
    } else if (b.phase==='recovery') {
      if (b.phaseTime>spec.recovery) set('idle');
    }
  }

  function resolveCombat() {
    const p=game.player, b=game.boss;
    const enemies=b&&game.arena?[...game.enemies,b]:game.enemies;
    if (p.attack>.047 && p.attack<.217) {
      const box={x:p.face>0?center(p):center(p)-34,y:p.y+1,w:34,h:21};
      for (const f of enemies) {
        if (!f.hp || p.hitSet.has(f) || !overlap(box,f)) continue;
        p.hitSet.add(f);
        hitTarget(f,2,'staff');
      }
    }
    for (const q of game.shots) {
      q.life-=DT;
      q.x+=q.vx*DT; q.y+=q.vy*DT;
      q.vy+=(q.kind==='gumdrop'?95:120)*DT;
      if (q.y>FLOOR+17 || q.x<0 || q.x>game.level.width) q.life=0;
      if (q.life<=0) continue;
      if (q.kind==='gumdrop') {
        for (const f of enemies) {
          if (!f.hp || !overlap(point(q.x,q.y,8),f)) continue;
          hitTarget(f,1,'gumdrop');
          q.life=0;
          break;
        }
      } else if (overlap(point(q.x,q.y,9),p) && hurtPlayer(q.x,'projectile')) {
        q.life=0;
      }
    }
    game.shots=game.shots.filter(q=>q.life>0);
    for (const f of game.enemies) {
      if (f.hp && !f.hurt && overlap(point(center(f),f.y+f.h*.56,f.w-4,f.h-3),p)) hurtPlayer(center(f),f.kind);
    }
    if (b?.hp && b.phase==='charge' && b.pattern==='charge') {
      const feet={x:b.x+3,y:b.y+b.h-23,w:b.w-6,h:23};
      if (overlap(feet,p)) hurtPlayer(center(b),'charge');
    }
  }

  function updateHazards() {
    const p=game.player;
    for (const h of game.hazards) {
      const since=(game.age+h.offset)%2.36;
      h.warn=since>=1.08&&since<1.56;
      h.active=since>=1.56;
      if (!h.active || Math.abs(h.x-center(p))>90) continue;
      if (Math.abs(since-1.56)<DT) sound('steam');
      if ((game.tick%6)===0) burst('smoke',h.x+h.w/2,FLOOR-4,2);
      if (overlap(p,h)) hurtPlayer(h.x+h.w/2,'steam');
    }
  }

  function collect() {
    const p=game.player;
    for (const item of game.pickups) {
      if (item.taken || (item.kind==='heart'&&p.hp===p.maxHp) || !overlap(p,point(item.x,item.y,11))) continue;
      item.taken=true;
      if (item.kind==='heart') p.hp++;
      else {
        game.stats.pickups++; game.mints++;
        taken.add(item.id);
      }
      sound(item.kind==='heart'?'heart':'mint');
      burst(item.kind==='heart'?'spark':'mint',item.x,item.y,6);
    }
  }

  function setHint() {
    const a=game.age, p=game.player;
    const list=HINTS[game.area];
    if (game.area===0) game.hint=a<2.7?list[0]:a<5.5?list[1]:a<8.7?list[2]:'';
    if (game.area===1) game.hint=a<3.6?list[0]:a<6.5?list[1]:'';
    if (game.area<2 && p.x>game.level.width-160) {
      game.hint=game.enemies.some(f=>f.guard&&f.hp)?list.at(-1):'DOOR OPEN  >';
    } else if (game.area===2) {
      game.hint=a<3?list[0]:'';
      if (game.boss.phase==='windup') game.hint=game.boss.pattern==='charge'?list[1]:'WATCH FOR THE CANDY';
      if (game.boss.phase==='recovery') game.hint=list[2];
    }
    if (game.checkpointToast>0) game.hint='CHECKPOINT  +';
  }

  function step(input={}) {
    game.tick++; game.age+=DT;
    game.checkpointToast=Math.max(0,game.checkpointToast-DT);
    updateEffects();
    try {
      if (game.mode==='title' || game.mode==='win') {
        if (game.mode==='title') updateEnemies(true);
        if (game.mode==='win' && game.tick%13===0) burst('confetti',game.camera.x+15+roll()*150,24+roll()*86,13);
        if (input.start&&!game.last.start) {
          const tick=game.tick;
          reset();
          if (showcase) {
            sound('start');
            return;
          }
          game.mode='play';
          game.tick=demo?tick:0;
          game.stats.start=game.tick;
          enter(0);
          sound('start');
        }
        return;
      }
      if (game.finishTimer>0) {
        game.finishTimer-=DT;
        updatePlayer({left:input.left,right:input.right,jump:input.jump});
        if (game.tick%4===0) burst('confetti',center(game.boss),game.boss.y+4,8);
        if (game.finishTimer<=0) {
          game.mode='win'; game.age=0; game.stats.win=game.tick;
          burst('confetti',game.camera.x+90,101,48);
          sound('win');
        }
        return;
      }
      if (game.respawnTimer>0) {
        game.respawnTimer-=DT;
        if (game.respawnTimer<=0) enter(game.area,game.checkpointX);
        return;
      }
      if (game.stop>0) {
        game.stop-=DT;
        if (input.jump && !game.last.jump) game.player.jumpBuffer=.14;
        return;
      }
      updatePlayer(input);
      if (game.respawnTimer>0) return;
      updateEnemies();
      updateBoss();
      updateHazards();
      resolveCombat();
      if (game.respawnTimer>0) return;
      collect();
      const p=game.player, level=game.level;
      const checkpoint=level.checkpoints?.find(x=>x>game.checkpointX&&p.x>=x);
      if (checkpoint) {
        game.checkpointX=checkpoint; game.checkpointToast=1.2;
        if (!demo) sound('heart');
      }
      setHint();
      if (game.area<2 && p.x+p.w>=(level.exitX??level.width)-.5 && !game.enemies.some(f=>f.guard&&f.hp>0)) {
        enter(game.area+1);
      } else {
        const focus=game.arena;
        const look=clamp(p.vx*.07,-5,5);
        let anchor=center(p)-SIZE*.44+look;
        if (focus) anchor=Math.min(arenaCamera(level),p.x-2);
        else if (level.arena!==undefined) {
          const t=clamp((p.x-level.arena+76)/76,0,1);
          anchor+=(Math.min(arenaCamera(level),p.x-5)-anchor)*t*t*(3-2*t);
        }
        const aim=clamp(anchor,0,game.level.width-SIZE);
        game.camera.x+=(aim-game.camera.x)*(focus?.15:.095);
      }
    } finally {
      game.last = input;
    }
  }

  function frame() {
    const {camera,quake}=game, tick=game.tick;
    return {mode:game.mode,demo,showcase,area:game.area,areaName:game.level.name,areaWidth:game.level.width,
      time:tick*DT,age:game.age,camera:{x:Math.round(camera.x),y:camera.y},
      arena:game.arena,arenaX:game.level.arena??null,arenaCenterX:game.level.arenaCenterX??null,
      victoryFlash:game.victoryFlash,openingFade:showcase?Math.max(0,1-tick*DT/.28):0,
      transitionFlash:game.area===2?.32*Math.max(0,1-game.age/.15):0,
      shake:{x:Math.round(Math.sin(tick*2.3)*quake*18),y:Math.round(Math.cos(tick*3.2)*quake*10)},
      player:game.player,boss:game.boss,enemies:game.enemies.filter(f=>f.hp>0),
      platforms:game.level.platforms,hazards:game.hazards,pickups:game.pickups,shots:game.shots,particles:game.particles,
      mints:game.mints,totalMints,hint:game.hint,
      progress:(game.area+game.player.x/game.level.width)/3};
  }

  function summary() {
    return {mode:game.mode,area:game.area,tick:game.tick,age:game.age,x:game.player.x,y:game.player.y,
      hp:game.player.hp,bossHp:game.boss?.hp??null,bossPhase:game.boss?.phase??null,mints:game.mints,checkpoint:game.checkpointX,
      stats:{...game.stats,areas:game.stats.areas.map(a=>({...a}))}};
  }

  reset();
  return {state:game,reset,step,frame,summary};
}
