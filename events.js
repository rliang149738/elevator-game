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
 this.preparing=this.lesson&&e===0
 Object.assign(this,{phase:'event',e,clock:0,hits:0,decision:null,firstHit:null,lastHit:-10,fromYaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),fromPitch:pitch})
 this.emit('event',e)
 },
 confirmReady(){
 if(!this.preparing||this.clock<cfg.turn||this.paused)return
 this.preparing=false;this.emit('door')
 },
 getReady(){return !this.preparing&&!(this.lesson&&this.e===3)&&!this.paused&&this.phase==='event'&&this.clock>=lead&&this.decision===null&&this.clock<lead+cfg.response},
 hit(){
 if(!this.getReady()||this.e>=3)return
 this.hits++;this.lastHit=this.clock;this.emit('hit')
 if(this.hits>=cfg.hits)this.choose(true)
 },
 choose(yes){
 if(this.phase!=='event'||this.decision!==null||this.paused)return
 this.decision=yes;this.chosen=this.clock;this.span=yes||this.e>=3?1.3:[2.4,3,7][this.e]
 if(this.lesson&&this.e===0)this.span=1.3
 if(this.lesson&&this.e===3)this.span=dialogueTiming.escort
 if(this.e===4&&yes)this.span=dialogueTiming.fakeStart+dialogueTiming.fake
 if(this.e>=3&&!yes){this.lastHit=this.clock;this.emit('hit')}
 this.emit('decision',yes)
 },
 special(dt){
 if(this.preparing){this.clock=Math.min(cfg.turn,this.clock+dt);return}
 this.spent+=dt
 let old=this.clock;this.clock+=dt
 if(old<cfg.turn&&this.clock>=cfg.turn)this.emit('door')
 if(old<lead&&this.clock>=lead)this.emit('ready')
 if(this.lesson&&this.e===3&&this.clock>=cfg.turn+dialogueTiming.guard&&this.decision===null)this.choose(true)
 if(this.clock>=lead+cfg.response-1e-7&&this.decision===null)this.choose(false)
 if(this.decision===null||this.clock-this.chosen+1e-7<this.span)return
 let e=this.e,yes=this.decision
 this.phase='ride';this.emit('result',e*2+(yes?0:1));this.e=null
 if(this.lesson&&e===0){
  if(!yes){this.retryDoor=true;this.event(0)}
  return
 }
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
neighbor.head.scale.setScalar(1.065);neighbor.head.position.y=.575;kid.root.scale.setScalar(.72);kid.head.scale.setScalar(1.19);kid.head.position.y=.57
kit(hallKeys,'switch')
const callLamp=box(hallKeys,-.54,-.22,-1.491,.098,.098,.036,new T.MeshBasicMaterial({color:0xeeb155}),orb)
function showEvent(r,t,dt){
 let k=ease(r.clock/cfg.turn),e=r.e,delta=r.clock-r.chosen,ended=r.decision!==null,loss=!r.lesson&&ended&&!r.decision&&e<3
 yaw=r.fromYaw*(1-k);pitch=r.fromPitch*(1-k)
 let close=ended?ease((delta-r.span+cfg.door)/cfg.door):0
 let open=ease((r.clock-cfg.turn)/cfg.door)*(1-close)
 portal(open);let press=r.clock-r.lastHit
 let lean=clamp((r.clock-(r.firstHit??r.clock))*4,0,1)*(1-close)
 if(r.hits&&r.firstHit==null)r.firstHit=r.lastHit
 if(ended&&!r.hits&&r.lastHit>0)lean=ease(press*4)*(1-close)
 bodyFrame(t,dt,{fatigue:r.fatigue,b:r.at(2)?.n,lean,press:press<.13?1:0})
 cam.position.x+=lean*.32;cam.position.z-=lean*.3;cam.rotation.y=-lean*.52;cam.rotation.x=-lean*.36
 hall.visible=e!==0;sign.visible=e===4;outer.visible=e===4
  entries[0].visible=e>=1
 outer.visible=e!==0;outer.position.set(-.33,.681,-1.04);outer.intensity=1.1
 hallKeys.visible=e===1
 if(e===1&&!(loss&&delta>1.65)){
 let tap=loss?0:1.01+Math.sin(t*12)
 animatePerson(kid,t,{third:true,call:tap},false)
 kid.root.position.set(-.23,-.30,-1.82);kid.root.rotation.y=pi
 kid.head.rotation.set(loss?0:-.17,loss?0:-.76,0);callLamp.material.color.set(tap>1.6?0xff5831:0x553320)
 if(loss)light.intensity*=t%.21<.09?.1:1
 }
 if(e===2){
 let walk=clamp((r.clock-1.3)/6,0,1)
 animatePerson(neighbor,t,{third:true,walk:loss&&delta>1?0:1},false)
 neighbor.root.position.set(0,.038,-2.45+walk*.95+(loss?ease(delta)*.92:0));neighbor.root.rotation.y=pi
 neighbor.head.rotation.x=.04*Math.cos(t*17)
 }
 if(e===3)companionAt(ended&&r.decision?.52*ease(delta):0,-1.89+(r.decision?1.35*ease(delta):0),t,r.decision&&delta<1?1:0)
 if(e===4&&r.decision){cam.position.z-=ease(delta/2)*1.48;if(delta>dialogueTiming.fakeStart){player.root.visible=false;entrance(t)}}
 if(loss&&e===0)light.intensity*=1-ease(delta)
 return loss&&e===0?ease(delta*1.4):loss&&e===2?ease(delta-4.9):e===4&&r.decision?1-ease(Math.abs(delta-dialogueTiming.fakeStart)*2):0
}
const lines={
 office:'辦公室只剩我了。|Last one in the office.|もう誰もいない。|사무실에 나만 남았다.',
 block:'終於到家了。|Finally home.|やっと着いた。|드디어 집이다.',
 wait:'電梯還在上面。|Still upstairs.|まだ上の階だ。|아직 위층이다.',
 in:'十六樓。|Sixteen.|十六階。|16층.',
 guard:'這麼晚才下班喔？你看起來很累耶。|Just got off work? You look exhausted.|今帰り？ずいぶん疲れてるね。|이제 퇴근해요? 피곤해 보여요.',
 escort:'沒關係，我陪你上去。|I’ll ride up with you.|一緒に上がろう。|같이 올라가요.',
 goodbye:'早點休息啦，工作再忙，身體還是要顧。|Get some rest. Work can wait.|早く休んで。体を大切にね。|일이 바빠도 몸 챙기고 쉬어요.',
 ask:'工作如何？交女朋友了沒？哪裡畢業的？|How’s work? Got a girlfriend? Where did you study?|仕事は？彼女は？出身校は？|일은요? 여자 친구는? 어느 학교 나왔어요?',
 fake:'一樓？我根本沒按電梯。|Ground floor? I never pressed it.|一階？押してなかった。|1층? 버튼을 안 눌렀어.',
 nurse:'你醒了？昨天晚上你昏倒在電梯裡，是你們公寓的警衛發現你的。|You’re awake. Your guard found you unconscious in the lift last night.|昨夜エレベーターで倒れたところを警備員さんが見つけました。|어젯밤 승강기에서 쓰러진 걸 경비원이 발견했어요.',
 rest:'目前先好好休息，之後我們會再安排檢查。|Rest now. We’ll arrange tests later.|今は休んで。後で検査します。|우선 쉬세요. 나중에 검사할게요.',
 sir:'先生？先生！你聽得到嗎？|Sir! Can you hear me?|もしもし、聞こえますか？|선생님! 들리세요?',
 help:'有人昏倒在電梯裡，麻煩叫救護車！|Someone collapsed in the lift! Call an ambulance!|人が倒れた！救急車を！|사람이 쓰러졌어요! 구급차 불러 주세요!',
 key:'鑰匙還在口袋裡。|The key is still in my pocket.|鍵はポケットにあった。|열쇠가 주머니에 있다.',
 wash:'洗把臉，睡吧。|Wash up, then sleep.|顔を洗って寝よう。|씻고 자자.',
 fin1:'今天，終於可以好好睡一覺了。|Tonight I can finally sleep.|今日はやっとぐっすり眠れる。|오늘은 드디어 푹 잘 수 있다.',
 fin2:'明明只差一點，就能回家了。|I was so close to home.|あと少しで帰れたのに。|조금만 더 가면 집이었는데.',
 fin3:'這一次，他沒有再睜開眼睛。|This time, he never opened his eyes again.|今度は目を覚まさなかった。|이번엔 다시 눈을 뜨지 못했다.',
 fin4:'有時候，不必一個人撐到最後。|Sometimes you don’t have to make it alone.|一人で頑張らなくていい時もある。|가끔은 혼자 버티지 않아도 된다.'
}
