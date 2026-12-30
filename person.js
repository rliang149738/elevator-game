function commuter(parent,uniform=false){
 const blink={value:new T.Vector2()},materials={face:photo('actor',0,false),shirt:photo('actor',2,false),cloth:photo('actor',3,false),sleeve:photo('actor',2,false)}
 materials.cloth.color.setHex(0xcccccc)
 materials.sleeve.color.setHex(0xeeeeee)
 materials.face.onBeforeCompile=shader=>{
 shader.uniforms.lids=blink
 shader.fragmentShader='uniform vec2 lids;\n'+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv+vec2(0.5,0.)).rgb, (vMapUv.x<0.25?lids.x:lids.y)*smoothstep(.68,.76,vMapUv.y));')
 }
 for(const [name,color] of Object.entries({hair:0x171719,strand:0x242326,skin:0xbf9078,rim:0x966251,white:0xdededa,dark:0x181a20,sole:0x101011,welt:0x39332e,steel:0xa99e87,leather:0x303132,lace:0x343332}))
 materials[name]=["hair","strand"].includes(name)?new T.MeshLambertMaterial({color}):new T.MeshStandardMaterial({color,roughness:name==='leather'?.32:.96,metalness:name==='steel'?.62:0})
 function attach(o,k){
 for(let [m,[v,uv,i]] of Object.entries((typeof uniform==="string"?after[uniform]:uniform?nightMesh:commuterMeshes)[k])){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(i);g.computeVertexNormals()
 let mesh=new T.Mesh(g,typeof uniform==="string"?kitMaterial(m,uniform):uniform?filmMats[m]:materials[m]);mesh.name=k+'_'+m;o.add(mesh)
 }
 return o
 }
 const root=attach(group(parent),'root'),chest=group(root)
 attach(group(chest),'neck');attach(chest,'chest')
 const head=attach(group(chest),'head')
 chest.position.y=-.25;head.position.set(0,.597,-.045)
 const legs=[],arms=[]
 for(let j of [-1,1]){
 let leg=attach(group(root),'leg'+j);leg.position.y=-.33;legs.push(leg)
 function segment(k){
 let o=attach(group(root),k+j)
 return (a,b)=>{o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(upAxis,a.clone().sub(b).normalize())}
 }
 const hand=attach(group(root),'hand'+j),fingers=[]
 for(let i=0;i<4;i++){
 let o=attach(group(hand),'digit'+j+'_'+i);o.position.set(0,-.07,(i-1.5)*.019);fingers.push(o)
 }
 arms.push({j,hand,fingers,upper:segment('upper'),lower:segment('lower')})
 }
 return {root,chest,head,blink,arms,legs,uniform}
}

'use strict'
const rad=pi/180,upAxis=new V(0,1,0),skin=0xb78365,hair=0x151618
function limb(parent,col,r){
 let obj=box(parent,0,0,0,r,1,r,col,new T.CylinderGeometry(.43,.54,1,20))
 return (a,b)=>{obj.position.lerpVectors(a,b,.5);obj.scale.y=a.distanceTo(b)+.025;obj.quaternion.setFromUnitVectors(upAxis,b.clone().sub(a).normalize())}
}
function form(p,rows,m){
 let pts=[],uv=[],idx=[],N=40
 for(let j=0;j<rows.length;j++){
  let [y,w,d,z=0]=rows[j]
  for(let i=0;i<=N;i++){
   let a=i*2*pi/N,x=Math.sin(a),k=pts.length/3
   pts.push(w*x,y,z-d*Math.cos(a));uv.push(.5-.5*x,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]))
   if(j*i)idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 m.side=T.DoubleSide
 return box(p,0,0,0,1,1,1,m,g)
}
function actor(parent,role=-1){
 if(role<0 && typeof commuterMeshes!=='undefined')return commuter(parent)
 const root=group(parent),chest=group(root),head=group(chest),trousers=photo('actor',3,false)
 chest.position.y=-.25;head.position.set(0,.597,-.045)
 box(chest,0,.479,0,.117,.174,.12,skin,orb)
 form(chest,[[-.025,.152,.10],[.12,.166,.111],[.14,.16,.113],[.27,.19,.122],[.39,.223,.102],[.447,.172,.084],[.46,.044,.062]],role<0?photo('actor',2,false):photo('cast',role+3,false))
 box(chest,0,.001,0,.321,.042,.208,0x211e1a)
 box(chest,0,0,-.108,.063,.039,.012,0x8d8879)
 box(root,0,-.315,0,.34,.23,.235,trousers,orb)
 let faceMat=role<0?photo('actor',0,false):photo('cast',role,false)
 const blink={value:new T.Vector2()}
 if(role<0)faceMat.onBeforeCompile=shader=>{
 shader.uniforms.lids=blink
 shader.fragmentShader='uniform vec2 lids;\n'+shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv+vec2(0.5,0.)).rgb, (vMapUv.x<0.25?lids.x:lids.y)*smoothstep(.68,.76,vMapUv.y));')
 }
 form(head,[[-.115,.028,.04,-.043],[-.094,.06,.075,-.02],[-.052,.079,.089,-.01],[.004,.087,.097],[.082,.089,.093],[.115,.067,.071],[.13,.01,.015]],faceMat)
 box(head,0,.054,.043,.193,.23,.157,hair,orb)
 box(head,0,.121,.003,.202,.099,.207,hair,orb)
 for(let i=0;i<14;i++){
 let lock=box(head,(i-6.5)*.012,.12+.013*Math.sin(i),-.065,.028,.049,.106,hair,orb);lock.rotation.z=.45;lock.rotation.x=.6*Math.cos(i)
 }
 let arms=[],legs=[]
 for(let j of [-1,1]){
 box(head,j*.085,-.002,0,.024,.054,.027,skin,orb)
 let a=new V(.098*j,-.33,0),b=new V(j*.113,-.75,-.024),c=new V(j*.129,-1.11,.003)
 let leg=group(root);leg.position.y=-.33;legs.push(leg);[a,b,c].forEach(q=>q.y+=.33);limb(leg,trousers,.172)(a,b);limb(leg,trousers,.142)(b,c)
 box(leg,j*.129,-.792,-.054,.128,.122,.293,0x17191a,orb)
 box(leg,j*.129,-.84,-.054,.133,.04,.3,0x080909,orb)
 let upper=limb(root,0xc1c6c3,.122),lower=limb(root,0xbfc6c3,.102)
 box(chest,j*.205,.381,0,.133,.132,.15,0xc1c6c3,orb)
 let hand=group(root);box(hand,0,0,0,.072,.103,.044,skin,orb)
 let fingers=[]
 for(let k=0;k<4;k++)fingers.push(box(hand,(k-1.5)*.017,-.061,0,.017,.076,.021,skin,orb))
 box(hand,-j*.036,-.014,0,.022,.071,.027,skin,orb).rotation.z=-.48*j
 arms.push({j,upper,lower,hand,fingers})
 }
 if(role>=0)root.traverse(o=>{if([0xc1c6c3,0xbfc6c3].includes(o.material?.color.getHex()))o.material.color.set([0x892d28,0xd4c5a6,0x7c9dbb][role])})
 return {root,chest,head,blink,arms,legs}
}
const player=actor(scene),buttonLight=box(front,.96,-.397,-1.095,.068,.068,.012,new T.MeshBasicMaterial({color:0xff6521}),orb)
let easedFatigue=0
function animatePerson(p,t,a,mirrorPass){
 let {root,chest,head,blink,arms}=p,b=mirrorPass?a.b:0,f=easedFatigue,lean=a.lean||0,rub=a.rub||0
 let angle=b===3?0:b===12?pi:b===1?-yaw:yaw
 p.legs.forEach((leg,i)=>leg.rotation.x=(i?1:-1)*(a.walk||0)*.32*Math.sin(t*8));chest.children[0].visible=!!mirrorPass||!!a.third;root.visible=b!==5;root.rotation.y=angle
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
 for(let {j,upper,lower,hand,fingers} of arms){
 let shoulder=new V(j*.207,.38,0).applyQuaternion(chest.quaternion).add(chest.position)
 if(p.uniform){shoulder.y-=.036;shoulder.x-=.024*j} let swing=p.uniform?j*(a.walk||0)*Math.sin(t*8):0;let elbow=new V(j*(p.uniform?.218:.25),-.158,.085*swing),wrist=new V((p===player?.218:.251)*j,-.48,-.073)
 elbow.lerp(new V(.29*j,.052,-.255),rub)
 if(p.uniform)wrist.set(.22*j,-.48,-.05+.17*swing);wrist.lerp(new V(.049*j,.368+Math.sin(42*t)*.012,-.196),rub)
 if(j===1&&lean){
 let end=new V(.96,-.397,-.948-.038*a.press)
 wrist.lerp(end,lean)
 elbow.lerp(shoulder.clone().lerp(end,.48).add(new V(.052,-.05,0)),lean)
 }
 if(a.call&&j===1){wrist.set(.43,.132,-.134-.029*a.call);elbow.set(.29,-.095,-.192)}
 upper(shoulder,elbow);lower(elbow,wrist);hand.position.copy(wrist)
 hand.rotation.x=(a.call&&j===1?pi/2:0)+pi*rub+(j===1?lean*pi/2:0)
 fingers.forEach((o,i)=>o.rotation.x=i===0?0:lean*j)
 }
}
function zone(y=yaw,p=pitch){return p>pi/4?4:p< -pi/4?5:((Math.floor(-y/(pi/2)+.5)%4)+4)%4}
function look(dx,dy,touch,options){
 let rate=(.15+options[touch?'touch':'mouse']*.017)*(touch?.0056:.0026)
 yaw-=dx*rate;pitch=clamp(pitch+dy*rate*(options.invert?1:-1),-85*rad,85*rad)
}
function bodyFrame(t,dt,a){
 cabin();easedFatigue=lerp(easedFatigue,a.fatigue/100,1-Math.exp(-dt*4))
 let pose=pass=>animatePerson(player,t,a,pass)
 pose(false);buttonLight.visible=!!a.press
 if(a.b===8&&Math.cos(yaw)<-.45){front.visible=false;reflect(t,pose);front.visible=true}else reflect(t,pose)
}




