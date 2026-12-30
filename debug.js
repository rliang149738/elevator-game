'use strict'
function debugFrame(){
 if(!debugMode)return
 let info=$('inspect')
 if(info)info.textContent=[state+' '+Math.round(frameRate)+'fps',clock.toFixed(2)+'s '+word(areas[zone()]),r?JSON.stringify({phase:r.phase,floor:r.floor,fatigue:r.fatigue,elapsed:+r.elapsed.toFixed(2),within:+r.age.toFixed(2),lesson:r.lesson,task:r.task,plannedFake:r.fakeFloor,fakeSeen:r.fakeSeen,cool:r.cool,freeze:r.freeze,active:r.active.map(a=>[a.id,a.serial,a.age.toFixed(1),a.missed]),log:r.log.slice(-4),book:Object.keys(data.book).length,awards:data.awards.length}):''].join(' · ')
}
if(debugMode){
 const ui=$('debug')
 ui.hidden=false;ui.innerHTML='<details><summary>DEBUG · 測試存檔</summary><output id="inspect"></output><br>難度<select id="dd"><option>簡單</option><option selected>普通</option><option>困難</option></select><button id="freshRun">開始</button><br>樓層<input id="df" type="number" value="1">疲勞<input id="dt" type="number" value="40"><button id="apply">設定</button><br><select id="da">'+catalog.map(a=>'<option value="'+a.id+'">'+a.id+' '+a.name+'</option>').join('')+'</select><br><select id="de">'+['全黑','小孩','鄰居','警衛','假16樓'].map(n=>'<option>'+n+'</option>').join('')+'</select><select id="dn">'+[1,2,3,4].map(n=>'<option>END0'+n+'</option>').join('')+'</select><br></details>'
 function go(){if(paused)paused=false;data.d=$('dd').selectedIndex;data.trained=true;begin(false);depart();r.phase='ride';r.e=null;r.queue=[];r.active=[];persist()}
 $('freshRun').onclick=go
 const controls=document.createElement('div')
 controls.innerHTML='<button id="learnRun">完整教學</button><button id="jumpLearn">教學跳層（樓層欄）</button><button id="planFake">正式假16樓（樓層欄）</button>'
 ui.firstChild.append(controls)
 $('learnRun').onclick=()=>{paused=false;begin(true)}
 $('jumpLearn').onclick=()=>{
  paused=false;begin(true);depart()
  const f=clamp(Math.round(+$('df').value),1,16)
  if(f>1){r.task=null;r.floor=f-1;r.escort=f>=12;r.arrive()}
 }
 $('planFake').onclick=()=>{
  go();r.fakeFloor=clamp(Math.round(+$('df').value),2,13);r.floor=r.fakeFloor-1;r.age=r.duration-1
 }
 $('apply').onclick=()=>{if(state!=='play')go();r.floor=clamp(Math.round(+$('df').value),1,15);r.adjust(Math.round(+$('dt').value)-r.fatigue)}
 function add(label,fn){
 let b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(state!=='play')go();fn()};ui.firstChild.append(b)
 }
 function clear(){r.active=[];r.queue=[]}
 function create(force){
 if(force)clear();let id=$('da').value
 if(!r.spawn(id))return
 let z=byId(id).z;yaw=[-.43,-pi/2,pi,pi/2,0,0,.56][z];pitch=z===4?1.46:z===5?-1.46:0
 }
 add('生成',()=>create(false));add('強制',()=>create(true));add('清除',clear);add('停／啟生成',()=>r.freeze=!r.freeze)
 add('下一層',()=>r.age=r.duration);add('事件',()=>{if(r.floor===1)r.floor=2;r.event($('de').selectedIndex)})
 for(let choice of [true,false])add(choice?'成功／是':'失敗／否',()=>{if(r.phase==='event'){r.clock=lead;r.choose(choice)}})
 add('結局',()=>r.end(1+$('dn').selectedIndex));add('圖鑑測試',()=>{create(true);r.focus=r.active[0];r.clear()});add('成就測試',()=>{r.peak=92;r.adjust(-r.fatigue)})
 let test=document.createElement('button');test.textContent='清空測試存檔';test.onclick=()=>{data=fresh();opt=data.opt;apply();home();persist()};ui.firstChild.append(test)
}
