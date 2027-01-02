'use strict'
const $=id=>document.getElementById(id),T=THREE,pi=Math.PI,rand=Math.random
function initialAA(){try{return (JSON.parse(localStorage.getItem(location.search.includes('debug')?'lift16.sandbox.v2':'lift16.v2'))?.opt?.quality??(matchMedia('(pointer:coarse)').matches?0:2))>0}catch{return true}}
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:initialAA()}),scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.01,40)
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.35,1.65][quality]));renderer.setSize(innerWidth,innerHeight);cam.fov=innerWidth<innerHeight?90:76;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
let quality=matchMedia("(pointer:coarse)").matches?0:2;onresize=resize;resize()
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,32,20)
function group(parent=scene){let o=new T.Group;parent.add(o);return o}
function box(p,x,y,z,w,h,d,m,geo=cube){
let o=new T.Mesh(geo,m.isMaterial?m:new T.MeshStandardMaterial({color:m}));p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o}
function paint(w,h,fn,lit=false){
let a=document.createElement('canvas');a.width=w;a.height=h;let c=a.getContext('2d')
fn(c,w,h);let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.58})}
function rect(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function label(c,s,x,y,size,col='#252423',width=1000){c.fillStyle=col;c.font='bold '+size+'px Microsoft JhengHei,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,width)}
function dot(c,x,y,r,col,ry=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,ry,0,0,pi*2);c.fill()}
function wear(c,w,h,n){
for(let i=0;i<n;i++)rect(c,rand()<.5?'#0002':'#fff2',rand()*w,rand()*h,rand()*2,rand()*3)
for(let i=0;i<90;i++)dot(c,rand()*w,rand()*h,2+rand()*11,'#512a1411',rand()*32)}
const disabledIds=new Set()
const atlas={},grids={ledger:[1,1],liftmap:[3,3],finish:[3,3],ads:[3,2],notice:[3,3],surfaces:[2,2],feet:[3,3],actor:[2,2],extra:[3,3],cast:[3,3],rooms:[3,3]}
const ready=Promise.all(propImages.concat(castReady,Object.keys(grids).map(key=>{
const img=atlas[key]=new Image()
return new Promise((resolve,reject)=>{img.onload=()=>{if(window.progress)progress();resolve()};img.onerror=()=>{
 if(key!=='extra'){reject(Error(key));return}
 ;['B02','B04','B06','L06','L07'].forEach(id=>disabledIds.add(id))
 console.warn('Extra atlas unavailable',Array.from(disabledIds));img.onerror=reject;img.src=artData.notice
};img.src=artData[key]||'data:,'})
})))
function tile(ctx,key,id,x,y,w,h){
const img=atlas[key],[cols,rows]=grids[key],tw=img.width/cols,th=img.height/rows
ctx.drawImage(img,id%cols*tw+3,Math.floor(id/cols)*th+3,tw-6,th-6,x,y,w,h)
}
function photo(key,id,lit=true){
const map=new T.Texture(atlas[key]),[cols,rows]=grids[key]
map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
map.repeat.set(.98/cols,.98/rows)
map.offset.set((id%cols+.01)/cols,1-(Math.floor(id/cols)+.99)/rows)
if(atlas[key].naturalWidth)map.needsUpdate=true;else ready.then(()=>map.needsUpdate=true,()=>{})
return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:.62})
}
const kitCache={}
function kitMaterial(m,role='set'){
 const k=role+m
 if(kitCache[k])return kitCache[k]
 const i=['inox','iron','terra','wine','polo','mint','city','plastic','desk'].indexOf(m)
 let mat
 if(i>=0)mat=photo('liftmap',i,false)
 else if(m==='shirt'||m==='face')mat=photo('cast',(m==='face'?0:3)+(role==='child'?0:1),false)
 else if(['back','sleeve'].includes(m))mat=photo('liftmap',role==='child'?3:4,false)
 else if(nightTiles[m])mat=photo(...nightTiles[m],false)
 else mat=new T.MeshStandardMaterial({color:({white:0xe0dacf,hair:0x211b19})[m]??parseInt(nightColors[m],16)})
 if(m==='face')mat.roughness=.95; if(m==='light')mat.emissive.setHex(0xfff5d8)
 if(m==='city'){mat.emissiveMap=mat.map;mat.emissive.setHex(0xaaaaaa)}
 if(m==='leaf')mat.side=T.DoubleSide
 if(m==='inox')mat.color.setHex(0x9eafab)
 if(mat.map&&m!=='face'&&m!=='city'){mat.bumpMap=mat.map;mat.bumpScale=m==='mint'?.006:.0014}
 if(['inox','pipe','brass','steel','iron'].includes(m)){
 mat.metalness=m==='inox'?.37:.52;mat.roughness=m==='iron'?.54:.35
 mat.emissive.setHex(0x101414)
 }
 if(m==='mint'||m==='terra')mat.roughness=.39
 return kitCache[k]=mat
}
function kit(parent,name){
 const p=group(parent);p.name=name
 for(const [m,[v,u,i]] of Object.entries(after.set[name])){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 if(u.length)g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setIndex(i);g.computeVertexNormals()
 const o=new T.Mesh(g,kitMaterial(m));o.name=m;o.castShadow=m!=='light';o.receiveShadow=true;p.add(o)
 }
 return p
}
const metal=kitMaterial('inox')
const trim=0x30332f,black=0x101212
const walls=Array.from({length:4},(_,i)=>{let p=group();p.rotation.y=-i*pi/2;kit(p,i?'wallkit':'frontkit');return p})
let front=walls[0],doors=[-1,1].map(j=>{let p=group(front);kit(p,'doorleaf')
box(p,0,.34,-1.181,.58,.998,.003,photo('surfaces',3,false));p.position.x=j*.31;return p})


const brushed=metal.clone()
brushed.metalness=.49;brushed.roughness=.33
brushed.bumpMap=brushed.map;brushed.bumpScale=.0012
box(front,.897,.055,-1.15,.32,1.28,.085,brushed)
const facePlane=new T.PlaneGeometry()
let display=box(front,0,.955,-1.054,.41,.14,1,black,facePlane),panel=box(front,.897,.055,-1.106,.32,1.28,1,black,facePlane)
box(front,0,.955,-1.047,.41,.14,.003,new T.MeshStandardMaterial({transparent:true,opacity:.085,color:0x78948b,roughness:.12,depthWrite:false}))
box(front,-.898,.39,-1.18,.288,.38,.02,paint(300,400,(c,w,h)=>{rect(c,'#e1d9b9',0,0,w,h);rect(c,'#8c281c',10,10,280,67);label(c,'使用許可證',150,44,41,'white');for(let [i,s] of ['昇降設備','大安國宅  A 棟','限乘  ８ 人','載重  ５５０ 公斤','下次檢查  87.03.16'].entries())label(c,s,150,112+54*i,27);c.strokeStyle='#bc3827';c.lineWidth=5;c.strokeRect(191,302,78,78);label(c,'合格',230,342,29,'#bc3827');wear(c,w,h,1500)}))
function replace(o,m){if(o.material.map&&o.material!==metal){o.material.map.dispose();o.material.dispose()}o.material=m}
// Five by seven modules behind smoked glass. The car controller owns the floor.
const ledFont=[
 [14,17,17,17,17,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],
 [31,2,4,2,1,17,14],[2,6,10,18,31,2,2],[31,16,30,1,1,17,14],
 [6,8,16,30,17,17,14],[31,1,2,4,8,8,8],[14,17,17,14,17,17,14],[14,17,17,15,1,2,12]
]
function led(c,x,y,n){
 const rows=n==='B'?[30,17,17,30,17,17,30]:Array.isArray(n)?n:ledFont[n]
 c.save();c.shadowColor='#ff1524'
 for(let j=0;j<7;j++)for(let i=0;i<5;i++){
  const on=rows[j]&(16>>i)
  c.shadowBlur=on?9:0
  rect(c,on?'#ff3945':'#240f15',x+14*(i-2)-6,y+14*(j-3)-6,12,12)
  if(on)rect(c,'#ffada1',x+14*(i-2)-3,y+14*(j-3)-3,6,6)
 }
 c.restore()
}
function drawDirection(c,down,step){
 const arrow=[4,14,21,4,4,4,4,0,0]
 rect(c,'#0d090e',13,8,135,124)
 led(c,78,70,Array.from({length:7},(_,i)=>arrow[((down?6-i:i)+step)%9]))
}
function rollDirection(t,moving){
 const step=moving?Math.floor(t*7)%9:0,info=display.userData
 if(step===info.step||info.step===undefined)return
 const map=display.material.map
 drawDirection(map.image.getContext('2d'),info.down,step)
 info.step=step;map.needsUpdate=true
}
function digits(f,a,parked=false){
 display.userData.parked=parked
 display.userData.down=a===1;display.userData.step=0
 replace(display,paint(410,140,c=>{
 rect(c,'#0d090e',0,0,410,140)
 if(!parked)drawDirection(c,a===1,0)
 const str=String(a===2?'B'+f:a===1?17-f:f)
 if(a===5){c.translate(520,140);c.rotate(pi)}
 Array.from(str).forEach((n,i)=>led(c,260+(i-(str.length-1)/2)*84,70,n))
 },true))
}
function buttons(a,selected=true){replace(panel,paint(320,1280,(c,w,h)=>{rect(c,'#99998d',0,0,w,h);rect(c,'#48504d',6,6,308,1268);label(c,'永 安 電 機',160,51,32,'#dcd9bd');for(let i=0;i<6;i++)rect(c,'#0b100d',70,96+i*13,180,7)
if(a!==7)for(let i=0;i<18;i++){let x=97+i%2*126,y=245+Math.floor(i/2)*111,n=i>15?['◀▶','▶◀'][i-16]:a===3?1:a===5?16:a===4?i+1:a===6?[16,15,14,13,9,12,11,10,8,7,6,5,4,3,2,1][i]:15-2*Math.floor(i/2)+i%2;dot(c,x,y,47,'#0c0d0c');dot(c,x,y,41,selected&&n===16?'#ff6534':'#a7aaa0');dot(c,x,y,35,'#242522');label(c,n,x,y,40,'#f9efcd',65)}
if(a===7)for(let k=0;k<90;k++){let x=25+k%6*54,y=205+Math.floor(k/6)*65;dot(c,x,y,30,'#90968d');dot(c,x,y,25,'#111');label(c,k+1,x,y,26,'#ffe')}wear(c,w,h,9000)}));panel.material.roughness=.44;panel.material.metalness=.24
panel.material.bumpMap=brushed.map;panel.material.bumpScale=.001
fitControls(a)}
const boards=[null,group(walls[1]),group(walls[2]),group(walls[3])]
let mirror=boards[2]
box(mirror,0,.31,-1.155,2.14,1.212,.07,trim)
box(mirror,0,.31,-1.115,2.105,1.18,.024,metal)
let roof=group(),bottom=group();roof.rotation.x=pi/2;bottom.rotation.x=-pi/2
kit(roof,'ceilingkit');kit(bottom,'floortrim');kit(mirror,'rim1')
let lamp=box(roof,0,0,-1.1,1.55,1.15,.04,black)
const cameras=[]
for(let x of [-.94,.94])for(let y of [-.91,.91]){
let p=group(roof);p.position.set(x,y,-1.14);kit(p,'monitor');
box(p,.063,.055,.084,.018,.018,.015,new T.MeshBasicMaterial({color:0xff3112}),orb);p.lookAt(0,0,0);cameras.push(p)}
let vent=group(roof);box(vent,0,.87,-1.16,.91,.35,.055,black);for(let i=0;i<5;i++)box(vent,0,.74+i*.06,-1.126,.86,.01,.012,metal)
function ceiling(a){vent.visible=a===6;cameras.forEach((p,i)=>{p.visible=i===0||a===3;p.children[1].material.color.set(a===4?0x00ff82:0xff3112)})
replace(lamp,paint(900,660,(c,w,h)=>{rect(c,a===8?'#141711':a===7?'#c97a28':'#8c9e99',0,0,w,h)
if(a!==8)for(let i=0;i<(a===2?4:2);i++){let y=a===2?92+i*159:186+294*i;c.shadowColor=a===7?'orange':'white';c.shadowBlur=65;rect(c,a===7?'#ffdd74':'#e3f5ef',44,y-46,812,92)}
c.shadowBlur=0;for(let i=0;i<w;i+=8)rect(c,'#3333',i,0,2,h)
if(a===1)dot(c,404,300,134,'#12120fcc',269)
if(a===5)for(let i=0;i<65;i++)dot(c,rand()*420,rand()*235,rand()*78,'#7239163d')
wear(c,w,h,25000)},true))}
scene.add(cam)
let deck=box(bottom,0,0,-1.215,2.4,2.4,.05,black)
function ground(a){replace(deck,a===8?new T.MeshBasicMaterial({color:0x020303}):photo('feet',a===9?8:a,!!a));fitFloor(a)}
let hall=group();box(hall,0,0,-5,4,4,.1,0x57726a);box(hall,0,-1.19,-3,4,.05,4,metal)
for(let i of [-1,1]){box(hall,i*1.03,0,-3.2,.1,3,3.5,metal);box(hall,i*.96,0,-3.2,.1,.18,3.5,0x164532)}
const entries=[kit(hall,'landing')]
let sign=box(hall,0,.34,-4.605,.43,.225,.04,paint(400,240,(c,w,h)=>{rect(c,'#ece3ca',0,0,w,h);label(c,'16 F',200,120,140)}))
let light=new T.PointLight(0xe3f9fc,2.2,5),fill=new T.AmbientLight(0xd5ebe2,.94),red=new T.PointLight(0xff300c,.085,.64)
light.position.set(0,.91,.05);red.position.set(0,.94,-.92);scene.add(light,fill,red)
let outer=new T.PointLight(0xffe5b3,3.6,6);outer.position.set(0,.75,-2.8);hall.add(outer)
const V=T.Vector3, clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp
let yaw=0,pitch=0, target=new T.WebGLRenderTarget(512,512), reflected=new T.PerspectiveCamera(),lastMirror=-10
const glass=box(mirror,0,.31,-1.096,2.07,1.144,.012,new T.MeshBasicMaterial({map:target.texture,color:0xcaddd6}))
target.texture.repeat.x=-1;target.texture.offset.x=1
const lobby=group();kit(lobby,'foyer')


const call=box(lobby,-.875,.02,-1.52,1,1,1,new T.MeshBasicMaterial({color:0x54544f}),new T.TorusGeometry(.05,.004,6,48))

let outside=new T.PointLight(0xc0e2d9,3,5);lobby.add(outside);outside.position.set(.11,.79,-2.51);outside.castShadow=true;outside.shadow.normalBias=.01;outside.shadow.bias=-.0007
function portal(x){doors.forEach((p,i)=>{p.position.x=(i?1:-1)*(.31+.63*x);if(lobby.userData.leaves)lobby.userData.leaves[i].position.x=p.position.x})}
function entrance(t){call.material.color.set(0x54544f)
 lobby.visible=true;hall.visible=false;entries.forEach(e=>e.visible=false);sign.visible=false;outer.visible=false
 cam.position.set(cam.aspect<1?0:.83,.1,-3.18)
 cam.lookAt(cam.aspect<1?0:.69,.03,-1.3)
 outside.intensity=3*fluorescent(t)
}
function cabin(){
 lobby.visible=hall.visible=false
 let reach=.145+.21*clamp(-pitch/1.48,0,1);cam.position.set(-reach*Math.sin(yaw),.39,-reach*Math.cos(yaw))
 cam.rotation.set(pitch,yaw,0,'YXZ')
}
function reflect(t,pose){
 if(!mirror.visible||Math.cos(yaw)>.45||t-lastMirror<1/(quality===2?60:30)-.00001)return
 lastMirror=t
 let size=512<<quality
 if(target.width!==size)target.setSize(size,size)
 let {x,y,z}=cam.position,d=1.09-z
 reflected.position.set(x,y,2.18-z)
 reflected.projectionMatrix.makePerspective(-1.035-x,1.035-x,.882-y,-.262-y,d,15)
 reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
 mirror.visible=false;pose(true)
 renderer.setRenderTarget(target);renderer.render(scene,reflected);renderer.setRenderTarget(null)
 pose(false);mirror.visible=true
}
hall.visible=lobby.visible=false
function configureQuality(){
 for(let o of skins){
 if(!o.map)continue
 let tex=o.map,sz=512<<quality
 tex.userData.sourceImage??=tex.image
 let src=tex.userData.sourceImage
 if(tex.image.width!==Math.min(src.width,sz)||tex.image.height!==(src.width>sz?sz:src.height))tex.dispose()
 if(src.width>sz){let c=document.createElement('canvas');c.width=c.height=sz;c.getContext('2d').drawImage(src,0,0,sz,sz);tex.image=c}
 else tex.image=src
 tex.needsUpdate=true
 }
 renderer.shadowMap.enabled=quality>0
 renderer.shadowMap.type=quality===2?T.PCFSoftShadowMap:T.PCFShadowMap
 light.castShadow=quality>0
 light.shadow.bias=-.0008;light.shadow.normalBias=.008
 light.shadow.camera.near=.09;light.shadow.camera.far=4;light.shadow.camera.updateProjectionMatrix()
 let res=[128,256,512][quality]
 if(light.shadow.mapSize.x!==res){light.shadow.map?.dispose();light.shadow.map=null;light.shadow.mapSize.set(res,res)}
 for(let model of [player,kid,neighbor,companion])model.root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 deck.receiveShadow=true
 for(let p of walls)p.children.forEach(o=>{if(o.isMesh)o.receiveShadow=true})
}
