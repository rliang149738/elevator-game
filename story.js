const setScene=new T.Scene(),sets=Array.from({length:4},()=>group(setScene))
const [office,flat,ward,bath]=sets
setScene.add(new T.AmbientLight(0xdce6e4,.54))
const bulb=new T.PointLight(0xffdb9e,7,8);bulb.position.set(0,1.24,.3);setScene.add(bulb)
const studio=kit(office,'studio')
practical(office,-.75,.579,-1.514,0xffc887,1.46,3,true)
practical(office,1.16,.867,-.71,0xabcde7,1.09,4)
practical(entries[0],.24,.83,-3.67,0xffdfa6,2.26,4,true)
const screen=box(office,0,0,-.594,.64,.424,.02,photo('ledger',0))
const files=box(office,.61,-.338,-.49,.43,.05,.47,photo('finish',6,false));files.rotation.x=-pi/2;files.scale.set(.43,.47,.05)
function nightMaterials(){
 const mats={}
 for(let [key,hex] of Object.entries(nightColors)){
 let m=mats[key]=nightTiles[key]?photo(...nightTiles[key],false):new T.MeshStandardMaterial({color:parseInt(hex,16)})
 if(m.map&&!['shirt','face','door'].includes(key)){m.bumpMap=m.map;m.bumpScale=['tile','oak','stone','wall'].includes(key)?.003:.001}
 m.roughness=({pipe:.26,brass:.28,steel:.32,porcelain:.2,leather:.34,tile:.26,stone:.38,oak:.46,face:.79})[key]??.82
 if(['pipe','brass','steel'].includes(key)){m.metalness=.47;m.emissive.setHex(0x161613)}
 if(key==='light')m.emissive.setHex(0xfff2d7)
 if(['back','sleeve','white'].includes(key))m.color.setHex(key==='white'?0x8296b1:0xc1c2c8)
 if(['sheet','back','linen','blanket','quilt','leaf','shade'].includes(key))m.side=T.DoubleSide
 }
 return mats
}
const filmMats=nightMaterials()
function scenery(p,k){
 const set=group(p)
 for(const [m,[v,uv,i]] of Object.entries(nightMesh[k])){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(i);g.computeVertexNormals()
 const mesh=new T.Mesh(g,filmMats[m].clone())
 mesh.name=k+'_'+m;mesh.receiveShadow=true;mesh.castShadow=m!=='light'
 set.add(mesh)
 }
 return set
}
const bedroom=scenery(flat,'bedroom'),hospital=scenery(ward,'hospital'),basin=scenery(bath,'washroom')
const lantern=bedroom.getObjectByName('bedroom_shade')
const stream=box(bath,0,-.178,-1.329,.018,.396,.018,new T.MeshStandardMaterial({color:0xc7faff,transparent:true,opacity:.6,roughness:.14}),new T.CylinderGeometry(.4,.59,1,16))
const patient=actor(ward);patient.root.rotation.x=-pi/2;patient.root.position.set(0,-.256,-.482)
const oldRails=hall.children.filter(o=>o.scale.x===.1&&o.scale.y===.18)
const passage=scenery(hall,'passage'),flatDoor=scenery(hall,'entry')
flatDoor.position.set(-.65,-.082,-4.3)
box(flatDoor,.65,.42,.078,.417,.192,.017,sign.material)
const companion=commuter(scene,true);companion.root.visible=false
function practical(p,x,y,z,c,intensity,distance,shadow=false){
 const l=new T.PointLight(c,intensity,distance)
 l.position.set(x,y,z);p.add(l);l.castShadow=shadow
 l.shadow.mapSize.set(512,512);l.shadow.bias=-.0004;l.shadow.normalBias=.009;l.shadow.camera.near=.036
 return l
}
const bedside=practical(flat,1.162,.002,-.94,0xffc07e,1.2,3.7,true)
const moon=practical(flat,-.85,.86,-1.78,0x7598d9,.75,4)
lantern.castShadow=false;bedroom.getObjectByName("bedroom_ivory").castShadow=false
practical(ward,-1.3,.84,-1.42,0xa7dfff,2.1,4)
practical(bath,.44,.66,-1.19,0xffe0bc,1.9,3)
practical(passage,0,1.03,-3.56,0xffdda9,1.64,4.8,true)
practical(passage,0,.95,-1.91,0xb1d9e5,1.15,3.9)
practical(passage,-.37,.57,-4.69,0xffc17d,.68,3)
passage.visible=flatDoor.visible=false


let actionHand=group(scene)
const pointing=player.arms[1].hand.clone()
pointing.rotation.x=-pi/2
pointing.children.filter(o=>o.isGroup).forEach((o,i)=>o.rotation.z=i?-.94:0)
actionHand.add(pointing)
const introSleeve=scenery(actionHand,'lower1')

introSleeve.rotation.x=-pi/2;introSleeve.position.z=-.236;introSleeve.scale.y=.5
for(const o of introSleeve.children){
 if(o.name.endsWith('sleeve')){o.material=photo('actor',2,false);o.material.map.repeat.x=.14}
 if(o.name.endsWith('white'))o.material.color.setHex(0xdededa)
}
function reachButton(x,y,z,u){
 const shoulder=new V(.185,-.388,.025).applyQuaternion(cam.quaternion).add(cam.position)
 const target=new V(x,y,z),axis=target.clone().sub(shoulder).normalize()
 const wrist=target.clone().addScaledVector(axis,-.154).lerp(shoulder,.84*ease(u))
 const len=wrist.distanceTo(shoulder)
 actionHand.position.copy(wrist)
 actionHand.quaternion.setFromUnitVectors(new V(0,0,1),axis)
 introSleeve.scale.y=len;introSleeve.position.z=-len*.498
}

function room(i,x,y,z,tx,ty,tz){
 sets.forEach((p,j)=>p.visible=i===j);cam.position.set(x,y,z);cam.lookAt(tx,ty,tz)
 bulb.position.set(0,1.24,.3);bulb.castShadow=i===2||i===0;bulb.shadow.mapSize.set(512,512);bulb.shadow.bias=-.0005;bulb.shadow.normalBias=.012;bulb.intensity=[1.15,1.6,4,1.8][i];bulb.color.set(i===1?0xffbd76:0xddeeea)
 return setScene
}
function resetCast(){
 if(typeof kid!=='undefined'){kid.root.visible=neighbor.root.visible=hallKeys.visible=false}
 entries[0].visible=false;keyRing.visible=false;oldRails.forEach(o=>o.visible=true);passage.visible=false;actionHand.rotation.set(0,0,0);actionHand.visible=flatDoor.visible=companion.root.visible=false;player.root.visible=true
 player.root.position.set(0,0,0);player.root.rotation.x=0;flatDoor.rotation.y=0
}
function companionAt(x,z,t,walk=0){
 animatePerson(companion,t,{third:true,walk},false);companion.root.visible=true;companion.head.position.y=.577;companion.head.rotation.set(-.058+.018*Math.sin(t*2),0,0);companion.chest.rotation.x=-.021;companion.root.position.set(x,.046*walk*Math.abs(Math.sin(t*8))+(passage.visible?.058:0),z);companion.root.rotation.y=pi
}
const keyRing=group(scene),keyBlade=scenery(keyRing,'keyblade')
const grip=player.arms[1].hand.clone()
grip.position.set(.005,-.012,-.11);grip.rotation.x=-pi/2
grip.children.filter(o=>o.isGroup).forEach((o,i)=>{o.rotation.z=-.18-i*.46})
keyRing.add(grip)
const cuff=scenery(keyRing,'lower1')
cuff.rotation.x=-pi*.5;cuff.scale.set(1,.49,1);cuff.position.set(-.035,-.074,-.358)
cuff.rotation.z=.165;cuff.rotation.x-=.26
for(let o of cuff.children){
 if(o.name.endsWith('sleeve')){
  o.material=photo('actor',2,false)
  o.material.map.repeat.x=.139;o.material.map.offset.x=.025
 }
 if(o.name.endsWith('white'))o.material.color.setHex(0xdededa)
}
function turnDoorKey(t){
 const reach=ease((t-4)/.91)*(1-ease((t-5.24)/.62))
 const turn=ease((t-4.9)/.31)*(1-ease((t-5.32)/.29))
 keyRing.visible=true;keyRing.rotation.set(0,pi,-turn*.77)
 keyRing.position.set(.501+.118*(1-reach),-.113-.288*(1-reach),-3.73-.42*reach)
 cam.position.set(.172,.064,-3.647)
 cam.lookAt(.464,-.122,-4.21)
}
function movie(no,t,short=false){
 resetCast();keyRing.visible=false;portal(0);player.root.visible=false;let key='',blackout=0,world=scene
 if(no<0){
 if(short)t+=15
 if(t<5){world=room(0,.2*ease(t-2),.19,.55+t*.08,0,-.15,-.84);screen.visible=t<1.31;screen.scale.y=.424*(1-ease((t-1.22)/.095));files.position.x=.61-.16*ease(t-1.3);files.position.z=-.51-.056*ease(t-2);files.position.y=-.299+.082*Math.sin(pi*ease(t-1.5));key='office';blackout=ease(t-4)}
 else if(t<15){
 entrance(t);let k=ease((t-5)/6)
 cam.position.set(.7*(1-k),.29,-4.36+k*2.14);cam.lookAt(-.78,.01,-1.34)
 call.material.color.set(t>11?0xff4714:0x54544f)
 key=t<10?'block':'wait'
 if(t>10&&t<12.6){actionHand.visible=true;reachButton(-.875,.043,-1.518,Math.abs(t-11.38)*1.24)}
 }else{
 key='in';entrance(t);portal(1-ease((t-18.4)/1.55));let k=ease((t-15)/2.32)
 hall.visible=false;outer.visible=false;entries[0].visible=false;cam.position.set(0,.32,-2.22+2.14*k);cam.rotation.set(0,pi*(1-ease((t-16.42)/1.7)),0,'YXZ')
  if(t<17.98){
  const oldYaw=yaw,oldPitch=pitch
  yaw=cam.rotation.y;pitch=0;lastMirror=-10
  try{
   reflect(t,pass=>{
    if(!pass){player.root.visible=false;return}
    player.root.position.z=cam.position.z-.132
    animatePerson(player,t,{walk:k<.99?.5:0},true)
   })
  }finally{yaw=oldYaw;pitch=oldPitch;lastMirror=-10;player.root.position.z=0}
 }
 if(t>17.98){lobby.visible=true;animatePerson(player,t,{lean:0},false);player.root.visible=false
 actionHand.visible=true;cam.rotation.y=-.68*Math.sin((t-17.98)*1.55);reachButton(.96,.45,-1.095,Math.abs(t-18.96)*1.14)}
 }
 }else if(!no||no===1||no===4){
 let k=ease((t-1)/5);portal(ease(t));hall.visible=true;outer.visible=false;lobby.visible=false;entries.forEach(o=>o.visible=false);sign.visible=false
 oldRails.forEach(o=>o.visible=false);passage.visible=flatDoor.visible=true;flatDoor.rotation.y=ease(t-(no===1?5.67:5))*1.4
 cam.position.set(0,.32,-3.44*k-(no===0?1.08*ease(t-5):0));cam.lookAt(.19,.16,-4.31)
 if(no===4){let turn=ease((t-4.72)/1.38);companionAt(.52+.13*turn,-1.04-2.78*k,t,k<1?1:0);companion.root.rotation.y=turn*pi*.72;companion.head.rotation.y=.14*turn;cam.position.z+=.41*turn;cam.lookAt(.14+.29*turn,.16+.069*turn,-4.08);key=t<5?'escort':'goodbye'}
 if(no===1){
 if(t>=4)key='key';if(t>=4&&t<5.88)turnDoorKey(t)
 if(t>=7){key='wash';stream.visible=t<10;world=room(3,.18-.08*ease((t-7)/3),.364,-.42,0,-.162,-1.36)}
 if(t>=11){key='';let lie=ease((t-11)/3);let off=ease((t-14.32)/.12);world=room(1,.58*(1-lie),.365-.418*lie,1.65-2.32*lie,.44+.79*lie,-.172+.178*lie,-.89-.026*lie);bedside.intensity=2.5*(1-off);lantern.material.emissive.setHex(0xffb35b).multiplyScalar(1.21*(1-off));bulb.intensity=1.22-1.19*off;blackout=ease((t-14.4)/3)}
 }
 }else{
 lobby.visible=false;portal(0);let k=ease(t/2)
 animatePerson(player,t,{fainted:true},false)
 player.root.rotation.x=-1.44*k;player.root.position.set(0,-1.03*k,-.59*k)
 cam.position.set(0,.36-1.36*k,-.93*k);cam.rotation.set(-1.23*k,0,0,'YXZ')
 blackout=ease(t/2)
 if(no===3){
 key=t<1.6?'':t<6?'sir':t<10?'help':''
 if(t>=10){blackout=1-ease(t-10);animatePerson(patient,t,{third:true,fainted:true},false);patient.root.rotation.y=pi;patient.head.rotation.set(0,0,0);patient.chest.rotation.x=0;world=room(2,1.21,.453,.067,0,-.2,-.67)}
 }else if(t>=4){blackout=1-ease((t-4)/2);key=t<10.2?'nurse':'rest';world=room(2,0,-.05,-.68,1.04,.783,-.40);patient.root.visible=false}
 }
 if(no>0&&t>=cfg.exit[no-1]-[4.2,3.9,4.1,4.2][no-1])key='fin'+no
  const oldFov=cam.fov,oldTone=renderer.toneMapping,oldExposure=renderer.toneMappingExposure
 if(no>0 && (world===setScene || passage.visible)){
  cam.fov=(cam.aspect<1?77:no===4?61:world===setScene?56:65)
  cam.updateProjectionMatrix()
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=world===setScene?1.25:.92
 }
 try{cam.updateMatrixWorld(true);renderer.render(world,cam)}
 finally{cam.fov=oldFov;cam.updateProjectionMatrix();renderer.toneMapping=oldTone;renderer.toneMappingExposure=oldExposure}
 return {key,blackout}
}
