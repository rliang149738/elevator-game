'use strict'
let langIndex=0
const word=s=>s.split('|')[langIndex]||s.split('|')[0]
const headers=['雪蓮化粧品|Snow Lotus cosmetics|雪蓮化粧品|설련 화장품','老張牛肉麵|Zhang’s beef noodles|張さんの牛肉麺|장씨 우육면','里長候選人|District candidate|里長候補|이장 후보','夜班行政助理|Night assistant|夜勤事務員|야간 사무직','施工公告|Renovation|工事のお知らせ|공사 안내','植栽維護|Garden care|植栽の管理|조경 관리','垃圾分類|Sort waste|ごみ分別|쓰레기 분리','管理費欠繳|Overdue fees|管理費滞納|관리비 미납','禁止吸菸|No smoking|禁煙|금연','隨手關門|Close the door|扉を閉めて|문을 닫으세요','尋人啟事|Missing person|尋ね人|실종자','個人履歷|My résumé|私の履歴書|내 이력서']
const notes=['你已經到了|Already here|もう着いた|이미 도착했다','好想睡覺|So sleepy|眠い|졸리다','加班|Overtime|残業|야근','今天還不能下班|Stay late today|まだ帰れない|아직 퇴근 못 해','還有工作沒完成|Unfinished work|仕事が残っている|남은 일','再撐一下就好了|Hold on|もう少し|조금만 더','你是可燃垃圾|You: burnable|あなたは可燃ごみ|당신은 가연성','老闆是廚餘|Boss: food waste|上司は生ごみ|상사는 음식물','同事是不可燃垃圾|Colleagues: nonburnable|同僚は不燃ごみ|동료는 불연성','火災公告|Fire alert|火災|화재 공지','停電公告|Power outage|停電|정전 공지','十六樓的你 欠繳|You owe fees · 16F|あなたは滞納中|16층 당신 미납','查無此人|No such resident|該当者なし|해당 주민 없음','住址 ▒▣㍿|▒▣㍿','住址 19 樓|19 F']
const papers={},decals=[],eyes=[]
for(let z of [1,3]){
 let board=boards[z],w=z===1?1.74:1.32,n=z===1?3:2
 box(board,0,.29,-1.154,w+.06,1.23,.07,trim)
 box(board,0,.29,-1.11,w,1.17,.03,photo('surfaces',2,false))
 kit(board,z===1?"rim0":"rim2");papers[z]=Array.from({length:2*n},(_,k)=>{
 let p=box(board,(k%n-(n-1)/2)*(w-.04)/n,.29+(.5-Math.floor(k/n))*.55,-1.086,(w-.04)/n-.024,.527,.005,black)
 p.rotation.z=(k%3-1)*.017;p.userData.base=p.position.clone();return p})
}
for(let x of [.648,.739]){
 let e=box(papers[3][0],x-.5,.5-.19,.7,.021,.022,.08,0x251811,orb);eyes.push(e)
}
function sheet(z,a,v){
 const ad=z===3,p=boards[z],stack=papers[z],length=stack.length
 p.visible=a!==4;p.children[1].material.color.set(a===3?0xd62f23:0xffffff)
 for(let [k,o] of stack.entries()){
 o.position.copy(o.userData.base);o.visible=a!==1||![v%length,(v+1+Math.floor(v/length)%(length-1))%length].includes(k)
 let idx=!ad&&a===8?(k+1+v%5)%6:k,src=ad?'ads':'notice',title=headers[idx+(ad?0:4)],msg='',date=''
 if(ad){
 if(k===0&&a===6){idx=v%3===2?4:3+v%3;src=v%3===2?'ads':'extra'}
 if(k===0&&a===7){src=['ads','extra','actor','extra'][v%4];idx=[5,5,0,6][v%4]}
 if(k===3&&a===8)msg=notes[v%6]
 if(k===1)date=a===9?['2097.07.01','1997.09.01','1997.07.01 – 1996.07.01'][v%3]:'1997.07.01'
 }else{
 if(k===5&&a===5){idx=8;title=headers[11]}
 if(k===0&&a===6){idx=6;title=headers[10];msg=notes[12+v%3]}
 if(k===2&&a===7)msg=notes[6+v%3]
 if(k===1&&a===9&&(!(v%2)||disabledIds.size))idx=7
 if(k===3&&a===10)msg=notes[11]
 if(a===11){if(v%3===2){idx=4;title=headers[8]}else if(k===4)msg=notes[9+v%2]}
 }
 replace(o,paint(640,640,(c,w,h)=>{
 c.scale(1.25,1.25);w=h=512
 tile(c,src,idx,0,0,w,h)
 if(!disabledIds.size&&!ad&&k===1&&idx===1)tile(c,'extra',a===9?8:7,369,273,126,126)
 if(a===2){rect(c,'#c4b491',0,0,w,h);for(let i=0;i<10;i++)label(c,'▒仝乂▨亍¶〆仝▒',256,32+49*i,43,i?'#333':'#831714',480);return}
 if(date){rect(c,'#ebd6a1',0,444,w,68);label(c,date,256,480,43,'#562d20',480)}
 if(msg){
 let repeat=a===10?6:1
 for(let i=0;i<repeat;i++){let y=repeat===1?238:44+i*82;rect(c,'#f2e5c8',0,y-40,w,80);label(c,msg.split('|')[0],256,y,63,'#77190d',494)}
 }
 if(langIndex){rect(c,'#101713ed',0,date?388:456,w,56);label(c,word(msg||title),256,date?416:484,37,'#fff9dc',498)}
 }))
 }
 eyes.forEach(e=>e.visible=z===3?a===5:e.visible)
}
for(let [n,x,y,w,h] of [[2,-.36,.42,.24,.31],[6,0,.31,2.06,1.14],[4,.16,-.73,.97,.47]]){
 let mat=photo('extra',n===2?0:n===6?1:2);mat.transparent=true;mat.blending=T.AdditiveBlending
 let obj=box(n===4?walls[2]:mirror,x,y,n===4?-1.18:-1.084,w,h,.002,mat);decals.push([n,obj])
}
const drip=box(scene,.4,0,.2,.021,.058,.02,0x82aec0,orb)
let skins=[metal,photo('cast',8,false),new T.MeshStandardMaterial({color:0xabdedf,opacity:.16,transparent:true,depthWrite:false}),photo('cast',7,false)]
skins[3].color.set(0xe6d3cb)
doors.forEach(d=>d.children[1].userData.original=d.children[1].material)
let shell=[];scene.traverse(o=>{if(o.material===metal&&o!==panel)shell.push(o)})
let skyline=group()
for(let i=0;i<28;i++){
 let a=i*2*pi/28,y=-6+Math.sin(7*a)*2
 let tower=box(skyline,7*Math.cos(a),y,7*Math.sin(a),1.4,11,1.4,0x12232c)
 for(let j=0;j<10;j++)if((i+j)%3)box(tower,0,.46-j*.09,0,1.02,.014,1.02,new T.MeshBasicMaterial({color:j%2?0xe3c28a:0x6797b4}))
}
const ribs=group()
for(let i=0;i<4;i++){let p=group(ribs);p.rotation.y=i*pi/2;for(let x of [-1,1])box(p,x,0,-1.038,.09,2.33,.08,0x4b2714)}
let cacheKeys=[]
function sync(r,force=false){
 const returned=backInLobby(r)
 for(let z=0;z<7;z++){
 let obj=returned?null:r.at(z),a=obj?.n||0,v=obj?.v||0,fake=r.e===4&&r.phase==='event'
 let key=[a,v,langIndex,z===0?r.floor:0,z===0&&fake,returned].join('/')
 if(!force&&cacheKeys[z]===key)continue
 if(z===0){digits(returned?1:fake?16:r.floor,fake?0:a===1&&v%2?5:a,returned);buttons(a===3?[3,5,7][v%3]:a===4?[4,6][v%2]:0,!returned&&r.floor!==cfg.last)}
 if(z===1||z===3)sheet(z,a,v)
 if(z===2){mirror.visible=a!==7;for(let [n,o] of decals)o.visible=a===n;lastMirror=-10}
 if(z===4)ceiling(a===9?7:a===7?0:a)
 if(z===5)ground(a===8?8+v%2:a)
 if(z===6){
 shell.forEach(o=>o.material=skins[a]);doors.forEach(d=>d.children[1].material=a?skins[a]:d.children[1].userData.original);skyline.visible=a===2;ribs.visible=a===3
 scene.background=new T.Color(a===2?0x132334:0x000000)
 }
 cacheKeys[z]=key
 }
}
// Separate fixture variation from anomaly generation.
const tube={next:4,start:-5,depth:.07,last:0}
function fluorescent(t){
 if(t<tube.last){tube.next=t+4;tube.start=t-5}
 tube.last=t
 if(t>=tube.next){tube.start=t;tube.next=t+6+Math.random()*11;tube.depth=.055+Math.random()*.04}
 return 1-tube.depth*Math.sin(pi*clamp((t-tube.start)/1.25,0,1))**2
}
function animateRoom(r,t){
 if(backInLobby(r)){light.intensity=2.1;fill.intensity=.79;light.color.set(0xd4f3ec);lamp.material.color.setScalar(1);drip.visible=false;return}
 rollDirection(t,r.phase==='ride'&&r.floor<16&&typeof state!=='undefined'&&state==='play')
 let u=r.at(4),a=u?.n,b=r.at(3),flick=a===10?(t%.48<.2?.58:1):a?1:fluorescent(t)
 light.intensity=(a===7?6:a===8?.008:2.1)*flick;fill.intensity=(a===8?.018:a===7?1.7:.79)*flick
 light.color.set(a===9?0xff9933:0xd4f3ec);lamp.material.color.setScalar(flick)
 drip.visible=a===5;drip.position.y=1.05-2.2*(t%1)**2
 cameras.forEach(p=>{p.children[1].visible=a!==4||u.v%3===2||u.v%3===1&&t%.5>.24})
 eyes.forEach((e,i)=>{e.position.x=(i?.239:.148)+Math.sin(yaw+.5)*.008;e.position.y=.31+pitch*.005})
 if(!b)return
 let set=papers[3]
 if(b.n===12){if(zone()!==3)b.swapped=true;if(b.swapped){set[0].position.copy(set[3].userData.base);set[3].position.copy(set[0].userData.base)}}
 if(b.n===10||b.n===11)for(let j=0;j<(b.n===10?1+b.v%2:1);j++){
 let o=set[(b.v+j)%4];o.position.copy(o.userData.base)
 if(b.n===10){o.position.z+=.18+.08*Math.sin(t);o.position.y+=.058*Math.cos(t)}
 else{o.position.x+=Math.sin(t*.8)*.21;o.position.z+=.014}
 }
}
