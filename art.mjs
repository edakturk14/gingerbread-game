import {
  bakeScene, shapeRect, shapePoly, shapeProfile, paintSurface,
  formBevel, formRound, formPlane, patternOf, keyLight, hexToLinear,
  buildPalette, rampFrom, mixRamps,
} from './engine/pixelcore.js';

export const SIZE = 180;
export { FLOOR } from './levels.mjs';
import { FLOOR } from './levels.mjs';
export const C = {
  ink: 0x321b2d, toast: 0xa95632, dough: 0xd58a4d, sugar: 0xffebc9, snow: 0xf9ddd5,
  gold: 0xffcd75, pale: 0xffe9ac, red: 0xc62e46, coral: 0xf86761,
  fir: 0x226250, mint: 0x64be8e, blue: 0x42788b, pool: 0xffb771,
};
export const hash = (i, s = 0) => {
  let n = Math.imul((i | 0) + 1537, 0x45d9f3b) ^ Math.imul(s + 413, 0x27d4eb2d);
  n = Math.imul(n ^ n >>> 16, 0x45d9f3b);
  return ((n ^ n >>> 16) >>> 0) / 4294967296;
};
const L = [
  {name:'far', z:.92, parallax:[.18, 1]},
  {name:'mid', z:.80, parallax:[.43, 1]},
  {name:'near', z:.68, parallax:[.75, 1]},
  {name:'play', z:.42, parallax:1},
  {name:'frame', z:.14, parallax:[1.1, 1]},
];

const R = {
  cookie: [0x663447, 0x98503e, 0xba6742, 0xd7844f, 0xeb9d5d],
  roof: [0x61313a, 0x8d3c43, 0xaa4b50, 0xbb5c54, 0xcd7359],
  copper: [0x653947, 0x91494a, 0xb0674e, 0xca8152, 0xe7a459],
  panel: [0x372335, 0x4f2c3d, 0x623949, 0x76434f, 0x8c4e50],
  pine: [0x173b42, 0x22524c, 0x286756, 0x39775a, 0x5f9165],
  snow: [0x9a8ba9, 0xc2a4b9, 0xe0bccb, 0xf7ded6, 0xffe9d1],
  metal: [0x3b273f, 0x565067, 0x66617b, 0x80758b, 0xa68d93],
  brick: [0x653e48, 0x75464d, 0x885151, 0x995850, 0xae6b57],
  caramel: [0x5e3041, 0x884440, 0xa65949, 0xc07655, 0xda9c67],
  bread: [0xa65548,0xbc674f,0xd17d56,0xe49463,0xf0aa79],
  hall: [0x795059,0x995a60,0xaa6767,0xb7766c,0xc28275],
  shop: [0x82514c,0x9e665b,0xb17a6c,0xbe8779,0xc89382],
};

const PALETTE = buildPalette({
  ramps: [
    rampFrom([0x160f21,0x26192b,0x3c2236,0x5c3347,0x916275,0xbd9193,0xe8bda5],17),
    rampFrom([0x181c36,0x2b2e4c,0x404363,0x595c7d,0x7a7999,0x9a91ab,0xc2afc4,0xeee2df],22),
    rampFrom([0x202b3e,0x314755,0x495a69,0x667587,0x8f9ea7,0xd4ccd3],15),
    rampFrom([0x341e2d,0x593041,0x884339,0xac5937,0xcd7945,0xea9c62,0xffcd8b,0xffe8ba],24),
    rampFrom([0x452037,0x812445,0xa43553,0xd24751,0xf46f67,0xffa785,0xffccb4],16),
    rampFrom([0x183037,0x204740,0x346957,0x4d8d61,0x6ba875,0xa6c68f,0xdcdcb0],17),
    rampFrom([0x24213e,0x56365b,0x77517d,0xa46e9c,0xd5a6ba,0xf6d6d2,0xffefdb],14),
    ...mixRamps([R.cookie,R.copper,R.snow,R.pine,R.brick,R.roof], [[1,.62,.37]],
      {fill:[.17,.14,.15],steps:7,levels:9,litClamp:1}),
  ],
  colors:[
    ...Object.values(C),0xfff8dc,0xfff5bc,0xffd476,0xffad57,0xe37f54,0x263d59,0x314c60,
    0xffdf94,0xf1c885,0xe9ae7e,0xf8bbb3,0xec958e,0xf6d2a0,0xedd6b7,
    0xc6d6b0,0xa8c8b2,0xc5a8c2,0xf5a99a,0xf0be96,0x9b5451,0xcd7d60,
    0x8cc3a8,0x9ec8b1,0x93bbbb,0xb32f5a,0xdf8eae,0xd4a4c0,0xb5cad8,0xdeadaa,
    0xbf6752,0x3b2535,0x563342,0xffebbf,0xfff6db,0xf9ada0,0x633f42,0x89554e,
    0x69313e,0xea8686,0x5f4d4d,0xb47969,0xb1786f,0xb5776a,0xb8896f,0x5f2f21,
    0xca735f,0x5a292f,0xf7e2a3,0xf7c580,0xd6b099,0x945649,0x744044,0xd17e5e,
    0xce9152,0xa66636,0x7c4950,0xcb7f5f,0xce825e,0x66312d,0x392a32,0x4e354b,
  ],
});

const LIGHT = [hexToLinear(0xffe3bd),hexToLinear(0xffe1b8),hexToLinear(0xffdfbc)];
const AMBER = hexToLinear(C.pool);
const GOLD = hexToLinear(0xffdf97);

export function environment(area, areas) {
  const key = keyLight({azimuth:118,elevation:43,color:LIGHT[area],intensity:[.94,.96,.93][area],face:.84});
  return {
    ...key, areas, palette: PALETTE,
    sky:{top:hexToLinear(0x603744),bottom:hexToLinear(0x97554b)},
    ambient:{
      near:[.33,.26,.32],
      far:[.39,.32,.37],
      form:.52,
    },
    fog:{
      near:hexToLinear([0xa56a60,0xa96d62,0xa16a71][area]),
      far:hexToLinear([0xad756a,0xb1766c,0xaf7280][area]),
      density:.26, start:.60, form:.50, hue:.30,
    },
    fgLight:.32, litClamp:.98, emissiveGain:.78,
    lights:{k:2.8, falloff:.54, levels:0, budget:10, arrive:0, breath:0, normal:.38, shadowMin:.34, wobble:.21, dither:.012},
    bloom:{threshold:1.09,knee:.42,intensity:.47,radius:4,halo:0,land:.68,landGain:2.0,glow:{gain:.42,radius:5,points:false}},
    grade:{exposure:1.09,saturation:.97,shoulder:.76,dither:.018},
  };
}

function brush(p, z, opts={}) {
  return p.brush({z,nx:0,ny:0,occ:0,emis:0,mat:null,ztest:false,...opts});
}
function surface(p, shape, form, ramp, z, opts={}) {
  paintSurface(p,shape,form,{ramp,body:2,occ:0,...opts},{z,ztest:false});
}
function slab(p,x,y,w,h,ramp,z,opts={}) {
  const s=shapeRect(x,y,w,h);
  surface(p,s,formBevel(s,{width:Math.min(4,Math.max(1,h/3)),profile:'round'}),ramp,z,opts);
}
function polygon(p,points,ramp,z,pitch,opts={}) {
  surface(p,shapePoly(points),formPlane({pitch,yaw:pitch>0?20:-17}),ramp,z,opts);
}

function wreath(p,x,y,r,z) {
  brush(p,z,{ny:-.36}).disc(x,y,r,0x254b45).disc(x,y+1,r-2,0x845254);
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2;
    const xx=Math.round(x+Math.cos(a)*(r-1)),yy=Math.round(y+Math.sin(a)*(r-1));
    brush(p,z-.005,{nx:Math.cos(a)*.38,ny:Math.sin(a)*.45}).disc(xx,yy,1.6,i%2?0x548064:0x427058);
  }
  brush(p,z-.012).rect(x-2,y+2,5,2,C.red).rect(x,y+1,2,4,C.coral);
}

function stainedArch(p,x,y,w,h,z,hall,i) {
  const mx=x+w/2;
  const arch=(yy,hh,ww)=>shapeProfile(mx,yy,hh,t=>ww*.5*(t<.40?Math.sqrt(Math.max(0,1-(1-t/.4)**2)):1));
  const rim=arch(y,h,w), inset=arch(y+3,h-5,w-5), pane=arch(y+5,h-9,w-9);
  surface(p,rim,formBevel(rim,{width:3}),[0x935e57,0xb8836d,0xd6b099,0xe0bd96,0xe8c7a4],z,{body:2});
  surface(p,inset,formBevel(inset,{width:2}),R.hall,z-.007,{body:0});
  const colors=hall
    ? [0x78524f,0xc4adbd,0x89c09a,0xf2bb83,0xe69aa8,0xf4d6a5,0x82c4cb,0xb7cfa1]
    : [0x5a292f,0xf1c78d,0xf7e2a3,0xe6b580,0xf6d293,0xf8e3a6,0xf3c789,0xf2d197];
  const rotate=i%3;
  const pattern=({u,v})=>{
    const du=Math.abs(u), theBand=Math.floor((v+du*.83)/(hall?4.1:5.5));
    if(du<.62 || Math.abs(v-h*(hall?.65:.53))<.75)return 0;
    return 1+((theBand+rotate)%7+7)%7;
  };
  surface(p,pane,formPlane({origin:[mx,y+5],pitch:0}),colors,z-.013,{body:0,pattern,emis:hall?8:15,light:{transl:.08,gloss:.07}});
  const rr=4, circleY=y+Math.round(h*(hall?.52:.38));
  brush(p,z-.020,{ny:-.14}).disc(mx,circleY,rr,0x5a292f).disc(mx,circleY,2.5,0xfbe0a8);
  brush(p,z-.024,{ny:-.44}).rect(x-1,y+h-3,w+2,2,0xd6b099);
  brush(p,z-.027,{ny:.16}).rect(x,y+h-1,w,2,0xb66c5f);
}

function candyColumn(p,x,y,h,w,z,hall=true) {
  const s=shapeRect(x,y,w,h);
  surface(p,s,formPlane({origin:[x,y],pitch:0}),
    hall?[0x8e444c,0xe2ad8f,0xd46465,0xb04e57]:[0x5f2f21,0xb8896f,0xca735f,0xa85645],z,
    {body:0,pattern:({u,v})=>{
      const lit=u<w*.55, wrap=(v+u*.58)%14<4;
      return wrap?(lit?2:3):(lit?1:0);
    },light:{receive:.65}});
}

function ceiling(p,span,props) {
  brush(p,.657,{ny:.16}).rect(0,0,p.w,24,0x473840);
  brush(p,.654,{ny:-.29}).rect(0,12,p.w,2,0xcda682).rect(0,23,p.w,2,0x6b5355);
  for(let x=0;x<p.w;x+=span){
    const sag=j=>Math.round(Math.sin(j/span*Math.PI*2)**2*5), y=13;
    for(let j=0;j<span;j+=2) {
      const yy=y+sag(j);
      brush(p,.651).line(x+j,yy,x+j+2,y+sag(j+2),0x514335,2);
      if(j%4===0)brush(p,.648,{ny:-.3}).rect(x+j,yy-1,3,2,j%8===0?0x536457:0x705f54);
    }
    const bulbs=[0xffd47a,0xffbcb2,0xdbdc9d,0xf28e77,0xffdf9a];
    for(let j=3,k=0;j<span;j+=5,k++){
      const yy=y+sag(j)+1;
      brush(p,.641,{emis:75}).rect(x+j,yy,1+(k%4===1),2,bulbs[k%5]);
      if(k%3===0)props?.twinkles.push({x:x+j,y:yy,p:.75,seed:x*3+k*7});
    }
  }
}

function vat(p,x,y,w,h,z,back=false) {
  const cx=x+w/2, ry=back?3.5:3;
  const s=shapeProfile(cx,y+2,h-2,t=>w*(.42+.042*Math.sin(Math.PI*t)));
  surface(p,s,formRound({of:'cylinder',box:[x,y,w,h]}),
    back?[0x8f554b,0xa46251,0xba705b,0xc98065,0xd68f6e]:[0x945649,0xb26750,0xcc7957,0xd08a60,0xdfa170],z,{body:2});
  brush(p,z-.007,{ny:-.25}).rect(x+3,y+h-4,w-6,2,0xc68762).rect(x+3,y+7,w-6,1,0xc18167);
  brush(p,z-.013,{ny:-.48}).ellipse(cx,y+ry,w*.49,ry,back?0xc28a65:0xd29b66);
  brush(p,z-.017).ellipse(cx,y+ry,w*.39,ry-1,0x744044);
  const my=y+Math.round(h*.61), r=3.4;
  brush(p,z-.020,{ny:-.31}).disc(cx,my,r,back?0xe0b899:0xf2d2ab);
  for(let j=0;j<5;j++){
    const a=j*Math.PI*.4;
    brush(p,z-.022).poly([[cx,my],[cx+Math.cos(a)*r,my+Math.sin(a)*r],
      [cx+Math.cos(a+.7)*r,my+Math.sin(a+.7)*r]],0xce6d56);
  }
}

function room(ctx,width,props,hall,entry=false) {
  const {far,mid,near,play}=ctx.layers, walls=hall?R.hall:R.shop, span=61;
  slab(far,0,0,far.w,158,walls,.92,{body:2,light:{receive:.62}});
  brush(far,.918,{ny:-.35}).rect(0,25,far.w,1,0xc38878);
  for(let y=38;y<FLOOR;y+=15)brush(far,.917,{ny:.1}).rect(0,y,far.w,1,hall?0x8f5b62:0x865852)
    .rect(0,y+1,far.w,1,0xb98577);
  slab(mid,0,hall?119:103,mid.w,FLOOR-(hall?117:101),walls,.80,{body:0,light:{receive:.72}});
  brush(mid,.794,{ny:-.35}).rect(0,137,mid.w,1,0x9e645b);
  for(let x=-17,i=0;x<near.w+span;x+=span,i++) {
    const wide=hall?43:36, px=x+Math.round((span-wide)/2)+3;
    candyColumn(near,x+1,16,FLOOR-16,hall?8:10,.68,hall);
    stainedArch(near,px,hall?35:49,wide,hall?75:49,.69,hall,i);
    if(hall) {
      wreath(near,x+33,123,6,.673);
      brush(near,.674,{ny:-.25}).line(x+12,134,x+54,134,0x9d5f59,2);
    } else {
      const py=119+((i+(entry?1:0))%3)*4;
      vat(near,x+17,py,33,FLOOR-py,.675,true);
    }
    if(!hall || i%2===1){
      const lx=x+(hall?56:57), ly=hall?101:83+(i%3)*5;
      brush(near,.662).line(lx,ly-23,lx,ly-3,0x986659);
      brush(near,.655,{ny:-.56}).rect(lx-4,ly+2,9,1,0x704654);
      brush(near,.650,{emis:60}).poly([[lx,ly-4],[lx+4,ly+2],[lx-3,ly+2]],0xffd890);
      const wx=Math.round((lx-22.5)/.75);
      if(wx>=0&&wx<width)props.lamps.push({x:wx,y:ly+6,radius:29,color:GOLD,intensity:.27,kind:'point',soft:true,aspect:.84,gi:0,name:'gallery pendant'});
    }
  }
  ceiling(near,span,props);
  // A low sill anchors the wall; it leaves actor-height space without dark plates.
  brush(play,.51,{ny:-.24}).rect(0,FLOOR-3,width,2,hall?0x9c6158:0x985b50);
}

function workshop(ctx,width,props) {
  room(ctx,width,props,false);
}

function entryHall(ctx,width,props) {
  room(ctx,width,props,false,true);
}

function gift(p,x,y,w,h,d,z,a,b) {
  const ramp=[a,a,a,a,a];
  slab(p,x,y-h,w,h,ramp,z);
  polygon(p,[[x+w,y-h],[x+w+d,y-h-d+1],[x+w+d,y-d],[x+w,y]],ramp,z+.006,-32);
  polygon(p,[[x,y-h],[x+d,y-h-d+1],[x+w+d,y-h-d+1],[x+w,y-h]],ramp,z-.006,52);
  const m=x+Math.floor(w*.5);
  brush(p,z-.014,{ny:-.35}).rect(m,y-h,2,h,b).line(m,y-h,m+d,y-h-d+1,b,2)
    .rect(x-1,y-h+2,w+2,2,b);
  brush(p,z-.018,{ny:-.48}).line(m+1,y-h-d,m-3,y-h-d-3,b,2).line(m+1,y-h-d,m+6,y-h-d-3,b,2);
}

function tree(p,x,y,h,r,props,worldX) {
  const z=.54, star=y-h+5;
  brush(p,z+.012,{ny:-.31}).rect(x-5,y-15,11,16,0x925747);
  for(let i=0;i<6;i++){
    const k=i/5, top=y-h+12+i*(h-24)/6, base=top+h*(.23+k*.065), w=r*(.31+k*.69);
    const lean=Math.round((hash(i+Math.round(x),30)-.5)*4);
    const shape=shapePoly([[x+lean,top],[x+w*.45,top+(base-top)*.52],[x+w*.76,base-9],[x+w,base-2],
      [x+w*.86,base+1],[x+w*.62,base],[x+w*.35,base+4],[x+w*.10,base+2],[x-w*.34,base+4],[x-w*.62,base+1],
      [x-w*.87,base+2],[x-w,base-2],[x-w*.77,base-10],[x-w*.44,top+(base-top)*.55]]);
    surface(p,shape,formRound({of:'cone',box:[x-w,top,w*2,base-top+4]}),R.pine,z-i*.004,
      {body:i%3===0?1:0,pattern:({v})=>v%7<1?1:0});
    const sy=base-6;
    const curve=xx=>sy+Math.round(Math.sin((xx+w)/(w*2)*Math.PI)*4)+Math.round(xx*.065);
    for(let xx=Math.ceil(-w*.84);xx<w*.86-2;xx+=2) brush(p,z-i*.004-.013,{ny:-.29})
      .line(x+xx,curve(xx),x+xx+2,curve(xx+2),0x9a8a54);
    for(let j=0;j<Math.floor(w*.42);j++){
      const dx=Math.round((hash(i*21+j,83)-.5)*w*1.73), yy=Math.round(curve(dx)+hash(i*21+j,84)*3-2);
      const tint=[0xfff2d9,0xfff6e3,0xeeb77d,0xfff6e3][(i+j)%4], bright=j%3===0;
      brush(p,z-i*.004-.018,{emis:bright?83:34,nx:-.23,ny:-.28}).rect(x+dx,yy,bright?2:1,1,tint);
      if(j%3===0) props.twinkles.push({x:x+dx,y:yy,p:1,seed:i*21+j});
    }
    for(let j=0;j<Math.floor(w*.22);j++){
      const dx=Math.round((hash(i*31+j,64)-.5)*w*.90);
      const yy=Math.round(sy-3-hash(i*31+j,65)*7);
      const warm=j%3===0;
      brush(p,z-i*.004-.018,{emis:warm?64:52}).rect(x+dx,yy,1,1,warm?0xffd9a0:0xfff6e3);
      if(j%4===1)props.twinkles.push({x:x+dx,y:yy,p:1,seed:i*31+j});
    }
  }
  const outline=[[x,star-7],[x+2,star-2],[x+7,star-1],[x+4,star+2],[x+4,star+6],
    [x,star+4],[x-4,star+6],[x-4,star+2],[x-7,star-1],[x-2,star-2]];
  brush(p,z-.05,{emis:85,ny:-.4}).poly(outline,C.gold);
  brush(p,z-.054,{emis:103}).rect(x-1,star-3,2,6,0xffeea8).rect(x-3,star,6,1,0xffeea8);
  gift(p,Math.round(x-r*.65),y+1,14,11,3,.485,0xb14e50,0xe1ad71);
  gift(p,Math.round(x-r*.30),y+5,12,8,3,.482,0x548173,0xe2c08e);
  gift(p,Math.round(x+r*.25),y+4,14,12,3,.487,0xb76e58,0xf4cb86);
  gift(p,Math.round(x+r*.65),y+2,11,8,3,.485,0x975d77,0xd8ac7c);
  props.lamps.push({x:worldX,y:y-42,radius:60,color:GOLD,intensity:.48,kind:'point',soft:true,aspect:.8,gi:0,name:'tree candlelight'});
  props.lamps.push({x:worldX,y:y-8,radius:50,color:AMBER,intensity:.52,kind:'point',soft:true,aspect:.44,gi:0,name:'star floor glow'});
}

function hall(ctx,width,props,frame) {
  room(ctx,width,props,true);
  const main=Math.round(frame.arenaCenterX??width-93);
  tree(ctx.layers.play,main,FLOOR-5,107,48,props,main);
}

function pitPaint(p,frame) {
  const runs=frame.platforms.filter(g=>g.y===FLOOR).sort((a,b)=>a.x-b.x);
  let end=0;
  for(const run of runs) {
    if(run.x>end) {
      const w=run.x-end;
      brush(p,.496,{ny:.31}).rect(end,FLOOR,w,SIZE-FLOOR+1,0x4a2b36);
      brush(p,.491,{nx:-.44}).rect(end,FLOOR+2,Math.min(3,w),SIZE-FLOOR,0x613845);
      brush(p,.49,{nx:.35}).rect(run.x-2,FLOOR+1,2,SIZE-FLOOR,0x4a2d3c);
      for(let y=FLOOR+8;y<SIZE;y+=7)brush(p,.489,{ny:.25}).rect(end+2,y,2,1,0x80514a);
    }
    end=Math.max(end,run.x+run.w);
  }
}

function platforms(p, frame) {
  const area=frame.area;
  pitPaint(p,frame);
  for(const v of frame.platforms) {
    const {x,y,w,h,kind}=v, isBelt=kind==='belt', z=.42;
    if(v.prop==='vat') { vat(p,x,y,w,Math.min(29,FLOOR-y),.425); continue; }
    if(y===FLOOR) {
      // Broad pastry strata and sparse horizontal seams keep the stage clear at 1×.
      slab(p,x,y,w,h,R.bread,z,{body:3,occ:255});
      for(let j=5;j<h;j+=7){
        const yy=y+j;
        brush(p,z-.005,{ny:.13,occ:255}).rect(x,yy,w,1,0xc87a59);
        brush(p,z-.006,{ny:-.38,occ:255}).rect(x,yy+1,w,1,0xdf9d72);
        for(let k=12+(j%3)*5;k<w-4;k+=30) {
          const xx=x+k+Math.floor(hash(x+k,j)*9);
          brush(p,z-.009,{ny:-.33,occ:255}).rect(xx,yy+3,2+Math.round(hash(xx,j)*3),1,0xca7b5e);
        }
      }
      brush(p,z-.012,{ny:-.57,occ:255}).rect(x,y,w,2,isBelt?0xb4867a:0xf4c69e);
      brush(p,z-.014,{ny:-.28,occ:255}).rect(x,y+2,w,isBelt?3:1,isBelt?0x63515b:0xc76750);
      continue;
    }
    const body=area===1?R.copper:R.caramel;
    slab(p,x,y,w,h,body,z,{body:1,occ:255,pattern:patternOf('courses',{cell:[10,4],seed:x+31})});
    brush(p,z-.008,{ny:-.67,occ:255}).rect(x+1,y,w-2,2,C.sugar);
    for(let j=1;j<w-3;j+=6){
      const drip=2+Math.floor(hash(x+j,77)*3);
      brush(p,z-.011,{ny:j%3?.1:-.27}).rect(x+j,y+1,3,Math.min(drip,h-1),C.sugar);
    }
    for(let j=3;j<w-5;j+=9)brush(p,z-.003,{nx:-.32,ny:-.38}).rect(x+j,y+h-3,2,1,body[2+(j%2)]);
  }
}

function foreground(p,frame) {
  const area=frame.area;
  for(const v of frame.platforms) {
    if(v.kind!=='ground') continue;
    const lo=Math.round(v.x*1.1-9), hi=Math.round((v.x+v.w)*1.1-9);
    for(let x=lo+13,i=0;x<hi-9;x+=24+Math.round(hash(i+v.x,16)*27),i++) {
      const rise=4+Math.round(hash(i,v.x)*4), col=area===1?0x77414a:0x6b384a;
      brush(p,.145,{ny:-.34}).poly([[x-13,180],[x-8,178],[x-3,180-rise],[x+4,179-rise],[x+10,176],[x+14,180]],col);
      brush(p,.14,{ny:-.42}).rect(x-3,179-rise,6,1,0x975155);
    }
  }
}

export function bakeArt(frame) {
  const width=Math.max(SIZE,frame.areaWidth || SIZE), area=frame.area;
  const props={lamps:[],twinkles:[]};
  const [sceneName,scene]=[['entry hall',entryHall],['workshop',workshop],['hall',hall]][area];
  const result=bakeScene({seed:720+area,size:[width,SIZE],view:[SIZE,SIZE],layers:L,
    stages:[
      {name:sceneName,paint:ctx=>scene(ctx,width,props,frame)},
      {name:'collision surfaces',paint:ctx=>platforms(ctx.layers.play,frame)},
      {name:'floor framing',paint:ctx=>foreground(ctx.layers.frame,frame)},
    ],
  });
  // The receiver may be a ledge, but the emitter needs to start just outside it.
  const play=result.layers.find(l=>l.name==='play');
  const blocked=(x,y)=>x>=0&&x<play.width&&y>=0&&y<play.height&&play.albedo[(Math.floor(y)*play.width+Math.floor(x))*4+3]>=128;
  for(const l of props.lamps) {
    const y=l.y;
    while(blocked(l.x,l.y)&&l.y>y-21) l.y--;
  }
  return {...result, ...props, environment:environment(area,[])};
}
