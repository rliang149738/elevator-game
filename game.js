'use strict'
const world=$('world'),page=$('page'),menu=$('menu')
let r=null,state='loading',paused=false,clock=0,age=0,prev=0,acc=0,shortIntro=false,replaying=false,skippable=false,unlocking=false,locked=false,frameRate=60,lastDraw=0,toastQueue=[],toastLeft=0,storyKey='',fastLook=0,viewBook=null
let buttonsUI=[]
function action(name,fn,css=''){
 let i=buttonsUI.push(fn)-1;return '<button class="'+css+'" data-i="'+i+'">'+name+'</button>'
}
function row(name,value){return '<div class="row"><span>'+name+'</span><b>'+value+'</b></div>'}
function panelUI(title,render,css=''){
 menu.hidden=false;menu.className=css==='home'?'home':'';page.className=css;buttonsUI=[]
 page.innerHTML='<small><em>▲ 16F</em>　 /　 ANOMALY OBSERVATION</small>'+(title?'<h2>'+title+'</h2>':'')+render()
 page.scrollTop=0;page.getAnimations().forEach(a=>a.play())
}
page.onclick=e=>{let b=e.target.closest('button[data-i]');if(b&&!b.disabled){if(!paused)audioStart();sound(272,.13,.045,91);buttonsUI[b.dataset.i]()}}
function confirmUI(msg,yes,no){panelUI(msg,()=>action(tr('confirm'),yes,'main')+action(tr('cancel'),no))}
function apply(){
 langIndex=opt.language;quality=opt.quality;resize();configureQuality();lastMirror=-10
 if(mix)mix.gain.value=opt.volume/100
 document.documentElement.lang=['zh-Hant','en','ja','ko'][langIndex]
 $('skip').textContent=tr('skip');$('pause').title=tr('pause')
}
function stopVoice(){hush();speak('');window.speechSynthesis?.cancel()}
function unlock(){if(document.pointerLockElement){unlocking=true;document.exitPointerLock()}}
function lock(){
 if(mobile||debugMode||paused||state!=='play'||(r?.e>=3||r?.preparing)||!world.requestPointerLock||document.pointerLockElement)return
 try{world.requestPointerLock()?.catch(()=>{})}catch{}
}
document.onpointerlockchange=()=>{let was=locked;locked=document.pointerLockElement===world
 if(!locked&&was&&!unlocking&&state==='play')pause()
 if(!locked)unlocking=false
}
function screenState(next){
 state=next;age=0;storyKey='';stopVoice();menu.hidden=true
 $('hud').hidden=next!=='play';$('pause').hidden=!['play','intro','end'].includes(next)
 $('skip').hidden=!(skippable&&['intro','end'].includes(next))
 $('reaction').hidden=true;$('caption').textContent=$('hint').textContent=''
 $('closed').style.opacity=0;world.style.filter=''
 if(next!=='play'){unlock();stopHints();$('shade').style.background=''}
}
function home(){
 if(window.booted&&r)stopHints()
 if(data.running){data.running=false;data.stats.quit++;persist()}
 if(paused)ac?.resume();r=null;paused=false;replaying=false;viewBook=null;screenState('home')
 resetCast();portal(0);let cleanCabin=new Ride(1,true);sync(cleanCabin,true);animateRoom(cleanCabin,clock);$('shade').style.background=''
 panelUI('',()=>'<h1>'+word('異常觀察 <span>・十六樓</span>|Anomaly<br>Observation <span>16F</span>|異常観察 <span>・十六階</span>|이상 관찰 <span>16층</span>')+'</h1><p>'+tr('goal')+'</p>'+
 action(tr(data.trained?'start':'teach')+'　 →',data.trained?difficulty:()=>begin(true),'main')+'<div class="grid">'+
 ['library','ends','awards','stats'].map(k=>data.trained?action(tr(k),()=>library(k)):'<button disabled>▧　'+tr(k)+'</button>').join('')+action(tr('settings'),()=>settings(home))+action(tr('help'),help)+(data.trained?action(tr('again'),()=>begin(true)):'')+'</div>','home')
}
function help(){
 panelUI(tr('help'),()=>['goal',mobile?'drag':'look',mobile?'rubTap':'rub','aim','watch','warn',mobile?'tap':'door'].map(k=>'<p>'+tr(k)+'</p>').join('')+action(tr('back'),home,'main'))
}
function difficulty(){
 panelUI(tr('choose'),()=>[0,1,2].map(i=>action(difficultyText(i),()=>{data.d=i;persist();begin(false)},'main '+(data.d===i?'selected':''))).join('')+action(tr('back'),home))
}
function settings(back){
 panelUI(tr('settings'),()=>['language','mouse','touch','invert','cross','quality','bob','blur','volume','ambient','effect','voice','subs'].map(k=>{
 let v=opt[k],options=k==='language'?['繁體中文','English','日本語','한국어']:k==='quality'?['低|Low|低|낮음','中|Medium|中|중간','高|High|高|높음'].map(word):null
 return '<label>'+tr(k)+(options?'<select data-k="'+k+'">'+options.map((t,i)=>'<option value="'+i+'" '+(i===v?'selected':'')+'>'+t+'</option>').join('')+'</select>':'<input data-k="'+k+'" '+(typeof v==='boolean'?'type=checkbox '+(v?'checked':''):'type=range min=0 max=100 value='+v)+'>')+'</label>'
 }).join('')+action(tr('back'),back,'main')+action(tr('reset'),()=>{data.opt=opt=defaults();apply();persist();settings(back)})+(paused?'':storageButtons()))
 page.querySelectorAll('[data-k]').forEach(el=>el.onchange=()=>{opt[el.dataset.k]=el.type==='checkbox'?el.checked:+el.value;apply();persist();if(el.dataset.k==='language')settings(back)})
}
function pause(){
 if(paused||!['intro','end','play'].includes(state))return
 paused=true;pointer=null;contacts.clear();unlock();ac?.suspend();window.speechSynthesis?.pause();pauseMenu()
}
function pauseMenu(){
 panelUI(tr('pause'),()=>action(tr('continue'),()=>{paused=false;menu.hidden=true;prev=performance.now();window.speechSynthesis?.resume();ac?.resume();lock()},'main')+action(tr('settings'),()=>settings(pauseMenu))+action(tr('menu'),()=>confirmUI(tr('quit'),home,pauseMenu)))
}
$('pause').onclick=pause
world.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();fatal('WebGL 中斷 / Graphics context lost')})
window.addEventListener('blur',pause);window.addEventListener('pointercancel',()=>{contacts.clear();pointer=null});document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.addEventListener('pagehide',()=>{pause();persist()})
function begin(lesson){
 replaying=false;skippable=!lesson&&!data.started;shortIntro=!lesson&&data.started
 r=new Ride(data.d,lesson,effect);yaw=pitch=easedFatigue=0
 if(!lesson){data.running=true;data.stats.runs[r.d]++;r.newItems=r.newAwards=0;persist()}
 resetCast();sync(r,true);screenState('intro')
}
function depart(){
 resetCast();screenState('play');yaw=pitch=0;portal(0)
 if(!r.lesson){data.started=true;r.depart(data.lastFake);persist()}
 lock()
}
const arrivalSeconds=1.5
let arrivalShown=false
function renderArrival(){
 resetCast();portal(0);hall.visible=lobby.visible=false
 player.root.visible=false
 if(r.ending===4){
  const turn=ease(1+age/arrivalSeconds)
  companionAt(.52,-.54-.5*turn,clock,Math.sin(pi*turn))
  companion.root.rotation.y=pi*(1-turn)
 }
 cam.position.set(0,.36,0)
 cam.rotation.set(.14*ease(-age/.55),0,0,'YXZ')
 renderer.render(scene,cam)
 arrivalShown=true
}
function enterEnd(no,replay=false){
 replaying=replay;skippable=!r.lesson&&!!no&&(replay||!!data.endings[no]);screenState('end');yaw=pitch=0;resetCast()
 // The final tick changes state before the regular play render can refresh the cabin.
 if([0,1,2,4].includes(no)){
  const stopped=new Ride(r.d,true)
  stopped.floor=cfg.last
  sync(stopped,true);animateRoom(stopped,clock)
  portal(0);buttonLight.visible=false
  $('level').textContent='▲ '+cfg.last+' F'
  $('dot').hidden=true;$('hud').hidden=false
  age=-arrivalSeconds;arrivalShown=false;$('skip').hidden=true
 }
 if(!r.lesson&&!replay&&no)record('end',no)
}
function complete(){
 if(replaying){home();library('ends');return}
 if(r.lesson){data.trained=true;record('lesson');home();return}
 screenState('summary')
 panelUI('END 0'+r.ending+'　'+word(titles[r.ending]),()=>endingPicture(r.ending)+
 [dif(r.d),r.floor+' F',Math.round(r.spent)+' s',r.cleared,r.misses,r.success,r.failed,r.newItems,r.newAwards].map((v,i)=>row(tr(['choose','floor','time','found','miss','success','fail','library','awards'][i])+(i>6?' +':''),v)).join('')+
 r.errors.map((n,i)=>n?row(tr('miss')+' · '+word(areas[i]),n):'').join('')+action(tr('retry'),()=>begin(false),'main')+action(tr('menu'),home))
}
$('skip').onclick=()=>{if(!paused&&skippable&&age>=0){if(state==='intro')depart();else if(state==='end')complete()}}
function effect(k,v){
 if(k==='floor'){sound(623,.78,.1)}
 if(k==='event'){stopHints();if(v>=3||r.preparing)unlock();if(!r.lesson&&v===4)data.lastFake=true;r.panelShown=false;stepSound=0}
 if(k==='door')sound(625,1,.089,150,'effect',null,true)
 if(k==='ready'&&r.e>=3)unlock()
 if(k==='end'&&v===3)sound(96,1.6,.14,30)
 if(k==='hit')sound(277,.1,.075,100)
 if(k==='decision'){sound(450,.75,.07,80,'effect',null,true);if(!v&&r.e===1)for(let j=0;j<3;j++)sound(400+j*160,.84,.027,600-j*110)}
 if(k==='result'){if(v===7||v===9)lock();storyKey='';stopVoice();yaw=pitch=0;portal(0);r.firstHit=null;buttonLight.visible=false}
 if(k==='rub')sound(1240,.87,.04,500,'effect',null,true)
 if(k==='spawn')hintSound(v)
 if(k==='clear')stopHints(v)
 if(k==='depart'&&!r.lesson)data.lastFake=v
 if(k==='end'){enterEnd(r.lesson?4:v);return}
 if(k==='return'){if(r.lesson){complete();return}data.running=false;persist();home();return}
 record(k,v)
}
function input(){
 if(paused||state!=='play')return
 if(r.preparing)return
 if(r.phase==='event')r.hit();else r.rub(zone())
}
onkeydown=e=>{if(e.repeat&&e.code==='Space'){e.preventDefault();return}
 if(e.repeat||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.key==='Escape'){pause();return}
 if(e.code==='Space'&&!paused&&state==='play'){e.preventDefault();if(r.preparing)readyForDoor();else input()}
}
let pointer=null,contacts=new Set()
world.onpointerdown=e=>{
 if(state!=='play'||paused)return
 contacts.add(e.pointerId)
 if(contacts.size>1||!e.isPrimary){pointer=null;return}
 if(e.pointerType==='mouse'){lock();if(locked)return}
 world.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,time:performance.now(),drag:false}
}
function rotate(dx,dy,touch){
 if(paused||state!=='play'||r.phase!=='ride')return
 look(dx,dy,touch,opt);fastLook=Math.min(1.5,Math.hypot(dx,dy)*.045)
}
world.onpointermove=e=>{
 if(locked)return
 if(pointer?.id!==e.pointerId)return
 let p=pointer
 if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>7)p.drag=true
 if(p.drag){rotate(e.clientX-p.x,e.clientY-p.y,e.pointerType!=='mouse');p.x=e.clientX;p.y=e.clientY}
}
document.addEventListener('mousemove',e=>{if(locked||(!mobile&&!pointer&&e.target===world))rotate(e.movementX,e.movementY,false)})
window.addEventListener('pointerup',e=>{
 contacts.delete(e.pointerId)
 if(pointer?.id===e.pointerId){let p=pointer;pointer=null;if(!p.drag&&performance.now()-p.time<380&&e.pointerType!=='mouse'&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<=7)input()}
})
world.onpointercancel=e=>{contacts.delete(e.pointerId);pointer=null}
function caption(k){
 $('caption').textContent=k&&opt.subs?word(lines[k]):''
 if(storyKey!==k){storyKey=k;speak(k)}
}
function readyForDoor(){
 if(paused||!r?.preparing)return
 r.confirmReady()
 if(!r.preparing){$('reaction').hidden=true;r.panelShown=false;lock()}
}
function eventHUD(){
 if(r.preparing){
  const ui=$('reaction');ui.hidden=r.clock<cfg.turn
  if(!r.panelShown){ui.innerHTML='<button type="button"></button>';ui.firstChild.onclick=readyForDoor;r.panelShown=true}
  ui.firstChild.textContent=tr('prepare');return
 }
 let active=r.getReady(),ui=$('reaction');ui.hidden=!active
 if(active){
 if(!r.panelShown){r.panelShown=true;ui.innerHTML='<strong></strong><progress></progress>'
 if(r.e>=3)for(let yes of [true,false]){
 let b=document.createElement('button');b.textContent=tr(yes?r.e===3?'guard':'walk':'close')
 b.onclick=()=>{if(!paused&&r.getReady()){r.choose(yes);lock()}};ui.append(b)}
 }
 if(r.e>=3){
  ui.children[2].textContent=tr(r.e===3?'guard':'walk')
  ui.children[3].textContent=tr('close')
 }
 let sec=lead+cfg.response-r.clock
 ui.children[0].textContent=(r.e<3?tr(mobile?'tap':'door')+'　'+r.hits+'/'+cfg.hits:'')+'　'+sec.toFixed(1)+'s'
 ui.children[1].value=r.e<3?r.hits/cfg.hits:sec/cfg.response
 }
 if(r.clock>=cfg.turn&&r.clock>stepSound&&r.decision===null){
 stepSound=r.clock+.48
 if(r.e===1)sound(753,.13,.06)
 if(r.e===2||r.e===3)sound(125,.22,.1,68)
 if(r.e===0)sound(36,.75,.085)
 }
 caption(r.e===3&&r.clock>=cfg.turn?(r.decision?'escort':'guard'):r.e===2&&r.decision===false?'ask':r.e===4&&r.decision&&r.clock-r.chosen>dialogueTiming.fakeStart?'fake':'')
}

function step(dt){
 if(paused)return
 if(state!=='end'||age>=0||arrivalShown)age+=dt
 clock+=dt
 if(state==='end'&&age>=-1e-7&&age-dt<0){age=Math.max(0,age);$('hud').hidden=true;$('skip').hidden=!skippable}
 if(state==='intro'&&age+1e-7>=(shortIntro?1:4)*cfg.cut)depart()
 else if(state==='end'&&age+1e-7>=(r.lesson?cfg.exit[3]:cfg.exit[r.ending-1]))complete()
 else if(state==='play'){
 if(!r.lesson)data.stats.seconds+=dt
 r.tick(dt)
 }
 if(state!=='end')toastLeft-=dt
}
function renderGame(dt){
 $('toast').hidden=state==='end'
 let darkness=0
 if(state==='home'||state==='summary'){
 if(viewBook){previewFrame(dt);return}
 entrance(clock);portal(0);renderer.render(scene,cam)
 }else if(state==='end'&&age<0){renderArrival()}else if(state==='intro'||state==='end'){
 let no=state==='intro'?-1:r.lesson?4:r.ending
 let film=movie(no,age,no<0&&shortIntro);
 if(no===-1&&age>=(shortIntro?3.95:18.95)&&!r.called){sound(292,.2,.075,105);r.called=true}
 if(no===-1&&age>=(shortIntro?3.4:18.4)&&!r.shut){sound(450,1.2,.07,125,'effect',null,true);r.shut=true}
 if(no===1&&age>4.8&&!r.keyed){sound(1270,.46,.087,570,'effect',null,true);r.keyed=true}
 if(no===1&&age>7&&age<10&&clock>stepSound){sound(1550,.86,.055,600,'effect',null,true);stepSound=clock+.48}darkness=film.blackout;caption(film.key)
 if(no===-1&&age>=(shortIntro?0:15)&&clock>stepSound){stepSound=clock+.55;sound(120,.32,.043,64)}
 if(no===3&&age>6&&age<9&&clock>stepSound){sound(460,1.3,.03,770);stepSound=clock+1.3}
 }else if(state==='play'){
 resetCast();sync(r);animateRoom(r,clock)
 let ev=r.phase==='event'
 $('level').textContent='▲ '+String(ev&&r.e===4?16:r.floor).padStart(2,'0')+' F'
 $('dot').hidden=!opt.cross||ev
 let bar=$('fill');bar.style.width=r.fatigue+'%';bar.style.background=r.fatigue<45?'#93aa94':r.fatigue<75?'#ba9444':'#a33e32'
 $('hint').textContent=lessonText(r)
 if(ev){darkness=showEvent(r,clock,dt);eventHUD()}
 else{
 $('reaction').hidden=true;caption('');portal(0)
 let t=cfg.rub-r.rubbing,rub=r.rubbing?Math.min(ease(t/cfg.shut),ease(r.rubbing/(cfg.rub-cfg.open))):0
 darkness=r.rubbing?Math.min(ease((t-.12)/.13),ease((.98-t)/.13)):0
 if(r.escort)companionAt(.52,-.54,clock)
 bodyFrame(clock,dt,{fatigue:r.fatigue,rub,b:r.at(2)?.n})
 if(opt.bob)cam.position.y+=.006*Math.sin(clock*2)
 }
 $('shade').style.background='radial-gradient(ellipse,transparent '+(38-37*easedFatigue)+'%,rgba(0,4,3,'+(.53+.45*easedFatigue)+') '+(116-54*easedFatigue)+'%)'
 world.style.filter=opt.blur&&fastLook>.08?'blur('+fastLook+'px)':''
 fastLook*=Math.exp(-dt*16);renderer.render(scene,cam)
 }
 if(state!=='end'&&toastLeft<=0){$('toast').textContent=toastQueue.shift()||'';if($('toast').textContent)toastLeft=cfg.toast}
 $('closed').style.opacity=darkness
 if(saveError&&!$('toast').textContent)$('toast').textContent=word('本機無法存檔，請匯出|Export your data: storage unavailable|保存不可|저장 불가')
 if(state==='play'||state==='home'||state==='intro')ambient(clock,r)
 debugFrame()
}
function frame(now){
 let dt=Math.max(0,(now-prev)/1000);prev=now
 if(!paused){
 acc+=dt
 while(acc>=cfg.step-1e-9){acc-=cfg.step;step(cfg.step)}
 if(now-lastDraw>=1000/(quality?60:30)-.6){
 let delta=(now-lastDraw)/1000;frameRate=lerp(frameRate,1/Math.max(.001,delta),.1);lastDraw=now
 renderGame(delta)
 }
 }
 requestAnimationFrame(frame)
}
ready.then(()=>{apply();home();milestones();persist();if(saveError||corrupt)toastQueue.push(word('存檔異常，請至設定備份|Save error. Back up in Settings.|保存エラー|저장 오류'));renderGame(0);window.booted=true;onresize=()=>{resize();if(!paused)renderGame(0)};prev=performance.now();requestAnimationFrame(frame)}).catch(err=>{console.error(err);fatal('核心資源載入失敗 / Failed to load assets')})
