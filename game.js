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
 if(mobile||debugMode||paused||state!=='play'||r?.phase==='event'||!world.requestPointerLock||document.pointerLockElement)return
 try{world.requestPointerLock()?.catch(()=>{})}catch{}
}
document.onpointerlockchange=()=>{let was=locked;locked=document.pointerLockElement===world
 if(!locked&&was&&!unlocking&&state==='play')pause()
 if(!locked)unlocking=false
}
function screenState(next){
 $('targetKey').hidden=true;$('reaction').className='';state=next;age=0;storyKey='';stopVoice();menu.hidden=true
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
 panelUI(tr('help'),()=>['goal',mobile?'drag':'look',mobile?'rubTap':'rub','aim','watch',mobile?'warnTouch':'warn'].map(k=>'<p>'+tr(k)+'</p>').join('')+action(tr('back'),home,'main'))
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
 replaying=false;skippable=!lesson;shortIntro=false
 r=new Ride(data.d,lesson,effect);yaw=pitch=easedFatigue=0
 if(!lesson){data.running=true;data.stats.runs[r.d]++;r.newItems=r.newAwards=0;persist()}
 Object.assign(r,{waitLine:'wait'+(lesson?1+Math.floor(rand()*3):Math.floor(rand()*4)),thoughts:['ride0','ride1','ride2','ride3'],nextThought:24+rand()*22})
 resetCast();buttonLight.visible=false;sync(r,true);buttons(0,false);screenState('intro');age=-4.6
}
function depart(){
 resetCast();buttons(0);setKeyPress(1,0);lobby.userData.level(1);call.position.z=-1.52;screenState('play');yaw=pitch=0;portal(0)
 if(!r.lesson){data.started=true;r.depart(data.lastFake);persist()}
 lock()
}
const arrivalSeconds=1.5
let arrivalShown=false,homeChoice=null
function resolveHome(go){
 if(paused||state!=='end'||!homeChoice||homeChoice.wait!==null)return
 $('reaction').hidden=true
 homeChoice.wait=go?0:3.4
 if(!go)caption('arrived')
}
function updateHomeChoice(dt){
 const c=homeChoice,ui=$('reaction')
 if(c.wait!==null){
  c.wait-=dt
  if(c.wait<=0){homeChoice=null;$('hud').hidden=true;caption('');$('skip').hidden=!skippable}
  return
 }
 if(!c.shown){
  c.shown=true;ui.hidden=false;$('skip').hidden=true
  ui.innerHTML='<strong></strong><progress></progress>'
  for(const yes of [true,false]){
   const b=document.createElement('button')
   b.onclick=()=>{if(homeChoice===c)resolveHome(yes)}
   ui.append(b)
  }
 }
 c.left-=dt
 ui.children[0].textContent=Math.max(0,c.left).toFixed(1)+'s'
 ui.children[1].value=Math.max(0,c.left)/cfg.response
 ui.children[2].textContent=tr('walk');ui.children[3].textContent=tr('close')
 if(c.left<1e-7)resolveHome(false)
}
function renderArrival(){
 resetCast();portal(0);hall.visible=lobby.visible=false
 player.root.visible=false
 if(r.ending===4){
  const turn=ease(1+age/arrivalSeconds)
  companionAt(.52*(1-turn),-.12-.65*turn,clock,Math.sin(pi*turn))
  companion.root.rotation.y=0
 }
 cam.position.set(0,.36,0)
 cam.rotation.set(.14*ease(-age/.55),0,0,'YXZ')
 renderer.render(scene,cam)
 arrivalShown=true
}
function enterEnd(no,replay=false){
 homeChoice=!replay&&no===1?{left:cfg.response,wait:null,shown:false}:null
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
$('skip').onclick=()=>{if(!paused&&skippable&&!(state==='end'&&homeChoice)&&(state==='intro'||age>=0)){if(state==='intro')depart();else if(state==='end')complete()}}
function effect(k,v){
 if(k==='floor'){sound(623,.78,.1)}
 if(k==='event'){fastLook=0;stopHints();unlock();contacts.clear();pointer=null;r.lineEnd=0;if(!r.lesson&&v===4)data.lastFake=true;r.panelShown=false;stepSound=0}
 if(k==='door')sound(625,1,.089,150,'effect',null,true)
 if(k==='ready'&&r.e>=3)unlock()
 if(k==='end'&&v===3)sound(96,1.6,.14,30)
 if(k==='hit')sound(277,.1,.075,100)
 if(k==='decision'){sound(450,.75,.07,80,'effect',null,true);if(!v&&r.e===1)for(let j=0;j<3;j++)sound(400+j*160,.84,.027,600-j*110)}
 if(k==='result'){setKeyPress(17,0);storyKey='';stopVoice();yaw=pitch=0;portal(0);r.firstHit=null;buttonLight.visible=false}
 if(k==='rub'){r.lineEnd=0;sound(1240,1.16,.04,500,'effect',null,true)}
 if(k==='spawn')hintSound(v)
 if(k==='clear'){stopHints(v);sound(440,.74,.035,245,'effect',null,true)}
 if(k==='depart'&&!r.lesson)data.lastFake=v
 if(k==='end'){enterEnd(r.lesson?4:v);return}
 if(k==='return'){if(r.lesson){complete();return}data.running=false;persist();home();return}
 record(k,v)
}
function input(){
 if(paused||state!=='play')return

 if(r.phase==='event')r.hit();else r.rub(zone())
}
onkeydown=e=>{if(e.repeat&&e.code==='Space'){e.preventDefault();return}
 if(e.repeat||['INPUT','SELECT'].includes(e.target.tagName))return
 if(e.code==='Space'&&!paused&&state==='intro'){e.preventDefault();introTap();return}
 if(e.key==='Escape'){pause();return}
 if(e.code==='Space'&&!paused&&state==='play'){e.preventDefault();input()}
}
let pointer=null,contacts=new Set()
world.onpointerdown=e=>{
 if(state==='play'&&!paused&&r.phase==='event'&&e.pointerType==='touch'&&r.e<3){
  e.preventDefault();r.hit();return
 }
 if(state!=='play'||paused||r.phase==='event')return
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
function introTap(){
 if(paused||state!=='intro')return
 if(age===1.4&&!r.summoned)r.summoned=true
 else if(age===8.21&&!r.selected)r.selected=true
 else return
 $('targetKey').hidden=true;sound(340,.12,.055,110)
}
$('targetKey').onclick=introTap
function introFrame(){
 const target=$('targetKey'),outsideKey=age===1.4&&!r.summoned,insideKey=age===8.21&&!r.selected
 target.hidden=!(outsideKey||insideKey)
 if(!target.hidden){
  const p=(outsideKey?new V(-.875,.02,-1.52):new V(.96,.45,-1.09)).project(cam)
  target.style.left=(1+p.x)*50+'%';target.style.top=(1-p.y)*50+'%'
  target.textContent=outsideKey?word('呼叫電梯|Call elevator|呼び出す|호출'):word('按下 16 樓|Select 16F|16階を押す|16층 누르기')
  target.setAttribute('aria-label',target.textContent)
 }
}
function introStep(before){
 if(!r.summoned&&age>=1.4)age=1.4
 if(!r.selected&&age>=8.21)age=8.21
 if(before<1.71&&age>=1.71)sound(760,.21,.05,740)
 if(before<3.25&&age>=3.25)sound(625,.88,.09)
 if(before<3.35&&age>=3.35||before<8.78&&age>=8.78)sound(450,1.14,.085,125,'effect',null,true)
 if(before<8.56&&age>=8.56){buttons(0);sound(760,.21,.05,740)}
 if(age>=10)depart()
}
function eventHUD(){
 const ui=$('reaction'),active=r.getReady(),q=r.e<3,done=q&&r.decision===true&&r.clock-r.chosen<.65
 ui.hidden=!active&&!done
 if(active||done){
  if(!r.panelShown){
   r.panelShown=true;ui.className=q?'quick':''
   ui.innerHTML='<strong></strong><progress></progress>'
   if(!q){
    for(let yes of [true,false]){
     const b=document.createElement('button')
     b.onclick=()=>{if(!paused&&r.getReady())r.choose(yes)};ui.append(b)
    }
   }
  }
  const left=clamp((lead+r.window-r.clock)/r.window,0,1)
  if(q){
   ui.firstChild.textContent=(done?word('關門成功|Closed|閉扉成功|닫힘'):tr(mobile?'tap':'door'))+'　'+r.hits+'/'+cfg.hits+'　'+(left*r.window).toFixed(1)+'s'
   ui.lastChild.value=r.hits/cfg.hits
  }else{
   ui.children[0].textContent=(left*r.window).toFixed(1)+'s'
   ui.children[1].value=left
   ui.children[2].textContent=tr(r.e===3?'guard':'walk')
   ui.children[3].textContent=tr('close')
  }
 }
 if(r.clock>=cfg.turn&&r.clock>stepSound&&r.decision===null){
 stepSound=r.clock+.48
 if(r.e===1)sound(753,.13,.06)
 if(r.e===2||r.e===3)sound(125,.22,.1,68)
 if(r.e===0)sound(36,.75,.085)
 }
 caption(r.e===3&&r.clock>=cfg.turn?(r.decision?'escort':'guard'):r.e===2&&r.decision===false?'ask':r.e===4&&r.decision&&r.clock-r.chosen>dialogueTiming.fakeStart?'lobbyReturn':'')
}

function step(dt){
 if(paused)return
 const before=age
 if(state==='end'&&homeChoice&&age+dt>=1){
  const extra=age+dt-1;age=1;updateHomeChoice(extra)
 }else if(state!=='end'||age>=0||arrivalShown)age+=dt
 clock+=dt
 if(state==='end'&&age>=-1e-7&&age-dt<0){age=Math.max(0,age);$('hud').hidden=!homeChoice;$('skip').hidden=!skippable||!!homeChoice}
 if(state==='intro'){if(before< -3.38&&age>=-3.38)sound(320,.18,.034,70);introStep(before)}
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
 lobby.userData.level(1);entrance(clock);portal(0);renderer.render(scene,cam)
 }else if(state==='end'&&age<0){renderArrival()}else if(state==='intro'||state==='end'){
 let no=state==='intro'?-1:r.lesson?4:r.ending
 let film=movie(no,age,no<0&&shortIntro);
 if(no===-1)introFrame()
 if(no===1&&age>4.8&&!r.keyed){sound(1270,.46,.087,570,'effect',null,true);r.keyed=true}
 if(no===1&&age>7&&age<10&&clock>stepSound){sound(1550,.86,.055,600,'effect',null,true);stepSound=clock+.48}darkness=film.blackout;caption(homeChoice?.wait>0&&state==='end'?'arrived':film.key)

 if(no===3&&age>6&&age<9&&clock>stepSound){sound(460,1.3,.03,770);stepSound=clock+1.3}
 }else if(state==='play'){
 resetCast();sync(r);animateRoom(r,clock)
 let ev=r.phase==='event'
 $('level').textContent=backInLobby(r)?'01 F':'▲ '+String(ev&&r.e===4?16:r.floor).padStart(2,'0')+' F'
 $('dot').hidden=!opt.cross||ev
 let bar=$('fill');bar.style.width=r.fatigue+'%';bar.style.background=r.fatigue<45?'#93aa94':r.fatigue<75?'#ba9444':'#a33e32'
 $('hint').textContent=lessonText(r)
 if(ev){darkness=showEvent(r,clock,dt);eventHUD()}
 else{
 $('reaction').hidden=true;caption(thoughts(r));portal(0)
 let t=cfg.rub-r.rubbing,rub=r.rubbing?Math.min(ease(t/cfg.shut),ease(r.rubbing/(cfg.rub-cfg.open))):0
 darkness=rub*rub
 if(r.escort)companionAt(.52,-.12,clock)
 bodyFrame(clock,dt,{fatigue:r.fatigue,rub,b:r.at(2)?.n})
 if(opt.bob)cam.position.y+=.004*Math.sin(clock*2)+.002*Math.sin(clock*7.6)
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
