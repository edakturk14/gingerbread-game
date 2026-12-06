const NOTES = {
  start:[391.99,523.25,659.25], area:[440,587.33,739.99], jump:[294,494], slash:[288,188],
  throw:[587,783], hit:[147,196], pop:[330,440,587], hurt:[165,123], fall:[196,131,98],
  mint:[784,1047,1319], heart:[523,659,784], steam:[139,155], boss:[131,165,196],
  warn:[247,247], stomp:[98,65], clear:[262,330,392,523],
  win:[523.25,659.25,783.99,1046.5,783.99,1046.5,1318.5],
};

export function createSound(initiallyMuted) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx, output, muted=initiallyMuted;
  function unlock() {
    if (!Audio || muted) return;
    if (!ctx) {
      try {
        ctx=new Audio();
        output=ctx.createGain();
        output.gain.value=.55;
        output.connect(ctx.destination);
      } catch { return; }
    }
    if (ctx.state==='suspended') ctx.resume().catch(()=>{});
  }
  function play(name) {
    if (!ctx || ctx.state!=='running' || muted) return;
    const notes=NOTES[name];
    if (!notes) return;
    const now=ctx.currentTime, deep=['hurt','fall','steam','boss','warn','stomp','hit'].includes(name);
    const duration=name==='win'?.30:deep?.115:.095;
    for (let i=0;i<notes.length;i++) {
      const osc=ctx.createOscillator(), gain=ctx.createGain();
      const t=now+i*(name==='win'?.115:deep?.06:.035);
      osc.type=deep?'triangle':'sine';
      osc.frequency.value=notes[i];
      if (name==='slash'||name==='stomp') osc.frequency.exponentialRampToValueAtTime(notes[i]*.62,t+duration);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(deep?.10:.13,t+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(gain);
      gain.connect(output);
      osc.start(t);
      osc.stop(t+duration+.01);
    }
  }
  function toggle() {
    muted=!muted;
    if (output) output.gain.setTargetAtTime(muted?0:.55,ctx.currentTime,.015);
    unlock();
    return muted;
  }
  return {unlock,play,toggle};
}
