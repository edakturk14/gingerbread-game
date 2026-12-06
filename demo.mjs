import {DT} from './game.mjs';
import {FLOOR} from './levels.mjs';

const middle = a => a.x+a.w/2;
const hold = (input,direction) => {
  if (direction>0) input.right=true;
  if (direction<0) input.left=true;
};

// The pilot only produces the same directional and action buttons as a keyboard.
export function createPilot({opening=2.35, pauses=true}={}) {
  let jumpUntil=0, seenArea=-1, seenDeath=0, pausedVent=null, chargeDirection=0;
  function reset() { jumpUntil=0; seenArea=-1; seenDeath=0; pausedVent=null; chargeDirection=0; }
  function input(g) {
    if (g.mode==='title') return {start:g.tick*DT>=opening};
    if (g.mode==='win' || g.respawnTimer>0) return {};
    const {player:p, boss:b, level:l}=g;
    if (g.finishTimer>0) {
      const mark=l.arenaCenterX+55;
      return g.showcase&&b.phase==='defeated'&&g.finishTimer<l.boss.defeat-.11&&middle(p)<mark-4?{right:true}:{};
    }
    if (seenArea!==g.area || seenDeath!==g.stats.deaths) {
      jumpUntil=0; pausedVent=null; chargeDirection=0; seenArea=g.area; seenDeath=g.stats.deaths;
    }
    const x=middle(p);
    const input={};
    const jumping = g.tick<jumpUntil;
    const leap = () => {
      if (!g.last.jump && (p.grounded || p.coyote>0)) jumpUntil=g.tick+38;
    };
    const aimAt = (target, standOff, tolerance=3) => {
      const delta=middle(target)-x, sign=Math.sign(delta)||p.face;
      if (Math.abs(delta)>standOff+tolerance) hold(input,sign);
      else if (Math.abs(delta)<standOff-tolerance) hold(input,-sign);
      else if (p.face!==sign) hold(input,sign);
      return delta;
    };
    if (g.arena && b?.hp) {
      const delta=middle(b)-x, distance=Math.abs(delta), sign=Math.sign(delta)||p.face;
      if (g.showcase) {
        if (b.phase==='recovery') {
          chargeDirection=0;
          aimAt(b,24,4);
          input.attack=p.face===sign&&distance<37&&p.y>106&&b.hurt<.045;
          input.throw=p.face===sign&&distance>36&&b.phaseTime>.78;
        } else if (b.phase==='windup'&&b.pattern==='charge') {
          if (b.phaseTime>.39&&distance<76) { leap(); chargeDirection ||= sign; }
          if (chargeDirection) hold(input,chargeDirection);
          else aimAt(b,47,6);
        } else if (b.phase==='charge'&&b.pattern==='charge') {
          chargeDirection ||= sign;
          if (sign===chargeDirection || distance<23) hold(input,chargeDirection);
          else if (distance>35) hold(input,sign);
          if (distance<63) leap();
        } else if (b.pattern==='toss'&&(b.phase==='windup'||b.phase==='charge')) {
          if ((b.phase==='windup'&&b.phaseTime>.37&&distance<73)||g.shots.some(q=>q.kind==='boss'&&Math.abs(q.x-x)<43)) leap();
          aimAt(b,b.phase==='windup'?49:31,7);
        } else aimAt(b,49,6);
        input.jump=g.tick<jumpUntil;
        return input;
      }
      if (b.phase==='recovery') {
        aimAt(b,30,4);
        if (p.face===sign) {
          input.attack=distance<49;
          input.throw=distance>11&&distance<111;
        }
      } else if (b.phase==='windup') {
        const late=b.phaseTime>.62;
        if (b.pattern==='charge') {
          if (late && distance<77) leap();
          aimAt(b,51,6);
          if (late && (jumping || g.tick<jumpUntil)) {
            input.right=false; input.left=false;
            hold(input,sign);
          }
        } else {
          aimAt(b,46,9);
          if (late && distance<71) leap();
        }
      } else if (b.phase==='charge') {
        if (b.pattern==='charge') {
          if (distance<60) leap();
          if (jumping || g.tick<jumpUntil) hold(input,sign);
          else aimAt(b,44,7);
        } else {
          if (g.shots.some(q=>q.kind==='boss' && Math.abs(q.x-x)<36 && Math.abs(q.y-p.y-12)<19)) leap();
          aimAt(b,44,8);
        }
      } else aimAt(b,49,6);
      input.jump=g.tick<jumpUntil;
      return input;
    }
    input.right=true;
    const nextGap=l.gaps.find(([left,right])=>right>x && left-x<40);
    const floorBand=p.y+p.h>=FLOOR-.7;
    if (nextGap) {
      const [left,right]=nextGap;
      const toEdge=left-x;
      if (toEdge>=0 && !p.grounded && p.vy>0) {
        const drop=Math.max(0,FLOOR-p.y-p.h);
        const land=(Math.sqrt(p.vy*p.vy+2*365*drop)-p.vy)/365;
        const landing=x+Math.max(0,p.vx)*land;
        if (landing>left+1&&landing<right-5) {
          input.right=false;
          if (toEdge<12) input.left=true;
        }
      }
      if (x<right && toEdge<(floorBand?13:9)) leap();
    }
    const hazard=g.hazards.find(h=>x<h.x+6 && h.x-x<28);
    if (hazard && !nextGap && !p.guard && floorBand) {
      const phase=(g.age+hazard.offset)%2.36;
      if (pauses && pausedVent!==hazard.x && (phase>1.0 || (g.demo && hazard.x<225))) {
        if (phase<.16) pausedVent=hazard.x;
        else {
          const gap=hazard.x-x;
          if (gap<24) input.right=false;
          if (gap<13) input.left=true;
        }
      } else if (hazard.active || hazard.warn) {
        if (hazard.x-x<15) leap();
      }
    }
    const enemies=g.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(middle(a)-x)-Math.abs(middle(b)-x));
    const ahead=enemies.find(e=>middle(e)>x-4&&middle(e)-x<113);
    if (ahead) {
      const distance=middle(ahead)-x;
      if (!nextGap && Math.abs(p.y-(FLOOR-p.h))<7 && distance<46 && distance>17 && ahead.hp>1 && !ahead.hurt) {
        if (distance<29) input.right=false;
      }
      if (p.face>0) {
        input.throw=g.showcase ? ahead.kind==='soldier'&&distance>59&&distance<83 : distance>27&&distance<108;
        input.attack=distance<43;
      }
    }
    if (g.area<2 && p.x>l.width-163) {
      const guard=enemies.find(e=>e.guard);
      if (guard) {
        input.right=false; input.left=false;
        const delta=aimAt(guard,31,4);
        const correct=Math.sign(delta)===p.face;
        input.attack=correct&&Math.abs(delta)<45;
        input.throw=correct&&Math.abs(delta)<105&&Math.abs(delta)>11;
      }
    }
    input.jump=g.tick<jumpUntil;
    return input;
  }
  return {input,reset};
}
