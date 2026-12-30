const keySave=debugMode?'lift16.sandbox.v2':'lift16.v2'
function fresh(){return {version:2,opt:defaults(),trained:false,started:false,lastFake:false,d:1,book:{},events:{},endings:{},awards:[],stats:{runs:[0,0,0],seconds:0,found:0,miss:0,success:0,fail:0,quit:0},running:false}}

function valid(x){
 const integer=(n,max=1e10)=>Number.isInteger(n)&&n>=0&&n<=max,dict=o=>o&&Object.getPrototypeOf(o)===Object.prototype
 if(!dict(x)||x.version!==2||!dict(x.opt)||!dict(x.stats)||!integer(x.d,2))return false
 if(!['trained','started','running','lastFake'].every(k=>typeof x[k]==='boolean'))return false
 if(!Object.entries(defaults()).every(([k,v])=>typeof v==='boolean'?typeof x.opt[k]==='boolean':integer(x.opt[k],k==='quality'?2:k==='language'?3:100)))return false
 let st=x.stats
 if(!Array.isArray(st.runs)||st.runs.length!==3||!st.runs.every(n=>integer(n))||!Number.isFinite(st.seconds)||st.seconds<0||!['miss','found','success','fail','quit'].every(k=>integer(st[k])))return false
 if(!Array.isArray(x.awards)||!x.awards.every(n=>integer(n,33)&&n>0)||new Set(x.awards).size!==x.awards.length)return false
 for(let kind of ['book','events','endings']){
 if(!dict(x[kind]))return false
 for(let [k,v] of Object.entries(x[kind])){
 if(!(kind==='book'?byId(k):kind==='events'?/^[0-9]$/.test(k):/^[1-4]$/.test(k)))return false
 if(!dict(v)||!integer(v.count)||!v.count||!(integer(v.first,2)||v.first===-1))return false
 if(kind==='endings'&&(!Array.isArray(v.levels)||v.levels.length!==3||!v.levels.every(n=>integer(n))||v.levels.reduce((a,b)=>a+b,0)!==v.count))return false
 }}
 return true
}
let corrupt='',saveError=false
function loadSave(){
 let x=fresh(),raw
 try{
 raw=localStorage.getItem(keySave)
 if(raw!==null){
 let old=JSON.parse(raw);if(!valid(old))throw Error('format')
 if(old.running){old.stats.quit++;old.running=false}
 return old
 }
 if(!debugMode){
 let seen=JSON.parse(localStorage.getItem('lift97seen')||'[]')
 x.trained=!!localStorage.getItem('lift97trained');if(x.trained)x.awards.push(1)
 for(let [z,names] of legacy.entries())names.forEach((name,i)=>{
 if(seen.includes(name)){
 let id=catalog.find(a=>a.z===z&&a.n===oldIDs[z][i]).id
 x.book[id]={count:1,first:-1}
 }})
 x.stats.found=Object.keys(x.book).length
 }
 }catch(err){corrupt=raw||'';try{if(raw)localStorage.setItem(keySave+'.corrupt.'+Date.now(),raw);else saveError=true}catch{saveError=true}}
 return x
}
let data=loadSave(),opt=data.opt
function persist(){try{localStorage.setItem(keySave,JSON.stringify(data));saveError=false}catch{saveError=true}}
function award(n){
 if(data.awards.includes(n))return
 data.awards.push(n);if(r&&!r.lesson)r.newAwards=(r.newAwards||0)+1
 toastQueue.push('★ '+word(badges[n-1]))
 if(!r?.lesson&&data.awards.length===32&&!data.awards.includes(33))award(33)
}
function count(group,id){
 let items=data[group]
 if(!items[id]){items[id]={first:r.d,count:0};r.newItems=(r.newItems||0)+1}
 items[id].count++;return items[id]
}
function milestones(){
 const b=Object.keys(data.book).length,e=Object.keys(data.events).length,f=Object.keys(data.endings).length
 if(f===4)award(6)
 for(let [i,num] of [1,10,25,50].entries())if(data.stats.found>=num)award(7+i)
 if(areas.slice(0,7).some((_,i)=>catalog.filter(a=>a.z===i).every(a=>data.book[a.id])))award(11)
 if(b>=30)award(12);if(b===60)award(13)
 if(e===10)award(20)
 if(data.endings[1]?.levels.every(Boolean))award(27)
 if(f===4&&Object.values(data.endings).every(item=>item.levels[2]))award(28)
 if(data.book.B12)award(29);if(data.book.D02)award(30)
 if(b===60&&e===10&&f===4)award(32)
}
function record(k,v){
 if(k==='lesson'){award(1);persist();return}
 else if(!r||r.lesson||replaying)return
 else if(k==='clear'){count('book',v.id);data.stats.found++}
 else if(k==='miss')data.stats.miss++
 else if(k==='fatigue'){
 if(!v)award(21);if(r.peak>=90&&v<=30)award(22)
 if(r.won.size>=3)award(31)
 }else if(k==='event'&&v===4)award(18)
 else if(k==='result'){
 count('events',v)
 if(v<6)data.stats[v%2?'fail':'success']++
 let n=[16,0,14,0,0,15,17,0,19,0][v];if(n)award(n)
 }else if(k==='end'){
 data.running=false
 let item=count('endings',v);item.levels??=[0,0,0];item.levels[r.d]++
 award(v+1);if(v!==3&&r.peak>=90)award(22)
 if(v===1){if(r.peak<=cfg.start[r.d])award(23);award(24+r.d)}
 }else if(!['floor','depart'].includes(k))return
 milestones();persist()
}
function downloadSave(s){
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([s],{type:'application/json'}));link.download='16F-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function storageButtons(){
 let back=()=>settings(home)
 return '<hr>'+action(word('匯出存檔|Export|書き出す|내보내기'),()=>downloadSave(JSON.stringify({...data,running:false})))+
 action(word('匯入存檔|Import|読み込む|가져오기'),()=>$('import').click())+
 action(word('清除全部紀錄|Erase data|全データ消去|전체 삭제'),()=>confirmUI(word('清除所有存檔？|Erase all data?|全消去？|모두 삭제할까요?'),()=>confirmUI(word('確定永久清除？|Permanently delete?|元に戻せません。|복구할 수 없습니다.'),()=>{
 data=fresh();opt=data.opt;toastQueue=[];persist();apply();home()
 },back),back))+(corrupt?action(word('備份損毀資料|Save damaged file|破損データ保存|손상 파일 저장'),()=>downloadSave(corrupt)):'')
}
$('import').onchange=async e=>{
 let file=e.target.files[0];e.target.value='';if(!file)return
 try{
 if(file.size>1000000)throw Error()
 let x=JSON.parse(await file.text());if(!valid(x))throw Error()
 confirmUI(word('覆蓋本機紀錄？|Overwrite local save?|上書きしますか？|덮어쓸까요?'),()=>{data=x;opt=data.opt;data.running=false;persist();apply();home()},()=>settings(home))
 }catch{panelUI(word('無效或不相容的存檔|Invalid save|無効なデータ|잘못된 파일'),()=>action(tr('back'),()=>settings(home)))}
}
