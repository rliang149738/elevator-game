'use strict'
const lead=cfg.turn+cfg.door+cfg.appear
// Allow the recorded Mandarin lines to finish before switching scenes.
const dialogueTiming={guard:4.6,escort:3.4,fakeStart:2.15,fake:4.15}
Object.assign(Ride.prototype,{
 depart(previous){
 if(this.lesson)return false
 if(this.planned)return this.fakeFloor!==null
 this.planned=true
 const [lo,hi]=cfg.fakeRange
 if(!previous&&Math.random()<cfg.fake[this.d])this.fakeFloor=lo+Math.floor(Math.random()*(hi-lo+1))
 this.emit('depart',false)
 return this.fakeFloor!==null
 },
 event(e){
 if(this.phase!=='ride'||this.finished||this.escort||this.floor===1||this.floor>=cfg.last)return
 if(e===4){if(this.fakeSeen||this.floor<cfg.fakeRange[0]||this.floor>cfg.fakeRange[1])return;this.fakeSeen=true}
 this.qte=cfg.qte[this.d]
 this.window=e<3?this.qte.seconds:cfg.response
 this.progress=0
 Object.assign(this,{phase:'event',e,clock:0,hits:0,decision:null,firstHit:null,lastHit:-10,fromYaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),fromPitch:pitch})
 this.emit('event',e)
 },
 getReady(){return !(this.lesson&&this.e===3)&&!this.paused&&this.phase==='event'&&this.clock>=lead&&this.decision===null&&this.clock<lead+this.window},
 hit(){
 if(!this.getReady()||this.e>=3)return
 this.hits++;this.lastHit=this.clock;this.emit('hit')
 this.progress=Math.min(cfg.goal,this.progress+this.qte.gain)
 if(this.progress>=cfg.goal)this.choose(true)
 },
 choose(yes){
 if(this.phase!=='event'||this.decision!==null||this.paused)return
 this.decision=yes;this.chosen=this.clock;this.span=yes||this.e>=3?1.3:[2.4,3,7][this.e]
 if(this.e===3&&yes)this.span=dialogueTiming.escort
 if(this.e===4&&yes)this.span=dialogueTiming.fakeStart+dialogueTiming.fake
 if(this.e>=3&&!yes){this.lastHit=this.clock;this.emit('hit')}
 this.emit('decision',yes)
 },
 special(dt){
 this.spent+=dt
 let old=this.clock;this.clock+=dt
 if(old<cfg.turn&&this.clock>=cfg.turn)this.emit('door')
 if(old<lead&&this.clock>=lead)this.emit('ready')
 if(this.lesson&&this.e===3&&this.clock>=cfg.turn+dialogueTiming.guard&&this.decision===null)this.choose(true)
 if(this.clock>=lead+this.window-1e-7&&this.decision===null)this.choose(false)
 if(this.decision===null||this.clock-this.chosen+1e-7<this.span)return
 let e=this.e,yes=this.decision
 this.phase='ride';this.emit('result',e*2+(yes?0:1));this.e=null
 if(this.lesson&&e===0)this.fatigueLesson=true
 if(e<3){
 if(yes){this.success++;this.won.add(e)}else this.failed++
 this.adjust(yes?-cfg.threat:cfg.threat)
 }else if(e===3&&yes){this.escort=true;this.active=[];this.queue=[];this.age=0;this.initialPending=false;this.emit('escort')}
 else if(e===4&&yes){this.phase='return';this.emit('return');return}
 this.startFloor()
 },
})
function ease(x){return T.MathUtils.smoothstep(x,0,1)}
const kid=commuter(scene,'child'),neighbor=commuter(scene,'resident'),hallKeys=group(scene)
kid.root.scale.setScalar(.72)
// Same outward-facing call station as the lobby, behind the left jamb from inside.
const callLamp=call.clone()
callLamp.material=call.material.clone()
hallKeys.add(callLamp)
const childPress=new V()
function backInLobby(r){
 return r.phase==='event'&&r.e===4&&r.decision===true&&r.clock-r.chosen>dialogueTiming.fakeStart
}
function showEvent(r,t,dt){
 if(backInLobby(r)){
  entrance(t);lobby.userData.level(1);portal(1)
  player.root.visible=companion.root.visible=false
  cam.position.set(0,.26,-3.76);cam.lookAt(0,.04,-1.24)
  yaw=pi;pitch=0
  reflect(t,pass=>{
   player.root.visible=pass
   if(pass){
    player.root.position.set(cam.position.x,0,cam.position.z-.132)
    animatePerson(player,t,{},true)
   }else player.root.position.set(0,0,0)
  })
  return 1-ease((r.clock-r.chosen-dialogueTiming.fakeStart)*2)
 }
 let k=ease(r.clock/cfg.turn),e=r.e,delta=r.clock-r.chosen,ended=r.decision!==null,loss=ended&&!r.decision&&e<3
 yaw=r.fromYaw*(1-k);pitch=r.fromPitch*(1-k)
 let close=ended?ease((delta-r.span+cfg.door)/cfg.door):0
 let open=ease((r.clock-cfg.turn)/cfg.door)*(1-close)
 portal(open);let press=r.clock-r.lastHit
 let lean=clamp((r.clock-(r.firstHit??r.clock))*4,0,1)*(1-close)
 if(r.hits&&r.firstHit==null)r.firstHit=r.lastHit
 if(ended&&!r.hits&&r.lastHit>0)lean=ease(press*4)*(1-close)
 bodyFrame(t,dt,{fatigue:r.fatigue,b:r.at(2)?.n,lean:0,press:0})
 cam.position.x+=lean*.32;cam.position.z-=lean*.3;cam.rotation.y-=lean*.52;cam.rotation.x-=lean*.36
 if(lean>0){
  const elapsed=r.clock-(r.firstHit??r.lastHit)
  const stroke=Math.min(press,Math.max(0,elapsed-.19))
  const depth=ease(stroke/.055)*(1-ease((stroke-.085)/.085))*ease(lean)
  const gap=.039*(1-depth)
  actionHand.visible=true
  reachButton(.96,-.438,-1.09+gap-.004*depth,1-lean,depth)
  setKeyPress(17,depth)
 }
 hall.visible=e!==0&&open>0;sign.visible=e===4
  entries[0].visible=e>=1&&e!==4;replica.visible=e===4;sign.position.z=e===4?-4.212:-4.605
 outer.visible=e!==0;outer.position.set(0,.7,-2.42);landingLight(open)
 hallKeys.visible=e===1
 if(e===1&&!(loss&&delta>1.65)){
 const tap=loss?0:ease((Math.sin(t*12)+.94)/1.65)
 kid.root.position.set(-.61,-.30,-1.718)
 const facing=pi-.27
 childPress.copy(callLamp.position).sub(kid.root.position).applyAxisAngle(upAxis,-facing).divideScalar(kid.root.scale.x)
 childPress.z+=.088*(1-tap)
 animatePerson(kid,t,{third:true,call:loss?null:childPress},false)
 kid.root.rotation.y=loss?pi:facing
 kid.head.rotation.set(loss?0:.23,loss?0:-.57,0)
 callLamp.material.color.set(tap>.97?0xff5831:0x858983)
 if(loss)light.intensity*=t%.21<.09?.1:1
 }
 if(e===2){
 let walk=clamp((r.clock-1.3)/6,0,1)
 animatePerson(neighbor,t,{third:true,walk:loss&&delta>1?0:1},false)
 neighbor.root.position.set(0,.038,-2.45+walk*.95+(loss?ease(delta)*.92:0));neighbor.root.rotation.y=pi
 neighbor.head.rotation.x=.04*Math.cos(t*17)
 }
 if(e===3){
  const walk=r.decision?ease(delta/1.73):0
  const pivot=r.decision?ease((delta-1.68)/.84):0
  companionAt(.52*ease((walk-.13)/.81),-1.89+1.77*walk,t,walk>0&&walk<1?1:0)
  companion.root.rotation.y=pi*(1-pivot)
 }
 if(e===4&&r.decision){const path=ease(delta/2);cam.position.z-=path*1.48;walkOut(t,path,3,'fake')}
 if(loss&&e===0)light.intensity*=1-ease(delta)
 return loss&&e===0?ease(delta*1.4):loss&&e===2?ease(delta-4.9):e===4&&r.decision?1-ease(Math.abs(delta-dialogueTiming.fakeStart)*2):0
}
const lines={
 office:'今天又加班到只剩我了。|Working late again. Just me left.|今日も残業で、また一人か。|오늘도 야근하다 나만 남았네.',
 block:'終於到家了。|Finally home.|やっと着いた。|드디어 집이다.',
 guard:'這麼晚才下班喔？你看起來很累耶。|Just got off work? You look exhausted.|今帰り？ずいぶん疲れてるね。|이제 퇴근해요? 피곤해 보여요.',
 escort:'沒關係，我陪你上去。|I’ll ride up with you.|一緒に上がろう。|같이 올라가요.',
 goodbye:'早點休息啦，工作再忙，身體還是要顧。|Get some rest. Work can wait.|早く休んで。体を大切にね。|일이 바빠도 몸 챙기고 쉬어요.',
 ask:'工作如何？交女朋友了沒？哪裡畢業的？|How’s work? Got a girlfriend? Where did you study?|仕事は？彼女は？出身校は？|일은요? 여자 친구는? 어느 학교 나왔어요?',
 lobbyReturn:'一樓？原來我忘記按電梯了。|First floor? I forgot to call the elevator.|一階？エレベーターを呼び忘れたのか。|1층? 엘리베이터 부르는 걸 잊었구나.',
 arrived:'啊，原來我已經到家了。|Oh, I’m already home.|あ、もう着いてたんだ。|아, 벌써 집에 왔구나.',
 nurse:'你醒了？昨天晚上你昏倒在電梯裡，是你們公寓的警衛發現你的。|You’re awake. Your guard found you unconscious in the lift last night.|昨夜エレベーターで倒れたところを警備員さんが見つけました。|어젯밤 승강기에서 쓰러진 걸 경비원이 발견했어요.',
 rest:'目前先好好休息，之後我們會再安排檢查。|Rest now. We’ll arrange tests later.|今は休んで。後で検査します。|우선 쉬세요. 나중에 검사할게요.',
 sir:'先生？先生！你聽得到嗎？|Sir! Can you hear me?|もしもし、聞こえますか？|선생님! 들리세요?',
 help:'有人昏倒在電梯裡，麻煩叫救護車！|Someone collapsed in the lift! Call an ambulance!|人が倒れた！救急車を！|사람이 쓰러졌어요! 구급차 불러 주세요!',
 key:'鑰匙還在口袋裡。|The key is still in my pocket.|鍵はポケットにあった。|열쇠가 주머니에 있다.',
 wash:'洗把臉，睡吧。|Wash up, then sleep.|顔を洗って寝よう。|씻고 자자.',
 fin1:'今天，終於可以好好睡一覺了。|Tonight I can finally sleep.|今日はやっとぐっすり眠れる。|오늘은 드디어 푹 잘 수 있다.',
 fin2:'明明只差一點，就能回家了。|I was so close to home.|あと少しで帰れたのに。|조금만 더 가면 집이었는데.',
 fin3:'這一次，他沒有再睜開眼睛。|This time, he never opened his eyes again.|今度は目を覚まさなかった。|이번엔 다시 눈을 뜨지 못했다.',
 fin4:'早點休息啦，工作再忙，身體還是要顧。|Get some rest. Work can wait.|早く休んで。体を大切にね。|일이 바빠도 몸 챙기고 쉬어요.'
}
Object.assign(lines,{
 wait0:'今天的電梯怎麼這麼慢……|What’s taking so long…|今日はなかなか来ないな……|오늘은 왜 이렇게 느리지……',
 wait1:'好累，回去洗個澡就睡吧。|A shower, then straight to bed.|疲れた。風呂に入って寝よう。|피곤하다. 씻고 바로 자야지.',
 wait2:'這麼晚了，應該沒什麼人了吧。|Who else would be up this late?|こんな時間、もう誰もいないか。|이 시간이면 다들 자겠지.',
 wait3:'明天還有一堆事情要處理……|So much to do tomorrow…|明日も仕事が山積みだ……|내일도 할 일이 산더미네……',
 ride0:'電梯今天怎麼這麼晃？|Is it always this shaky?|今日はやけに揺れるな。|오늘따라 많이 흔들리네.',
 ride1:'這台電梯也用了很多年了吧。|This lift must be getting old.|このエレベーターも古くなったな。|이 엘리베이터도 꽤 오래됐지.',
 ride2:'今天真的累死了。|I’m worn out.|今日は本当に疲れた。|오늘 정말 지친다.',
 ride3:'快到了嗎……|Almost there…?|まだかな……|거의 다 왔나……'
})
function thoughts(ride){
 if(ride.lesson||ride.escort||ride.phase!=='ride'||ride.rubbing||ride.task||ride.floor>=16)return ''
 if(ride.elapsed>=ride.nextThought&&ride.thoughts?.length&&ride.age>2&&ride.duration-ride.age>4){
  ride.line=ride.thoughts.splice(Math.floor(rand()*ride.thoughts.length),1)[0]
  ride.lineEnd=ride.elapsed+2.8;ride.nextThought=ride.elapsed+56+rand()*32
 }
 return ride.elapsed<ride.lineEnd?ride.line:''
}
