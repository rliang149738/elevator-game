'use strict'
function compatible(a,b){
 if(a.z===b.z||a.z===6||b.z===6)return false
 if([a,b].some(x=>x.id==='U08'))return false
 return !(a.id==='B08'&&b.z===0||b.id==='B08'&&a.z===0)
}
class Ride{
 constructor(d=1,lesson=false,emit=()=>{}){
 Object.assign(this,{d,lesson,emit,phase:'ride',elapsed:0,floor:1,fatigue:lesson?0:cfg.start[d],peak:lesson?0:cfg.start[d],age:0,seen:new Set(),looking:-1,dwell:0,practice:0,task:lesson?"look":null,initialPending:!lesson,fakeFloor:null,active:[],queue:[],errors:Array(7).fill(0),won:new Set,success:0,failed:0,cleared:0,rubbing:0,cool:0,escort:false,log:[],serial:0,paused:false,freeze:false,history:[],spent:0})
 }
 get duration(){return this.escort?cfg.escort:this.lesson?cfg.lesson:cfg.floor[this.d]}
 get misses(){return this.errors.reduce((a,b)=>a+b,0)}
 at(z){return this.active.find(a=>a.z===z)}
 spawn(id){
 if(!id&&(this.lesson||this.escort||this.floor===1||this.floor>=cfg.last||this.phase!=='ride'))return false
 if(this.active.length>=cfg.limit)return false
 let pool=catalog.filter(x=>!disabledIds.has(x.id)&&(id?x.id===id:x.id!==this.previous)&&this.active.every(a=>compatible(x,a)))
 if(!pool.length)return false
 let weights=cfg.weights[this.d],r=Math.random()*100,tier=r<weights[0]?0:r<weights[0]+weights[1]?1:2
 let options=pool.filter(x=>x.tier===tier)
 let obj={...pick(options.length?options:pool),v:Math.floor(Math.random()*120),serial:++this.serial,age:0,missed:false}
 this.active.push(obj);this.log.push([this.floor,this.elapsed.toFixed(2),obj.id]);this.emit('spawn',obj);return true
 }
 refill(){
 if(this.floor<2||this.floor>=cfg.last||this.phase!=="ride"||this.freeze||this.lesson||this.escort||this.duration-this.age<=cfg.safe[this.d]+1e-7)return
 while(this.queue.length&&this.queue[0]<=this.elapsed+1e-7){
 if(!this.spawn())break
 this.queue.shift()
 }
 }
 adjust(delta){
 this.fatigue=Math.min(100,Math.max(0,this.fatigue+delta));this.peak=Math.max(this.peak,this.fatigue)
 this.emit('fatigue',this.fatigue)
 if(!this.lesson&&this.fatigue===100)this.end(3)
 }
 rub(z){
 if(this.phase!=='ride'||this.paused||this.cool>0||this.rubbing||this.escort)return false
 this.focus=this.at(6)||this.at(z);this.rubbing=cfg.rub;this.emit('rub');return true
 }
 clear(){
 let a=this.focus;this.focus=null
 if(!a||!this.active.includes(a))return
 if(this.lesson){
  if(this.task==='rub'&&a.id==='L04'){
   this.active=[];this.task=null;this.adjust(-cfg.penalty);this.emit('clear',a)
  }
  return
 }
 this.active.splice(this.active.indexOf(a),1);this.cleared++;this.previous=a.id
 let [lo,hi]=cfg.delay[this.d]
 this.queue.push(this.elapsed+lo+Math.random()*(hi-lo));this.queue.sort((a,b)=>a-b)
 this.adjust(-cfg.penalty);this.emit('clear',a)
 }
 settle(){
 for(let a of this.active)if(!a.missed&&a.age+1e-7>=cfg.safe[this.d]){
 a.missed=true;this.errors[a.z]++;this.emit('miss',a);this.adjust(cfg.penalty)
 if(this.finished)return
 }
 }
 end(no){
 if(this.finished)return
 this.finished=true;this.phase='end';this.ending=no;this.clock=0;this.emit('end',no)
 }
 startFloor(){
 if(this.lesson||this.escort||this.finished||this.phase!=='ride'||this.floor<2||this.floor>=cfg.last)return
 if(this.initialPending){
  this.initialPending=false
  const [min,max]=cfg.initial
  this.queue=Array(min+Math.floor(Math.random()*(max-min+1))).fill(this.elapsed)
 }
 this.refill()
 }
 teachFloor(){
 this.practice=0
 if(this.floor===5){this.task='rub';this.adjust(10);this.spawn('L04')}
 if(this.floor===8)this.event(0)
 if(this.floor===10)this.event(4)
 if(this.floor===11)this.event(3)
 }
 arrive(){
 this.floor++;this.age=0;if(this.floor===cfg.last)this.queue=[];this.emit('floor',this.floor)
 if(!this.lesson&&!this.escort)this.settle()
 if(this.finished)return
 if(this.floor===cfg.last){this.end(this.lesson||this.escort?4:this.misses||this.failed?2:1);return}
 if(this.lesson){this.teachFloor();return}
 if(this.escort)return
 if(this.floor===this.fakeFloor)this.event(4)
 else if(Math.random()<cfg.events[this.d])this.event(Math.floor(Math.random()*4))
 else this.startFloor()
 }
 tick(dt){
 if(this.paused||this.finished)return
 if(this.phase!=='ride'){this.special(dt);return}
 this.spent+=dt
 this.cool=this.cool<=dt+1e-8?0:this.cool-dt
 if(this.rubbing){
 let prior=this.rubbing;this.rubbing=Math.max(0,prior-dt)
 if(prior>cfg.rub-cfg.shut&&this.rubbing<=cfg.rub-cfg.shut)this.clear()
 if(this.rubbing<1e-8){this.cool=cfg.cool;this.rubbing=0}
 }
 if(this.task==='look'){
  const z=zone()
  if(z!==this.looking){this.looking=z;this.dwell=0}
  this.dwell+=dt
  if(this.dwell+1e-8>=cfg.observe)this.seen.add(z)
  if(this.seen.size===6)this.task=null
  return
 }
 if(this.task==='rub'){this.practice+=dt;return}
 let delta=Math.min(dt,this.duration-this.age);this.age+=delta;this.elapsed+=delta
 for(let a of this.active)a.age+=delta
 if(this.age+1e-7>=this.duration){if(!this.rubbing)this.arrive()}
 else this.refill()
 }
}
