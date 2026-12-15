const data=await fetch('./timeline.json').then(r=>{if(!r.ok)throw Error('Timeline unavailable');return r.json()});
const {duration,scenes:original}=data;let scenes=structuredClone(original),active=-1,selected=0;const $=id=>document.getElementById(id),a=$('audio'),stage=$('stage');
const images=[...Array.from({length:20},(_,i)=>String(i+1).padStart(2,'0')),'21A','21B','22A','22B','22C','23A','23B','23C'];
const media=Object.fromEntries(images.map(k=>[k,'assets/images/'+k+'.png']));Object.assign(media,{'21A':'assets/images/21A.jpg',logo:'assets/branding/logo.png',narration:'assets/audio/narration.mp3'});a.src=media.narration;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');const end=i=>scenes[i+1]?.start??duration;const key=i=>String(i+1).padStart(2,'0');
function image(k){const el=document.createElement('img');el.src=media[k];el.alt='Scene '+k+' — media unavailable if not loaded';return el}

/* Phase 03 / Batch 01: audio-clock-driven motion, scenes 01–04 only. */
const clamp01=n=>Math.max(0,Math.min(1,n));
const ease01=n=>{n=clamp01(n);return n*n*(3-2*n)};
function motionLayer(parent,style={}){const el=document.createElement('div');Object.assign(el.style,{position:'absolute',pointerEvents:'none',...style});parent.append(el);return el}
function motionText(parent,content,style={}){const el=motionLayer(parent,{color:'#fff',fontFamily:'system-ui,sans-serif',fontWeight:'750',lineHeight:'1.08',...style});el.textContent=content;return el}
function batchOneLayout(i){
 const img=image(key(i));Object.assign(img.style,{position:'absolute',inset:'0',transformOrigin:i===2?'50% 55%':'50% 48%',willChange:'transform'});stage.append(img);
 const overlay=motionLayer(stage,{inset:'0',overflow:'hidden',containerType:'inline-size'});
 const cues=[];
 const cue=(el,start,finish,offset=12)=>cues.push({el,start,finish,offset});
 if(i===0){
  motionLayer(overlay,{inset:'0 0 62%',background:'linear-gradient(rgba(30,21,27,.62),transparent)'});
  const title=motionText(overlay,'Meet Clara.',{left:'9%',right:'8%',top:'13%',fontSize:'11cqw',letterSpacing:'-.045em',textShadow:'0 2px 12px #38233166'});
  cue(title,0.01,0.18,24);
 }else if(i===1){
  // Centered editorial title: each word enters independently and stays until the whole phrase exits.
  const headline=motionLayer(overlay,{left:'8%',right:'8%',top:'50%',transform:'translateY(-50%)',textAlign:'center',fontFamily:'Georgia, Times New Roman, serif',fontWeight:'bold',lineHeight:'1.03',letterSpacing:'-.045em',color:'#fff',textShadow:'0 2px 4px #302032,0 0 13px #302032aa'});
  const lead=document.createElement('div');Object.assign(lead.style,{display:'flex',justifyContent:'center',gap:'.22em',whiteSpace:'nowrap',fontSize:'7.7cqw',fontStyle:'normal'});
  headline.append(lead);
  const words=['Clara','is','naturally','creative.'];
  const starts=[.015,.075,.115,.205];
  words.forEach((word,j)=>{
   const el=document.createElement('span');el.textContent=word;
   Object.assign(el.style,{display:'inline-block',color:j===3?'#ffd47e':'#fff',fontSize:j===3?'13cqw':'inherit',fontStyle:j===3?'italic':'normal'});
   (j===3?headline:lead).append(el);
   cue(el,starts[j],starts[j]+.045,24);
   Object.assign(cues[cues.length-1],{exitStart:.325,exitEnd:.385});
  });
  const labels=['Colours','Textures','Beautiful spaces'];
  const swatches=['#d5a0ad','#e6d6bd','#829686'];
  labels.forEach((label,j)=>{
   const item=motionLayer(overlay,{left:'8%',top:(13+j*7)+'%',display:'flex',alignItems:'center',gap:'2cqw',padding:'2cqw 3cqw',borderRadius:'1.5cqw',background:'rgba(255,255,255,.94)',color:'#342832',fontSize:'5cqw',fontWeight:'650',boxShadow:'0 2px 10px #0002'});
   const icon=document.createElement('span');Object.assign(icon.style,{width:'3.5cqw',height:'3.5cqw',borderRadius:j===0?'50%':'20%',background:swatches[j],display:'inline-block',border:j===1?'1px dashed #79695c':'none'});item.append(icon,document.createTextNode(label));
   cue(item,[.39,.57,.72][j],[.43,.61,.76][j],24);
  });
 }else if(i===2){
  // Scene 03: accumulate words in a fixed editorial composition, held through the cut.
  const headline=motionLayer(overlay,{left:'7%',right:'7%',top:'50%',transform:'translateY(-50%)',textAlign:'center',fontFamily:'Georgia, Times New Roman, serif',fontWeight:'bold',lineHeight:'1.08',letterSpacing:'-.045em',color:'#fff',textShadow:'0 2px 4px #302032,0 0 13px #302032aa'});
  const lines=[['One','day,'],['Clara','furnishes','her'],['apartment.']];
  const starts=[.015,.10,.24,.36,.49,.57];
  let j=0;
  lines.forEach((words,k)=>{
   const line=document.createElement('div');Object.assign(line.style,{display:'flex',justifyContent:'center',gap:'.22em',whiteSpace:'nowrap',fontSize:k===2?'12cqw':k===0?'7.7cqw':'7.3cqw',fontStyle:k===2?'italic':'normal',color:k===2?'#ffd47e':'#fff'});headline.append(line);
   words.forEach(word=>{
    const el=document.createElement('span');el.textContent=word;el.style.display='inline-block';line.append(el);
    cue(el,starts[j],starts[j]+.08,24);j++;
   });
  });
 }else if(i===3){
  // A single continuous image morph into a mock social post; all geometry follows the audio clock.
  const backdrop=motionLayer(overlay,{inset:'0',background:'linear-gradient(145deg,#ead9df,#f9f0e7 58%,#c6b5c4)',opacity:'0'});
  const phone=motionLayer(overlay,{left:'16%',top:'10%',width:'68%',height:'80%',borderRadius:'7cqw',background:'#232126',boxShadow:'0 5cqw 9cqw #382a4544',overflow:'hidden',opacity:'0'});
  const screen=motionLayer(phone,{inset:'1.6cqw',borderRadius:'5.5cqw',background:'#fff',overflow:'hidden'});
  motionLayer(screen,{top:'1.3%',left:'35%',width:'30%',height:'2.2%',background:'#232126',borderRadius:'3cqw'});
  const brand=motionText(screen,'Instagram',{left:'7%',top:'6%',fontFamily:'Georgia,serif',fontStyle:'italic',fontSize:'6cqw',color:'#242126'});
  const profile=motionLayer(screen,{left:'7%',right:'7%',top:'15%',height:'8%',display:'flex',alignItems:'center',gap:'2cqw',fontSize:'3.5cqw',fontWeight:'700',color:'#302b31'});
  const avatar=document.createElement('span');Object.assign(avatar.style,{width:'6cqw',height:'6cqw',borderRadius:'50%',background:'#d5a0ad',display:'grid',placeItems:'center'});avatar.textContent='C';profile.append(avatar,document.createTextNode('Clara'));
  const slot=motionLayer(screen,{left:'0',right:'0',top:'25%',height:'49%',background:'#e9e2dc',overflow:'hidden'});
  const post=image('04');Object.assign(post.style,{objectFit:'cover',width:'100%',height:'100%'});slot.append(post);
  const actions=motionText(screen,'♡   ▢   ➤',{left:'6%',top:'76%',fontSize:'6cqw',color:'#242126',letterSpacing:'.07em'});
  const posted=motionText(screen,'Just posted',{left:'7%',top:'86%',fontSize:'3.8cqw',color:'#4b3b46'});
  const flying=motionLayer(overlay,{left:'0',top:'0',width:'100%',height:'100%',overflow:'hidden',transformOrigin:'center',willChange:'transform,left,top,width,height'});
  const photo=image('04');Object.assign(photo.style,{objectFit:'cover',width:'100%',height:'100%'});flying.append(photo);
  stage._phoneMorph={backdrop,phone,screen,slot,post,flying,posted,overlay};

 }
 stage._batchOne={img,cues,i};
}
function batchOneTick(i,t){
 const state=stage._batchOne;if(!state||state.i!==i)return;
 const p=clamp01((t-scenes[i].start)/Math.max(.1,end(i)-scenes[i].start)),e=ease01(p);
 if(i===3&&stage._phoneMorph){
 const m=stage._phoneMorph, w=m.overlay.clientWidth,h=m.overlay.clientHeight;
 if(w>0&&h>0){
  const appear=ease01((p-.10)/.22),travel=ease01((p-.08)/.49);
  m.backdrop.style.opacity=String(appear);
  m.phone.style.opacity=String(appear);
  m.phone.style.transform='translateY('+((1-appear)*14)+'%) scale('+(.89+.11*appear)+')';
  // Measure the actual post aperture so the traveling photograph lands precisely inside it.
  const base=m.overlay.getBoundingClientRect(),target=m.slot.getBoundingClientRect();
  const sx=base.width/w||1,sy=base.height/h||1;
  const tx=(target.left-base.left)/sx,ty=(target.top-base.top)/sy,tw=target.width/sx,th=target.height/sy;
  const mid=Math.sin(Math.PI*travel);
  m.flying.style.left=(tx*travel)+'px';
  m.flying.style.top=(ty*travel-h*.075*mid)+'px';
  m.flying.style.width=(w+(tw-w)*travel)+'px';
  m.flying.style.height=(h+(th-h)*travel)+'px';
  m.flying.style.borderRadius=(mid*w*.055)+'px';
  m.flying.style.transform='rotate('+(-9*mid)+'deg) scale('+ (1-.025*mid)+')';
  m.flying.style.boxShadow=mid>0?'0 8px 24px rgba(40,25,35,'+(.22*mid)+')':'none';
  const dock=p>=.57;
  m.flying.style.visibility=dock?'hidden':'visible';
  m.post.style.visibility=dock?'visible':'hidden';
  m.posted.style.opacity=String(ease01((p-.59)/.10));
  state.img.style.visibility='hidden';
 }
 return;
 }
 const scale=[1+.065*e,1.08+.025*e,1.10-.10*e,1+.07*e][i];
 const dx=i===1?(-2+4*e):0;
 state.img.style.transform='translateX('+dx+'%) scale('+scale+')';
 for(const c of state.cues){const q=clamp01((p-c.start)/(c.finish-c.start));const z=q-1;const v=1+2.15*z*z*z+1.15*z*z;const out=c.exitStart===undefined?0:ease01((p-c.exitStart)/(c.exitEnd-c.exitStart));c.el.style.opacity=String(Math.min(1,q*5)*(1-out));c.el.style.transform='translateX('+((v-1)*c.offset-14*out)+'px) scale('+(.88+.12*v-.04*out)+')';c.el.style.transformOrigin='left center';}
}

function layout(i){stage.querySelectorAll('video').forEach(v=>v.pause());stage.replaceChildren();stage._batchOne=null;stage._phoneMorph=null;if(i<4){batchOneLayout(i)}else if(i<20){stage.append(image(key(i)))}else if(i===20){const c=document.createElement('div');Object.assign(c.style,{display:'grid',gridTemplateRows:'minmax(0,1fr) minmax(0,0.65fr) minmax(0,1fr)',width:'100%',height:'100%',background:'#fff',padding:'8px'});const top=image('21A'),bottom=image('21B'),space=document.createElement('div');top.alt='Port Harcourt aerial overview';bottom.alt='RIDA location map';for(const el of [top,bottom])Object.assign(el.style,{objectFit:'contain',minHeight:'0',width:'100%',height:'100%'});space.setAttribute('aria-hidden','true');c.append(top,space,bottom);stage.append(c)}else if(i<23){const c=document.createElement('div');c.className='triple';['A','B','C'].forEach(s=>c.append(image(key(i)+s)));stage.append(c)}else{const c=document.createElement('div');c.className='wall';images.forEach(k=>c.append(image(k)));stage.append(c)}}
function sync(force=false){const t=a.currentTime;const i=Math.max(0,scenes.findLastIndex(s=>s.start<=t+.0001));if(i!==active){active=i;selected=i;layout(i);$('current').textContent='Scene '+key(i)+' · '+scenes[i].title;$('script').textContent=scenes[i].script;document.querySelectorAll('[data-index]').forEach(e=>e.classList.toggle('active',+e.dataset.index===i));force=true}batchOneTick(i,t);for(const v of stage.querySelectorAll('video')){if(v.readyState>=1&&Number.isFinite(v.duration)&&v.duration>0){const target=(t-scenes[i].start)%v.duration;if(force||Math.abs(v.currentTime-target)>.22)v.currentTime=target;if(a.paused)v.pause();else if(v.paused)v.play().catch(()=>{})}}$('seek').value=t;$('clock').textContent=fmt(t)+' / '+fmt(duration);$('play').textContent=a.paused?'▶ Play':'Ⅱ Pause'}
function go(t){a.currentTime=Math.max(0,Math.min(t,duration));sync(true)}
function setCut(i,v){if(i===0||!Number.isFinite(v)||v<=scenes[i-1].start+.1||v>=end(i)-.1){$('status').textContent='Cut must remain between adjacent scene starts.';draw();return}scenes[i].start=Math.round(v*100)/100;$('status').textContent='Scene '+key(i)+' starts at '+scenes[i].start.toFixed(2)+' s.';draw();active=-1;sync(true)}
function draw(){let l=$('list'),strip=$('strip');l.replaceChildren();strip.replaceChildren();scenes.forEach((s,i)=>{let b=document.createElement('button');b.dataset.index=i;b.style.flexGrow=end(i)-s.start;b.title=key(i)+' '+s.title;b.setAttribute('aria-label',b.title);b.onclick=()=>go(s.start);strip.append(b);let r=document.createElement('div');r.className='scene';r.dataset.index=i;r.append(image(i<20?key(i):i===23?'01':key(i)+'A'));let d=document.createElement('div'),st=document.createElement('strong'),sm=document.createElement('small');st.textContent=key(i)+' · '+s.title;sm.textContent=fmt(s.start)+' – '+fmt(end(i))+' · '+(end(i)-s.start).toFixed(2)+'s';d.append(st,sm);r.append(d);let n=document.createElement('input');n.type='number';n.step='.01';n.min=0;n.max=duration;n.value=s.start.toFixed(2);n.disabled=i===0;n.setAttribute('aria-label','Start seconds for scene '+key(i));n.onclick=e=>e.stopPropagation();n.onfocus=()=>selected=i;n.onchange=()=>setCut(i,+n.value);r.append(n);r.onclick=()=>go(s.start);l.append(r)});document.querySelectorAll('[data-index]').forEach(e=>e.classList.toggle('active',+e.dataset.index===active))}
$('play').onclick=()=>{if(a.paused){if(a.ended)go(0);a.play().catch(e=>$('status').textContent='Audio unavailable: '+e.message)}else a.pause()};$('seek').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(scenes[Math.max(0,active-1)].start);$('next').onclick=()=>go(scenes[Math.min(23,active+1)].start);$('full').onclick=()=>stage.requestFullscreen?.();$('mark').onclick=()=>setCut(selected,a.currentTime);$('reset').onclick=()=>{scenes=structuredClone(original);active=-1;draw();sync(true)};$('save').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify({duration,scenes},null,2)],{type:'application/json'}));let l=document.createElement('a');l.href=u;l.download='RIDA_Phase01_Timing.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('local').onchange=e=>{a.pause();for(const f of e.target.files){const k=f.name.replace(/\.[^.]+$/,'');if(k in media)media[k]=URL.createObjectURL(f)}a.src=media.narration;active=-1;draw();sync(true);$('status').textContent='Local assets selected.'};['play','pause','seeked','ended','loadedmetadata','timeupdate'].forEach(e=>a.addEventListener(e,()=>sync(e==='seeked')));stage.addEventListener('loadedmetadata',()=>sync(true),true);draw();sync(true);$('status').textContent='Provisional timeline loaded.';function loop(){if(!a.paused)sync();requestAnimationFrame(loop)}requestAnimationFrame(loop);