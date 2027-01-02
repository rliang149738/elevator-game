'use strict'
const rad=pi/180,upAxis=new V(0,1,0),skin=0xb78365,hair=0x151618
function actor(parent){return commuter(parent)}
const player=actor(scene),buttonLight=box(front,.96,-.397,-1.095,.068,.068,.012,new T.MeshBasicMaterial({color:0xff6521}),orb)
let easedFatigue=0
function animatePerson(p,t,a,mirrorPass){
 let {root,chest,head,blink,arms}=p,b=mirrorPass?a.b:0,f=easedFatigue,lean=a.lean||0,rub=a.rub||0
 let angle=b===3?0:b===12?pi:b===1?-yaw:yaw
 const stance=p===player&&!a.walk&&!a.fainted?ease((-pitch-.58)/.7):0
 const stride=a.gait,phase=stride?stride.phase:t*8
 const swingAmount=(a.walk||0)*Math.sin(phase)
 p.legs.forEach((leg,i)=>{
  const sign=i?1:-1
  leg.rotation.x=sign*(swingAmount*.32+.062*stance)
  if(leg.knee){
   const lift=stride?stride.weight*Math.max(0,sign*Math.cos(phase)):0
   leg.rotation.x+=.31*lift
   leg.knee.rotation.x=-.67*lift
   leg.ankle.rotation.x=stride?-.8*(leg.rotation.x+leg.knee.rotation.x):0
  }
  if(p===player)leg.rotation.y=(i?-1:1)*.09*stance
 });chest.children[0].visible=!!mirrorPass||!!a.third;root.visible=b!==5;root.rotation.y=angle
 chest.rotation.x=b===12?0:-.025-f*.09-lean*1.06+.009*Math.sin(2.4*t)
 chest.rotation.z=-lean*.57
 head.visible=mirrorPass||!!a.third
 head.rotation.x=b===12?0:clamp((b===1?-1:1)*pitch,-.65,.63)-.19*f
 if(p===player&&b!==12)head.rotation.x-=.055;head.rotation.y=b===1?-.38:0
 let natural=Math.max(f*.69,clamp(1-Math.abs((t%3.24)-1.6)*11,0,1),rub)
 let close=b===9||b===12?0:b===10||a.fainted?1:natural
 blink.value.set(close,close)
 if(b===11)blink.value.set(t%1.4<.72?1:0,t%1.4>.72?1:0)
 root.updateMatrixWorld(true)
 for(let {j,upper,lower,hand,fingers,palm,s,e,w} of arms){
 const shoulder=s.clone().sub(chest.position).applyQuaternion(chest.quaternion).add(chest.position)
 const swing=j*swingAmount,elbow=e.clone(),wrist=w.clone()
 elbow.z+=.085*swing;wrist.z+=.17*swing
 elbow.lerp(new V(.29*j,.052,-.255),rub)
 wrist.lerp(new V(.049*j,.368+Math.sin(42*t)*.012,-.196),rub)
 if(j===1&&lean){
 let end=new V(.96,-.397,-.948-.038*a.press)
 wrist.lerp(end,lean)
 elbow.lerp(shoulder.clone().lerp(end,.48).add(new V(.052,-.05,0)),lean)
 }
 if(a.call&&j===1){
  // Solve elbow bend in the shoulder-to-contact plane, including finger length.
  const axis=a.call.clone().sub(shoulder),distance=axis.length()
  axis.normalize()
  const bend=new V(.5,-1,.4)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  const upperLen=s.distanceTo(e),lowerLen=e.distanceTo(w)+.178
  const reach=Math.min(distance,upperLen+lowerLen-.002)
  const along=(reach*reach+upperLen*upperLen-lowerLen*lowerLen)/(2*reach)
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,upperLen*upperLen-along*along)))
  wrist.copy(a.call).addScaledVector(elbow.clone().sub(a.call).normalize(),.178)
 }
 upper(shoulder,elbow);lower(elbow,wrist);hand.position.copy(wrist)
 hand.rotation.set(j===1?lean*pi/2:0,0,0)
 if(a.call&&j===1)hand.quaternion.setFromUnitVectors(new V(.014,-.178,.015).normalize(),a.call.clone().sub(wrist).normalize())
 palm.position.copy(wrist);palm.rotation.copy(hand.rotation)
 }
}
// Use the same distance clock for footfalls, joints and first-person motion.
function walkingPose(progress,count,route){
 const steps=progress*count,phase=steps*pi
 const weight=ease(steps/.52)*ease((count-steps)/.52)
 const contact=Math.floor(steps+.5)
 if(r&&contact>0&&r.lastFootfall!==route+contact){
  r.lastFootfall=route+contact
  sound(contact%2?115:126,.23,.043,58)
  sound(670,.11,.017,320,'effect',null,true)
 }
 return {phase,weight,side:.022*weight*Math.cos(phase),rise:.022*weight*Math.cos(2*phase)}
}
function walkOut(t,progress,count,route){
 const gait=walkingPose(progress,count,route)
 player.root.position.set(cam.position.x+gait.side,gait.rise+.044*ease((-cam.position.z-1.18)/.48),cam.position.z+.145)
 animatePerson(player,t,{walk:gait.weight,gait},false)
 player.root.rotation.y=0
 if(opt.bob){cam.position.x+=gait.side;cam.position.y+=gait.rise}
}
function zone(y=yaw,p=pitch){return p>pi/4?4:p< -pi/4?5:((Math.floor(-y/(pi/2)+.5)%4)+4)%4}
function look(dx,dy,touch,options){
 let rate=(.15+options[touch?'touch':'mouse']*.017)*(touch?.0056:.0026)
 yaw-=dx*rate;pitch=clamp(pitch+dy*rate*(options.invert?1:-1),-85*rad,85*rad)
}
function bodyFrame(t,dt,a){
 cabin();easedFatigue=lerp(easedFatigue,a.fatigue/100,1-Math.exp(-dt*4))
 let pose=pass=>animatePerson(player,t,a,pass)
 pose(false);buttonLight.visible=false;setKeyPress(17,a.press||0)
 if(a.b===8&&Math.cos(yaw)<-.45){front.visible=false;reflect(t,pose);front.visible=true}else reflect(t,pose)
}
