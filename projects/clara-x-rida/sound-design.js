/* Phase 04: original synthesized sound design. No external audio assets.
   All cue positions refer to the visual animation's existing scene-relative clock. */
export function createSoundDesign(audio,getScenes,getEnd,offlineContext=null){
 const C=window.AudioContext||window.webkitAudioContext;
 let ctx,master,noise,lastTime=null,next=0,events=[],active=new Set(),volume=.78,enabled=true,scheduledSignature='';
 const cues=[
 [[.01,'soft',.42]],
 [[.015,'type',.30],[.075,'type',.24],[.115,'type',.27],[.205,'warm',.44],[.39,'pop',.42],[.57,'pop',.40],[.72,'pop',.45]],
 [[.015,'type',.26],[.10,'type',.22],[.24,'type',.28],[.36,'type',.24],[.49,'type',.21],[.57,'warm',.42]],
 [[.08,'whoosh',.55],[.57,'snap',.66],[.62,'chime',.38]],
 [[.04,'pop',.42],[.07,'digital',.42],[.10,'pop',.37],[.17,'pop',.32],[.19,'digital',.38],[.24,'pop',.33],[.30,'pop',.38],[.34,'digital',.42],[.38,'pop',.32],[.45,'pop',.35],[.52,'pop',.32],[.59,'pop',.34],[.66,'pop',.33],[.82,'chime',.44]],
 [[.12,'message',.65],[.40,'message',.60],[.65,'message',.58]],
 [[.025,'type',.35],[.10,'warm',.40],[.22,'pop',.27],[.25,'air',.45],[.30,'tick',.25],[.335,'tick',.25],[.37,'tick',.25],[.39,'snap',.32],[.71,'whoosh',.50],[.75,'tick',.35],[.80,'tick',.35],[.85,'tick',.35],[.93,'chime',.42]],
 [[.08,'whoosh',.44],[.28,'check',.54],[.38,'check',.54],[.48,'check',.54],[.50,'stamp',.78]],
 [[.05,'type',.29],[.09,'type',.24],[.15,'digital',.43],[.18,'whoosh',.42],[.31,'tick',.22],[.41,'tick',.22],[.51,'tick',.22],[.66,'check',.50],[.70,'spark',.44]],
 [[.04,'check',.48],[.16,'chime',.45],[.32,'whoosh',.45],[.40,'pop',.44],[.495,'pop',.43],[.59,'pop',.43],[.685,'pop',.44],[.78,'pop',.45]],
 [[.02,'type',.22],[.12,'type',.24],[.28,'warm',.33],[.43,'reverse',.42],[.54,'type',.30],[.67,'type',.24],[.80,'low',.70]],
 [[.025,'paper',.50],[.15,'pop',.35],[.23,'whoosh',.46],[.27,'cost',.53],[.385,'cost',.53],[.50,'cost',.58],[.63,'low',.55],[.85,'alert',.48]],
 [[.10,'paper',.40],[.18,'snap',.45],[.53,'snap',.46],[.72,'alert',.57]],
 [[.04,'paper',.40],[.09,'snap',.42],[.34,'snap',.48],[.65,'alert',.56]],
 [[.05,'message',.48],[.19,'pop',.45],[.34,'pop',.45],[.49,'alert',.47],[.62,'low',.51],[.76,'tick',.29],[.85,'tick',.27],[.93,'tick',.26]],
 [[.06,'message',.52],[.25,'message',.51],[.32,'paper',.35],[.47,'message',.52],[.565,'cost',.34],[.65,'cost',.34],[.735,'cost',.34],[.82,'cost',.38]],
 [[.08,'digital',.53],[.33,'whoosh',.56],[.50,'spark',.44],[.81,'low',.56]],
 [[.06,'paper',.46],[.12,'rise',.45],[.32,'cost',.51],[.72,'low',.42]],
 [[.08,'soft',.29],[.185,'warm',.35]],
 [[.18,'type',.28],[.30,'warm',.35],[.50,'reverse',.38],[.55,'whoosh',.60],[.61,'check',.40],[.668,'check',.40],[.726,'check',.40],[.784,'check',.40],[.842,'check',.45],[.92,'rise',.49]],
 [['s:.142','stomp',.70],['s:.426','stomp',.65],['s:.692','stomp',.76],['s:.922','hero',1],['s:1.88','reverse',.73,-.55],['s:2.66','type',.45],['s:3.42','stamp',.58],['s:5.15','snap',.68,-.4],['s:5.34','snap',.68,.4],['s:6.0','snap',.68,-.4],['s:6.1','whoosh',.53],['s:6.76','whoosh',.55]],
 [[.01,'type',.43],[.055,'stamp',.55],[.17,'snap',.72,-.4],[.43,'snap',.72,.4],[.70,'snap',.72,-.4]],
 [[.015,'stomp',.57],[.045,'snap',.54,-.4],[.075,'stomp',.57],[.10,'snap',.54,.4],[.20,'reverse',.50],[.22,'stomp',.62],[.25,'stomp',.64],[.30,'check',.48],[.32,'snap',.54,-.4],[.36,'check',.48],[.39,'snap',.54,.4],[.42,'check',.48],[.48,'check',.50],[.72,'snap',.72],[.78,'hero',.77]],
 [[0,'snap',.42],[.037,'snap',.42],[.074,'snap',.42],[.111,'snap',.42],[.148,'snap',.42],[.185,'snap',.42],[.025,'stomp',.55],[.13,'stomp',.60],[.27,'shimmer',.64],[.55,'hero',.88],[.59,'stamp',.72],[.65,'warm',.55],[.73,'stomp',.76],[.78,'hero',1],[.86,'chime',.60]]
 ];
 function rebuild(){
  const scenes=getScenes();events=cues.slice(0,21).flatMap((row,i)=>scenes[i].removed?[]:row.map(([p,kind,gain,pan=0])=>({t:scenes[i].start+(typeof p==='string'?Number(p.slice(2)):p*(getEnd(i)-scenes[i].start)),kind,gain,pan}))).sort((x,y)=>x.t-y.t);
  scheduledSignature=scenes.map(s=>s.start).join(',');next=0;
 }
 function init(){
  if(!C&&!offlineContext)return false;if(ctx)return true;
  ctx=offlineContext||new C();master=ctx.createGain();master.gain.value=enabled?volume*2.6:0;
  const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-12;compressor.ratio.value=4;compressor.attack.value=.004;compressor.release.value=.12;master.connect(compressor);compressor.connect(ctx.destination);
  noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate);const d=noise.getChannelData(0);let seed=123456789;for(let i=0;i<d.length;i++){seed=(1664525*seed+1013904223)>>>0;d[i]=seed/2147483648-1}
  return true;
 }
 function track(src){active.add(src);src.onended=()=>active.delete(src);}
 function tone(dest,t,f0,f1,dur,gain,type='sine',attack=.004){
  const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(f0,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(g);g.connect(dest);track(osc);osc.start(t);osc.stop(t+dur+.005);
 }
 function air(dest,t,dur,gain,f0,f1,attack=.03,Q=.8){
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=noise;f.type='bandpass';f.Q.value=Q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),t+Math.min(attack,dur*.7));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(f);f.connect(g);g.connect(dest);track(src);src.start(t,0,dur);src.stop(t+dur+.005);
 }
 function effect(e,t){
  const g=e.gain,pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();if(pan.pan)pan.pan.value=e.pan;pan.connect(master);
  const T=(f0,f1,d,v,type='sine',delay=0,attack=.004)=>tone(pan,t+delay,f0,f1,d,v*g,type,attack);
  const N=(d,v,f0,f1,attack=.03,Q=.8,delay=0)=>air(pan,t+delay,d,v*g,f0,f1,attack,Q);
  switch(e.kind){
   case 'type':T(360,170,.055,.065,'triangle');N(.045,.022,2100,900,.004);break;
   case 'tick':T(950,550,.045,.056,'triangle');break;
   case 'soft':T(290,180,.13,.073,'sine');N(.11,.027,800,350,.025);break;
   case 'pop':T(610,235,.095,.095,'sine');T(1100,600,.035,.025,'triangle');break;
   case 'message':T(740,740,.105,.075);T(1030,1030,.16,.064,'sine',.065);break;
   case 'digital':T(1000,520,.07,.063,'triangle');T(1250,950,.09,.045,'sine',.035);break;
   case 'check':T(660,660,.09,.065);T(990,990,.13,.065,'sine',.055);break;
   case 'chime':T(660,660,.19,.06);T(880,880,.22,.054,'sine',.055);T(1320,1320,.24,.032,'sine',.11);break;
   case 'warm':T(392,392,.25,.045);T(587,587,.30,.033,'sine',.045);N(.15,.026,900,500,.035);break;
   case 'spark':T(1100,1100,.15,.035);T(1650,1650,.18,.032,'sine',.05);T(2200,2200,.19,.022,'sine',.10);break;
   case 'air':N(.35,.13,650,2100,.12);break;
   case 'whoosh':N(.27,.19,450,2700,.07);T(170,75,.19,.045);break;
   case 'reverse':N(.23,.18,2400,450,.035);T(190,70,.17,.05);break;
   case 'paper':N(.17,.14,1900,750,.018);N(.06,.06,2800,1500,.004,1,.04);break;
   case 'snap':N(.09,.18,3500,700,.003);T(240,115,.11,.13,'triangle');break;
   case 'cost':T(380,145,.16,.10,'triangle');N(.085,.05,1500,500,.008);break;
   case 'alert':T(230,180,.17,.09,'triangle');T(185,130,.18,.06,'sine',.10);break;
   case 'low':T(106,48,.34,.19);N(.21,.085,700,180,.008);break;
   // Restrained low percussion: shallow pitch movement, soft skin/body, no bright toy-like overtones.
   case 'stamp':T(94,79,.14,.16,'sine',0,.005);T(151,132,.075,.045,'sine',0,.003);N(.08,.075,720,365,.003,.7);break;
   case 'stomp':T(85,65,.25,.22,'sine',0,.007);T(137,116,.11,.065,'sine',0,.004);T(57,51,.29,.055,'sine',.008,.012);N(.115,.085,660,280,.004,.72);break;
   case 'hero':T(79,60,.40,.24,'sine',0,.008);T(126,108,.18,.075,'sine',0,.006);T(54,49,.45,.065,'sine',.01,.014);N(.19,.095,780,260,.006,.7);break;
   case 'rise':N(.52,.12,300,2400,.31);T(100,220,.46,.075,'sine',0,.28);break;
   case 'shimmer':N(.60,.16,900,3800,.25);for(let j=0;j<8;j++)T(400+j*100,320+j*95,.055,.036,'triangle',j*.055);break;
  }
  if(!offlineContext)setTimeout(()=>{try{pan.disconnect()}catch{}},1800);
 }
 function stop(){for(const n of active){try{n.stop()}catch{}}active.clear();lastTime=null;}
 function sync(){
  if(!ctx||ctx.state!=='running'||audio.paused||audio.seeking||!enabled)return;
  const sig=getScenes().map(s=>s.start).join(',');if(sig!==scheduledSignature){stop();rebuild()}
  const t=audio.currentTime,rate=audio.playbackRate||1;
  if(lastTime===null||t<lastTime-.035||t-lastTime>.30){stop();next=events.findIndex(e=>e.t>=t-.035);if(next<0)next=events.length}
  const horizon=t+.085*rate;while(next<events.length&&events[next].t<=horizon){const e=events[next++];if(e.t>=t-.075)effect(e,ctx.currentTime+Math.max(.004,(e.t-t)/rate))}
  lastTime=t;
 }
 async function unlock(){if(!init())return false;try{await ctx.resume();return true}catch{return false}}
 rebuild();audio.addEventListener('pause',stop);audio.addEventListener('seeking',stop);audio.addEventListener('ended',stop);audio.addEventListener('ratechange',stop);audio.addEventListener('waiting',stop);
 return {unlock,sync,async renderOffline(){if(!offlineContext)throw Error('Offline context required');init();rebuild();if(enabled)for(const e of events)effect(e,e.t);return ctx.startRendering()},setVolume(v){volume=Math.max(0,Math.min(1,v));if(master)master.gain.setTargetAtTime(enabled?volume*2.6:0,ctx.currentTime,.025)},setEnabled(v){enabled=!!v;if(!enabled)stop();if(master)master.gain.setTargetAtTime(enabled?volume*2.6:0,ctx.currentTime,.025)},get count(){return events.length}};
}
