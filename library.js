'use strict'
let selected=0
function countText(it){
 return word('首次|First|初回|최초')+' '+(it.first===-1?'—':dif(it.first))+'　× '+it.count
}
function still(draw){
 draw()
 return '<img alt="16F" src="'+world.toDataURL('image/jpeg',.82)+'">'
}
function endingPicture(n){
 let img=still(()=>movie(n,[0,12,9,13,3][n]));resetCast();portal(0);return img
}
function entryImage(a,normal){
 return still(()=>{
 let temp=new Ride();if(!normal){temp.spawn(a.id);temp.active[0].v=0;temp.active[0].swapped=true}
 yaw=[-.51,-pi/2,pi,pi/2,0,0,.52][a.z];pitch=[-.05,0,0,0,1.46,-1.43,0][a.z]
 if(a.id==='F01'||a.id==='F02'){yaw=0;pitch=.52}
 if(a.id==='B04')pitch=-.49
 sync(temp,true);animateRoom(temp,2);lastMirror=-100
 bodyFrame(3,1,{fatigue:0,b:normal?0:a.z===2?a.n:0});renderer.render(scene,cam)
 })
}
function resetPreview(){
 viewBook=null;resetCast();yaw=pitch=0;portal(0);let clean=new Ride();sync(clean,true);animateRoom(clean,1)
}
function previewFrame(dt){
 let a=viewBook.active[0]
 animateRoom(viewBook,clock);bodyFrame(clock,dt,{fatigue:0,b:a?.z===2?a.n:0});renderer.render(scene,cam)
}
function details(a){
 if(disabledIds.has(a.id)){panelUI(word('素材無法載入|Asset unavailable|素材エラー|자료 오류'),()=>action(tr('back'),()=>library('library')));return}
 let it=data.book[a.id],before=entryImage(a,true),after=entryImage(a,false)
 resetPreview()
 panelUI(a.id+'　'+anomalyName(a),()=>'<p>'+countText(it)+' · '+word('辨識難度|Detection|識別|식별')+' '+dif(a.tier)+'</p><div class="grid"><div>'+word('正常|Normal|通常|정상')+before+'</div><div>'+word('異常|Anomaly|異常|이상')+after+'</div></div><p>'+word(areas[a.z])+' • '+anomalyName(a)+'</p>'+action(word('查看動態|Play scene|再現|장면 재생'),()=>{
 viewBook=new Ride();viewBook.spawn(a.id);viewBook.active[0].swapped=true;viewBook.active[0].v=0
 sync(viewBook,true);yaw=[-.46,-pi/2,pi,pi/2,0,0,.58][a.z];pitch=a.z===4?1.43:a.z===5?-1.46:a.id==='B04'?-.49:0
 menu.className='preview';page.innerHTML='';let b=document.createElement('button');b.textContent=tr('back');b.onclick=()=>{resetPreview();details(a)};page.append(b)
 })+action(tr('back'),()=>library('library'),'main'),'wide')
}
function incidentImage(i){
 let img=still(()=>{
 let tmp=new Ride();tmp.event(Math.floor(i/2));tmp.clock=lead;sync(tmp);showEvent(tmp,clock,.12);renderer.render(scene,cam)
 });resetPreview();return img
}
function progressOf(n){
 let total=Object.keys(data.book).length
 let p={6:[Object.keys(data.endings).length,4],8:[data.stats.found,10],9:[data.stats.found,25],10:[data.stats.found,50],12:[total,30],13:[total,60],20:[Object.keys(data.events).length,10],27:[data.endings[1]?.levels.filter(Boolean).length||0,3],28:[Object.values(data.endings).filter(item=>item.levels[2]).length,4],33:[data.awards.length,32]}[n]
 return p?Math.min(...p)+' / '+p[1]:''
}
function library(k){
 panelUI(tr(k),()=>{
 let content='<div class="sticky">'+action('‹ '+tr('back'),home)+'</div>'
 if(k==='library'){
 content+='<p>'+Object.keys(data.book).length+' / 60　 ·　'+Object.keys(data.events).length+' / 10</p>'+areas.map((name,i)=>action(word(name),()=>{selected=i;library(k)},selected===i?'selected':'')).join('')+'<hr><div class="grid">'
 if(selected===7)content+=outcomes.map((name,i)=>data.events[i]?action('E0'+(1+Math.floor(i/2))+(i%2?'B':'A')+' '+word(name),()=>panelUI(word(name),()=>incidentImage(i)+'<p>'+countText(data.events[i])+' · '+tr('fatigue')+' '+(i>5?'±0':i%2?'+20':'−20')+'</p>'+action(tr('back'),()=>library(k),'main'))):'<button class="locked" disabled>?</button>').join('')
 else content+=catalog.filter(a=>a.z===selected).map(a=>data.book[a.id]?action(a.id+'　'+anomalyName(a),()=>details(a)):'<button class="locked" disabled>'+a.id+'　 ?</button>').join('')
 content+='</div>'
 }else if(k==='awards'){
 content+='<p>'+data.awards.length+' / 33</p>'+badges.map((b,i)=>{
 let have=data.awards.includes(i+1)
 return row((have?'★ ':'◇ ')+(i>=28&&!have?'???':word(b)),i>=28&&!have?'':progressOf(i+1))
 }).join('')
 }else if(k==='ends'){
 for(let n=1;n<=4;n++){
 let it=data.endings[n]
 content+=it?'<h2>END0'+n+' '+word(titles[n])+'</h2>'+endingPicture(n)+'<p>'+word(lines['fin'+n])+'</p>'+row(countText(it),it.levels.map((v,i)=>dif(i)+' × '+v).join(' · '))+action('▶ '+word('重播|Replay|再生|재생'),()=>{r=new Ride(it.first);r.ending=n;enterEnd(n,true)},'main'):'<p class="locked">END0'+n+'　?</p>'
 }
 }else{
 let st=data.stats,most=st.runs.indexOf(Math.max(...st.runs))
 content+=row(word('正式搭乘|Rides|乗車回数|탑승 횟수'),st.runs.reduce((a,b)=>a+b,0))+row(tr('time'),Math.round(st.seconds)+' s')+['found','miss','success','fail'].map(key=>row(tr(key),st[key])).join('')+row(word('最常搭乘|Most played|最多|최다'),st.runs[most]?dif(most):'—')+row(word('中途退出|Abandoned|中断|중단'),st.quit)+[1,2,3,4].map(n=>row('END0'+n,data.endings[n]?.count||0)).join('')
 }
 return content
 })
}
