let ac,mix,noise,said='',nextAmb=0,stepSound=0,activeSounds=new Map()
function audioStart(){
 try{
 if(!ac){
 ac=new AudioContext();mix=ac.createGain();mix.connect(ac.destination);if(typeof spoken!=='undefined')Object.keys(spoken).forEach(k=>decodeVoice(k).catch(()=>{}))
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 let samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=rand()*2-1
 }
 mix.gain.value=opt.volume/100;ac.resume()
 }catch{}
}
function sound(hz,d=.17,g=.06,end=hz,kind='effect',source=null,rough=false){
 if(!ac||!mix)return
 let s=rough?ac.createBufferSource():ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
 if(rough){s.buffer=noise;s.loop=true;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.9;filter.frequency.value=hz;s.connect(filter).connect(v)}
 else{s.frequency.value=hz;s.frequency.exponentialRampToValueAtTime(end,t+d);s.connect(v)}
 v.gain.setValueAtTime(.00001,t);v.gain.linearRampToValueAtTime(g*opt[kind]/100,t+Math.min(.2,d*.22));v.gain.exponentialRampToValueAtTime(.00001,t+d)
 if(source){
 let pan=ac.createPanner();pan.positionX.value=[0,1,0,-1,0,0,0][source.z];pan.positionY.value=source.z===4?1:source.z===5?-1:0;pan.positionZ.value=source.z===0?-1:source.z===2?1:0
 v.connect(pan).connect(mix);activeSounds.set(s,source);s.onended=()=>activeSounds.delete(s)
 }else v.connect(mix)
 s.start();s.stop(t+d)
}
function stopHints(a){for(let [s,x] of activeSounds)if(!a||x===a)s.stop()}
function hintSound(a){
 if(!ac||a.tier===2||a.z===6)return
 let f={L10:1550,L11:920,L12:2100,B02:270,B04:2400,B06:4400,U05:890,D04:112,D03:780,D02:1800}[a.id]||[1090,1360,220,1670,110,165][a.z]
 sound(f,a.z===0?.12:.61,a.tier?.033:.07,f*.76,'effect',a,a.z!==0&&a.id!=='U05')
}
function ambient(t,r){
 if(!ac)return
 let l=ac.listener
 if(l.forwardX){l.forwardX.value=-Math.sin(yaw);l.forwardZ.value=-Math.cos(yaw)}
 if(t<nextAmb)return
 nextAmb=t+1.4
 let riding=r?.phase==='ride',f=r?.fatigue||0
 sound(riding?51:83,2.6,riding?.061:.014,49,'ambient')
 sound(114,2.3,.046,110,'ambient',null,true)
 if(riding){
 sound(510,1.74,[.013,.025,.05,.075,.089][f<25?0:f<50?1:f<75?2:f<90?3:4],410,'ambient',null,true)
 if(f>=90)sound(34,2,.04,33,'ambient')
 if(rand()<.2)sound(980,1,.022,440,'ambient',null,true)
 if(r.active.length&&rand()<.26)hintSound(pick(r.active))
 }
}
let talking=null
const speechBuffers={}
function decodeVoice(k){
 if(!speechBuffers[k])speechBuffers[k]=ac.decodeAudioData(Uint8Array.from(atob(spoken[k]),c=>c.charCodeAt(0)).buffer)
 return speechBuffers[k]
}
function hush(){
 if(talking){talking.stop();talking=null}
 window.speechSynthesis?.cancel()
}
function speak(k){
 if(k===said)return;said=k
 hush()
 if(!opt.voice||!opt.volume||!k)return
 if(ac&&typeof spoken!=='undefined'&&spoken[k]){
 decodeVoice(k).then(buf=>{
 if(said!==k)return
 talking=ac.createBufferSource();talking.buffer=buf;talking.playbackRate.value=({nurse:1.11,help:1.19,wait1:1.08,wait2:1.1})[k]||1;let amp=ac.createGain();amp.gain.value=opt.voice/100;talking.connect(amp).connect(mix);talking.start()
 }).catch(()=>fallback(k))
 }else fallback(k)
}
function fallback(k){
 if(!window.speechSynthesis||said!==k||!lines[k])return
 const v=speechSynthesis.getVoices().find(v=>/Zhiwei/i.test(v.name))
 if(!v)return
 const u=new SpeechSynthesisUtterance(lines[k].split('|')[0])
 u.voice=v;u.lang='zh-TW';u.volume=opt.voice*opt.volume/10000
 speechSynthesis.speak(u)
}
