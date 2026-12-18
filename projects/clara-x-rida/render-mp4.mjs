import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync, mkdirSync, readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
const root=resolve('projects/clara-x-rida'),out=resolve('render-output');mkdirSync(out,{recursive:true});
const timeline=JSON.parse(readFileSync(resolve(root,'timeline.json'),'utf8'));
const voiceName=decodeURIComponent(timeline.narration||'assets/audio/narration.mp3');
const timedNarration=resolve(root,'assets/audio/render-narration.wav');
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',resolve(root,voiceName),'-af','atempo='+timeline.tempo+',apad,atrim=duration='+timeline.duration,'-ar','48000','-ac','2',timedNarration],{stdio:'inherit'});
const types={'.wav':'audio/wav','.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.b64':'text/plain'};
const server=createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const file=resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!file.startsWith(root+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':statSync(file).size});createReadStream(file).pipe(res)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,encoder;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
 page.on('pageerror',e=>console.error('Preview error:',e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.ridaExport,{timeout:120000});
 await page.evaluate(()=>window.ridaExport.prepare());
 // Preflight the expanded orchestration diagram and logo before the full export.
 const s20=timeline.scenes.find(s=>s.id===20),s21=timeline.scenes.find(s=>s.id===21);
 await page.evaluate(t=>window.ridaExport.frame(t),s21.start-.35);
 await page.locator('#stage').screenshot({type:'jpeg',quality:95});
 console.log('Orchestration graphic preflight passed');
 await page.evaluate(t=>window.ridaExport.frame(t),s21.start+1.35);
 await page.locator('#stage').screenshot({type:'jpeg',quality:95});
 console.log('RIDA logo preflight passed');
 const duration=await page.evaluate(()=>window.ridaExport.duration);
 const wav=await page.evaluate(()=>window.ridaExport.audio('assets/audio/render-narration.wav'));
 const download=page.waitForEvent('download',{timeout:120000});
 await page.evaluate(url=>{const link=document.createElement('a');link.href=url;link.download='mix.wav';document.body.append(link);link.click();link.remove()},wav);
 await (await download).saveAs(resolve(out,'mix.wav'));
 const fps=30,frames=Math.ceil(duration*fps);
 encoder=spawn('ffmpeg',['-hide_banner','-loglevel','warning','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-i',resolve(out,'mix.wav'),'-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(duration),resolve(out,'RIDA-Meet-Clara.mp4')],{stdio:['pipe','inherit','inherit']});
 const done=new Promise((resolve,reject)=>{encoder.once('error',reject);encoder.once('close',c=>c===0?resolve():reject(Error('FFmpeg exited '+c)))});
 done.catch(()=>{});
 const stage=page.locator('#stage');
 for(let i=0;i<frames;i++){
  await page.evaluate(t=>window.ridaExport.frame(t),i/fps);
  const image=await stage.screenshot({type:'jpeg',quality:95,animations:'allow',timeout:60000});
  if(!encoder.stdin.write(image))await once(encoder.stdin,'drain');
  if(i%150===0)console.log('Rendered '+i+'/'+frames+' frames');
 }
 encoder.stdin.end();await done;console.log('MP4 complete');
}finally{if(encoder&&!encoder.killed&&encoder.exitCode===null)encoder.kill();if(browser)await browser.close();server.close()}
