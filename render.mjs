import { createRenderer as pixelcoreRenderer, setFrame } from './engine/pixelcore.js';
import { bakeArt, SIZE } from './art.mjs';
import { drawAction } from './art-actors.mjs';
import { drawUi, drawScreenEffects } from './art-ui.mjs';

export function createRenderer(canvas, {autoResize=true}={}) {
  setFrame(SIZE,SIZE);
  const renderer=pixelcoreRenderer(canvas,{
    width:SIZE,height:SIZE,autoResize,subpixel:false,quality:'med',
    // Analytic lamps + bounced bloom retain the chosen lighting at fast capture rates.
    passes:{gi:false,shafts:false},skyMap:false,letterbox:[.10,.064,.11],
  });
  const bakes=new Map(), camera={x:0,y:0};
  let current=null;
  const geometryKey=frame=>`${frame.area}:${frame.areaWidth}:${frame.arenaCenterX}:${frame.platforms.map(p=>`${p.x},${p.y},${p.w},${p.h},${p.kind},${p.prop??''}`).join(';')}`;
  let priorPlatforms=null, priorWidth=null, priorArea=null, priorCenter=null, priorKey=null;
  function getBake(frame) {
    if(frame.platforms!==priorPlatforms || frame.areaWidth!==priorWidth || frame.area!==priorArea || frame.arenaCenterX!==priorCenter){
      priorPlatforms=frame.platforms; priorWidth=frame.areaWidth; priorArea=frame.area; priorCenter=frame.arenaCenterX;
      priorKey=geometryKey(frame);
    }
    let art=bakes.get(priorKey);
    if(!art){
      art=bakeArt(frame);
      bakes.set(priorKey,art);
    }
    return art;
  }
  function draw(frame,{hud=true}={}) {
    const art=getBake(frame), cam=frame.camera;
    if(art!==current) {
      current=art;
      renderer.setEnvironment(art.environment);
      renderer.setLayers(art.layers);
      renderer.preloadPalette(art.environment.palette);
    }
    camera.x=Math.round(cam.x);
    camera.y=Math.round(cam.y);
    renderer.setScreenShake(Math.round(frame.shake?.x||0),Math.round(frame.shake?.y||0));
    renderer.begin(camera,frame.time);
    drawAction(renderer,frame,art);
    if(hud) drawUi(renderer.ui,frame);
    drawScreenEffects(renderer.ui,frame);
    renderer.end();
  }
  return {
    draw,
    renderer,
    capture:(view='final',scale=1)=>renderer.captureDataURL(view,scale),
  };
}
