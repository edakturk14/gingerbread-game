export const SIZE = 180;
export const FLOOR = 153;
const CHUNK = 264;
const ledge = (x, y, w) => ({x, y, w, h: 7, kind: 'ledge', dir: 1});
const vat = (x, y, w) => ({...ledge(x,y,w),prop:'vat'});
const mint = (x, y = FLOOR - 10) => ({x, y, kind: 'peppermint'});
const heart = (x, y = FLOOR - 11) => ({x, y, kind: 'heart'});
const foe = (x, kind = 'mint', guard = false) => ({x, kind, guard});
const vent = (x, offset) => ({x, y: FLOOR - 34, w: 16, h: 34, kind: 'steam', offset});

const arcade = {
  intro: {ledges:[ledge(81, 133, 40), ledge(119, 116, 36), ledge(186, 130, 35)],
    pickups:[mint(63), mint(100, 124), mint(137, 107), mint(203, 121), mint(242)],
    enemies:[foe(174)]},
  bridges: {gaps:[[94, 127]], ledges:[ledge(150, 132, 34), ledge(177, 113, 43)],
    pickups:[mint(72), mint(110, 119), mint(165, 123), mint(200, 104), mint(246)],
    enemies:[foe(205), foe(241)]},
  balconies: {gaps:[[137, 181]], ledges:[ledge(48, 134, 38), ledge(75, 114, 37), ledge(130, 127, 29)],
    pickups:[mint(66, 125), mint(94, 105), mint(145, 118), mint(170, 117), mint(214)],
    enemies:[foe(103), foe(224, 'jelly')]},
  mezzanines: {gaps:[[72, 111], [191, 227]], ledges:[ledge(112, 134, 31), ledge(140, 114, 44)],
    pickups:[mint(49), mint(91, 118), mint(126, 125), mint(163, 105), mint(243)],
    enemies:[foe(163, 'jelly')]},
  gallery: {ledges:[ledge(54, 130, 42), ledge(94, 109, 39), ledge(141, 131, 43), ledge(179, 114, 44)],
    pickups:[mint(75, 121), mint(111, 100), mint(158, 122), mint(198, 105), heart(239)],
    enemies:[foe(134), foe(164, 'jelly'), foe(223)]},
  lanterns: {gaps:[[104, 152]], ledges:[ledge(59, 132, 31), ledge(160, 134, 36), ledge(191, 114, 44)],
    pickups:[mint(74, 123), mint(126, 118), mint(177, 125), mint(218, 105), mint(245)],
    enemies:[foe(61, 'jelly'), foe(189)]},
  gate: {ledges:[ledge(33, 131, 36), ledge(68, 111, 33), ledge(109, 128, 28)],
    pickups:[mint(51, 122), mint(85, 102), mint(124, 119), heart(143), mint(239)],
    enemies:[foe(151, 'jelly', true), foe(207, 'soldier', true)]}
};

const workshop = {
  intro: {belts:[[39, 124, 1], [126, 195, -1]], ledges:[vat(104, 122, 31), vat(158, 130, 31)],
    pickups:[mint(65), mint(119, 113), mint(173, 121), mint(215), mint(242)],
    hazards:[vent(199, .7)], enemies:[foe(228, 'jelly')]},
  kettles: {belts:[[27, 92, -1], [136, 239, 1]], gaps:[[95, 128]],
    ledges:[vat(50, 130, 35), vat(150, 135, 37), vat(185, 114, 36)],
    pickups:[mint(67, 121), mint(112, 117), mint(165, 126), mint(203, 105), heart(247)],
    hazards:[vent(218, 1.1)], enemies:[foe(147, 'jelly'), foe(232, 'soldier')]},
  stacks: {belts:[[19, 77, 1], [107, 175, -1]], gaps:[[179, 221]], ledges:[vat(63, 132, 38), vat(105, 113, 35), ledge(143, 133, 30)],
    pickups:[heart(42),mint(82, 123), mint(124, 104), mint(158, 124), mint(202, 118), mint(242)],
    hazards:[vent(34, .4), vent(151, 1.5)], enemies:[foe(95, 'jelly'), foe(230, 'soldier')]},
  bridge: {gaps:[[94, 131]], belts:[[151, 238, -1]], ledges:[vat(49, 133, 40), vat(128, 134, 38), vat(163, 115, 39)],
    pickups:[heart(33),mint(68, 124), mint(112, 117), mint(146, 125), mint(182, 106), mint(236)],
    hazards:[vent(213, .2)], enemies:[foe(72, 'soldier'), foe(195, 'jelly')]},
  racks: {belts:[[29, 94, 1], [96, 166, -1]], ledges:[ledge(54, 129, 37), ledge(92, 112, 42), ledge(139, 130, 41), ledge(177, 110, 39)],
    pickups:[mint(73, 120), mint(111, 103), mint(157, 121), mint(198, 101), heart(238)],
    hazards:[vent(122, .8), vent(187, 1.7)], enemies:[foe(138, 'jelly'), foe(222, 'soldier')]},
  boilers: {gaps:[[151, 193]], belts:[[25, 111, -1], [194, 257, 1]], ledges:[ledge(71, 135, 34), ledge(101, 115, 34), ledge(126, 133, 27)],
    pickups:[heart(18),mint(53), mint(116, 106), mint(138, 124), mint(171, 119), mint(237)],
    hazards:[vent(121, 1.7), vent(222, .8)], enemies:[foe(66, 'soldier'), foe(214, 'jelly')]},
  gate: {belts:[[30, 77, 1], [110, 148, -1]], ledges:[ledge(24, 131, 34), ledge(70, 111, 32), ledge(104, 129, 41)],
    pickups:[mint(43, 122), mint(86, 102), mint(125, 120), heart(154), mint(240)],
    hazards:[vent(84, .55)], enemies:[foe(164, 'jelly', true), foe(214, 'soldier', true)]}
};

export const AREA_NAMES = ['Frosting Arcade', 'Candy Workshop', 'Evergreen Hall'];
export const HINTS = [
  ['A D / ARROWS  MOVE', 'SPACE  JUMP', 'J  STAFF    K  GUMDROP', 'BEAT THE DOOR GUARDS'],
  ['BELTS PUSH BOTH WAYS', 'WATCH FOR STEAM', 'BEAT THE DOOR GUARDS'],
  ['THE NUTCRACKER', 'JUMP THE CHARGE', 'STRIKE WHEN IT STUMBLES']
];

function assemble(area, pieces) {
  const platforms = [], hazards = [], pickups = [], enemies = [], gaps = [];
  pieces.forEach((piece, i) => {
    const x0 = i * CHUNK;
    const points = new Set([0, CHUNK]);
    const holes = piece.gaps || [], belts = piece.belts || [];
    for (const [a, b] of [...holes, ...belts]) { points.add(a); points.add(b); }
    const edges = [...points].sort((a, b) => a - b);
    for (let j = 1; j < edges.length; j++) {
      const a = edges[j-1], b = edges[j], mid = (a+b)/2;
      if (holes.some(([lo, hi]) => mid >= lo && mid < hi)) continue;
      const belt = belts.find(([lo, hi]) => mid >= lo && mid < hi);
      const prev = platforms.at(-1);
      if (!belt && prev?.kind === 'ground' && prev.x + prev.w === x0 + a) prev.w += b-a;
      else platforms.push({x:x0+a, y:FLOOR, w:b-a, h:SIZE-FLOOR+3, kind:belt?'belt':'ground', dir:belt?.[2] || 1});
    }
    for (const item of piece.ledges || []) platforms.push({...item, x:x0+item.x});
    for (const item of piece.hazards || []) hazards.push({...item, x:x0+item.x});
    for (const item of piece.pickups || []) pickups.push({...item, x:x0+item.x, id:`${area}:${i}:${item.x}`});
    for (const item of piece.enemies || []) enemies.push({...item, x:x0+item.x});
    for (const [a,b] of holes) gaps.push([x0+a,x0+b]);
  });
  const checkpoints=pieces.map((_,i)=>i%3===0&&i>0?i*CHUNK+15:null).filter(x=>x!==null);
  return {name:AREA_NAMES[area], width:pieces.length*CHUNK, platforms, hazards, pickups, enemies, gaps, checkpoints};
}

function showcaseLevel(area,width,{spawn=16,gaps=[],belts=[],ledges=[],hazards=[],pickups=[],enemies=[],...rest}={}) {
  const edges=[...new Set([0,width,...gaps.flat(),...belts.flatMap(b=>b.slice(0,2))])].sort((a,b)=>a-b);
  const platforms=[...ledges];
  for (let i=1;i<edges.length;i++) {
    const lo=edges[i-1], hi=edges[i];
    if (gaps.some(([a,b])=>lo>=a&&hi<=b)) continue;
    const belt=belts.find(([a,b])=>lo>=a&&hi<=b);
    platforms.push({x:lo,y:FLOOR,w:hi-lo,h:SIZE-FLOOR+3,kind:belt?'belt':'ground',dir:belt?.[2]||1});
  }
  return {name:AREA_NAMES[area],width,spawn,gaps,platforms,hazards,enemies,
    pickups:pickups.map(p=>({...p,id:`showcase:${area}:${p.x}`})),...rest};
}

function makeShowcase() {
  return [
    showcaseLevel(0,246,{spawn:171,ledges:[ledge(122,130,34)],pickups:[mint(207)]}),
    showcaseLevel(1,475,{exitX:382,gaps:[[147,184],[296,318]],belts:[[102,147,1],[184,232,-1],[318,350,1]],
      ledges:[vat(178,135,30),vat(229,119,32),vat(276,126,23),vat(313,117,33)], hazards:[vent(232,.27)],
      pickups:[mint(38),mint(96),mint(162,117),mint(196,126),mint(251,110),mint(276),mint(328,108)],
      enemies:[foe(80),foe(260,'jelly')]}),
    showcaseLevel(2,1120,{arena:890,arenaCenterX:982,bossX:1002,
      boss:{w:29,h:37,hp:6,idle:.43,windup:.56,charge:.50,toss:.50,recovery:1.22,guard:.39,defeat:1.20,
        minX:929,maxX:1034},
      gaps:[[111,143],[387,422],[670,712]], ledges:[ledge(131,132,42),ledge(164,113,36),
        ledge(275,131,46),ledge(414,132,41),ledge(450,115,42),ledge(570,128,43),
        ledge(702,134,40),ledge(740,116,41),ledge(784,132,33)],
      pickups:[mint(40),mint(93),mint(126,118),mint(151,123),mint(183,104),mint(250),mint(295,122),
        mint(366),mint(404,117),mint(438,122),mint(475,106),mint(544),mint(592,119),mint(646),
        mint(690,117),mint(730,125),mint(766,107),mint(806,123),heart(825),mint(868),mint(916)],
      enemies:[foe(204),foe(330,'jelly'),foe(520,'jelly'),foe(630,'mint'),foe(791,'soldier')]})
  ];
}

export function makeLevels(shortRoute,showcase=false) {
  if (showcase) return makeShowcase();
  const a = arcade, w = workshop;
  const hallWidth = shortRoute ? 352 : 520;
  const hallStart = hallWidth - 183;
  return [
    assemble(0, shortRoute ? [a.intro, a.bridges, a.mezzanines, a.lanterns, a.gate] :
      [a.intro, a.bridges, a.balconies, a.mezzanines, a.gallery, a.lanterns, a.bridges,
        a.mezzanines, a.balconies, a.gallery, a.lanterns, a.bridges, a.gate]),
    assemble(1, shortRoute ? [w.intro, w.kettles, w.bridge, w.gate] :
      [w.intro, w.kettles, w.stacks, w.bridge, w.racks, w.boilers, w.kettles, w.bridge, w.stacks, w.racks, w.boilers, w.kettles, w.gate]),
    {name:AREA_NAMES[2], width:hallWidth, arena:hallStart, arenaCenterX:hallWidth-95, bossX:hallWidth-62, hazards:[], gaps:[],
      platforms:[{x:0,y:FLOOR,w:hallWidth,h:SIZE-FLOOR+3,kind:'ground',dir:1},
        ledge(53, 124, 39), ledge(101, 111, 29)],
      pickups:[mint(43), mint(73, 115), mint(115, 102), mint(hallStart-11), heart(hallStart+14), mint(hallWidth-17)],
      enemies:shortRoute ? [] : [foe(152,'soldier'), foe(209,'jelly'), foe(257,'soldier')]}
  ];
}
