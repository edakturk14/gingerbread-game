import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createGame} from './game.mjs';
import {createPilot} from './demo.mjs';

const advance=(game,n,controls)=>{for(let i=0;i<n;i++)game.step(controls);};
const play=game=>game.step({start:true});
const snapshot=game=>JSON.stringify(game.frame(),(_,v)=>v instanceof Set?[...v]:v);

test('title, steering, jump, slash and gumdrop respond to the same input flags',()=>{
  const game=createGame();
  const opening=game.frame();
  const foeStart=opening.enemies[0].x;
  assert.equal(opening.areaName,'Frosting Arcade');
  assert.deepEqual([opening.player.w,opening.player.h,opening.player.maxHp],[15,23,4]);
  assert.deepEqual([opening.enemies[0].w,opening.enemies[0].h],[14,12]);
  assert.equal(opening.player.y+opening.player.h,153);
  advance(game,60,{right:true,jump:true});
  assert.equal(game.summary().mode,'title');
  const preview=game.frame();
  assert.notEqual(preview.enemies[0].x,foeStart);
  assert.equal(preview.player.x,opening.player.x);
  assert.equal(preview.player.hp,opening.player.hp);
  assert.equal(preview.mints,0);
  play(game);
  assert.equal(game.frame().areaName,opening.areaName);
  assert.equal(game.frame().platforms,opening.platforms);
  assert.equal(game.frame().enemies[0].x,foeStart);
  advance(game,32,{right:true});
  assert.ok(game.summary().x>16);
  advance(game,12,{left:true,jump:true,attack:true,throw:true});
  const state=game.summary();
  assert.ok(state.y<106);
  assert.equal(state.stats.jumps,1);
  assert.equal(state.stats.swings,1);
  assert.equal(state.stats.throws,1);
  assert.equal(game.frame().shots[0].face,-1);
  assert.ok(game.frame().player.attack>0);
});

test('pit respawns in place with collected peppermints preserved',()=>{
  const game=createGame();
  play(game);
  for(let i=0;i<1200 && !game.state.respawnTimer;i++) game.step({right:true,attack:true,throw:true});
  const fallen=game.summary();
  assert.equal(fallen.area,0);
  assert.equal(fallen.stats.deaths,1);
  assert.ok(fallen.mints>0);
  advance(game,60,{});
  const reset=game.summary();
  assert.equal(reset.area,0);
  assert.equal(reset.hp,4);
  assert.equal(reset.x,16);
  assert.equal(reset.mints,fallen.mints);
  assert.ok(game.frame().pickups.some(p=>p.kind==='peppermint'&&p.taken));
});

function run({demo,limit},sample){
  const game=createGame({demo});
  const pilot=createPilot({opening:demo?2.35:0});
  let lastHp=null, phases=new Set();
  for(let i=0;i<limit && game.state.mode!=='win';i++){
    game.step(pilot.input(game.state));
    const {boss}=game.state;
    if (boss) {
      phases.add(boss.phase);
      if (lastHp!==null&&boss.hp<lastHp) assert.ok(['recovery','defeated'].includes(boss.phase));
      lastHp=boss.hp;
      if(game.state.arena) {
        const f=game.frame();
        assert.ok(boss.x>=f.camera.x&&boss.x+boss.w<=f.camera.x+180,'boss is inside the arena view');
        assert.ok(f.player.x>=f.camera.x&&f.player.x+f.player.w<=f.camera.x+180,'hero is inside the arena view');
      }
    }
    if(sample&&i%43===0)sample.push(snapshot(game));
  }
  return {game,phases};
}

test('55-second demo is deterministic, shows every area and has a three-second win hold',()=>{
  const first=[],second=[];
  const {game,phases}=run({demo:true,limit:3300},first);
  run({demo:true,limit:3300},second);
  assert.deepEqual(first,second);
  const result=game.summary();
  assert.equal(result.mode,'win');
  assert.deepEqual(result.stats.areas.map(a=>a.area),[0,1,2]);
  assert.deepEqual(phases,new Set(['idle','windup','charge','recovery','defeated']));
  assert.ok(result.tick<=3120&&result.tick>=3000);
  assert.ok(result.stats.jumps>=6&&result.stats.staffHit>=4&&result.stats.shotsHit>=4);
  assert.ok(result.stats.beltTicks>0&&result.stats.bossCharges>=2&&result.mints>10);
  assert.equal(result.stats.deaths,0);
  advance(game,35,{});
  assert.ok(game.frame().particles.some(p=>p.kind==='confetti'));
  game.step({start:true});
  assert.equal(game.summary().area,0);
  assert.equal(game.summary().mints,0);
  assert.equal(game.summary().mode,'play');
});

test('default full route has enough traversal for a two-minute run and real steam damage',()=>{
  const {game}=run({demo:false,limit:60*240});
  const s=game.summary();
  assert.equal(s.mode,'win');
  assert.ok(s.tick>=60*120&&s.tick<=60*240);
  assert.ok(s.stats.steamHits>0&&s.stats.beltTicks>0);
  assert.ok(s.stats.staffHit>0&&s.stats.shotsHit>0&&s.stats.bossHits>=5);
});

test('manual route checkpoints are safe and within their current area',()=>{
  const game=createGame();
  const pilot=createPilot({opening:0});
  for(let i=0;i<2500&&game.state.checkpointX===16;i++) game.step(pilot.input(game.state));
  const saved=game.summary();
  assert.ok(saved.checkpoint>500&&saved.area===0);
  for(let i=0;i<1200 && !game.state.respawnTimer;i++) game.step({right:true,attack:true,throw:true});
  assert.equal(game.summary().stats.deaths,1);
  const before=game.summary().mints;
  advance(game,60,{});
  const after=game.summary();
  assert.equal(after.area,saved.area);
  assert.equal(after.x,saved.checkpoint);
  assert.equal(after.mints,before);
  assert.equal(after.hp,4);
});

test('reference showcase completes its 29-second timeline on real controls and resets cleanly',()=>{
  const game=createGame({demo:true,showcase:true});
  const pilot=createPilot({pauses:false});
  const samples=new Map();
  let chargeHp=null, airborneDuringCharge=false, flash=false, transition=false;
  const tracked=[0,44,240,300,303,997,1056,1281,1353,1739,1740];
  for(let tick=0;tick<=1740;tick++){
    const f=game.frame(), {stats}=game.summary(), b=f.boss;
    if (tracked.includes(tick)) samples.set(tick,snapshot(game));
    if(b?.phase==='charge'&&b.pattern==='charge'){
      chargeHp??=f.player.hp;
      assert.equal(f.player.hp,chargeHp);
      airborneDuringCharge ||= f.player.y<110;
    }
    flash ||= f.victoryFlash>.8&&b?.phase==='defeated';
    transition ||= f.area===2&&f.transitionFlash>.25;
    if(tick===0) {
      assert.equal(f.mode,'play');
      assert.equal(f.openingFade,1);
      assert.equal(f.player.maxHp,4);
      assert.ok(f.player.vx>0);
    }
    if(tick===240) {
      assert.equal(f.area,1);
      assert.equal(f.player.grounded,false);
      assert.ok(f.platforms.some(p=>p.prop==='vat'&&p.kind==='ledge'));
      assert.ok(!f.platforms.some(p=>p.y===153&&p.x<=306&&p.x+p.w>306));
      assert.ok(f.platforms.some(p=>p.prop==='vat'&&p.y===117&&p.x===313));
    }
    if(tick===300) {
      assert.equal(f.area,1);
      assert.ok(f.player.x-f.camera.x+f.player.w<140,'leave a right-hand margin at the Workshop cut');
    }
    if(f.arena) {
      assert.ok(b.x>=f.camera.x&&b.x+b.w<=f.camera.x+180,'boss is inside the arena view');
      assert.ok(f.player.x>=f.camera.x&&f.player.x+f.player.w<=f.camera.x+180,'hero is inside the arena view');
    }
    if(tick===1740) {
      assert.equal(stats.areas[1].tick,44);
      assert.equal(stats.areas[2].tick,303);
      assert.equal(stats.arena,997);
      assert.equal(stats.bossDefeat,1281);
      assert.equal(stats.win,1353);
      assert.equal(f.mode,'win');
      assert.equal(f.camera.x,f.arenaCenterX-90);
      assert.ok(f.player.x-f.camera.x>127&&f.player.x-f.camera.x<145);
      assert.ok(stats.beltTicks>0&&stats.swings>10&&stats.jumps>=5&&stats.pickups>=20);
      assert.equal(stats.deaths,0);
      assert.ok(f.particles.some(p=>p.kind==='confetti'));
      break;
    }
    game.step(pilot.input(game.state));
  }
  assert.ok(airborneDuringCharge&&flash&&transition);
  game.step({start:true});
  pilot.reset();
  assert.equal(game.summary().tick,0);
  assert.equal(game.summary().area,0);
  for(let tick=0;tick<=1740;tick++){
    if(samples.has(tick)) assert.equal(snapshot(game),samples.get(tick));
    game.step(pilot.input(game.state));
  }
});
