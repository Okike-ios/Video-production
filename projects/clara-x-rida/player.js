import {createSoundDesign} from './sound-design.js?v=phase05-export01';
const data=await fetch('./timeline.json').then(r=>{if(!r.ok)throw Error('Timeline unavailable');return r.json()});
const {duration,scenes:original}=data;let scenes=structuredClone(original),active=-1,selected=0;const $=id=>document.getElementById(id),a=$('audio'),stage=$('stage');
const images=[...Array.from({length:20},(_,i)=>String(i+1).padStart(2,'0')),'21A','21B','22A','22B','22C','23A','23B','23C'];
const media=Object.fromEntries(images.map(k=>[k,'assets/images/'+k+'.png']));Object.assign(media,{'21A':'assets/images/21A.jpg',logo:'assets/branding/logo.png',narration:'assets/audio/narration.mp3'});a.src=media.narration;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');const end=i=>scenes[i+1]?.start??duration;const key=i=>String(i+1).padStart(2,'0');
const sfx=createSoundDesign(a,()=>scenes,end);
a.volume=.72;
/* Music begins after the RIDA introduction phrase; scene-local cue follows the logo exit. */
const music=new Audio();music.preload='auto';let musicLevel=.16,musicReady=false,musicEnabled=true,musicCue=2.23;
const musicLoad=Promise.all(Array.from({length:11},(_,i)=>fetch('./assets/audio/music-parts/'+String(i).padStart(2,'0')+'.b64').then(r=>{if(!r.ok)throw Error('Music segment unavailable');return r.text()}))).then(parts=>{const bytes=Uint8Array.from(atob(parts.join('').replace(/\s/g,'')),c=>c.charCodeAt(0));if(bytes.length!==3622034)throw Error('Music size mismatch');music.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));musicReady=true;}).catch(e=>{$('status').textContent='Music unavailable: '+e.message});
function syncMusic(){const t=a.currentTime,start=scenes[20].start+musicCue;const target=t-start;if(!musicReady||!musicEnabled||a.paused||a.seeking||target<0||t>=duration){if(!music.paused)music.pause();return}if(!Number.isFinite(music.duration))return;const pos=target%music.duration;const fade=Math.min(1,Math.max(0,target/.18),Math.max(0,(duration-t)/1.2));music.volume=musicLevel*fade;if(Math.abs(music.currentTime-pos)>.20)music.currentTime=pos;music.playbackRate=a.playbackRate;if(music.paused)music.play().catch(()=>{});}
['pause','seeking','ended','waiting'].forEach(ev=>a.addEventListener(ev,()=>music.pause()));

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


/* Phase 03 / Batch 02 — independent audio-clock choreography for scenes 05–10. */
function batchTwoLayout(i){
 const img=image(i===9?'11':key(i));Object.assign(img.style,{position:'absolute',inset:'0',transformOrigin:'50% 50%',willChange:'transform'});stage.append(img);
 const overlay=motionLayer(stage,{inset:'0',overflow:'hidden',containerType:'inline-size'});
 const entries=[],updates=[];
 const enter=(el,start,span=.07,dir=1,exit=null)=>{entries.push({el,start,span,dir,exit});return el};
 const card=(style={})=>motionLayer(overlay,{background:'rgba(255,255,255,.96)',color:'#342832',borderRadius:'3cqw',padding:'3cqw',boxShadow:'0 2cqw 6cqw #34283235',font:'650 4.5cqw system-ui,sans-serif',...style});
 const editorial=(lines,starts,top='48%',exit=null)=>{
  const wrap=motionLayer(overlay,{left:'7%',right:'7%',top,transform:'translateY(-50%)',textAlign:'center',fontFamily:'Georgia, Times New Roman, serif',fontWeight:'bold',letterSpacing:'-.045em',lineHeight:'1.08',textShadow:'0 2px 4px #302032,0 0 13px #302032aa'});
  let n=0;
  lines.forEach((words,j)=>{
   const line=document.createElement('div');Object.assign(line.style,{display:'flex',justifyContent:'center',gap:'.23em',whiteSpace:'nowrap',color:j===lines.length-1?'#ffd47e':'white',fontStyle:j===lines.length-1?'italic':'normal',fontSize:j===lines.length-1?'12cqw':'8cqw'});wrap.append(line);
   words.forEach(word=>{const el=document.createElement('span');el.textContent=word;el.style.display='inline-block';line.append(el);enter(el,starts[n++],.065,1,exit)});
  });
 };
 if(i===4){
  // Fictional engagement counters, not factual metrics.
  const viral=card({left:'8%',top:'13%',display:'flex',alignItems:'center',gap:'3cqw',fontSize:'5cqw'});
  const heart=document.createElement('span');heart.textContent='♥';Object.assign(heart.style,{color:'#e34e77',fontSize:'8cqw'});
  const count=document.createElement('span');viral.append(heart,count);enter(viral,.04,.12);
  // Projection origin is the top of Clara's real phone in the approved 05 image (56%,55%).
  // Correct for the same centered camera zoom as the image on every audio tick.
  const origin=p=>{const z=1.04+.09*ease01(p);return [50+(56-50)*z,50+(55-50)*z]};
  const glow=motionLayer(overlay,{width:'15cqw',height:'5cqw',borderRadius:'50%',background:'radial-gradient(ellipse,#fff9e9aa 0%,#f8a9d588 35%,transparent 72%)',mixBlendMode:'screen',transform:'translate(-50%,-50%)'});
  updates.push(p=>{const [x,y]=origin(p);glow.style.left=x+'%';glow.style.top=y+'%';glow.style.opacity=String(.35+.55*Math.pow(Math.sin(p*45),2))});
  function project(el,delay,tx,ty,rotation,life=.44,hold=false){
   updates.push(p=>{const [ox,oy]=origin(p);const q=clamp01((p-delay)/life);const travel=1-Math.pow(1-q,3);const x=ox+(tx-ox)*travel,y=oy+(ty-oy)*travel-2.5*Math.sin(Math.PI*q);
    el.style.left=x+'%';el.style.top=y+'%';el.style.opacity=String(Math.min(1,q*12)*(hold?1:1-ease01((q-.76)/.24)));
    el.style.transform='translate(-50%,-50%) perspective(400px) rotateY('+((1-travel)*42+(tx<ox?8:-8))+'deg) rotate('+rotation*travel+'deg) scale('+(.08+.92*travel)+')';
   });
  }
  // Miniature Instagram posts with real project imagery, translucent luminous frames.
  [[.07,23,43,-12,'04'],[.19,78,39,11,'03'],[.34,81,60,8,'04']].forEach(([delay,tx,ty,rot,k],j)=>{
   const panel=motionLayer(overlay,{width:'24cqw',padding:'1.5cqw',borderRadius:'2cqw',background:'rgba(255,247,251,.86)',border:'1px solid #fff4fc',boxShadow:'0 0 3cqw #f9c8e6aa,0 1.5cqw 4cqw #3a243844',color:'#493544',font:'650 2.5cqw system-ui,sans-serif',overflow:'hidden'});
   const head=document.createElement('div');head.textContent='◎  Clara';head.style.marginBottom='1cqw';panel.append(head);
   const pic=image(k);Object.assign(pic.style,{width:'100%',height:'19cqw',objectFit:'cover',borderRadius:'1cqw'});panel.append(pic);
   const footer=document.createElement('div');footer.textContent=['♥  ♡  ↗','♥  Liked','♥  Shared'][j];Object.assign(footer.style,{color:'#d94777',fontSize:'3cqw',marginTop:'1cqw'});panel.append(footer);project(panel,delay,tx,ty,rot,.38,true);
  });
  // Like bubbles burst from the same phone and travel in a fan rather than appearing at random.
  [[.10,38,38],[.17,70,29],[.24,16,29],[.30,87,22],[.38,35,22],[.45,72,49],[.52,15,61],[.59,90,44],[.66,47,30]].forEach(([delay,tx,ty],j)=>{
   const el=motionLayer(overlay,{display:'grid',placeItems:'center',width:(8+j%3*1.5)+'cqw',height:(8+j%3*1.5)+'cqw',borderRadius:'30%',background:'rgba(235,67,120,.9)',border:'1px solid #ffd4e7',boxShadow:'0 0 3cqw #ff95c7b0',color:'#fff',fontSize:'5cqw',fontWeight:'bold'});el.textContent='♥';project(el,delay,tx,ty,(j%2?1:-1)*12,.32,false);
  });
  viral.style.zIndex='5';
  updates.push(p=>{const q=clamp01((p-.07)/.78);count.textContent=Math.round(12+2388*q*q).toLocaleString('en-US')+' likes'});
 }else if(i===5){
  const dm=(text,top,start,side)=>{const el=card({[side]:'8%',top:top+'%',maxWidth:'76%',display:'flex',alignItems:'flex-start',gap:'2cqw',fontSize:'4.6cqw',lineHeight:'1.3'});const av=document.createElement('span');Object.assign(av.style,{flex:'0 0 6cqw',height:'6cqw',borderRadius:'50%',background:'#d5a0ad',display:'grid',placeItems:'center',color:'#503445'});av.textContent='✦';const body=document.createElement('div');const name=document.createElement('div');name.textContent='New message';Object.assign(name.style,{fontSize:'3cqw',color:'#795367',marginBottom:'1cqw'});const msg=document.createElement('div');msg.textContent=text;body.append(name,msg);el.append(av,body);enter(el,start,.07,side==='left'?1:-1)};
  dm('Clara, can you design my home too?',15,.12,'left');
  dm('I love your apartment!',32,.40,'right');
  dm('Are you taking clients?',51,.65,'left');
 }else if(i===6){
  editorial([['Why'],['not?']],[.025,.10],'48%',[.20,.26]);
  // Dream imagery emerges near Clara's head; editorial text remains centered.
  const dream=motionLayer(overlay,{left:'47%',top:'8%',width:'45%',height:'29%',borderRadius:'45% 48% 42% 46%',background:'rgba(255,249,240,.94)',border:'2px solid #fff',boxShadow:'0 0 5cqw #fff5df88',overflow:'hidden'});
  enter(dream,.25,.07,1,[.65,.72]);
  [ [54,35,5],[49,39,3],[45,42,2] ].forEach(([x,y,s],j)=>{const dot=motionLayer(overlay,{left:x+'%',top:y+'%',width:s+'cqw',height:s+'cqw',borderRadius:'50%',background:'#fff8ed',boxShadow:'0 0 2cqw #fff9'});enter(dot,.22+j*.025,.05,1,[.65,.72])});
  const swatches=motionLayer(dream,{left:'12%',top:'12%',width:'76%',height:'37%',display:'flex',gap:'1.5cqw',alignItems:'center',justifyContent:'center'});
  ['#b89191','#d9c6a7','#83968a'].forEach((color,j)=>{const s=document.createElement('div');Object.assign(s.style,{width:'9cqw',height:'12cqw',borderRadius:'1cqw',background:'repeating-linear-gradient(45deg,transparent 0px,transparent 2px,#ffffff28 3px,#ffffff28 4px),'+color,boxShadow:'0 1cqw 2cqw #45352b33',transform:'rotate('+((j-1)*13)+'deg)'});swatches.append(s);updates.push(p=>{s.style.opacity=String(ease01((p-.30-j*.035)/.055))})});
  const room=image('04');Object.assign(room.style,{position:'absolute',left:'12%',top:'51%',width:'76%',height:'37%',objectFit:'cover',borderRadius:'2cqw'});dream.append(room);updates.push(p=>{room.style.opacity=String(ease01((p-.39)/.08))});
  editorial([['She','loves','creating'],['beautiful','spaces.']],[.27,.31,.35,.40,.46],'54%',[.65,.72]);
  // Conceptual business-growth graphic, deliberately no invented financial figures.
  const chart=motionLayer(overlay,{left:'10%',right:'10%',top:'35%',height:'32%',borderRadius:'4cqw',background:'rgba(35,25,39,.88)',border:'1px solid #fff7',boxShadow:'0 2cqw 7cqw #24192766',overflow:'hidden'});
  enter(chart,.71,.08);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 190');Object.assign(svg.style,{width:'100%',height:'100%'});chart.append(svg);
  function shape(tag,attrs){const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));svg.append(el);return el}
  [45,85,125,165].forEach(y=>shape('line',{x1:24,y1:y,x2:278,y2:y,stroke:'#ffffff25','stroke-width':1}));
  [32,55,86,120].forEach((h,j)=>{const bar=shape('rect',{x:38+j*60,y:165,width:34,height:0,rx:5,fill:['#a88aa8','#b89bb7','#cdb0c8','#e0c6df'][j]});updates.push(p=>{const q=ease01((p-.75-j*.025)/.10);bar.setAttribute('height',h*q);bar.setAttribute('y',165-h*q)})});
  const trend=shape('path',{d:'M 40 133 L 100 108 L 160 77 L 252 24',fill:'none',stroke:'#ffd47e','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round',pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':1});
  const arrow=shape('path',{d:'M 230 24 L 252 24 L 245 46',fill:'none',stroke:'#ffd47e','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round',opacity:0});
  updates.push(p=>{trend.setAttribute('stroke-dashoffset',1-ease01((p-.79)/.16));arrow.setAttribute('opacity',ease01((p-.93)/.04))});
 }else if(i===7){
  const panel=card({left:'8%',top:'12%',width:'65%',padding:'3cqw',fontSize:'4cqw',lineHeight:'1.35'});
  enter(panel,.08,.08);
  const heading=document.createElement('div');heading.textContent='Business setup';Object.assign(heading.style,{fontSize:'4.7cqw',fontWeight:'800',marginBottom:'2cqw'});panel.append(heading);
  const rows=['Open design business','Set up brand page','Start taking clients'].map((label,j)=>{
   const row=document.createElement('div');Object.assign(row.style,{display:'flex',alignItems:'center',gap:'2cqw',marginTop:'1.5cqw'});
   const box=document.createElement('span');Object.assign(box.style,{width:'4.6cqw',height:'4.6cqw',flex:'0 0 auto',border:'2px solid #b8a7b3',borderRadius:'1cqw',display:'grid',placeItems:'center',color:'#fff',fontWeight:'900'});
   const text=document.createElement('span');text.textContent=label;row.append(box,text);panel.append(row);return {row,box,text,delay:.20+j*.10};
  });
  const burst=motionLayer(overlay,{left:'50%',top:'53%',width:'26cqw',height:'26cqw',borderRadius:'50%',border:'0.6cqw solid #43a66d',opacity:'0'});
  const stamp=motionLayer(overlay,{left:'50%',top:'53%',padding:'2.5cqw 4cqw',border:'0.8cqw double #24864e',borderRadius:'1.5cqw',background:'rgba(255,255,255,.96)',color:'#24864e',font:'900 6cqw/1 system-ui,sans-serif',letterSpacing:'.035em',whiteSpace:'nowrap',boxShadow:'0 2cqw 5cqw #1f7d4a44',opacity:'0',zIndex:'6'});stamp.textContent='BUSINESS STARTED';
  updates.push(p=>{
   rows.forEach(({row,box,text,delay})=>{const q=ease01((p-delay)/.08),checked=p>=delay+.08;row.style.opacity=String(q);row.style.transform='translateX('+((1-q)*14)+'px)';box.style.background=checked?'#24864e':'#fff';box.style.borderColor=checked?'#24864e':'#b8a7b3';box.textContent=checked?'✓':'';text.style.color=checked?'#24864e':'#493544'});
   const q=clamp01((p-.50)/.12),e=ease01(q);stamp.style.opacity=String(Math.min(1,q*6));stamp.style.transform='translate(-50%,-50%) scale('+(1+1.5*(1-e)+.10*Math.sin(Math.PI*q))+') rotate(-8deg)';
   const b=clamp01((p-.56)/.20);burst.style.opacity=String(p<.56?0:.7*(1-b));burst.style.transform='translate(-50%,-50%) scale('+(.4+2.2*b)+')';
  });
 }else if(i===8){
  const ai=card({left:'8%',right:'8%',top:'13%',padding:'3cqw',fontSize:'4cqw'});
  const label=document.createElement('div');label.textContent='✦  Generating design ideas';const track=document.createElement('div');Object.assign(track.style,{height:'1.8cqw',borderRadius:'2cqw',background:'#eadfe6',marginTop:'2cqw',overflow:'hidden'});const bar=document.createElement('div');Object.assign(bar.style,{height:'100%',width:'0%',background:'#a46b91',borderRadius:'2cqw'});track.append(bar);ai.append(label,track);enter(ai,.18,.08);
  updates.push(p=>{const q=clamp01((p-.27)/.39);bar.style.width=(q*100)+'%';label.textContent=q>=1?'✓  Design ideas ready':'✦  Generating design ideas'});
  editorial([['Creativity','+'],['AI']],[.05,.09,.15],'48%',[.38,.47]);
  const ready=motionText(overlay,'✧',{right:'10%',top:'41%',fontSize:'15cqw',color:'#ffd47e',textShadow:'0 2px 10px #38233188'});enter(ready,.70,.09,-1);
 }else if(i===9){
  // Client satisfaction transitions into a rapid, illustrative project influx.
  const approval=(label,mark,side,top,start,color)=>{const el=card({[side]:'7%',top,fontSize:'4.6cqw',display:'flex',alignItems:'center',gap:'2cqw',zIndex:'4'});const icon=document.createElement('span');icon.textContent=mark;Object.assign(icon.style,{color,fontSize:'5cqw',fontWeight:'900'});el.append(icon,document.createTextNode(label));enter(el,start,.08,side==='left'?1:-1,[.34,.43]);};
  approval('Looks amazing!','✓','left','13%',.04,'#328751');
  approval('Let’s proceed.','★★★★★','right','25%',.16,'#d6a348');
  const tray=motionLayer(overlay,{left:'9%',right:'9%',bottom:'8%',padding:'3cqw',borderRadius:'3cqw',background:'rgba(255,255,255,.96)',boxShadow:'0 2cqw 6cqw #34283240',opacity:'0',zIndex:'3'});
  const head=document.createElement('div');Object.assign(head.style,{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'2cqw',color:'#3f2d39',font:'800 5cqw system-ui,sans-serif'});
  const title=document.createElement('span');title.textContent='Incoming Projects';
  const badge=document.createElement('span');Object.assign(badge.style,{background:'#7a294f',color:'#fff',borderRadius:'999px',width:'8cqw',height:'8cqw',display:'grid',placeItems:'center',fontSize:'4.4cqw'});badge.textContent='0';head.append(title,badge);tray.append(head);
  const rows=[['Living Room Design','New inquiry','#d7b37a'],['2-Bed Apartment','Approved','#3b9b62'],['Office Refresh','Consultation','#8d6aa0'],['Bedroom Makeover','New project','#c9857a'],['Shortlet Interior','New inquiry','#6f8f84']].map(([label,status,color],j)=>{
   const row=document.createElement('div');Object.assign(row.style,{display:'flex',alignItems:'center',gap:'2cqw',padding:'1.7cqw',marginTop:'1.2cqw',background:'#f7f1f5',borderRadius:'1.8cqw',boxShadow:'0 .5cqw 1cqw #34283215'});
   const icon=document.createElement('span');Object.assign(icon.style,{width:'7cqw',height:'7cqw',flex:'0 0 auto',borderRadius:'1.2cqw',background:color,color:'#fff',display:'grid',placeItems:'center',fontSize:'4cqw'});icon.textContent=['⌂','▦','▤','⌂','▦'][j];
   const body=document.createElement('div');Object.assign(body.style,{flex:'1',minWidth:'0',font:'750 3.8cqw/1.2 system-ui,sans-serif',color:'#3f2d39'});body.textContent=label;
   const tag=document.createElement('span');Object.assign(tag.style,{font:'650 2.8cqw system-ui,sans-serif',color:'#67465b',whiteSpace:'nowrap'});tag.textContent=status;
   row.append(icon,body,tag);tray.append(row);return {row,delay:.40+j*.095,dir:j%2===0?-1:1};
  });
  updates.push(p=>{
   const t=ease01((p-.32)/.11);tray.style.opacity=String(t);tray.style.transform='translateY('+((1-t)*20)+'%) scale('+(.95+.05*t)+')';
   let count=0,pulse=0;
   rows.forEach(({row,delay,dir})=>{const q=clamp01((p-delay)/.105),e=1-Math.pow(1-q,3);row.style.opacity=String(Math.min(1,q*5));row.style.transform='translateX('+(dir*(1-e)*115)+'%) scale('+(.9+.1*e)+')';if(q>=.5){count++;pulse=Math.max(pulse,Math.sin(Math.PI*clamp01((p-delay-.0525)/.09)))}});
   badge.textContent=String(count);badge.style.transform='scale('+(1+.20*pulse)+')';
  });
 }
 stage._batchTwo={i,img,entries,updates};
}
function batchTwoTick(i,t){
 const st=stage._batchTwo;if(!st||st.i!==i)return;
 const p=clamp01((t-scenes[i].start)/Math.max(.1,end(i)-scenes[i].start)),e=ease01(p);
 const zoom=i===9?1+.045*ease01((t-scenes[9].start)/Math.max(.1,end(10)-scenes[9].start)):[1.04+.09*e,1.05+.035*e,1+.055*e,1.06-.06*e,1.06+.03*e,1+.065*e][i-4];
 const dx=i===8?(-1.5+3*e):0;
 st.img.style.transform='translateX('+dx+'%) scale('+zoom+')';
 for(const c of st.entries){const q=clamp01((p-c.start)/c.span),z=q-1,v=1+2.15*z*z*z+1.15*z*z;const out=c.exit?ease01((p-c.exit[0])/(c.exit[1]-c.exit[0])):0;c.el.style.opacity=String(Math.min(1,q*5)*(1-out));c.el.style.transform='translateX('+((v-1)*26*c.dir-14*out)+'px) scale('+(.88+.12*v-.04*out)+')';c.el.style.transformOrigin='center'}
 for(const fn of st.updates)fn(p);
}


/* Phase 03 / Batch 03 — scenes 11–16, deterministic audio-clock motion. */
function batchThreeLayout(i){
 const img=image(key(i));Object.assign(img.style,{position:'absolute',inset:'0',transformOrigin:'50% 50%',willChange:'transform,filter'});stage.append(img);
 const o=motionLayer(stage,{inset:'0',overflow:'hidden',containerType:'inline-size'}),updates=[];
 const enter=(el,start,span=.10,dx=0,dy=18,exit=null)=>{
  updates.push(p=>{
   // Quick off-screen-style arrival with a controlled overshoot; final pose is unchanged.
   const seconds=Math.max(.1,end(i)-scenes[i].start);
   const raw=clamp01((p-start)/Math.min(span,.28/seconds));
   const z=raw-1,arrival=1+2.7*z*z*z+1.7*z*z;
   const out=exit?ease01((p-exit[0])/(exit[1]-exit[0])):0;
   const horizontal=dx!==0,vertical=dy!==0;
   const travelX=horizontal?Math.sign(dx)*Math.max(Math.abs(dx)*3,el.clientWidth*.85):0;
   const travelY=vertical?Math.sign(dy)*Math.max(Math.abs(dy)*3,el.clientHeight*.8):0;
   el.style.opacity=String(Math.min(1,raw*8)*(1-out));
   el.style.transform='translate('+((1-arrival)*travelX)+'px,'+((1-arrival)*travelY-10*out)+'px) scale('+(1-.12*(1-arrival))+') rotate('+((1-arrival)*(horizontal?Math.sign(dx)*-5:0))+'deg)';
  });return el;
 };
 const panel=(style={})=>motionLayer(o,{background:'rgba(255,250,247,.96)',borderRadius:'3cqw',padding:'3cqw',boxShadow:'0 2cqw 6cqw #30202d44',color:'#45333e',font:'650 4.3cqw/1.3 system-ui,sans-serif',...style});
 const node=(parent,tag,content,style={})=>{const el=document.createElement(tag);el.textContent=content;Object.assign(el.style,style);parent.append(el);return el};
 const header=(parent,label)=>node(parent,'div',label,{fontWeight:'850',fontSize:'5cqw',marginBottom:'2cqw'});
 const row=(parent,label,value,color='#45333e')=>{const el=node(parent,'div','',{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'2cqw',padding:'1.5cqw 0',borderBottom:'1px solid #e6d9df'});node(el,'span',label);const v=node(el,'strong',value,{color,whiteSpace:'nowrap'});return {el,v}};
 const shade=motionLayer(o,{inset:'0',background:'linear-gradient(0deg,#281b2d77,transparent 60%)',opacity:'0'});
 if(i===10){
  updates.push(p=>{const q=ease01((p-.55)/.38);shade.style.opacity=String(q*.62);img.style.filter='saturate('+(1-.22*q)+') brightness('+(1-.13*q)+')'});
  // Editorial typography follows the narration: confidence first, then the pivot.
  const title=motionLayer(o,{left:'6%',right:'6%',top:'49%',transform:'translateY(-50%)',textAlign:'center',fontFamily:'Georgia, Times New Roman, serif',fontWeight:'bold',letterSpacing:'-.045em',lineHeight:'1.08',textShadow:'0 2px 5px #302032,0 0 16px #302032aa'});
  const phrase=(lines,starts,exit,accent)=>{const wrap=node(title,'div','',{position:'absolute',left:'0',right:'0',top:'50%',transform:'translateY(-50%)'});let n=0;lines.forEach((words,j)=>{const line=node(wrap,'div','',{display:'flex',justifyContent:'center',gap:'.22em',whiteSpace:'nowrap',fontSize:j===lines.length-1?'11cqw':'7.5cqw',color:j===lines.length-1?accent:'#fff',fontStyle:j===lines.length-1?'italic':'normal'});words.forEach(word=>{const el=node(line,'span',word,{display:'inline-block'});enter(el,starts[n++],.08,24,0,exit)})})};
  phrase([['Everything','seems','to'],['be','going','well.']],[.02,.07,.12,.18,.23,.28],[.43,.52],'#ffd47e');
  phrase([['Until','it’s','time'],['to','deliver.']],[.54,.61,.67,.73,.80],null,'#ffd47e');

 }else if(i===11){
  const quote=panel({left:'8%',right:'8%',top:'12%',background:'rgba(255,250,247,.76)'});header(quote,'Project quotation');const estimate=row(quote,'Quoted amount','₦500,000');const costs=row(quote,'Estimated cost','₦350,000');const profit=row(quote,'Expected profit','₦150,000','#39845c');enter(quote,.025,.09,0,24,[.81,.92]);
  const extra=[['Extra materials',55000],['Labour adjustment',45000],['Delivery & rework',85000]];
  const expense=panel({left:'8%',right:'8%',top:'43%',padding:'2.5cqw',background:'rgba(255,250,247,.76)'});header(expense,'Unexpected expenses');enter(expense,.23,.08,0,16,[.81,.92]);
  const items=extra.map(([label,n],j)=>{const x=row(expense,label,'+₦'+n.toLocaleString('en-US'),'#b64351');enter(x.el,.27+j*.115,.08,j%2?26:-26,0);return {n,start:.27+j*.115}});
  const bal=panel({left:'8%',right:'8%',bottom:'9%',background:'rgba(255,250,247,.76)'});header(bal,'Remaining profit');const amount=node(bal,'div','₦150,000',{fontSize:'10cqw',fontWeight:'900',color:'#39845c',fontVariantNumeric:'tabular-nums'});const track=node(bal,'div','',{height:'2.3cqw',background:'#eadce2',borderRadius:'3cqw',overflow:'hidden',marginTop:'2cqw'});const fill=node(track,'div','',{height:'100%',width:'100%',background:'#39845c',borderRadius:'3cqw'});node(bal,'div','Illustrative amounts',{fontSize:'2.7cqw',color:'#806c79',marginTop:'1.2cqw'});enter(bal,.15,.09);
  updates.push(p=>{const loss=items.reduce((sum,x)=>sum+x.n*ease01((p-x.start)/.13),0),v=Math.round(150000-loss);amount.textContent=(v<0?'−':'')+'₦'+Math.abs(v).toLocaleString('en-US');amount.style.color=v<0?'#b64351':'#39845c';fill.style.width=(v>=0?100*v/150000:Math.min(100,-v/150000*100))+'%';fill.style.background=v<0?'#b64351':'#39845c'});
  const warning=panel({left:'12%',right:'12%',top:'35%',background:'rgba(255,250,247,.76)',textAlign:'center',color:'#ae3949',fontSize:'5cqw',fontWeight:'850'});warning.textContent='Costing / BOQ gap';enter(warning,.85,.08,0,12);
 }else if(i===12){
  const compare=panel({left:'7%',right:'7%',bottom:'17%',padding:'3cqw'});const grid=node(compare,'div','',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'2cqw'});
  const sample=(label,good)=>{const box=node(grid,'div','',{minWidth:'0'});node(box,'div',label,{fontSize:'4.1cqw',fontWeight:'850',textAlign:'center',marginBottom:'1.5cqw'});const tile=node(box,'div','',{height:'26cqw',borderRadius:'2cqw',background:good?'repeating-linear-gradient(18deg,#c6b18f 0px,#d9c6a7 4px,#e5d4b8 7px,#cdb797 10px)':'repeating-linear-gradient(102deg,#8b8579 0px,#a69a85 7px,#756c5f 9px,#b1a48f 13px)',border:'2px solid '+(good?'#80a18a':'#c57878')});node(box,'div',good?'✓ Specified':'✕ Mismatch',{textAlign:'center',color:good?'#39845c':'#b64351',fontWeight:'850',marginTop:'1.5cqw'});return box};
  const ordered=sample('Ordered',true),delivered=sample('Delivered',false);enter(compare,.10,.10);enter(ordered,.18,.10,-22,0);enter(delivered,.53,.12,28,0);
  const alert=panel({left:'20%',right:'20%',bottom:'6%',color:'#b64351',textAlign:'center',fontWeight:'850'});alert.textContent='✕ Wrong material';enter(alert,.72,.10);
 }else if(i===13){
  const compare=panel({left:'8%',right:'8%',bottom:'17%'});const grid=node(compare,'div','',{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'2cqw'});
  const diagram=(label,wrong)=>{const cell=node(grid,'div','',{});node(cell,'div',label,{fontWeight:'800',fontSize:'4cqw',textAlign:'center',marginBottom:'1cqw'});const d=node(cell,'div','',{position:'relative',height:'32cqw',background:'#eee8e2',borderRadius:'1cqw',border:'1px solid #b7a8a7'});const frame=motionLayer(d,{inset:'12%',border:'2px solid #645760'});motionLayer(frame,{left:'8%',top:wrong?'44%':'8%',width:wrong?'67%':'38%',height:'30%',background:wrong?'#b98a85':'#879c8c',border:'1px solid #645760'});motionLayer(frame,{right:'8%',bottom:'8%',width:'27%',height:'46%',border:'2px solid #645760'});if(wrong)motionLayer(frame,{left:'3%',top:'37%',width:'85%',height:'46%',border:'2px dashed #b64351'});return cell};
  const design=diagram('Design',false),actual=diagram('Execution',true);enter(compare,.04,.09);enter(design,.09,.12,-18,0);enter(actual,.34,.12,18,0);
  const mark=panel({left:'25%',right:'25%',bottom:'6%',textAlign:'center',color:'#b64351',fontSize:'6cqw',fontWeight:'900'});mark.textContent='≠  Mismatch';enter(mark,.65,.10);
 }else if(i===14){
  const tasks=[['☎','Artisan calling','Need clarification',.05,'left',13],['▣','Installation','Awaiting supervision',.19,'right',26],['⚒','Site request','Materials needed',.34,'left',39],['◷','Deadline approaching','Schedule slipping',.49,'right',52]];
  tasks.forEach(([symbol,label,detail,start,side,top])=>{const p=panel({[side]:'7%',top:top+'%',width:'65%',display:'flex',gap:'2cqw',alignItems:'center',padding:'2.5cqw'});node(p,'span',symbol,{fontSize:'7cqw',color:start>.4?'#b64351':'#795367'});const b=node(p,'div','',{flex:'1'});node(b,'div',label,{fontWeight:'850'});node(b,'div',detail,{fontSize:'3.2cqw',color:'#806a79'});enter(p,start,.10,side==='left'?-36:36,0)});
  const deadline=panel({left:'9%',right:'9%',bottom:'9%'});const line=row(deadline,'Deadline','At risk','#b64351');const track=node(deadline,'div','',{height:'2cqw',background:'#eadce2',borderRadius:'3cqw',overflow:'hidden',marginTop:'2cqw'});const bar=node(track,'div','',{height:'100%',background:'#b64351'});enter(deadline,.62,.10);updates.push(p=>{bar.style.width=(35+65*ease01((p-.62)/.32))+'%';shade.style.opacity=String(.55*ease01((p-.25)/.7))});
 }else if(i===15){
  const messages=[['Client','When will the installation be complete?',.06,'left',14],['Client','This isn’t what we agreed on.',.25,'right',29],['Client','We need to discuss this.',.47,'left',45]];
  messages.forEach(([label,msg,start,side,top])=>{const p=panel({[side]:'7%',top:top+'%',width:'69%',padding:'2.5cqw'});node(p,'div',label,{fontSize:'3.1cqw',fontWeight:'850',color:'#96606e',marginBottom:'1cqw'});node(p,'div',msg,{fontSize:'4.2cqw'});enter(p,start,.10,side==='left'?-25:25,0,[.79,.88])});
  const rating=panel({left:'10%',right:'10%',bottom:'10%'});header(rating,'Client confidence');const stars=node(rating,'div','',{display:'flex',justifyContent:'space-between',fontSize:'9cqw'});const icons=Array.from({length:5},()=>node(stars,'span','★',{color:'#d9a64f'}));enter(rating,.32,.12);updates.push(p=>{icons.forEach((el,j)=>{const loss=ease01((p-(.48+(4-j)*.085))/.10);el.style.color=j>=1&&loss>.5?'#d5c9cc':'#d9a64f'});shade.style.opacity=String(.7*ease01((p-.25)/.7));img.style.filter='saturate('+(1-.24*ease01(p))+')'});
 }
 stage._batchThree={i,img,updates};
}
function batchThreeTick(i,t){
 const st=stage._batchThree;if(!st||st.i!==i)return;
 const p=clamp01((t-scenes[i].start)/Math.max(.1,end(i)-scenes[i].start)),e=ease01(p);
 const camera=i===10?ease01((t-scenes[9].start)/Math.max(.1,end(10)-scenes[9].start)):e;
 st.img.style.transform='scale('+(1+.045*camera)+')';
 for(const fn of st.updates)fn(p);
}


/* Phase 03 / Batch 04 — scenes 17–24. All choreography follows the audio clock. */

// Decode the original logo locally, remove its near-white background with alpha
// recovery at antialiased edges, and sample the most frequent saturated blue.
let ridaBrandPromise,ridaBrandReady;
function getRidaBrand(){
 if(!ridaBrandPromise)ridaBrandPromise=new Promise((resolve,reject)=>{
  const src=new Image();src.onload=()=>{try{
   const c=document.createElement('canvas');c.width=src.naturalWidth;c.height=src.naturalHeight;
   const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(src,0,0);
   const data=ctx.getImageData(0,0,c.width,c.height),d=data.data,counts=new Map();
   for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(d[i+3]>200&&b>r+25&&b>g+8&&b>55){const k=(r<<16)|(g<<8)|b;counts.set(k,(counts.get(k)||0)+1)}}
   let best=0x1755a5,n=0;for(const [k,v] of counts)if(v>n){best=k;n=v}
   const blue='#'+best.toString(16).padStart(6,'0');
   for(let i=0;i<d.length;i+=4){const min=Math.min(d[i],d[i+1],d[i+2]);if(min>=248){d[i+3]=0;continue}const a=1-min/255;if(min>150&&a>0){for(let j=0;j<3;j++)d[i+j]=Math.max(0,Math.min(255,Math.round((d[i+j]-255*(1-a))/a)));d[i+3]=Math.round(d[i+3]*a)}}
   ctx.putImageData(data,0,0);
   const transparent=c.toDataURL('image/png');
   // White reverse logo for dark blue backgrounds; preserve the recovered alpha.
   for(let i=0;i<d.length;i+=4){d[i]=255;d[i+1]=255;d[i+2]=255}
   ctx.putImageData(data,0,0);
   ridaBrandReady={blue,transparent,reverse:c.toDataURL('image/png')};resolve(ridaBrandReady);
  }catch(e){reject(e)}};src.onerror=reject;src.src=media.logo;
 });
 return ridaBrandPromise;
}
function applyRidaBrand(parent){getRidaBrand().then(b=>parent.style.setProperty('--rida-blue',b.blue)).catch(()=>{});}

function batchFourLayout(i){
 const o=motionLayer(stage,{inset:'0',overflow:'hidden',containerType:'inline-size',background:'#38253f'}),updates=[];
 const add=(parent,tag,txt,style={})=>{const el=document.createElement(tag);el.textContent=txt;Object.assign(el.style,style);parent.append(el);return el};
 const panel=(style={})=>motionLayer(o,{background:'rgba(255,250,247,.9)',borderRadius:'3cqw',padding:'3cqw',color:'#443044',boxShadow:'0 2cqw 6cqw #28182b55',font:'700 4.3cqw/1.3 system-ui,sans-serif',...style});
 const cue=(el,start,span=.09,dir=0,exit=null,soft=false)=>{updates.push(p=>{const q=clamp01((p-start)/span),z=q-1,e=soft?ease01(q):1+2.4*z*z*z+1.4*z*z,out=exit?ease01((p-exit[0])/(exit[1]-exit[0])):0;el.style.opacity=String((soft?q:Math.min(1,q*7))*(1-out));el.style.transform='translate('+((1-e)*dir*70)+'px,'+((1-e)*(dir?0:48)-10*out)+'px) scale('+(1-.10*(1-e))+')'});return el};
 const photo=(k,style={})=>{const el=image(k);Object.assign(el.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',...style});o.append(el);return el};
 const background=i<20?photo(key(i)):null;
 const wash=motionLayer(o,{inset:'0',background:'linear-gradient(0deg,#23142c99,transparent 67%)'});
 const editorial=(lines,start,exit=null,top='48%')=>{const wrap=motionLayer(o,{left:'5%',right:'5%',top,transform:'translateY(-50%)',textAlign:'center',color:'#fff',fontFamily:'Georgia,serif',fontWeight:'bold',lineHeight:'1.08',textShadow:'0 2px 6px #26152d,0 0 16px #26152daa'});let k=0;lines.forEach((words,j)=>{const line=add(wrap,'div','',{display:'flex',justifyContent:'center',gap:'.2em',fontSize:j===lines.length-1?'10cqw':'7cqw',color:j===lines.length-1?'#ffd47e':'#fff',fontStyle:j===lines.length-1?'italic':'normal'});words.forEach(word=>cue(add(line,'span',word,{display:'inline-block'}),start+k++*.035,.07,1,exit,true))});return wrap};
 const logo=(parent,style={})=>{const el=document.createElement('img');el.alt='Official RIDA logo';Object.assign(el.style,{objectFit:'contain',width:'100%',height:'100%',background:'transparent',...style});parent.append(el);if(ridaBrandReady){el.src=i>=20?ridaBrandReady.reverse:ridaBrandReady.transparent}else{getRidaBrand().then(b=>{el.src=i>=20?b.reverse:b.transparent}).catch(()=>{el.src=media.logo})}return el};
 const svg=(parent,view)=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox',view);Object.assign(e.style,{width:'100%',height:'100%',display:'block'});parent.append(e);return e};
 const shape=(parent,tag,attrs)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));parent.append(e);return e};
 if(i===16){
  const cad=panel({left:'7%',right:'7%',bottom:'12%',padding:'2.5cqw'});add(cad,'div','3D model · CAD workspace',{fontWeight:'850',marginBottom:'2cqw'});
  const viewport=add(cad,'div','',{position:'relative',height:'44cqw',background:'#243442',borderRadius:'1.5cqw',overflow:'hidden'});
  const g=svg(viewport,'0 0 300 170');
  for(let x=0;x<300;x+=20)shape(g,'line',{x1:x,y1:0,x2:x,y2:170,stroke:'#ffffff15'});
  for(let y=0;y<170;y+=20)shape(g,'line',{x1:0,y1:y,x2:300,y2:y,stroke:'#ffffff15'});
  const model=shape(g,'g',{fill:'none',stroke:'#a4e7e7','stroke-width':2,'stroke-linejoin':'round'});
  ['M25 135 L25 42 L160 18 L275 62 L275 135 Z','M25 42 L150 83 L275 62','M150 83 L150 135','M65 124 L65 88 L122 75 L122 108 Z','M166 123 L166 91 L231 80 L231 112 Z','M65 88 L91 99 L122 90','M166 91 L196 101 L231 92'].forEach(d=>shape(model,'path',{d}));
  const render=image('04');Object.assign(render.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'cover',opacity:'0'});viewport.append(render);
  const label=add(cad,'div','Wireframe',{marginTop:'1.5cqw',color:'#795367'});
  cue(cad,.08,.10,1,[.78,.88]);
  updates.push(p=>{const q=ease01((p-.33)/.18);render.style.opacity=String(q);render.style.transform='scale('+(1+.10*ease01((p-.5)/.3))+')';label.textContent=p<.33?'Wireframe':p<.53?'Rendered concept':'3D walkthrough · illustrative preview'});
  const msg=panel({left:'8%',right:'8%',bottom:'12%',textAlign:'center',color:'#a54254'});msg.textContent='AI images alone are not enough';cue(msg,.81,.09,-1);
 }else if(i===17){
  const chart=panel({left:'8%',right:'8%',bottom:'12%'});add(chart,'div','Workload vs. earnings',{fontWeight:'850',fontSize:'5cqw',marginBottom:'2cqw'});const g=svg(chart,'0 0 300 160');
  [30,70,110,150].forEach(y=>shape(g,'line',{x1:12,y1:y,x2:288,y2:y,stroke:'#d9cbd4'}));
  const up=shape(g,'path',{d:'M15 130 L85 103 L151 77 L220 43 L285 13',stroke:'#795367',fill:'none','stroke-width':5,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':1});
  const down=shape(g,'path',{d:'M15 25 L85 48 L151 70 L220 111 L285 142',stroke:'#bc4657',fill:'none','stroke-width':5,'stroke-linecap':'round',pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':1});
  add(chart,'div','↑ Workload     ↓ Earnings',{fontSize:'4.4cqw',color:'#795367',textAlign:'center',marginTop:'2cqw'});cue(chart,.06,.10);
  updates.push(p=>{up.setAttribute('stroke-dashoffset',1-ease01((p-.12)/.45));down.setAttribute('stroke-dashoffset',1-ease01((p-.32)/.45))});
 }else if(i===18){
  editorial([['Clara','never','lacked'],['creativity.']],.08,null,'63%');updates.push(p=>{wash.style.opacity=String(.5+.5*ease01(p))});
 }else if(i===19){
  editorial([['Interior','design','goes'],['beyond','beautiful'],['spaces.']],.04,[.34,.42],'42%');
  const system=panel({left:'6%',right:'6%',bottom:'9%',background:'rgba(255,250,247,.94)'});add(system,'div','Orchestrating an entire project',{font:'850 5cqw/1.15 system-ui',textAlign:'center',marginBottom:'2cqw'});
  const g=svg(system,'0 0 300 245');const positions=[[150,30],[257,91],[218,211],[82,211],[43,91]],labels=['Design','Costing','Procurement','Site supervision','Client care'],symbols=['✎','₦','▦','✓','♡'];
  const lines=positions.map(([x,y])=>shape(g,'line',{x1:150,y1:121,x2:x,y2:y,stroke:'#a67a9e','stroke-width':2,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':1}));
  const center=shape(g,'g',{});shape(center,'circle',{cx:150,cy:121,r:40,fill:'#70436e'});const ct=shape(center,'text',{x:150,y:117,fill:'white','font-size':13,'font-weight':800,'text-anchor':'middle'});ct.textContent='ONE';const ct2=shape(center,'text',{x:150,y:133,fill:'white','font-size':12,'text-anchor':'middle'});ct2.textContent='PROJECT';
  const groups=positions.map(([x,y],j)=>{const gr=shape(g,'g',{opacity:0});shape(gr,'circle',{cx:x,cy:y,r:26,fill:'#eadce7',stroke:'#946c91'});const t=shape(gr,'text',{x,y:y+6,'text-anchor':'middle','font-size':21,fill:'#70436e'});t.textContent=symbols[j];const l=shape(gr,'text',{x,y:y+37,'text-anchor':'middle','font-size':10,'font-weight':700,fill:'#49334a'});l.textContent=labels[j];return gr});
  cue(system,.40,.08);updates.push(p=>{groups.forEach((gr,j)=>{const q=ease01((p-.46-j*.067)/.09);gr.setAttribute('opacity',q);lines[j].setAttribute('stroke-dashoffset',1-q)})});
 }else if(i>=20){
  wash.style.display='none';
  const blue='var(--rida-blue,#1755a5)',white='#fff';
  o.style.background=blue;
  // Sample the actual logo's saturated blue pixels and use that exact brand colour.
  applyRidaBrand(o);
  const sec=Math.max(.1,end(i)-scenes[i].start);
  // Short, impact-led entries, independent of scene duration. Every pose is seekable.
  const punch=(el,at,dir=0,exit=null,seconds=.28)=>{updates.push(p=>{const q=clamp01((p-at)/(seconds/sec)),z=q-1,e=1+2.7*z*z*z+1.7*z*z,out=exit===null?0:ease01((p-exit)/(.22/sec));el.style.opacity=String(Math.min(1,q*10)*(1-out));el.style.transform='translate('+((1-e)*dir*120)+'%, '+((1-e)*(dir?0:90)-out*15)+'%) scale('+(1-.18*(1-e))+')'});return el};
  const text=(label,top,size,color='#fff',style={})=>motionLayer(o,{left:'6%',right:'6%',top,color,font:'900 '+size+'cqw/1.02 system-ui,sans-serif',letterSpacing:'-.045em',...style});
  const headline=(label,top,size,at,color='#fff',exit=null)=>{const el=text(label,top,size,color===blue?blue:color,color===blue?{background:white,width:'fit-content',maxWidth:'88%',right:'auto',padding:'0.7cqw 2cqw',boxSizing:'border-box'}:{});el.textContent=label;return punch(el,at,0,exit)};
  const tile=(k,label,rect,at,dir=0)=>{const el=motionLayer(o,{...rect,overflow:'hidden',background:'#eaf3ff',border:'1px solid #ffffff55',boxShadow:'0 1.5cqw 4cqw #092b5966'});const pic=image(k);Object.assign(pic.style,{width:'100%',height:'100%',objectFit:'cover'});el.append(pic);if(i>=20&&i<=22){pic.style.transformOrigin='center center';updates.push(p=>{const q=ease01((p-at)/Math.max(.1,1-at));pic.style.transform='scale('+(1+.055*q)+')'})}if(label){const cap=motionLayer(el,{left:'0',right:'0',bottom:'0',padding:'2cqw',background:'linear-gradient(0deg,var(--rida-blue),#174a88cc)',color:'#fff',font:'850 4.2cqw/1.1 system-ui,sans-serif'});cap.textContent=label}punch(el,at,dir);return el};
  const ribbon=(label,top,at,style={})=>{const el=motionLayer(o,{left:'6%',right:'6%',top,padding:'2.3cqw 3cqw',background:white,color:blue,font:'850 4.5cqw/1.1 system-ui,sans-serif',...style});el.textContent=label;return punch(el,at,1)};
  const cornerContours=(opacity='.19')=>{
   const deco=motionLayer(o,{inset:'0',opacity});
   const contours=svg(deco,'0 0 900 1600');contours.setAttribute('preserveAspectRatio','none');
   for(let j=0;j<10;j++){
    const k=j*32;
    shape(contours,'path',{d:'M 0 '+(70+k)+' Q '+(40+k*.7)+' '+(85+k)+' '+(75+k)+' '+(40+k*.35)+' T '+(160+k)+' 0',fill:'none',stroke:'#fff','stroke-width':'1.6'});
    shape(contours,'path',{d:'M 900 '+(1530-k)+' Q '+(860-k*.7)+' '+(1515-k)+' '+(825-k)+' '+(1560-k*.35)+' T '+(740-k)+' 1600',fill:'none',stroke:'#fff','stroke-width':'1.6'});
   }
  };
  if(i===20){
   // Stomp opener: one centered word at a time, then an independent full-size logo reveal.
   const navy='#0b2f5b',yellow='#ffd54a';
   o.style.background=navy;
   cornerContours();
   const words=[
    ['THIS',yellow,'Georgia, serif','27cqw',true,.23,.57],
    ['IS','#fff','Impact, Arial Black, sans-serif','32cqw',false,.57,.81],
    ['WHERE',yellow,'Arial Black, system-ui, sans-serif','21cqw',false,.81,1.20]
   ];
   const stomp=(el,time,start,finish)=>{const q=clamp01((time-start)/.15),z=q-1,e=1+2.7*z*z*z+1.7*z*z;el.style.opacity=time>=start&&time<finish?String(Math.min(1,q*12)): '0';el.style.transform='scale('+(1+.85*(1-e))+') translateY('+((1-e)*-12)+'%)'};
   words.forEach(([word,color,family,size,italic,start,finish])=>{
    const wrap=motionLayer(o,{inset:'0',display:'grid',placeItems:'center'});
    const el=add(wrap,'div',word,{color,fontFamily:family,fontSize:size,fontWeight:'900',fontStyle:italic?'italic':'normal',lineHeight:'1',letterSpacing:'-.055em',textAlign:'center',maxWidth:'94%',opacity:'0'});
    updates.push(p=>stomp(el,p*sec,start,finish));
   });
   const logoWrap=motionLayer(o,{left:'5%',right:'5%',top:'19%',height:'62%',display:'grid',placeItems:'center',background:'transparent',opacity:'0'});
   const heroLogo=logo(logoWrap,{width:'100%',height:'100%',objectFit:'contain',objectPosition:'center'});
   updates.push(p=>{const t=p*sec,q=clamp01((t-1.20)/.23),z=q-1,e=1+2.7*z*z*z+1.7*z*z,out=clamp01((t-2.03)/.20),travel=out*out;logoWrap.style.opacity=t<1.20||out>=1?'0':String(Math.min(1,q*12));logoWrap.style.transform='translateX('+(-travel*140)+'%) scale('+(1+.95*(1-e))+')';o.style.background=t>=2.23?blue:navy});
   // Preserve the remainder of Scene 21's academy, location and learning-mode information.
   headline('INTERIOR DESIGN','7%',8,2.30/sec);
   headline('ACADEMY','15%',13,2.60/sec,white);
   tile('21A','PORT HARCOURT',{left:'6%',right:'6%',top:'28%',height:'27%'},4.55/sec,-1);
   tile('21B','LOCATION',{left:'6%',width:'43%',top:'56%',height:'23%'},5.55/sec,1);
   tile('22A','DESIGN EDUCATION',{right:'6%',width:'43%',top:'56%',height:'23%'},6.40/sec,-1);
   ribbon('FARM ROAD 2 · PORT HARCOURT','80%',7.1/sec,{fontSize:'3.9cqw',color:navy});
   ribbon('PHYSICAL + ONLINE CLASSES','88%',9.0/sec,{background:'#fff',color:navy,fontSize:'4.5cqw'});
  }else if(i===21){
   cornerContours('.17');
   headline('OUR','5%',8,.01);
   headline('PROGRAMMES','12%',11,.055,blue);
   tile('22A','01 / INTERIOR DESIGN FOUNDATIONS',{left:'6%',right:'6%',top:'25%',height:'22%'},.17,-1);
   tile('22B','02 / COMPUTER-AIDED DESIGN',{left:'6%',right:'6%',top:'49%',height:'22%'},.43,1);
   tile('22C','03 / PROFESSIONAL PRACTICES',{left:'6%',right:'6%',top:'73%',height:'22%'},.70,-1);
  }else if(i===22){
   cornerContours('.17');
   headline('BUILD A CAREER.','6%',7.5,.015,'#fff',.20);
   headline('BUILD A BUSINESS.','15%',9,.075,blue,.20);
   const first=tile('23A','CAREER',{left:'6%',width:'43%',top:'30%',height:'34%'},.045,-1);
   const second=tile('23B','BUSINESS',{right:'6%',width:'43%',top:'30%',height:'34%'},.10,1);
   updates.push(p=>{if(p>=.20){const q=ease01((p-.20)/(.25/sec));first.style.opacity=second.style.opacity=String(1-q)}});
   headline('BUSINESS OF','5%',9,.22);
   headline('INTERIOR DESIGN','13%',9,.25,blue);
   const skills=['FOUNDATIONS','CAD','PROFESSIONAL PRACTICES','BUSINESS TRAINING'];
   skills.forEach((label,j)=>{
    const el=motionLayer(o,{left:j%2?'51%':'6%',width:'43%',top:(24+Math.floor(j/2)*10)+'%',height:'8%',padding:'1.4cqw 1.5cqw 1.4cqw 3.4cqw',display:'grid',placeItems:'center',textAlign:'center',background:white,color:blue,font:'850 3.9cqw/1.05 system-ui,sans-serif',borderLeft:'1.3cqw solid #0b2f5b',overflow:'hidden',boxShadow:'0 1cqw 2.5cqw #0b2f5b33'});
    motionLayer(el,{left:'0',top:'0',width:'30%',height:'.65cqw',background:'#0b2f5b'});
    const detail=motionLayer(el,{right:'0',bottom:'0',width:'18%',height:'50%',overflow:'hidden',opacity:'.16'});
    for(let k=0;k<4;k++)motionLayer(detail,{right:(k*1.5-2)+'cqw',bottom:'-2cqw',width:'.45cqw',height:'12cqw',background:'#0b2f5b',transform:'rotate(40deg)'});
    const labelEl=add(el,'div',label,{position:'relative',zIndex:'1',textAlign:'center'});
    punch(el,.30+j*.06,j%2?1:-1);
   });
   tile('23A','',{left:'6%',width:'43%',top:'45%',height:'19%'},.32,-1);
   tile('23B','',{right:'6%',width:'43%',top:'45%',height:'19%'},.39,1);
   tile('23C','RENEX INTERIORS',{left:'6%',right:'6%',top:'66%',height:'23%'},.72,-1);
   ribbon('GUARANTEED INTERNSHIP','90%',.78,{fontSize:'4.4cqw'});
  }else if(i===23){
   // Edge-to-edge mosaic: six large images contract into a dense 10 x 18 image wall.
   const keys=['01','02','03','04','05','06','07','08','09','11','12','13','14','15','16','17','18','19','20','21A','21B','22A','22B','22C','23A','23B','23C'];
   const wall=motionLayer(o,{inset:'0',overflow:'hidden'});
   const cols=10,rows=18;
   const cells=Array.from({length:cols*rows},(_,j)=>{const el=image(keys[(j*7+Math.floor(j/cols)*3)%keys.length]);Object.assign(el.style,{position:'absolute',objectFit:'cover',opacity:'0',border:'0',display:'block'});wall.append(el);return {el,j}});
   updates.push(p=>{
    const m=ease01((p-.30)/.25);
    const w=wall.clientWidth,h=wall.clientHeight;
    if(!w||!h)return;
    cells.forEach(({el,j})=>{
     const col=j%cols,row=Math.floor(j/cols),first=j<6;
     // Round shared cell boundaries so no pixel gaps can appear, even on mobile.
     const tx=Math.round(col*w/cols),ty=Math.round(row*h/rows),tw=Math.round((col+1)*w/cols)-tx,th=Math.round((row+1)*h/rows)-ty;
     const sx=first?Math.round(j%2*w/2):tx,sy=first?Math.round(Math.floor(j/2)*h/3):ty;
     const sw=first?Math.round((j%2+1)*w/2)-sx:tw,sh=first?Math.round((Math.floor(j/2)+1)*h/3)-sy:th;
     const at=first?j*.037:.27+(j-6)/174*.18;
     const q=clamp01((p-at)/(.19/sec));
     el.style.left=(sx+(tx-sx)*m)+'px';el.style.top=(sy+(ty-sy)*m)+'px';
     el.style.width=(sw+(tw-sw)*m)+'px';el.style.height=(sh+(th-sh)*m)+'px';
     el.style.opacity=String(q);el.style.transform='scale('+(1+.14*(1-q))+')';
    });
   });
   const tint=motionLayer(o,{inset:'0',background:'linear-gradient(0deg,var(--rida-blue),#124b9277 50%,var(--rida-blue))',opacity:'.72'});
   // Center the actual text blocks, not just their text, while preserving punch transforms.
   const centeredHeadline=(label,top,size,at,color=white,exit=null)=>{
    const wrap=motionLayer(o,{left:'5%',right:'5%',top,textAlign:'center',display:'flex',justifyContent:'center'});
    const el=add(wrap,'div',label,{color,font:'900 '+size+'cqw/1.02 system-ui,sans-serif',letterSpacing:'-.045em',textAlign:'center',maxWidth:'100%',...(color===blue?{background:white,padding:'0.7cqw 2cqw'}:{})});
    return punch(el,at,0,exit);
   };
   const passionGroup=motionLayer(o,{inset:'0',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',gap:'3cqw',textAlign:'center'});
   const passionLine=add(passionGroup,'div','YOUR PASSION.',{font:'900 10cqw/1.02 system-ui,sans-serif',letterSpacing:'-.045em',color:white,textAlign:'center',maxWidth:'90%'});
   const professionLine=add(passionGroup,'div','YOUR PROFESSION.',{font:'900 9cqw/1.02 system-ui,sans-serif',letterSpacing:'-.045em',color:blue,background:white,padding:'.7cqw 2cqw',textAlign:'center',maxWidth:'90%'});
   punch(passionLine,.025,0,.27);
   punch(professionLine,.13,0,.32);
   const mark=motionLayer(o,{left:'30%',right:'30%',top:'8%',height:'13%',background:'transparent',padding:'2cqw'});logo(mark);punch(mark,.55,0);
   const yellow='#ffd54a',navy='#0b2f5b';
   centeredHeadline('RIDA 2027','25%',12,.59);
   centeredHeadline('JANUARY COHORT','35%',8,.65,yellow);
   centeredHeadline('ADMISSIONS','48%',11,.73);
   const closing=motionLayer(o,{left:'5%',right:'5%',top:'58%',display:'flex',flexDirection:'column',alignItems:'center',gap:'2.5cqw',textAlign:'center'});
   const nowOpenEl=add(closing,'div','NOW OPEN',{background:white,color:navy,padding:'1.4cqw 3cqw',borderRadius:'3cqw',font:'900 15cqw/1 system-ui,sans-serif',letterSpacing:'-.045em',textAlign:'center',maxWidth:'100%',whiteSpace:'nowrap',boxShadow:'0 1cqw 2.6cqw #0003'});
   punch(nowOpenEl,.78,0);
   const subtitleEl=add(closing,'div','CLICK THE LINK IN OUR BIO TO REGISTER',{color:white,font:'750 4.5cqw/1.2 system-ui,sans-serif',textAlign:'center',maxWidth:'100%',background:'transparent'});
   punch(subtitleEl,.86,0);
  }
 }
 stage._batchFour={i,background,updates};
}
function batchFourTick(i,t){const st=stage._batchFour;if(!st||st.i!==i)return;const p=clamp01((t-scenes[i].start)/Math.max(.1,end(i)-scenes[i].start));if(st.background)st.background.style.transform='scale('+(1+.045*ease01(p))+')';for(const fn of st.updates)fn(p)}

function layout(i){stage.querySelectorAll('video').forEach(v=>v.pause());stage.replaceChildren();stage._batchOne=null;stage._phoneMorph=null;stage._batchTwo=null;stage._batchThree=null;stage._batchFour=null;if(i<4){batchOneLayout(i)}else if(i<10){batchTwoLayout(i)}else if(i<16){batchThreeLayout(i)}else{batchFourLayout(i)}}
function sync(force=false){sfx.sync();syncMusic();const t=a.currentTime;const i=Math.max(0,scenes.findLastIndex(s=>s.start<=t+.0001));if(i!==active){active=i;selected=i;layout(i);$('current').textContent='Scene '+key(i)+' · '+scenes[i].title;$('script').textContent=scenes[i].script;document.querySelectorAll('[data-index]').forEach(e=>e.classList.toggle('active',+e.dataset.index===i));force=true}batchOneTick(i,t);batchTwoTick(i,t);batchThreeTick(i,t);batchFourTick(i,t);for(const v of stage.querySelectorAll('video')){if(v.readyState>=1&&Number.isFinite(v.duration)&&v.duration>0){const target=(t-scenes[i].start)%v.duration;if(force||Math.abs(v.currentTime-target)>.22)v.currentTime=target;if(a.paused)v.pause();else if(v.paused)v.play().catch(()=>{})}}$('seek').value=t;$('clock').textContent=fmt(t)+' / '+fmt(duration);$('play').textContent=a.paused?'▶ Play':'Ⅱ Pause'}
/* Exact-time rendering interface for the repository MP4 renderer. */
window.ridaExport={
 duration,
 async prepare(){
  a.pause();await musicLoad;if(!musicReady)throw Error('Background music failed to load');
  await Promise.all(Object.entries(media).filter(([k])=>k!=='narration').map(async ([k,url])=>{const img=new Image();img.src=url;try{await img.decode()}catch{throw Error('Missing render asset: '+k)}}));
  await getRidaBrand();await document.fonts.ready;
  Object.assign(stage.style,{width:'1080px',height:'1920px',maxWidth:'none',aspectRatio:'9/16',margin:'0',position:'fixed',inset:'0',zIndex:'9999'});
 },
 async frame(t){
  const i=Math.max(0,scenes.findLastIndex(s=>s.start<=t+.0001));if(i!==active){active=i;layout(i)}
  batchOneTick(i,t);batchTwoTick(i,t);batchThreeTick(i,t);batchFourTick(i,t);
  await Promise.resolve();
  await Promise.all([...stage.querySelectorAll('img')].map(async im=>{for(let attempt=0;attempt<3;attempt++){try{await im.decode();if(im.naturalWidth>0)return}catch{}await new Promise(resolve=>setTimeout(resolve,30))}throw Error('Image failed: '+(im.alt||im.src.slice(0,120)))}));
  await new Promise(resolve=>requestAnimationFrame(resolve));
 },
 async audio(){
  const rate=48000,n=Math.ceil(duration*rate),offline=new OfflineAudioContext(2,n,rate);
  const voice=await offline.decodeAudioData(await fetch(media.narration).then(r=>{if(!r.ok)throw Error('Narration unavailable');return r.arrayBuffer()}));
  const score=await offline.decodeAudioData(await fetch(music.src).then(r=>r.arrayBuffer()));
  const engine=createSoundDesign(new EventTarget(),()=>scenes,end,offline);engine.setVolume(+$('sfxVolume').value/100);engine.setEnabled($('sfxEnabled').checked);
  const fx=await engine.renderOffline();const mix=new OfflineAudioContext(2,n,rate);
  function addTrack(buffer,level,start=0,loop=false){const src=mix.createBufferSource(),gain=mix.createGain();src.buffer=buffer;src.loop=loop;gain.gain.value=level;src.connect(gain);gain.connect(mix.destination);src.start(start);return gain}
  addTrack(voice,a.volume);addTrack(fx,1);
  if(musicEnabled){const start=scenes[20].start+musicCue,g=addTrack(score,musicLevel,start,true);g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(musicLevel,start+.18);g.gain.setValueAtTime(musicLevel,duration-1.2);g.gain.linearRampToValueAtTime(0,duration)}
  const rendered=await mix.startRendering(),left=rendered.getChannelData(0),right=rendered.getChannelData(1);let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));const scale=Math.min(1,.98/Math.max(.01,peak));
  const buf=new ArrayBuffer(44+n*4),v=new DataView(buf);const str=(at,s)=>{for(let j=0;j<s.length;j++)v.setUint8(at+j,s.charCodeAt(j))};str(0,'RIFF');v.setUint32(4,36+n*4,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.round(left[i]*scale*32767),true);v.setInt16(46+i*4,Math.round(right[i]*scale*32767),true)}
  return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
 }
};
function go(t){a.currentTime=Math.max(0,Math.min(t,duration));sync(true)}
function setCut(i,v){if(i===0||!Number.isFinite(v)||v<=scenes[i-1].start+.1||v>=end(i)-.1){$('status').textContent='Cut must remain between adjacent scene starts.';draw();return}scenes[i].start=Math.round(v*100)/100;$('status').textContent='Scene '+key(i)+' starts at '+scenes[i].start.toFixed(2)+' s.';draw();active=-1;sync(true)}
function draw(){let l=$('list'),strip=$('strip');l.replaceChildren();strip.replaceChildren();scenes.forEach((s,i)=>{let b=document.createElement('button');b.dataset.index=i;b.style.flexGrow=end(i)-s.start;b.title=key(i)+' '+s.title;b.setAttribute('aria-label',b.title);b.onclick=()=>go(s.start);strip.append(b);let r=document.createElement('div');r.className='scene';r.dataset.index=i;r.append(image(i<20?(i===9?'11':key(i)):i===23?'01':key(i)+'A'));let d=document.createElement('div'),st=document.createElement('strong'),sm=document.createElement('small');st.textContent=key(i)+' · '+s.title;sm.textContent=fmt(s.start)+' – '+fmt(end(i))+' · '+(end(i)-s.start).toFixed(2)+'s';d.append(st,sm);r.append(d);let n=document.createElement('input');n.type='number';n.step='.01';n.min=0;n.max=duration;n.value=s.start.toFixed(2);n.disabled=i===0;n.setAttribute('aria-label','Start seconds for scene '+key(i));n.onclick=e=>e.stopPropagation();n.onfocus=()=>selected=i;n.onchange=()=>setCut(i,+n.value);r.append(n);r.onclick=()=>go(s.start);l.append(r)});document.querySelectorAll('[data-index]').forEach(e=>e.classList.toggle('active',+e.dataset.index===active))}
$('play').onclick=()=>{if(a.paused){sfx.unlock();if(a.ended)go(0);a.play().catch(e=>$('status').textContent='Audio unavailable: '+e.message)}else a.pause()};$('seek').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(scenes[Math.max(0,active-1)].start);$('next').onclick=()=>go(scenes[Math.min(23,active+1)].start);$('full').onclick=()=>stage.requestFullscreen?.();$('mark').onclick=()=>setCut(selected,a.currentTime);$('reset').onclick=()=>{scenes=structuredClone(original);active=-1;draw();sync(true)};$('save').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify({duration,scenes},null,2)],{type:'application/json'}));let l=document.createElement('a');l.href=u;l.download='RIDA_Phase01_Timing.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
$('local').onchange=e=>{a.pause();for(const f of e.target.files){const k=f.name.replace(/\.[^.]+$/,'');if(k in media)media[k]=URL.createObjectURL(f)}a.src=media.narration;active=-1;draw();sync(true);$('status').textContent='Local assets selected.'};['play','pause','seeked','ended','loadedmetadata','timeupdate'].forEach(e=>a.addEventListener(e,()=>sync(e==='seeked')));stage.addEventListener('loadedmetadata',()=>sync(true),true);$('voiceVolume').oninput=e=>{a.volume=+e.target.value/100;$('voiceLevel').textContent=e.target.value+'%'};$('musicVolume').oninput=e=>{musicLevel=+e.target.value/100;$('musicLevel').textContent=e.target.value+'%';syncMusic()};$('musicEnabled').onchange=e=>{musicEnabled=e.target.checked;syncMusic()};$('musicCue').onchange=e=>{musicCue=Math.max(0,Math.min(end(20)-scenes[20].start,+e.target.value||0));syncMusic()};$('sfxVolume').oninput=e=>{sfx.setVolume(+e.target.value/100);$('sfxLevel').textContent=e.target.value+'%'};$('sfxEnabled').onchange=e=>{sfx.setEnabled(e.target.checked);if(e.target.checked&&!a.paused)sfx.unlock()};draw();sync(true);$('status').textContent='Phase 04: '+sfx.count+' synchronized sound cues loaded.';function loop(){if(!a.paused)sync();requestAnimationFrame(loop)}requestAnimationFrame(loop);