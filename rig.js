// Game-specific skinning of the four supplied, unrigged GLBs. Rest space is Y up, facing -Z.
const castReady=[],castCache={}
for(const parts of Object.values(castData))for(const p of parts){
 if(typeof p[3]!=='string')continue
 const img=new Image(),uri=p[3];p[3]=img
 castReady.push(new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(Error('Cast texture'));img.src=uri}))
}
const castSpec={
 // height, shoulder, elbow, wrist (absolute x, normalized height, local z)
 lead:[1.76,[.188,.80,0],[.25,.629,0],[.26,.493,-.027]],
 guard:[1.79,[.196,.80,0],[.293,.64,0],[.355,.493,-.016]],
 child:[1.69,[.177,.704,0],[.234,.56,0],[.271,.473,-.023]],
 resident:[1.73,[.198,.79,0],[.243,.626,0],[.256,.498,-.019]]
}
function castGeometry(id){
 if(castCache[id])return castCache[id]
 const child=id==='child',guard=id==='guard',lead=id==='lead'
 const [height,S,E,W]=castSpec[id],smooth=T.MathUtils.smoothstep
 return castCache[id]=castData[id].map(([n,count,str,src],slot)=>{
  const b=Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer
  const xyz=new Int16Array(b,0,n*3),uv=new Int16Array(b,n*6,n*2),index=new Uint16Array(b,n*10,count),normal=new Int8Array(b,n*10+2*count,n*3)
  const armWeights=new Uint8Array(b,n*13+count*2,n)
  const pos=new Float32Array(3*n),ix=new Uint8Array(n*4),wt=new Float32Array(n*4)
  for(let i=0;i<n;i++){
   const x=xyz[3*i]/32000,h=xyz[3*i+1]/32000,z=xyz[3*i+2]/32000
   pos.set([height*x,h*height-1.18,z*height],3*i)
   const a=Math.abs(x),side=x>0?1:0,leg=3+side,arm=5+3*side
   const aw=armWeights[i]/255
   const hw=smooth(h,child?.735:.826,child?.805:.897)
   const lw=1-smooth(h,child?.236:.412,child?.299:.529)
   const twist=smooth(h,.481,.665)
   const elbow=1-smooth(h,E[1]-.04,E[1]+.04),wrist=1-smooth(h,W[1]-.024,W[1]+.024)
   const shin=lead?1-smooth(h,.235,.31):0,foot=lead?1-smooth(h,.052,.094):0
   const weights=[[0,(1-aw)*(1-hw)*(1-lw)*(1-twist)],[1,(1-aw)*(1-hw)*(1-lw)*twist],[2,hw*(1-aw)],[leg,lw*(1-aw)*(1-shin)],[11+side,lw*(1-aw)*(shin-foot)],[13+side,lw*(1-aw)*foot],[arm,aw*(1-elbow)],[arm+1,aw*(elbow-wrist)],[arm+2,aw*wrist]].sort((a,b)=>b[1]-a[1])
   let sum=0;for(let j=0;j<4;j++)sum+=weights[j][1]
   for(let j=0;j<4;j++){ix[i*4+j]=weights[j][0];wt[i*4+j]=weights[j][1]/sum}
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(new T.BufferAttribute(index,1))
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  geo.setAttribute('uv',new T.BufferAttribute(Float32Array.from(uv,x=>x/4096),2))
  geo.setAttribute('skinIndex',new T.BufferAttribute(ix,4))
  geo.setAttribute('skinWeight',new T.BufferAttribute(wt,4))
  const mat=new T.MeshStandardMaterial({roughness:.81})
  if(Array.isArray(src)){mat.color.fromArray(src);mat.side=T.DoubleSide}
  else{
   const tex=mat.map=new T.Texture(src);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace
   if(src.naturalWidth)tex.needsUpdate=true;else src.addEventListener('load',()=>tex.needsUpdate=true)
  }
  return {geo,mat,face:lead&&slot>0}
 })
}
function applyLids(mat,blink){
 mat.customProgramCacheKey=()=> 'lead-eyes-2'
 mat.onBeforeCompile=s=>{
  s.uniforms.lids=blink
  s.vertexShader='varying vec3 restPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPos=position;')
  s.fragmentShader='varying vec3 restPos;uniform vec2 lids;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 p=(restPos+vec3(0.,1.18,0.))/1.76;
   vec2 eye=vec2((abs(p.x+.0015)-.019)/.012,(p.y-.9215)/.0059);
   float mask=(1.-smoothstep(.72,1.14,length(eye)))*step(p.z,-.023);
   float shut=p.x<0.?lids.x:lids.y;
   vec3 lid=vec3(.40,.222,.158)*(.32+.68*smoothstep(.02,.23,abs(eye.y+.13-.18*eye.x*eye.x)));
   diffuseColor.rgb=mix(diffuseColor.rgb,lid,mask*shut);`)
 }
}
function commuter(parent,uniform=false){
 const id=uniform===true?'guard':uniform||'lead',spec=castSpec[id],height=spec[0]
 const root=group(parent),blink={value:new T.Vector2()},legs=[],arms=[]
 root.name='Cast_'+id
 function bone(p,x,y,z){let b=new T.Bone();p.add(b);b.position.set(x,y,z);return b}
 const chest=bone(root,0,-.25,0),head=bone(chest,0,height*(id==='child'?.775:.858)-.93,0)
 const bones=[root,chest,head]
 for(let j of [-1,1]){const leg=bone(root,j*.09,-.33,0);legs.push(leg);bones.push(leg)}
 for(let j of [-1,1]){
  const [s,e,w]=spec.slice(1).map(([x,h,z])=>new V(x*j,h*height-1.18,z))
  const upper=bone(root,...s.toArray()),lower=bone(root,...e.toArray()),palm=bone(root,...w.toArray())
  bones.push(upper,lower,palm)
  const hand=group(root),fingers=[]
  if(id==='lead'&&j===1){
   // The intro and key close-ups clone this dedicated first-person hand.
   const attach=(o,key)=>{for(const [m,[v,uv,idx]] of Object.entries(commuterMeshes[key])){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals()
    o.add(new T.Mesh(g,new T.MeshStandardMaterial({color:m==='skin'?0xbf9078:0xb88269})))
   }}
   attach(hand,'hand1')
   for(let i=0;i<4;i++){let digit=group(hand);attach(digit,'digit1_'+i);digit.position.set(0,-.07,(i-1.5)*.019);fingers.push(digit)}
   hand.visible=false
  }
  const segment=(b,A,B)=>{
   const rest=B.clone().sub(A),len=rest.length(),axis=rest.normalize()
   return (a,c)=>{
    let dir=c.clone().sub(a),dist=dir.length()
    b.position.copy(a);b.quaternion.setFromUnitVectors(axis,dir.normalize());b.scale.y=dist/len
   }
  }
  arms.push({j,upper:segment(upper,s,e),lower:segment(lower,e,w),palm,hand,fingers,s,e,w})
 }
 if(id==='lead'){
  for(const leg of legs)bones.push(leg.knee=bone(leg,0,-.37,0))
  for(const leg of legs)bones.push(leg.ankle=bone(leg.knee,0,-.37,0))
 }
 root.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(bones)
 for(const [i,part] of castGeometry(id).entries()){
  let mat=part.mat
  if(id==='lead'&&i===1){mat=mat.clone();applyLids(mat,blink)}
  const mesh=new T.SkinnedMesh(part.geo,mat);mesh.name=id+'_'+i
  mesh.bind(skeleton,new T.Matrix4());mesh.frustumCulled=false
  ;(part.face?head:chest).add(mesh)
 }
 return {root,chest,head,blink,arms,legs,uniform,id}
}

